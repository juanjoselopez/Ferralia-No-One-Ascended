/** Sucesos del Aserradero: la despedida en el portón, los libros y Hackett. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { type Decks, Hackett } from '../entities/bosses/hackett';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import type { Story } from './index';
import { sawdust } from './stumps';
import { talkOnce, teach } from './undercity';

const gate: Story = (game) => {
  sawdust(game);
  if (state.has('C4-mill')) return;
  game.when(30, () => void (async () => {
    const { miri } = game;
    if (miri) await miri.runTo(game.player.x + 34);
    miri?.face(-1);
    await game.talk('C4-mill');
    state.set('C4-mill');
    state.keep();
    if (!miri) return;
    await miri.leapTo(miri.x + 150, 9 * TILE, 900);
    miri.destroy();
    delete game.miri;
  })());
};

const belts: Story = (game) => {
  sawdust(game);
  talkOnce(game, 8, 'C4-belts');
};

const weights: Story = (game) => {
  sawdust(game);
  talkOnce(game, 5, 'C4-weights');
};

const plain: Story = (game) => sawdust(game);

/** Miri encontró los libros. Se queda copiándolos. */
const office: Story = (game) => {
  sawdust(game);
  if (state.has('hackett.dead')) return;
  const miri = game.things.addPerson('miri', 29, 19, true);
  if (state.has('C4-ledger')) return;
  game.when(24, () => void (async () => {
    game.player.frozen = true;
    miri.setFlipX(true);
    await game.talk('C4-ledger');
    state.set('C4-ledger');
    state.keep();
  })());
};

// ------------------------------------------------------ plataforma de corte

const DECK = { row: 19, width: 9, starts: [6, 15.5, 25], shakeMs: 720, awayMs: 4300, riseMs: 900 } as const;

/** Tres plataformas colgadas que se cortan, caen y vuelven a subir. */
function hangDecks(game: GameScene): Decks {
  const y = DECK.row * TILE;
  const cables = game.add.graphics().setDepth(DEPTH.prop + 1);
  const planks = DECK.starts.map((start) => {
    const x = (start + DECK.width / 2) * TILE;
    const image = game.physics.add.image(x, y, ATLAS, 'prop/hangdeck').setOrigin(0.5, 0).setDepth(DEPTH.tiles + 1);
    image.body.setAllowGravity(false).setImmovable(true).setSize(DECK.width * TILE, 12).setOffset(0, 1);
    image.body.checkCollision.down = image.body.checkCollision.left = image.body.checkCollision.right = false;
    game.physics.add.collider(game.player, image, undefined, () => game.player.body.velocity.y >= image.body.velocity.y - 1);
    return { image, x, clock: 0 };
  });
  type Plank = (typeof planks)[number];
  const over = (at: number): Plank | undefined => planks.find(({ x }) => Math.abs(at - x) <= (DECK.width / 2) * TILE + 4);
  listen(game, 'update', () => {
    cables.clear();
    for (const plank of planks) {
      const { image, x } = plank;
      if (plank.clock > 0) {
        if (!game.player.frozen) plank.clock += game.game.loop.delta;
        const { clock } = plank;
        const back = DECK.shakeMs + DECK.awayMs;
        if (clock < DECK.shakeMs) image.x = x + (Math.floor(clock / 45) % 2 ? 2 : -2);
        else if (clock < back) image.setPosition(x, y + Math.min(260, ((clock - DECK.shakeMs) / 420) ** 2 * 260));
        else if (clock < back + DECK.riseMs) image.setPosition(x, y + 260 * (1 - (clock - back) / DECK.riseMs));
        else {
          image.setPosition(x, y);
          plank.clock = 0;
        }
        image.body.enable = clock < DECK.shakeMs || plank.clock === 0;
      }
      const cut = plank.clock > DECK.shakeMs && plank.clock < DECK.shakeMs + DECK.awayMs;
      for (const [width, color] of [[4, 0x1a1228], [2, 0x8a96ac]] as const) {
        cables.lineStyle(width, color);
        for (const side of [-1, 1]) cables.lineBetween(image.x + side * 60, 0, image.x + side * 60, cut ? 60 : image.y + 4);
      }
    }
  });
  return {
    cut: (at) => {
      const plank = over(at);
      if (!plank || plank.clock) return false;
      plank.clock = 1;
      audio.sfx('warn');
      for (const side of [-1, 1]) game.fx.spark(plank.x + side * 60, y - 40);
      return true;
    },
    firm: (at) => at < DECK.starts[0] * TILE || at > (DECK.starts[2] + DECK.width) * TILE || !over(at)?.clock,
  };
}

const cutting: Story = (game) => {
  sawdust(game);
  const decks = hangDecks(game);
  if (state.has('hackett.dead')) return audio.music('mill');
  const boss = addBoss(game, new Hackett(game, 30 * TILE, DECK.row * TILE, decks));
  void (async () => {
    await bossFight(game, { boss, flag: 'hackett.dead', subtitle: 'boss.hackett.sub', intro: 'C4-hackett', hint: 'hint.hackett', xp: BOSS_XP.minor, after: 'mill' });
    const { player } = game;
    player.frozen = true;
    // La charla ocurre en el borde firme de la izquierda.
    await game.ui.closeCurtain('fade');
    player.body.reset(4.6 * TILE, DECK.row * TILE);
    player.face(-1);
    const hackett = game.things.addPerson('hackett', 2.6, DECK.row);
    const miri = game.things.addPerson('miri', 6.6, DECK.row, true);
    game.ui.openCurtain('fade');
    await game.wait(900);
    await game.talk('C4-hackett-end');
    await teach(game, 'hook');
    state.keep();
    game.ui.hint('hint.hook', 12_000);
    game.tweens.add({ targets: [hackett, miri], alpha: 0, delay: 4000, duration: 900, onComplete: () => [hackett, miri].forEach((person) => person.destroy()) });
  })();
};

export const millStories: Record<string, Story> = { m_gate: gate, m_belts: belts, m_weights: weights, m_rails: plain, m_office: office, m_drop: plain, m_deck: cutting };
