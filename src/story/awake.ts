/** Eco despierta: un ala que lo roza, una nube que por fin se mueve y un cable dorado que lleva a la mansión de Kade. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { stage } from './headcount';
import { teach } from './undercity';
import { walk } from './walking';

const FLOOR = 19;

/** El Trueno no huye. Roza a Eco con un ala. */
export async function wakes(game: GameScene): Promise<void> {
  const { player, ui, gloom, storm } = game;
  if (storm) storm.resting = true;
  await ui.closeCurtain('fade');
  stage(game, 15, 1);
  game.miri?.destroy();
  delete game.miri;
  const miri = game.things.addPerson('miri', 11.6, FLOOR);
  const bird = game.add.sprite(25 * TILE, FLOOR * TILE + 4, ATLAS, 'thunder/idle/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).setFlipX(true).play('thunder/free');
  const eco = game.add.sprite(17.4 * TILE, FLOOR * TILE - 34, ATLAS, 'eco/idle/0').setDepth(DEPTH.npc + 1).setTint(0x4a5270);
  if (gloom) gloom.level = 0.62;
  game.gloom?.lights.push({ x: bird.x, y: bird.y - 60, r: 150, on: true });
  await game.wait(900);
  ui.openCurtain('fade');
  await game.wait(1500);
  // El roce, y un ojo de otro color.
  game.tweens.add({ targets: bird, x: 23 * TILE, duration: 900, ease: 'Sine.inOut' });
  await game.wait(1000);
  game.volts.zap(bird.x - 40, bird.y - 60, eco.x, eco.y, 1.8, 500);
  audio.sfx('thunder');
  game.cameras.main.flash(260, 200, 230, 255);
  eco.setTint(0xffb070).play('eco/idle');
  await game.wait(900);
  await ui.talk('C8-wake');
  eco.clearTint();
  audio.sfx('eco');
  await game.wait(800);
  await ui.talk('C8-wake-up');
  // Se va, y la nube con él.
  audio.sfx('gust');
  game.tweens.add({ targets: bird, y: -60, x: 34 * TILE, duration: 2300, ease: 'Sine.in' });
  await game.wait(1600);
  audio.sfx('thunder');
  await game.wait(900);
  await toTheCrown(game, eco, miri);
  ui.letterbox(false);
  await teach(game, 'storm');
  player.frozen = true;
  state.set('thunder.dead');
  state.set('C8-wake');
  state.healFully();
  state.save({ room: 'co_lobby', spawn: 'beacon' });
  ui.letterbox(true);
  await walksIn(game, eco, miri);
  game.travel({ room: 'co_lobby', spawn: 'left', by: 'right' });
}

/** Del collar roto sale un cable dorado que llega a una sola puerta. */
async function toTheCrown(game: GameScene, eco: Phaser.GameObjects.Sprite, miri: Phaser.GameObjects.Sprite): Promise<void> {
  const { player, ui, cameras: { main } } = game;
  const cable = game.add.graphics().setDepth(DEPTH.prop + 2);
  const door = game.fx.glow(39.2 * TILE, 17 * TILE, 0.6).setAlpha(0);
  const reach = { x: 20 };
  miri.setFlipX(false);
  audio.sfx('pulseOn');
  await new Promise<void>((resolve) => {
    game.tweens.add({ targets: reach, x: 39.4, duration: 1500, ease: 'Sine.inOut', onComplete: () => resolve(), onUpdate: () => {
      cable.clear();
      for (const [width, color, alpha] of [[5, 0xffc850, 0.25], [2, 0xffe6a0, 1]] as const) {
        cable.lineStyle(width, color, alpha).beginPath().moveTo(20 * TILE, FLOOR * TILE - 3);
        for (let x = 20.5; x <= reach.x; x += 0.5) cable.lineTo(x * TILE, FLOOR * TILE - 3 + Math.sin(x * 0.9) * 2);
        cable.strokePath();
      }
    } });
  });
  game.gloom?.lights.push({ x: door.x, y: door.y, r: 150, on: true });
  game.tweens.add({ targets: door, alpha: 1, scale: 2.4, duration: 700 });
  audio.sfx('gate');
  player.face(1);
  eco.setFlipX(false);
  main.stopFollow().pan(28 * TILE, main.midPoint.y, 700, 'Sine.easeInOut');
  await game.wait(900);
  await ui.talk('C8-cable');
}

/** Se camina hasta la puerta: al otro lado empieza la mansión. */
async function walksIn(game: GameScene, eco: Phaser.GameObjects.Sprite, miri: Phaser.GameObjects.Sprite): Promise<void> {
  const { player } = game;
  void walk(game, miri, 'miri', 31, 2500);
  game.tweens.add({ targets: eco, x: 34 * TILE, duration: 2500, ease: 'Sine.inOut' });
  await player.walkTo(35.5 * TILE);
  await game.wait(200);
}
