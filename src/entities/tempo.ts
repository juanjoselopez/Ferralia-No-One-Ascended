/**
 * Ritmo de las peleas. Mientras un enemigo espera, camina o avisa, su reloj corre más rápido que el del juego:
 * ataca más seguido sin que cada golpe sea más difícil de leer. El modo asistido usa el ritmo original.
 */
import { TEMPO } from '../config/physics';
import { settings } from '../core/state';
import { rush } from '../rush/run';
import { HARD, hard } from './hard';

const WAITING = /\/(idle|afk|walk|run|hide|watch|hover|fly|stand)$/;
const WARNING = /\/(warn|wind|raise|throw|spit|aim|ready|listen)$/;

/** Cuánto se acelera el reloj según lo que se ve hacer. */
export function tempo(animation: string | undefined): number {
  if (settings.assist || !animation) return 1;
  // El boss rush ya apura las esperas a su manera.
  if (WAITING.test(animation)) return TEMPO.wait * (hard() && !rush.on ? HARD.wait : 1);
  return WARNING.test(animation) ? TEMPO.warn : 1;
}
