/** Números de la Central Jaula de Tormentas: el pulso, los rayos, los cables, los imanes y lo que Rook aprende ahí. */

/** Ritmo de la corriente si la sala no dice otro: cuánto dura el ciclo, qué parte está encendida, cuánto antes avisa y cuánto más sostiene un peldaño. */
export const PULSE = { ms: 3400, on: 0.56, warnMs: 480, lateMs: 260 } as const;
/** Arco eléctrico entre dos bornes: medio ancho que quema y cuánto empuja. */
export const ARC_LINE = { halfPx: 7, push: 150, lift: -130 } as const;

/** Rayos: cuánto avisan, hasta dónde los atrae un pararrayos levantado, a quién alcanzan y lo que duran a la vista. */
export const BOLT = { warnMs: 950, rodPx: 250, radius: 17, damage: 7, showMs: 260, leadS: 0.35, flashMs: 1150, dimLevel: 0.12 } as const;

/** Cables: cuán cerca hay que pasar la mano, cuánto acelera la bajada y hasta dónde, y cuánto tarda en poder agarrarse de nuevo. */
export const CABLE = { handPx: 40, gripPx: 11, accel: 300, minSpeed: 90, maxSpeed: 310, againMs: 260, hop: 300, sagPx: 0 } as const;

/** Imanes: hasta dónde llega si la sala no dice otra cosa, velocidad a la que levanta o arrastra y cuánto pega al suelo. */
export const MAGNET = { lift: 190, hold: 26, pull: 260, side: 175, heavy: 0.62, dropMs: 420 } as const;

/** Reparto de la Subestación: lo que tarda en saltar una llave de más. */
export const FEED = { tripMs: 1500, againMs: 450 } as const;

/** Impulso de fase: lo que hiere a quien atraviesa y cuánto lo deja quieto. */
export const PHASE = { damage: 3, stunMs: 900 } as const;
/** Chip de Tormenta: daño del rayo, a cuántos más alcanza y desde qué distancia; y lo lejos que salta entre nodos. */
export const STORM_CHIP = { damage: 4, others: 2, reachPx: 92, stunMs: 1300 } as const;
/** Cadena de arco: a cuántos salta el Disparo cargado, qué tan lejos y cuánto hiere. */
export const CHAIN = { jumps: 2, reachPx: 140, damage: 4, stunMs: 700, stepMs: 70 } as const;
/** Técnicas del capítulo. */
export const GROUND = { jumps: 2, damage: 3 } as const;
export const DISCHARGE = { damage: 6, radius: 30, delayMs: 160 } as const;
export const REBOUND = { extra: 2 } as const;
export const DYNAMO = { stunMs: 620 } as const;

/** Calambre: cuánto queda duro Rook, y cuántos hacen falta con la ropa mojada. */
export const CRAMP = { lockMs: 560, wetStacks: 2 } as const;
