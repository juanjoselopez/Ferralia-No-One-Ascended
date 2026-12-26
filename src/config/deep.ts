/** Números del Archivo Hundido: nado, luz que aparta el agua y corrientes. Distancias en px, velocidades en px por segundo y tiempos en ms. */

export const SWIM = {
  speed: 138,
  accel: 760,
  /** Quieto, baja apenas. */
  drift: 9,
  /** Brazada: el salto de quien nada. */
  kick: 236,
  kickMs: 430,
  /** Aletas: el Impulso de quien nada, hacia donde apunta. */
  dash: 372,
  dashMs: 250,
  dashRestMs: 520,
  ramDamage: 6,
  /** Dónde se mira si Rook está mojado, medido desde los pies. */
  chestPx: 20,
  /** Con el que sale del agua hacia arriba no pierde lo que traía. */
  leapPx: 60,
} as const;

/** La luz de los Hacedores aparta el agua. */
export const GLOBE = {
  openMs: 520,
  closeMs: 360,
  /** La luz llega más lejos que el aire. */
  glow: 1.75,
  /** Aviso antes de apagarse sola. */
  warnMs: 1400,
} as const;

/** Boya encendida: se corre de un golpe y se rema de pie. */
export const BUOY = { speed: 210, drag: 110, restMs: 260, deckPx: 34, tallPx: 22 } as const;

/** Túnel seco del Foco: empieza un poco adelante de Eco, para no dejar a Rook sin agua. */
export const DRYLIGHT = { fromPx: 44, reachPx: 168, longPx: 226 } as const;

/** Bultos huecos: suben en el agua y caen en la luz. */
export const CASK = { rise: 74, gravity: 720, most: 420, size: 30, breakPx: 44, damage: 10, shove: 92, drag: 70 } as const;

/** Torre de altavoces: la onda crece y empuja lo que está en el agua. */
export const SIREN = { fromPx: 16, reachPx: 168, speed: 250, warnMs: 620, push: 300, edgePx: 16, muteHits: 3 } as const;

/** ▴ y salto: sube girando. */
export const SPIRAL = { speed: 432, ms: 330, hitEveryMs: 85, damage: 3, restMs: 520, halfPx: 19, abovePx: 18 } as const;

/** Cañón Hacedor: una carga por Faro. */
export const CANNON = { holdMs: 820, damage: 70, reachPx: 720, halfPx: 13, recoil: 210, lightMs: 700 } as const;
