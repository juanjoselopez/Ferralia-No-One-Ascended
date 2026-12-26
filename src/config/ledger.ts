/** Números del capítulo 10: tiza, cadenas, bultos y balanzas. Distancias en px y tiempos en ms. */

/** Marca de tiza: apaga un poder por un rato. */
export const EMBARGO = { ms: 9000, theftMs: 20000, most: 3 } as const;

/** La cadena que quedó en las muñecas. */
export const SHACKLE = {
  /** Hasta dónde llega hacia adelante, y cuánto puede variar en altura. */
  reachPx: 200,
  reachUpPx: 128,
  reachDownPx: 84,
  /** Con el Canje, sostener la orden cambia de lugar en vez de tirar. */
  holdMs: 240,
  pullSpeed: 215,
  /** Lo que duele un tirón a quien no se deja mover. */
  damage: 3,
  tugMs: 420,
} as const;

/** Cambiar de lugar con lo que se marcó. */
export const SWAP = { stunMs: 1300, shieldMs: 260, restMs: 320, damage: 2 } as const;

/** Bultos: dos baldosas de lado. Pesan lo mismo que Rook. */
export const PARCEL = { size: 32, weight: 1, stopPx: 30, floatPx: 16 } as const;

/** Balanza: cuánto tarda en darse por buena una cuenta que cuadra. */
export const SCALE = { settleMs: 750, speed: 90, plateW: 4 } as const;

/** Golpe con la cadena: lo que conserva del daño de la Llave. */
export const CHAIN_FIST = 0.6;
