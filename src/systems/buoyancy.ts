/** Flotar en agua limpia. Es la misma cuenta para Rook y para Miri: antes Rook flotaba y ella caminaba por el fondo. */
import { WATER } from '../config/physics';
import { approach, type Actor } from '../entities/actor';

/** Empuja al cuerpo hasta que la cabeza queda fuera y los pies a `WATER.floatPx` de la superficie. */
export function buoy(actor: Actor, surface: number, dt: number): void {
  const { body } = actor;
  body.setAllowGravity(false);
  // Al saltar, el agua no frena la subida.
  if (body.velocity.y < -WATER.rise) return;
  const goal = Math.max(-WATER.rise, Math.min(WATER.sink, (WATER.floatPx - (actor.y - surface)) * WATER.lift));
  body.setVelocityY(approach(body.velocity.y, goal, (WATER.accel * dt) / 1000));
}
