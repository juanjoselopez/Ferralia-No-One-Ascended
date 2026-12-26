/** Números del Astillero Coraza: la carrera, el Riel, las grúas, las torretas, la marejada y el peso. */

/**
 * Carrera límite: cuánto tarda en llegar al tope, cuánto de eso regala un Impulso, la velocidad final y cada cuánto deja estela.
 * La embestida hiere más cuanto más larga fue la carrera.
 */
export const SPRINT = { fullMs: 850, dashMs: 420, speed: 268, ghostMs: 55, skimPx: 9, vaultPx: 14 } as const;
export const RAM = { damage: 4, most: 12, perSecond: 4, reachPx: 26, high: 36, hopX: 130, hopY: 170, graceMs: 320, stopMs: 40 } as const;

/** Riel temblor: recarga, daño, alto del rayo, cuánto muro atraviesa, y el empujón de vuelta en el suelo y en el aire. */
export const RAIL = { ms: 1500, quickMs: 1000, damage: 11, halfPx: 9, wallPx: 56, stepPx: 6, showMs: 280, slide: 150, kickX: 330, kickY: 150, moreX: 90, pairMs: 260 } as const;
/** «Temblor»: a qué distancia del rayo aturde a los que pisan, cuánto y cuánto hiere. */
export const TREMOR = { belowPx: 76, stunMs: 1100, damage: 2, gapPx: 46 } as const;
/** «Vuelta»: lo que tarda en volver y qué parte del daño conserva. */
export const BACKSHOT = { ms: 260, factor: 0.5 } as const;

/** Técnicas de las otras armas. */
export const LEVER = { damage: 9, speed: 380 } as const;
export const HARPOON = { speed: 330, gapPx: 40 } as const;
export const ANCHOR = { speed: 1.7, damage: 5, radius: 62 } as const;
export const RECOIL = { x: 260, y: 130 } as const;
export const PROPELLER = { factor: 1.7 } as const;

/** Lastre: parte del salto que queda, y cuánto más tira el suelo. */
export const BALLAST = { jump: 0.72, fall: 1.45, glide: 2.2 } as const;

/** Lo que Rook conserva de la velocidad de lo que pisaba al saltar, y hasta cuánto suma con la suya. */
export const CARRY = { factor: 1.15, graceMs: 130, most: 330 } as const;

/** Contenedor que se hamaca: en cuánto se mide su velocidad y con cuánta fuerza vuelve a su recorrido. */
export const SWAY = { probeMs: 8, pull: 9 } as const;

/** Grúas: velocidad de subida y de viaje, y lo que tarda en arrancar: alcanza para correr y subirse a la carga. */
export const CRANE = { lift: 150, travel: 170, warnMs: 800 } as const;

/** Torretas: aviso, velocidad de la bala, daño a los demás y cuánto queda trabada la que recibe un tiro. */
export const TURRET = { ms: 3600, warnMs: 850, speed: 440, damage: 9, jamMs: 5200, muzzlePx: 27, reachPx: 720, spinMs: 220, holdMs: 260 } as const;

/** Suelo podrido: lo que tarda en ceder y en volver. */
export const LOOSE = { crackMs: 130, backMs: 2400 } as const;

/** Marejada: duración de cada parte y cuánto empuja al entrar y al salir. */
export const SURGE = { warnMs: 900, inMs: 1100, holdMs: 700, outMs: 1500, pushIn: 120, pushOut: 150, wetMs: 900 } as const;
