/** Programa Calma: una estación que calmaba a la gente mientras esperaba, alguien sin nombre y la quinta silla. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Nine, ninePose } from '../entities/bosses/nine';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { addMemory } from './devices';
import { reveal } from './endings';
import type { Story } from './index';
import { forceMemory } from './station';
import { talkOnce } from './undercity';

const dust = (game: GameScene): void => game.fx.motes(0xc8e8e0, false, 3);

const hall: Story = (game) => {
  dust(game);
  addMemory(game, 55, 19, 'C7-memory-1');
  forceMemory(game, 54, 'C7-memory-1');
  talkOnce(game, 43, 'C7-aseptic');
  if (state.has('C7-07')) return;
  void game.wait(900).then(async () => {
    game.player.frozen = true;
    await game.ui.titleCard('chapter.7', 'chapter.7b.sub', 3);
    await game.talk('C7-07');
    state.set('C7-07');
    state.save({ room: 'ca_hall', spawn: 'beacon' });
  });
};

const counter: Story = (game) => {
  dust(game);
  talkOnce(game, 34, 'C7-doubt');
  addMemory(game, 57, 12, 'C7-memory-2');
  forceMemory(game, 61, 'C7-memory-2');
};

const queue: Story = (game) => {
  dust(game);
  addMemory(game, 79, 16, 'C7-memory-3');
  forceMemory(game, 77, 'C7-memory-3');
};

// --------------------------------------------------- Muestra Nueve

const mirror: Story = (game) => {
  dust(game);
  if (state.has('nine.dead')) return audio.music('calm');
  const [x, y] = [29 * TILE, 19 * TILE];
  void (async () => {
    // Un charco que se arma solo mientras se cierran las puertas.
    const gel = game.add.sprite(x, y, ATLAS, ninePose('nine/melt/0')).setOrigin(0.5, 62 / 64).setDepth(DEPTH.npc).setAlpha(0.86).setFlipX(true).setScale(1, 0.4).play(ninePose('nine/melt'));
    audio.sfx('dissolve');
    game.tweens.add({ targets: gel, scaleY: 1, duration: 900, ease: 'Sine.out' });
    game.player.frozen = true;
    game.locked = true;
    await game.wait(1000);
    gel.destroy();
    const boss = addBoss(game, new Nine(game, x, y));
    game.fx.puff(x, y - 20, 1.4);
    audio.sfx('form');
    boss.onHalf = () => void (async () => {
      if (game.once('C7-nine-half')) await game.talk('C7-nine-half');
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'nine.beaten', subtitle: 'boss.nine.sub', intro: 'C7-nine', hint: 'hint.nine', xp: BOSS_XP.minor, quiet: true, after: 'none' });
    await asks(game);
  })();
};

/** Le dolió, y nadie le había dicho que dolía. */
async function asks(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  const side = player.x < 20 * TILE ? 1 : -1;
  const nine = game.add.sprite(player.x + side * 74, 19 * TILE, ATLAS, ninePose('nine/melt/0')).setOrigin(0.5, 62 / 64).setDepth(DEPTH.npc).setAlpha(0.86).setFlipX(side > 0).play(ninePose('nine/melt'));
  player.face(side);
  await reveal(game);
  await game.wait(500);
  // Se vuelve a armar, más chico.
  audio.sfx('form');
  game.fx.puff(nine.x, nine.y - 16, 1.1);
  nine.play(ninePose('nine/idle')).setScale(0.84);
  await game.wait(500);
  ui.letterbox(true);
  await ui.talk('C7-nine-end');
  ui.letterbox(false);
  nine.play(ninePose('nine/melt'));
  audio.sfx('dissolve');
  // Se aplasta, queda un charco, y el charco se va por la rejilla.
  game.tweens.chain({ targets: nine, tweens: [{ scaleY: 0.1, scaleX: 1.3, duration: 700, ease: 'Sine.in' }, { scaleX: 0.05, scaleY: 0.05, duration: 800, ease: 'Quad.in' }], onComplete: () => nine.destroy() });
  await game.wait(1500);
  state.set('nine.dead');
  state.healFully();
  state.save({ room: 'ca_mirror', spawn: 'left' });
  game.locked = false;
  player.frozen = false;
  audio.music('calm');
}

// ---------------------------------------------------- quinta fila

/** Banco donde está Miri, altura del asiento y a qué distancia de su centro queda cada silla. */
const SEAT = { column: 48, up: 6, hers: -15, mine: 13 } as const;

/** Sin música. Las manos se acuerdan antes que ella. */
const rows: Story = (game) => {
  dust(game);
  if (state.has('C7-08')) return;
  audio.music('none');
  const base = SEAT.column * TILE;
  const y = 19 * TILE - SEAT.up;
  const miri = game.add.sprite(base + SEAT.hers, y, ATLAS, 'gowned/sit/0').setOrigin(0.5, 62 / 64).setDepth(DEPTH.npc).play('gowned/sit');
  game.when(SEAT.column - 5, () => void (async () => {
    const { player, ui, cameras } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await game.wait(700);
    await player.walkTo(base + SEAT.mine);
    player.body.setAllowGravity(false);
    player.body.reset(base + SEAT.mine, y);
    player.setDepth(DEPTH.npc + 1);
    // Hacia ella; así Eco queda sobre la silla vacía y no le tapa la cara.
    player.face(-1);
    player.pose('rook/sit');
    cameras.main.zoomTo(1.5, 1600, 'Sine.easeInOut');
    await game.wait(1700);
    await ui.talk('C7-08');
    miri.play('gowned/sitsign');
    await game.wait(2600);
    miri.play('gowned/sit');
    await game.wait(700);
    await ui.talk('C7-08-sign');
    state.set('C7-08');
    state.healFully();
    state.save({ room: 'de_base', spawn: 'beacon' });
    cameras.main.zoomTo(1, 700);
    ui.letterbox(false);
    await game.wait(700);
    game.travel({ room: 'de_base', spawn: 'beacon', by: 'fade' });
  })());
};

export const calmStories: Record<string, Story> = { ca_hall: hall, ca_desk: counter, ca_queue: queue, ca_mirror: mirror, ca_rows: rows };
