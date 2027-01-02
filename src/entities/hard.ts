/**
 * Modo difícil. Se elige al empezar la historia, y en el boss rush lo usan los rivales de nivel 3.
 * No cambia la vida de nadie ni lo que quita cada golpe: los enemigos se mueven y atacan más seguido,
 * no se les puede disparar sin pausa (de cerca sí: pelear pegado es el riesgo que se premia), y cada jefe que cierra un capítulo tiene un ataque final.
 */
import { state } from '../core/state';
import { rush, TOP_LEVEL } from '../rush/run';

/** `pace` es el reloj y el cuerpo; `wait`, cuánto más se apuran las esperas entre ataques; `barrierMs`, lo que tarda en entrarles otro disparo. */
export const HARD = { pace: 1.12, wait: 1.25, barrierMs: 300 } as const;

/** Lo que se suma a cualquier jefe: cuánto más rápido espera, avisa y se recupera cuando queda abierto. */
export const HARD_BOSS = { wait: 1.2, warn: 1.12, open: 1.3 } as const;

export const hard = (): boolean => (rush.on ? rush.level === TOP_LEVEL : state.data.hard === true);

/** Un valor para cada modo: el segundo, solo en Difícil. */
export const tougher = <T>(normal: T, tough: T): T => (hard() ? tough : normal);
