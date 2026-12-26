/** Lo que pesa y viene hacia Rook: remaches, balas de torreta, chapas del techo y barriles. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { TURRET } from '../config/hull';
import { GRAVITY } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps } from '../core/types';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import type { Source } from './hazards';
import { around } from './hazards';

/** Remache al rojo: poco daño, pero se queda encima. */
export function rivet(game: GameScene, x: number, y: number, vx: number, vy: number): void {
  const { hazards } = game.combat;
  const sprite = game.add.sprite(x, y, ATLAS, 'fx/rivet/0').setDepth(DEPTH.fx).setRotation(Math.atan2(vy, vx));
  const source: Source = { element: 'rivet', might: 1 };
  let left = 2200;
  hazards.list.push({ sprite, heavy: true, tick: (dt) => {
    left -= dt;
    sprite.x += (vx * dt) / 1000;
    sprite.y += (vy * dt) / 1000;
    if (hazards.strike(around(sprite.x, sprite.y, 5), sprite.x - vx, source)) return false;
    if (left > 0 && !game.room.isSolid(sprite.x, sprite.y)) return true;
    game.fx.spark(sprite.x, sprite.y);
    return false;
  } });
}

export interface Shell {
  x: number;
  y: number;
  /** Hacia dónde, en radianes. */
  angle: number;
  speed?: number;
  might?: number;
  /** Quien la disparó no se hiere a sí mismo. */
  from?: unknown;
  /** Lo que hiere a los enemigos. */
  damage?: number;
  /** Avisa a quién le dio. */
  onHit?: (enemy: Enemy) => void;
}

/** Bala de cañón: va derecho, abre mamparos y no distingue a los suyos. */
export function fireShell(game: GameScene, { x, y, angle, speed = TURRET.speed, might = 1, from, damage = TURRET.damage, onHit }: Shell): void {
  const { combat } = game;
  const [vx, vy] = [Math.cos(angle) * speed, Math.sin(angle) * speed];
  const sprite = game.add.sprite(x, y, ATLAS, 'fx/shell/0').setDepth(DEPTH.fx).setRotation(angle);
  const flash = game.add.sprite(x, y, ATLAS, 'fx/muzzle/0').setOrigin(0.1, 0.5).setRotation(angle).setDepth(DEPTH.fx + 1).play('fx/muzzle');
  game.time.delayedCall(130, () => flash.destroy());
  audio.sfx('boom');
  game.fx.shake(2.5, 90);
  const struck = new Set<unknown>([from]);
  let far = 0;
  combat.hazards.list.push({ sprite, heavy: true, tick: (dt) => {
    sprite.x += (vx * dt) / 1000;
    sprite.y += (vy * dt) / 1000;
    far += (speed * dt) / 1000;
    const box = { x: sprite.x - 12, y: sprite.y - 7, w: 24, h: 14 };
    combat.hazards.strike(box, sprite.x - vx, { might });
    for (const enemy of [...combat.enemies]) {
      if (!enemy.active || struck.has(enemy) || !overlaps(box, enemy.hitbox())) continue;
      struck.add(enemy);
      enemy.takeHit({ damage, x: sprite.x - Math.sign(vx) * 14, y: sprite.y, kind: 'shot', heavy: true, charged: true });
      onHit?.(enemy);
      game.fx.boom(sprite.x, sprite.y, 0.9);
    }
    for (const target of [...combat.hittables]) {
      if (struck.has(target) || !overlaps(box, target.rect)) continue;
      struck.add(target);
      target.onHit(true, 'shell');
    }
    const stopped = game.room.isSolid(sprite.x, sprite.y);
    if (!stopped && far < TURRET.reachPx * 2 && sprite.x > -20 && sprite.x < game.room.widthPx + 20) return true;
    if (stopped) {
      game.fx.boom(sprite.x, sprite.y, 1.1);
      audio.sfx('clank');
    }
    return false;
  } });
}

const SLAB = { halfPx: 44, thickPx: 20, warnMs: 700, lieMs: 1500 } as const;

