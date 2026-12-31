/**
 * Niveles 2 y 3: el rival vive a otra velocidad. Camina, salta, avisa y descansa más rápido, así que ataca más seguido.
 * Su vida es la misma en los tres.
 */
import type * as Phaser from 'phaser';
import type { Enemy } from '../entities/enemy';
import { rush } from './run';

/** Reloj y movimiento de cada nivel, y cuánto más se apuran las esperas entre un ataque y otro. */
const PACE = [1, 1.14, 1.28] as const;
const HASTE = [1, 1.2, 1.45] as const;

export const pace = (): number => (rush.on ? PACE[rush.level - 1] ?? 1 : 1);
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

/** Todo lo que se mueve con el cuerpo de un rival, como la cubierta de la Draga, va a su mismo ritmo. */
export function hasten(body: Phaser.Physics.Arcade.Body): void {
  const speed = pace();
  if (speed === 1) return;
  const { update } = body;
  body.update = (delta: number) => update.call(body, delta * speed);
}

/** Pone a un enemigo al nivel del combate. Fuera del boss rush no hace nada. */
export function sharpen(enemy: Enemy): void {
  if (!rush.on) return;
  const speed = pace();
  if (speed !== 1) {
    const { tick } = enemy;
    enemy.tick = (dt: number) => tick.call(enemy, dt * speed);
    enemy.anims.timeScale = speed;
    hasten(enemy.body);
  }
  if (!enemy.scripted) return;
  const { takeHit } = enemy;
  const life = (enemy as Partial<{ maxHp: number }>).maxHp ?? enemy.hp;
  const worth = yieldOf(life) * (rush.rival?.frail ?? 1);
  enemy.takeHit = (hit) => takeHit.call(enemy, { ...hit, damage: hit.damage * worth });
}
