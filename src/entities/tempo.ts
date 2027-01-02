/**
 * Ritmo de las peleas. Mientras un enemigo espera, camina o avisa, su reloj corre más rápido que el del juego:
 * ataca más seguido sin que cada golpe sea más difícil de leer. El modo asistido usa el ritmo original.
 */
import { TEMPO } from '../config/physics';
import { settings } from '../core/state';
import { rush } from '../rush/run';
import { HARD, hard, HARD_BOSS } from './hard';

const WAITING = /\/(idle|afk|walk|run|hide|watch|hover|fly|stand)$/;
const WARNING = /\/(warn|wind|raise|throw|spit|aim|ready|listen)$/;

/** Poses de quien quedó abierto: es cuando se le pega. */
const OPEN = /\/(tired|lost|jam|open)$/;

/** Cuánto se acelera el reloj según lo que se ve hacer. */
export function tempo(animation: string | undefined): number {
  if (settings.assist || !animation) return 1;
  // El boss rush ya apura las esperas a su manera.
  if (WAITING.test(animation)) return TEMPO.wait * (hard() && !rush.on ? HARD.wait : 1);
  return WARNING.test(animation) ? TEMPO.warn : 1;
}

/** Modo difícil de la historia: lo que se apura además un jefe. El boss rush ya tiene su propio ritmo por nivel. */
export function pressure(animation: string | undefined): number {
  if (!animation || settings.assist || rush.on || !hard()) return 1;
  return WAITING.test(animation) ? HARD_BOSS.wait : WARNING.test(animation) ? HARD_BOSS.warn : OPEN.test(animation) ? HARD_BOSS.open : 1;
}
