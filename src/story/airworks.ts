/** Lo que mueve el Viento o corta el Disco: plataformas colgadas, aspas y sogas. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { HangerDef, TriggerDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Hittable } from '../systems/combat';
import { addGate } from './devices';

export function buildAirworks(game: GameScene): void {
  const { hangers = [], turbines = [], ropes = [] } = game.room.def;
  hangers.forEach((hanger) => addHanger(game, hanger));
  turbines.forEach((turbine) => addTurbine(game, turbine));
  ropes.forEach((rope) => addRope(game, rope));
}

const HANGER = { ms: 4200, goMs: 900, ropePx: 150 } as const;

/** El molinete dice que esto se mueve con viento: gira solo un poco, y a toda marcha cuando le soplan. */
const PINWHEEL = { idle: 0.12, blown: 1.6, calm: 0.0009 } as const;

/** Bandeja de secado: va hacia donde sopla Rook. Llega hasta el otro extremo y a los segundos vuelve. */
function addHanger(game: GameScene, { x, y, push, ms = HANGER.ms }: HangerDef): void {
  const [home, far] = [x * TILE, (x + push) * TILE];
  const pan = game.physics.add.image(home, y * TILE, ATLAS, 'prop/tray').setOrigin(0.5, 0).setDepth(DEPTH.prop + 4);
  pan.body.setAllowGravity(false).setImmovable(true).setSize(pan.width - 4, 10).setOffset(2, 0);
  pan.body.checkCollision.down = pan.body.checkCollision.left = pan.body.checkCollision.right = false;
  game.rafts.push(pan);
  game.physics.add.collider(game.player, pan, undefined, () => !game.player.dropping && game.player.body.velocity.y >= -1);
  const rope = game.add.graphics().setDepth(DEPTH.prop + 1);
  const pinwheel = game.add.sprite(home, y * TILE, ATLAS, 'prop/pinwheel/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3).play('prop/pinwheel');
  let away = 0;
  let spin: number = PINWHEEL.idle;
  const conductor = { x: home, y: y * TILE, chip: 'wind' as const, ready: () => state.can('wind'), energize: () => {
    const { facing } = game.player;
    // A favor la empuja; en contra la trae de vuelta.
    away = facing === Math.sign(push) ? ms : 0;
    spin = PINWHEEL.blown;
    audio.sfx('gust');
    game.fx.gust(pan.x, pan.y, facing);
  } };
  game.eco?.conductors.push(conductor);
  listen(game, 'update', () => {
    if (!game.player.frozen) away -= game.game.loop.delta;
    const goal = away > 0 ? far : home;
    const gap = goal - pan.x;
    pan.setVelocityX(game.player.frozen ? 0 : Math.sign(gap) * Math.min(Math.abs(far - home) / (HANGER.goMs / 1000), Math.abs(gap) * 6));
    [conductor.x, conductor.y] = [pan.x, pan.y];
    spin = Math.max(PINWHEEL.idle, spin - game.game.loop.delta * PINWHEEL.calm);
    pinwheel.setPosition(pan.x - pan.width / 2 + 7, pan.y + 1).anims.timeScale = spin;
    // Mientras vuelve, tiembla en el último segundo.
    const tremble = away > 0 && away < 1000 ? (Math.floor(away / 60) % 2) * 2 - 1 : 0;
    rope.clear();
    for (const [width, color] of [[3, 0x1a1228], [1, 0xc8b890]] as const) {
      rope.lineStyle(width, color);
      for (const side of [-1, 1]) rope.lineBetween(pan.x + side * (pan.width / 2 - 5) + tremble, pan.y + 2, (home + far) / 2 + side * 8, pan.y - HANGER.ropePx);
    }
  });
}

const FAN = { slow: 0.05, fast: 1.1 } as const;

/** Aspa detenida. Al girar abre su compuerta, para siempre. */
function addTurbine(game: GameScene, { id, x, y, gate: [column, floor] }: TriggerDef): void {
  const fan = game.add.image(x * TILE, y * TILE, ATLAS, 'prop/fan').setDepth(DEPTH.prop + 3);
  const gate = addGate(game, column, floor);
  let pace: number = state.has(id) ? FAN.fast / 3 : FAN.slow;
  if (state.has(id)) gate.open();
  else game.eco?.conductors.push({ x: fan.x, y: fan.y, chip: 'wind', ready: () => state.can('wind') && !state.has(id), energize: () => {
    state.set(id);
    state.keep();
    pace = FAN.fast;
    audio.sfx('gust');
    game.fx.gust(game.player.x, game.player.y - 24, Math.sign(fan.x - game.player.x) || 1);
    game.time.delayedCall(500, () => gate.open());
  } });
  listen(game, 'update', () => {
    fan.angle += pace * game.game.loop.delta;
    if (pace > FAN.fast / 3) pace -= game.game.loop.delta / 6000;
  });
}

const ROPE = { w: 12, h: 56 } as const;

/** Soga tensa que sostiene una compuerta. Solo la corta el Disco. */
function addRope(game: GameScene, { id, x, y, gate: [column, floor] }: TriggerDef): void {
  const gate = addGate(game, column, floor);
  if (state.has(id)) return gate.open();
  const rope: Phaser.GameObjects.Image = game.add.image(x * TILE, y * TILE, ATLAS, 'prop/rope').setDepth(DEPTH.prop + 5);
  const target: Hittable = { rect: { x: rope.x - ROPE.w / 2, y: rope.y - ROPE.h / 2, w: ROPE.w, h: ROPE.h }, onHit: (_charged, blow) => {
    if (blow !== 'cut') return audio.sfx('clank');
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    state.set(id);
    state.keep();
    game.fx.spark(rope.x, rope.y);
    audio.sfx('slashHeavy');
    // Cae y se queda en el suelo.
    game.tweens.add({ targets: rope, y: floor * TILE - 6, angle: 84, duration: 460, ease: 'Bounce.out' });
    gate.open();
  } };
  game.combat.hittables.push(target);
}
