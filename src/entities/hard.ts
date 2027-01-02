/**
 * Modo difícil. Se elige al empezar la historia, y en el boss rush lo usan los rivales de nivel 3.
 * No cambia la vida de nadie ni lo que quita cada golpe: los enemigos se mueven y atacan más seguido,
 * no se les puede disparar sin pausa (de cerca sí: pelear pegado es el riesgo que se premia), y cada jefe que cierra un capítulo tiene un ataque final.
 */
import { state } from '../core/state';
import { rush, TOP_LEVEL } from '../rush/run';

/** `pace` es el reloj y el cuerpo; `wait`, cuánto más se apuran las esperas entre ataques; `barrierMs`, lo que tarda en entrarles otro disparo. */
export const HARD = { pace: 1.12, wait: 1.25, barrierMs: 300 } as const;

export const hard = (): boolean => (rush.on ? rush.level === TOP_LEVEL : state.data.hard === true);
