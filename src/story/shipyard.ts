/** Mecanismos del Astillero: mamparos, puertas blindadas, suelos podridos y contenedores que se hamacan. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { LOOSE, SWAY } from '../config/hull';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { LatchDef, SwingDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Blow, Hittable } from '../systems/combat';
import { Riding } from '../systems/riding';
import { Surge } from '../systems/surge';
import { buildCranes } from './cranes';
import { platformStrip } from './fixtures';
import { buildTurrets } from './turrets';

export function buildShipyard(game: GameScene): void {
  const { bulkheads = [], blastdoors = [], rotten = [], swings = [], cranes = [], turrets = [], surge } = game.room.def;
  bulkheads.forEach((def) => addWall(game, def, 'prop/bulkhead', ['ram', 'shell', 'rail']));
  blastdoors.forEach((def) => addWall(game, def, 'prop/blastdoor', ['rail']));
  rotten.forEach((strip) => platformStrip(game, 'prop/loose', strip).forEach((plank) => addLoose(game, plank)));
  swings.forEach((def) => addSwing(game, def));
  buildCranes(game, cranes);
  buildTurrets(game, turrets);
  if (surge) {
    const tide = new Surge(game, surge);
    listen(game, 'update', () => tide.tick(Math.min(40, game.game.loop.delta)));
  }
}

/** Pared de cuatro baldosas que cede solo ante ciertos golpes, y para siempre. */
function addWall(game: GameScene, { id, column, floor }: LatchDef, frame: string, breaks: readonly Blow[]): void {
  if (state.has(id)) return;
  const [x, y] = [(column + 0.5) * TILE, (floor - 2) * TILE];
  const wall = game.physics.add.staticImage(x, y, ATLAS, frame).setDepth(DEPTH.prop + 5);
  wall.body.setSize(TILE, 4 * TILE);
  game.addBarrier(wall as unknown as Phaser.Physics.Arcade.Image);
  const target: Hittable = { rect: { x: x - 10, y: y - 32, w: 20, h: 64 }, onHit: (_charged, blow) => {
    if (!blow || !breaks.includes(blow)) {
      game.fx.spark(x, y);
      return audio.sfx('clank');
    }
    state.set(id);
    state.keep();
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    wall.destroy();
    audio.sfx('boom');
    game.fx.shake(6, 200);
    for (let i = 0; i < 4; i++) game.fx.boom(x + (i % 2) * 8 - 4, y - 24 + i * 16, 0.8);
  } };
  game.combat.hittables.push(target);
}

/** Tabla podrida: cede al primer paso, salvo a toda carrera. */
function addLoose(game: GameScene, plank: Phaser.Types.Physics.Arcade.ImageWithStaticBody): void {
  let [time, broken] = [0, false];
  const { x, y } = plank;
  listen(game, 'update', () => {
    const { player } = game;
    const on = player.grounded && !player.sprint.full && Math.abs(player.y - y - 1) < 4 && player.x > x - 6 && player.x < x + 54;
    if (!time && !on) return;
    time += game.game.loop.delta;
    if (!broken) {
      plank.setPosition(x, y + (Math.floor(time / 30) % 2));
      if (time < LOOSE.crackMs) return;
      broken = true;
      plank.body.enable = false;
      plank.setVisible(false);
      audio.sfx('crack');
      game.fx.puff(x + 24, y + 6, 1);
    } else if (time > LOOSE.backMs) {
      [broken, time] = [false, 0];
      plank.setPosition(x, y).setVisible(true);
      plank.body.enable = true;
    }
  });
}

/** Contenedor colgado de dos cables: se hamaca sin inclinarse, y quien salta desde él se lleva su velocidad. */
function addSwing(game: GameScene, { x, y, length, degrees, ms, offset = 0, size: [w, h] = [4, 2] }: SwingDef): void {
  const [ax, ay, far] = [x * TILE, y * TILE, length * TILE];
  const reach = (degrees * Math.PI) / 180;
  const at = (time: number): readonly [number, number] => {
    const angle = Math.sin((time / ms + offset) * Math.PI * 2) * reach;
    return [ax + Math.sin(angle) * far, ay + Math.cos(angle) * far];
  };
  let clock = 0;
  const deck = game.physics.add.image(...at(0), ATLAS, `prop/container/${w}x${h}`).setOrigin(0.5, 0).setDepth(DEPTH.prop + 4);
  deck.body.setAllowGravity(false).setImmovable(true).setSize(w * TILE - 2, 10).setOffset(1, 0);
  deck.body.checkCollision.down = deck.body.checkCollision.left = deck.body.checkCollision.right = false;
  game.rafts.push(deck);
  game.physics.add.collider(game.player, deck, undefined, () => !game.player.dropping && game.player.body.velocity.y >= Math.min(0, deck.body.velocity.y) - 1);
  const riding = new Riding(game, deck, (w * TILE) / 2 + 4);
  const rope = game.add.graphics().setDepth(DEPTH.prop + 2);
  listen(game, 'update', () => {
    const dt = Math.min(40, game.game.loop.delta);
    if (!game.player.frozen) clock += dt;
    // Se mueve por velocidad, así arrastra a quien esté de pie. Es la del péndulo y no la medida entre cuadros, que tiembla.
    const [[nx, ny], [ox, oy]] = [at(clock), at(clock - SWAY.probeMs)];
    const [vx, vy] = game.player.frozen ? [0, 0] : [((nx - ox) * 1000) / SWAY.probeMs, ((ny - oy) * 1000) / SWAY.probeMs];
    deck.setVelocity(vx + (nx - deck.x) * SWAY.pull, vy + (ny - deck.y) * SWAY.pull);
    if (riding.tick()) game.player.carry(vx);
    rope.clear();
    for (const [width, color] of [[3, 0x1a1828], [1, 0xa8b0bc]] as const) {
      rope.lineStyle(width, color);
      for (const side of [-1, 1]) rope.lineBetween(deck.x + side * (w * 8 - 8), deck.y + 2, ax + side * 7, ay);
    }
  });
}
