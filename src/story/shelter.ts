/** El Refugio y la Plaza, capítulo 11.1: una fila, un mural, una ventanilla que atiende y cinco voces que no se escuchan. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Choir } from '../entities/bosses/choir';
import { Sentinel } from '../entities/bosses/sentinel';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import type { Story } from './index';
import { release } from './stands';
import { talkOnce, teach } from './undercity';

const FLOOR = 19;

const queue: Story = (game) => talkOnce(game, 6, 'C11-queue');
const infirmary: Story = (game) => talkOnce(game, 10, 'C11-beacon');
const steps: Story = (game) => talkOnce(game, 9, 'C11-steps');

/** El mismo dibujo de siempre, a medio terminar. Hay que mirarlo un rato. */
const mural: Story = (game) => {
  // La lámpara del dibujo está en el techo, un poco más allá.
  game.fx.glow(48 * TILE, 8.4 * TILE, 1.1);
  if (state.has('C11-mural')) return;
  const { player, ui, cameras: { main } } = game;
  game.when(20, async () => {
    state.set('C11-mural');
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(26 * TILE);
    player.face(1);
    main.stopFollow().pan(33 * TILE, main.midPoint.y, 1800, 'Sine.easeInOut');
    await game.wait(2900);
    await ui.talk('C11-mural');
    main.pan(player.x, main.midPoint.y, 1100, 'Sine.easeInOut');
    await game.wait(1150);
    main.startFollow(player, true, 0.14, 0.16, 0, 34);
    state.keep();
    release(game);
  });
};

/** Lo que queda de la ventanilla, para quien vuelva a pasar. */
function closedWindow(game: GameScene, x = 26 * TILE): void {
  game.add.image(x, FLOOR * TILE + 1, ATLAS, 'sentinel/stun/0').setOrigin(0.5, 107 / 112).setDepth(DEPTH.prop + 4);
}

const sentinel: Story = (game) => {
  if (state.has('C11-sentinel-end')) return closedWindow(game);
  audio.music('none');
  const boss = addBoss(game, new Sentinel(game, 28 * TILE, FLOOR * TILE));
  void bossFight(game, {
    boss, flag: 'sentinel.dead', subtitle: 'boss.sentinel.sub', intro: 'C11-sentinel', hint: 'hint.sentinel', xp: BOSS_XP.minor, music: 'sentinel', after: 'shelter', quiet: true,
    stays: (still) => {
      still.destroy();
      closedWindow(game, still.x);
      // Con todo encendido hay aire en la sala: se puede conversar.
      game.deep?.globes.forEach((globe) => globe.set(true));
    },
  }).then(async () => {
    game.player.frozen = true;
    await game.wait(900);
    await game.talk('C11-sentinel-end');
    state.set('C11-sentinel-end');
    await teach(game, 'fins');
    state.save({ room: 'rf_sentinel', spawn: 'left' });
    game.ui.hint('hint.fins', 6000);
  });
};

// ------------------------------------------------------------ el Coro

/** Las torres, como quedaron. La del medio sigue leyendo, bajito. */
function towers(game: GameScene): void {
  [4.6, 12.4, 20, 27.6, 35.4].forEach((column, i) => {
    const tower = game.add.sprite(column * TILE, FLOOR * TILE, ATLAS, `choir${i}/${i === 2 ? 'idle' : 'mute'}/0`).setOrigin(0.5, 118 / 120).setDepth(DEPTH.prop + 5);
    if (i === 2) tower.play('choir2/idle');
  });
}

const choir: Story = (game) => {
  if (state.has('C11-choir-end')) return towers(game);
  audio.music('none');
  const boss = addBoss(game, new Choir(game, FLOOR));
  void bossFight(game, {
    boss, flag: 'choir.dead', subtitle: 'boss.choir.sub', intro: 'C11-choir', hint: 'hint.choir11', xp: BOSS_XP.major, music: 'choir', after: 'none', quiet: true,
    stays: (still) => {
      still.destroy();
      boss.settle();
    },
  }).then(() => listed(game));
};

/** La última no da órdenes. Rook se sienta, y la deja terminar. */
async function listed(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  await game.wait(1400);
  await player.walkTo(16.6 * TILE);
  player.face(1);
  await game.wait(500);
  player.pose('rook/kneel');
  audio.music('chamber');
  await game.wait(1800);
  await ui.talk('C11-choir-list');
  // El cristal baja desde la torre hasta Eco.
  const chip = game.add.image(20 * TILE, (FLOOR - 5) * TILE, ATLAS, 'item/drylight/0').setDepth(DEPTH.fx);
  const { eco } = game;
  await new Promise<void>((resolve) => game.tweens.add({ targets: chip, x: eco?.x ?? player.x, y: eco?.y ?? player.y - 40, duration: 1500, ease: 'Sine.inOut', onComplete: () => resolve() }));
  chip.destroy();
  audio.sfx('eco');
  if (eco) game.fx.spark(eco.x, eco.y);
  await game.wait(400);
  state.set('C11-choir-list');
  state.set('C11-choir-end');
  ui.letterbox(false);
  await teach(game, 'drylight');
  state.save({ room: 'pz_choir', spawn: 'left' });
  release(game);
  audio.music('plaza');
  ui.hint('hint.drylight', 7000);
}

export const shelterStories: Record<string, Story> = { rf_queue: queue, rf_beacon: infirmary, rf_mural: mural, rf_sentinel: sentinel, pz_steps: steps, pz_choir: choir };
