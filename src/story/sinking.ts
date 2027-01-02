/** El final del capítulo 10: la caída, una puerta que pide las cosas por favor, y una bandeja con algo debajo. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { stage } from './headcount';
import type { Story } from './index';
import { launchStories } from './launch';
import { comeOut, intoShadow } from './passing';
import { blankWall, unseen } from './welders';
import { walk } from './walking';

const FLOOR = 19;

/** Cuánto baja y cuánto tarda. */
const FALL = { from: 8, to: 76, ms: 19000 } as const;
/** La puerta de la estación, en el fondo: columna, y piso donde se apoya. */
const GATE = { x: 30, floor: 86, swimMs: 2700 } as const;
/** El agua que entró con Rook tarda en irse. */
const DRAIN = { top: 6, ms: 3400 } as const;

/** La luz se aleja. Algo muy abajo contesta. */
const sink: Story = (game) => {
  const { player, ui, cameras: { main } } = game;
  player.frozen = true;
  game.locked = true;
  player.body.setEnable(false);
  ui.letterbox(true);
  player.setPosition(20 * TILE, FALL.from * TILE);
  player.pose('rook/fall');
  player.setTint(0xb8d0e8);
  // La superficie: un rectángulo de lluvia que se achica.
  const surface = game.fx.glow(20 * TILE, 2 * TILE, 5).setDepth(DEPTH.prop - 3);
  const eco = game.add.sprite(21.6 * TILE, 1 * TILE, ATLAS, 'eco/idle/0').setDepth(DEPTH.npc).setTint(0xa8c0d8);
  main.stopFollow().startFollow(player, true, 0.06, 0.06, 0, 20);
  const bubbles = game.add.graphics().setDepth(DEPTH.fx);
  const rising = Array.from({ length: 26 }, (_, i) => ({ dx: Math.sin(i * 7.3) * 40, y: -i * 26, r: 1 + (i % 3) }));
  listen(game, 'update', () => {
    bubbles.clear();
    rising.forEach((bubble) => {
      bubble.y -= 0.7;
      if (bubble.y < -260) bubble.y = -20;
      bubbles.fillStyle(0xc8e8f4, 0.5).fillCircle(player.x + bubble.dx * (1 - bubble.y / 200) * 0.4 + Math.sin(game.time.now / 300 + bubble.dx) * 3, player.y - 24 + bubble.y, bubble.r);
    });
  });
  game.tweens.add({ targets: player, y: FALL.to * TILE, duration: FALL.ms, ease: 'Sine.inOut' });
  game.tweens.add({ targets: player, angle: { from: -14, to: 26 }, duration: FALL.ms / 2, yoyo: true, ease: 'Sine.inOut' });
  game.tweens.add({ targets: eco, y: (FALL.to - 6) * TILE, x: 20.4 * TILE, delay: 2600, duration: FALL.ms - 2600, ease: 'Sine.inOut' });
  game.tweens.add({ targets: surface, alpha: 0, duration: FALL.ms * 0.7 });
  void game.wait(FALL.ms * 0.62).then(async () => {
    // Abajo hay una pared, y en la pared una puerta redonda con una luz encima.
    const gate = game.add.image(GATE.x * TILE, GATE.floor * TILE + 1, ATLAS, 'prop/sealdoor/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 2);
    const answer = game.fx.glow(gate.x, gate.y - 112, 0.4);
    game.tweens.add({ targets: answer, scale: 2.6, duration: FALL.ms * 0.36 });
    audio.sfx('ping');
    await ui.talk('C10-22');
    await game.until(() => player.y > (FALL.to - 0.6) * TILE);
    // Se abre sola: reconoció el guantelete. Rook reacciona con lo último que le queda de aire.
    audio.sfx('gate');
    gate.setFrame('prop/sealdoor/1');
    const inside = game.fx.glow(gate.x, gate.y - 50, 0.5);
    game.tweens.add({ targets: inside, scale: 2.4, duration: 900 });
    game.fx.shake(3, 500);
    await game.wait(700);
    game.tweens.killTweensOf([player, eco]);
    player.setAngle(0).clearTint();
    player.face(1);
    player.pose('rook/swim');
    audio.sfx('splash');
    const near = { targets: player, x: gate.x, y: gate.y - 22, duration: GATE.swimMs, ease: 'Sine.inOut' };
    game.tweens.add(near);
    game.tweens.add({ ...near, targets: eco, x: gate.x - 16, y: gate.y - 30, duration: GATE.swimMs + 120 });
    await game.wait(GATE.swimMs + 160);
    await intoShadow(game, player);
    eco.setVisible(false);
    gate.setFrame('prop/sealdoor/0');
    inside.destroy();
    audio.sfx('door');
    await game.wait(900);
    state.set('C10-22');
    state.save({ room: 'fo_lock', spawn: 'start' });
    ui.letterbox(false);
    game.travel({ room: 'fo_lock', spawn: 'start', by: 'fade' });
  });
};

// ------------------------------------------------------------ la esclusa

/** Eco no vuelve a encenderse aquí. Está al lado de Rook, con una burbuja en el ojo. */
function offEco(game: GameScene): void {
  game.eco?.destroy();
  delete game.eco;
  game.add.image(17.4 * TILE, FLOOR * TILE + 2, ATLAS, 'eco/idle/0').setOrigin(0.5, 1).setAngle(16).setTint(0x7a88a0).setDepth(DEPTH.npc);
  const bubble = game.add.graphics().setDepth(DEPTH.npc + 1);
  bubble.lineStyle(1, 0xc8e8f4, 0.8).strokeCircle(17.6 * TILE, FLOOR * TILE - 12, 3).fillStyle(0xf0fcff, 0.8).fillRect(17.6 * TILE - 2, FLOOR * TILE - 14, 1, 1);
}

/** El agua baja y deja a Rook en el suelo. */
function drains(game: GameScene): void {
  const { player } = game;
  const water = game.add.graphics().setDepth(DEPTH.front - 1);
  const level = { y: DRAIN.top * TILE };
  player.body.setEnable(false);
  player.pose('rook/swim');
  audio.sfx('splash');
  game.tweens.add({ targets: level, y: FLOOR * TILE, duration: DRAIN.ms, ease: 'Sine.inOut', onUpdate: () => {
    const wave = Math.sin(game.time.now / 240) * 2;
    water.clear().fillStyle(0x2f6c86, 0.6).fillRect(TILE, level.y + wave, 42 * TILE, FLOOR * TILE - level.y - wave).fillStyle(0xc8ecf4, 0.85).fillRect(TILE, level.y + wave - 1, 42 * TILE, 2);
    player.setY(Math.min(FLOOR * TILE, level.y + 26));
  }, onComplete: () => {
    water.destroy();
    player.body.setEnable(true);
    player.body.reset(player.x, FLOOR * TILE);
    player.pose('rook/kneel');
  } });
}

const lock: Story = (game) => {
  const { ui } = game;
  offEco(game);
  // Alguien dejó una luz encendida.
  game.fx.glow(30 * TILE, 8 * TILE, 1.7);
  if (state.has('C10-lock')) {
    if (!state.has('C10-hall')) return void game.travel({ room: 'ask_hall', spawn: 'start', by: 'fade' });
    return game.ui.hint('hint.lockbeacon', 9000);
  }
  stage(game, 14, 1);
  drains(game);
  const drip = game.time.addEvent({ delay: 3000, loop: true, callback: () => audio.sfx('drip') });
  void game.wait(DRAIN.ms + 1500).then(async () => {
    await ui.talk('C10-lock');
    await game.wait(2400);
    drip.remove();
    state.set('C10-lock');
    state.healFully();
    state.save({ room: 'fo_lock', spawn: 'beacon' });
    ui.letterbox(false);
    await ui.interlude('room.ask', 'time.meanwhile');
    game.travel({ room: 'ask_hall', spawn: 'start', by: 'fade' });
  });
};

// ------------------------------------------- del otro lado de la puerta

/** La primera persona en años que le pregunta algo. */
function lastTray(game: GameScene): void {
  unseen(game);
  blankWall(game, 4, 36);
  const { things, ui } = game;
  const ines = things.addPerson('ines', 14, FLOOR).play('ines/sit');
  const tray = game.add.image(0, 0, ATLAS, 'prop/fulltray').setOrigin(0.5, 1).setDepth(DEPTH.npc + 1);
  const counter = things.addPerson('tallyman', 27.6, FLOOR, true).setVisible(false);
  let held: Phaser.GameObjects.Sprite | undefined = counter;
  listen(game, 'postupdate', () => held?.active && tray.setPosition(held.x - 12, held.y - 14).setVisible(held.visible).setTint(held.tintTopLeft));
  void game.wait(1900).then(async () => {
    await comeOut(game, [counter], 29, true);
    await walk(game, counter, 'tallyman', 20, 1900);
    await game.wait(500);
    await ui.talk('C10-hall');
    held = undefined;
    tray.clearTint().setPosition(17.4 * TILE, FLOOR * TILE + 1);
    audio.sfx('step');
    await game.wait(900);
    await walk(game, counter, 'tallyman', 29, 2300);
    // No cierra la puerta.
    await intoShadow(game, counter);
    await game.wait(700);
    const key = game.add.image(17.4 * TILE, FLOOR * TILE - 4, ATLAS, 'item/celkey/0').setDepth(DEPTH.npc + 2).setAlpha(0);
    game.tweens.add({ targets: tray, x: tray.x + 13, y: tray.y - 3, angle: 12, duration: 380 });
    game.tweens.add({ targets: key, alpha: 1, duration: 380 });
    audio.sfx('glint');
    await game.wait(1200);
    await ui.talk('C10-hall-key');
    ines.play('ines/idle');
    await game.wait(1600);
    state.set('C10-hall');
    state.keep();
    ui.letterbox(false);
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
}

const hall: Story = (game) => (state.has('C10-lock') ? lastTray(game) : launchStories.ask_hall?.(game));

/** Va después de las del capítulo 9: la misma habitación, otra noche. */
export const sinkingStories: Record<string, Story> = { fo_sink: sink, fo_lock: lock, ask_hall: hall };
