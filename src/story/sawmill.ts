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
import { walk } from './headcount';
import type { Story } from './index';
import { intoShadow } from './passing';
import { sawdust } from './stumps';
import { talkOnce, teach } from './undercity';

/** Columna y fila del alféizar por donde entra Miri. */
const WINDOW = { x: 46.6, y: 7.4 } as const;

/** Miri entra por la ventana de la oficina. Se la ve llegar, asomarse y entrar. */
const gate: Story = (game) => {
  sawdust(game);
  const frame = game.add.image(WINDOW.x * TILE, WINDOW.y * TILE, ATLAS, 'prop/openwindow').setOrigin(0.5, 1).setDepth(DEPTH.tiles + 2);
  const glow = game.fx.glow(frame.x, frame.y - 22, 1.1);
  if (state.has('C4-mill')) return;
  game.when(30, () => void (async () => {
    const { miri, player } = game;
    player.frozen = true;
    if (miri) await miri.runTo(player.x + 34);
    miri?.face(-1);
    await game.talk('C4-mill');
    state.set('C4-mill');
    state.keep();
    if (!miri) return;
    player.frozen = true;
    miri.face(1);
    await game.wait(260);
    await miri.leapTo(frame.x, frame.y - 4, 1250);
    // Se da vuelta un momento, para que quede claro adónde fue.
    miri.mode = 'stay';
    miri.body.setEnable(false);
    miri.face(-1);
    miri.setDepth(DEPTH.tiles + 3).anims.play('miri/idle', true);
    await game.wait(650);
    miri.face(1);
    await intoShadow(game, miri);
    miri.destroy();
    delete game.miri;
    game.tweens.add({ targets: glow, alpha: 0.7, duration: 160, yoyo: true });
    player.frozen = false;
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
    restore: () => {
      const { player } = game;
      for (const plank of planks) {
        const { image, x } = plank;
        plank.clock = 0;
        image.body.enable = true;
        const carries = Math.abs(player.x - x) < (DECK.width / 2) * TILE + 10 && player.y > y + 2;
        // Si Rook iba cayendo, la plataforma lo trae de vuelta.
        if (carries) image.setY(Math.min(y + 260, Math.max(image.y, player.y)));
        game.tweens.add({ targets: image, x, y, duration: Math.max(200, (image.y - y) * 3.4), ease: 'Sine.out', onUpdate: () => {
          if (carries) player.body.reset(player.x, image.y);
        } });
      }
    },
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
    await bossFight(game, { boss, flag: 'hackett.dead', subtitle: 'boss.hackett.sub', intro: 'C4-hackett', hint: 'hint.hackett', xp: BOSS_XP.minor, quiet: true, stays: (still) => still.destroy(), after: 'mill' });
    const { player } = game;
    player.frozen = true;
    game.locked = true;
    // La charla ocurre donde terminó la pelea: las plataformas vuelven y nadie cambia de lugar.
    decks.restore();
    const at = Math.min(31, Math.max(9, boss.x / TILE));
    const side = player.x < at * TILE ? -1 : 1;
    const hackett = game.things.addPerson('hackett', at, DECK.row, side < 0);
    hackett.play('hackett/tired');
    game.fx.puff(hackett.x, hackett.y - 2, 0.9);
    await game.wait(1100);
    await player.walkTo((at + side * 3.6) * TILE);
    player.face(-side);
    const miri = game.things.addPerson('miri', side < 0 ? -1 : 0, DECK.row).play('miri/run');
    const near = (at + side * (side < 0 ? 5.9 : 1.9)) * TILE;
    game.tweens.add({ targets: miri, x: side < 0 ? near : (at - 2.6) * TILE, duration: 1900, delay: 500, onComplete: () => miri.play('miri/idle') });
    await game.wait(700);
    await game.talk('C4-hackett-end');
    await teach(game, 'hook');
    state.keep();
    game.locked = false;
    game.ui.hint('hint.hook', 12_000);
    // Se va cada uno por su lado, caminando.
    void game.wait(3600).then(async () => {
      const out = side < 0 ? -3 : 43;
      await Promise.all([walk(game, miri, 'miri', out, 2600), walk(game, hackett, 'hackett', 40 - out, 4800)]);
      [hackett, miri].forEach((person) => person.destroy());
    });
  })();
};

export const millStories: Record<string, Story> = { m_gate: gate, m_belts: belts, m_weights: weights, m_rails: plain, m_office: office, m_drop: plain, m_deck: cutting };
