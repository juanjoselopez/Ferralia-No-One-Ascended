/** Huidas: lo que persigue a Rook (una avalancha, el fuego, el agua que sube) cobra caro alcanzarlo. Toda huida nueva usa `overrun`. */
import type { Element } from '../config/ailments';
import { state } from '../core/state';
import type { Player } from '../entities/player';

/** Parte de la vida total que quita cada alcance: con dos, hay que empezar de nuevo. */
const TOLL = 0.5;

/** Lo que quita un alcance con la vida que Rook tiene hoy. Medio corazón no existe: se redondea hacia arriba. */
export const pursuitToll = (): number => Math.ceil(state.data.maxHp * TOLL);

/** Algo de lo que se huye alcanza a Rook. No se puede devolver con la llave. Dice si de verdad le pegó. */
export const overrun = (player: Player, fromX: number, element?: Element): boolean => player.hurt(pursuitToll(), fromX, false, element);
