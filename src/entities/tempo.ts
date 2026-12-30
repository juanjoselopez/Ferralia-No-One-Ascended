/**
 * Ritmo de las peleas. Mientras un enemigo espera, camina o avisa, su reloj corre más rápido que el del juego:
 * ataca más seguido sin que cada golpe sea más difícil de leer. El modo asistido usa el ritmo original.
 */
import { TEMPO } from '../config/physics';
import { settings } from '../core/state';

const WAITING = /\/(idle|afk|walk|run|hide|watch|hover|fly|stand)$/;
const WARNING = /\/(warn|wind|raise|throw|spit|aim|ready|listen)$/;

/** Cuánto se acelera el reloj según lo que se ve hacer. */
export function tempo(animation: string | undefined): number {
  if (settings.assist || !animation) return 1;
  return WAITING.test(animation) ? TEMPO.wait : WARNING.test(animation) ? TEMPO.warn : 1;
}