export interface Slab {
  x: number;
  /** De dónde cae, en px. */
  top: number;
  warnMs?: number;
  /** Cuánto queda tirada en el suelo: ahí sirve de escalón. */
  lieMs?: number;
  might?: number;
  onLand?: (x: number, y: number) => void;
}

/** Chapa que se suelta del techo: avisa con una sombra, aplasta a quien esté y queda un rato en el suelo. */
export function dropSlab(game: GameScene, { x, top, warnMs = SLAB.warnMs, lieMs = SLAB.lieMs, might = 1, onLand }: Slab): void {
  const { combat } = game;
  const floor = game.room.floorBelow(x, top + TILE);
  const kind = Math.floor(Math.random() * 3);
  const sprite = game.add.sprite(x, top, ATLAS, `fx/slab/${kind}`).setDepth(DEPTH.fx);
  const shadow = game.add.ellipse(x, floor - 1, SLAB.halfPx * 1.6, 6, 0x0c0818, 0.35).setDepth(DEPTH.fx - 1);
  audio.sfx('creak');
  let [clock, vy, lying] = [warnMs, 0, 0];
  const crushed = new Set<Enemy>();
  combat.hazards.list.push({ sprite, extra: shadow, heavy: true, tick: (dt) => {
    clock -= dt;
    if (clock > 0) {
      sprite.setX(x + (Math.floor(clock / 45) % 2 ? 1.5 : -1.5));
      shadow.setScale(1 + (1 - clock / warnMs) * 0.5, 1);
      return true;
    }
    if (lying > 0) {
      lying -= dt;
      sprite.setAlpha(lying < 400 ? lying / 400 : 1);
      return lying > 0;
    }
    vy += GRAVITY * (dt / 1000);
    sprite.y += (vy * dt) / 1000;
    const box = { x: x - SLAB.halfPx, y: sprite.y - SLAB.thickPx / 2, w: SLAB.halfPx * 2, h: SLAB.thickPx };
    combat.hazards.strike(box, x, { might });
    for (const enemy of [...combat.enemies]) {
      if (!enemy.active || crushed.has(enemy) || !overlaps(box, enemy.hitbox())) continue;
      crushed.add(enemy);
      enemy.takeHit({ damage: TURRET.damage, x, y: sprite.y, kind: 'shot', heavy: true, rubble: true });
    }
    if (sprite.y < floor - SLAB.thickPx / 2) return true;
    sprite.setY(floor - SLAB.thickPx / 2 + 3);
    game.fx.shake(6, 180);
    for (const d of [-1, 0, 1]) game.fx.puff(x + d * 30, floor - 5, 1);
    audio.sfx('rubble');
    onLand?.(x, floor);
    lying = lieMs;
    return true;
  } });
}

/** Barril que rueda por el suelo hasta chocar. Se salta, o se lo devuelve. */
export function barrel(game: GameScene, x: number, y: number, speed: number, might = 1): Phaser.GameObjects.Sprite {
  const { combat, room } = game;
  const sprite = game.add.sprite(x, y - 15, ATLAS, 'fx/barrel/0').setDepth(DEPTH.fx).play('fx/barrel');
  let vy = 0;
  combat.hazards.list.push({ sprite, heavy: true, tick: (dt) => {
    sprite.x += (speed * dt) / 1000;
    vy += GRAVITY * (dt / 1000);
    sprite.y += (vy * dt) / 1000;
    const floor = room.supportBelow(sprite.x, sprite.y - 4);
    if (sprite.y > floor - 13) [sprite.y, vy] = [floor - 13, 0];
    combat.hazards.strike(around(sprite.x, sprite.y, 11), sprite.x - speed, { might });
    if (!room.isSolid(sprite.x + Math.sign(speed) * 14, sprite.y - 4) && sprite.y < room.heightPx + 30) return true;
    game.fx.puff(sprite.x, sprite.y, 1.2);
    audio.sfx('hit');
    return false;
  } });
  return sprite;
}
