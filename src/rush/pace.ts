/**
 * Niveles 2 y 3: el rival vive a otra velocidad. Camina, salta, avisa y descansa más rápido, así que ataca más seguido.
 * Su vida es la misma en los tres. El modo difícil de la historia usa lo mismo, con su propio ritmo.
 */
import type * as Phaser from 'phaser';
import { state } from '../core/state';
import type { Enemy } from '../entities/enemy';
import { HARD, hard } from '../entities/hard';
import { rush } from './run';

/** Reloj y movimiento de cada nivel, y cuánto más se apuran las esperas entre un ataque y otro. */
const PACE = [1, 1.14, 1.28] as const;
const HASTE = [1, 1.2, 1.45] as const;

export const pace = (): number => (rush.on ? PACE[rush.level - 1] ?? 1 : hard() ? HARD.pace : 1);
export const spam = (): number => HASTE[rush.level - 1] ?? 1;

/**
 * La historia sube la vida de los jefes al ritmo en que crece Rook. Aquí cualquiera puede ser el primero,
 * así que los golpes rinden más contra quien tiene más vida, y menos contra quien tiene poca: un combate dura parecido con todos.
 */
const EVEN = { base: 36, share: 0.32, most: 210 } as const;
const yieldOf = (hp: number): number => {
  const life = Math.min(EVEN.most, hp);
  return life / (EVEN.base + life * EVEN.share);
};

/** El cuerpo de un rival va al mismo ritmo que su reloj. */
function hasten(body: Phaser.Physics.Arcade.Body, speed: number): void {
  const { update } = body;
  body.update = (delta: number) => update.call(body, delta * speed);
}

/** Pone a un enemigo al nivel del combate. En la historia, solo el modo difícil lo cambia. */
export function sharpen(enemy: Enemy): void {
  // Con Miri no se pelea, y hay relojes que son parte de un acertijo: esos quedan como estaban.
  const speed = !rush.on && (state.guest || enemy.timed) ? 1 : pace();
  if (speed !== 1) {
    const { tick } = enemy;
    enemy.tick = (dt: number) => tick.call(enemy, dt * speed);
    enemy.anims.timeScale = speed;
    for (const body of [enemy.body, ...enemy.towed]) hasten(body, speed);
  }
  if (!rush.on || !enemy.scripted) return;
  const { takeHit } = enemy;
  const life = (enemy as Partial<{ maxHp: number }>).maxHp ?? enemy.hp;
  const worth = yieldOf(life) * (rush.rival?.frail ?? 1);
  enemy.takeHit = (hit) => takeHit.call(enemy, { ...hit, damage: hit.damage * worth });
}
