/**
 * Las sierras de Cardo. En Normal salen de a una o dos y rebotan por la sala.
 * En Difícil salen en tandas: algunas ruedan pegadas al suelo, y las que vuelan se clavan en la pared, tiemblan y salen otra vez hacia Rook.
 * Cualquiera de ellas, golpeada con la llave, vuelve a su dueño.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import type { Hittable } from '../../systems/combat';
import { around } from '../../systems/hazards';
import { tougher } from '../hard';
import type { Hit, HitResult } from '../enemy';

/** Una sierra de una tanda: cuándo sale y con qué inclinación. Sin inclinación, rueda por el suelo. */
export interface Toss {
  ms: number;
  slope?: number;
}

export type Volley = readonly Toss[];

/** Las de Normal: una, o dos a la vez. */
export const EASY: Record<'one' | 'two', Volley> = {
  one: [{ ms: 0, slope: -0.55 }],
  two: [{ ms: 0, slope: -0.55 }, { ms: 0, slope: -1.1 }],
};
/** Las de Difícil: el abanico ocupa el aire; la tijera obliga a saltar y cae por donde se salta. */
export const TOUGH: readonly Volley[] = [
  [{ ms: 0, slope: -0.3 }, { ms: 260, slope: -0.85 }, { ms: 520, slope: -1.7 }],
  [{ ms: 0 }, { ms: 420, slope: -1.1 }, { ms: 1000 }],
];

const SAW = { ms: 5200, backSpeed: 340, damage: 8, scale: 1.4, tint: 0xe0b0ff } as const;
/** Velocidad en vuelo, y cuántas veces vuelve a apuntar. */
const FLY = { speed: 172, aims: 0 } as const;
const FLY_HARD = { speed: 196, aims: 2 } as const;
/** Clavada en la pared: cuánto dura y cuánto tiembla (parte de su tamaño) antes de salir, y el color con que avisa. */
const STUCK = { ms: 420, shake: 0.08, tint: 0xff7a5a } as const;
const ROLL = { speed: 205, highPx: 12 } as const;
/** Por dónde andan, en px: las paredes y el techo. */
const ROOM = { left: 1.8 * TILE, right: 38.2 * TILE, top: 3 * TILE } as const;
/** Pecho de Rook: hacia ahí apuntan. */
const CHEST_PX = 22;

/** Lo que las sierras necesitan saber de quien las tira. */
export interface Thrower {
  readonly x: number;
  readonly y: number;
  readonly active: boolean;
  takeHit(hit: Hit): HitResult;
  /** Le devolvieron una. */
  onReturn(): void;
}

export class Saws {
  /** Cuántas andan sueltas. */
  loose = 0;

  constructor(private readonly game: GameScene, private readonly owner: Thrower, private readonly floor: number) {}

  /** Suelta una hacia `way`. */
  toss(way: number, { slope }: Toss): void {
    const { game, owner, floor } = this;
    const fly = tougher<{ speed: number; aims: number }>(FLY, FLY_HARD);
    const rolls = slope === undefined;
    const ground = floor - ROLL.highPx;
    const sprite = game.add.sprite(owner.x + way * 20, rolls ? ground : owner.y - 46, ATLAS, 'fx/sawdisc/0').setDepth(DEPTH.fx).play('fx/sawdisc').setScale(SAW.scale).setTint(SAW.tint);
    const norm = Math.hypot(1, slope ?? 0);
    let [vx, vy] = rolls ? [way * ROLL.speed, 0] : [(way / norm) * fly.speed, ((slope ?? 0) / norm) * fly.speed];
    let left: number = SAW.ms;
    let aims = rolls ? 0 : fly.aims;
    let stuck = 0;
    let returned = false;
    const target: Hittable = { rect: around(sprite.x, sprite.y, 14), onHit: () => {
      if (returned) return;
      returned = true;
      sprite.clearTint();
      audio.sfx('clank');
      game.combat.hitStop(70);
    } };
    this.enlist(sprite, target);

    /** Choca: rebota, o se clava y apunta. */
    const bounce = (): void => {
      const before = [vx, vy];
      if (sprite.x < ROOM.left) vx = Math.abs(vx);
      else if (sprite.x > ROOM.right) vx = -Math.abs(vx);
      if (!rolls && sprite.y < ROOM.top) vy = Math.abs(vy);
      else if (!rolls && sprite.y > ground) vy = -Math.abs(vy);
      if (aims <= 0 || (before[0] === vx && before[1] === vy)) return;
      aims--;
      stuck = STUCK.ms;
      sprite.setTint(STUCK.tint);
      audio.sfx('grip');
    };
    /** Sale de la pared hacia donde está Rook ahora. */
    const aim = (): void => {
      const [dx, dy] = [game.player.x - sprite.x, game.player.y - CHEST_PX - sprite.y];
      const far = Math.hypot(dx, dy) || 1;
      [vx, vy] = [(dx / far) * fly.speed, (dy / far) * fly.speed];
      sprite.setTint(SAW.tint).setOrigin(0.5);
    };

    game.combat.hazards.list.push({ sprite, tick: (dt) => {
      left -= dt;
      target.rect = around(sprite.x, sprite.y, 16);
      if (returned && owner.active) {
        const [dx, dy] = [owner.x - sprite.x, owner.y - 30 - sprite.y];
        const far = Math.hypot(dx, dy) || 1;
        sprite.x += ((dx / far) * SAW.backSpeed * dt) / 1000;
        sprite.y += ((dy / far) * SAW.backSpeed * dt) / 1000;
        if (far >= 24) return left > -SAW.ms;
        owner.takeHit({ damage: SAW.damage, x: sprite.x, y: sprite.y, kind: 'shot', heavy: true });
        game.fx.boom(sprite.x, sprite.y, 1);
        owner.onReturn();
        return false;
      }
      game.combat.hazards.strike(around(sprite.x, sprite.y, 10), sprite.x - vx);
      if (stuck > 0) {
        stuck -= dt;
        sprite.setOrigin(0.5 + (Math.random() - 0.5) * STUCK.shake, 0.5);
        if (stuck <= 0) aim();
        return true;
      }
      sprite.x += (vx * dt) / 1000;
      sprite.y += (vy * dt) / 1000;
      bounce();
      return left > 0;
    } });
  }

  private enlist(sprite: Phaser.GameObjects.Sprite, target: Hittable): void {
    const { hittables } = this.game.combat;
    this.loose++;
    hittables.push(target);
    sprite.once('destroy', () => {
      this.loose--;
      if (hittables.includes(target)) hittables.splice(hittables.indexOf(target), 1);
    });
  }
}
