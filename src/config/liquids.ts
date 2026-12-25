/** Los líquidos de Verdín y lo que sale de mezclarlos. Las reglas están en systems/spills.ts y story/brew.ts. */
import type { Liquid } from '../core/types';

export const LIQUIDS: readonly Liquid[] = ['green', 'blue', 'white'];

/** Cuerpo y superficie de cada uno. */
export const LIQUID_TINT: Record<Liquid, { body: number; top: number; mark: number }> = {
  green: { body: 0x5ea83a, top: 0xb8f07a, mark: 0xd8ffa8 },
  blue: { body: 0x3a90c8, top: 0x9ae0ff, mark: 0xc8f0ff },
  white: { body: 0xcfc8b8, top: 0xfffaf0, mark: 0xa89c88 },
};

/** Derrames: cuánto duran, qué tan anchos son y cada cuánto vuelve a tocar el ácido. */
export const SPILL = { ms: 7000, halfPx: 28, mixPx: 52, bubbleMs: 700, stepMs: 6500 } as const;

/** Burbuja: sube sola, aguanta a Rook un rato y revienta. */
export const BUBBLE = { speed: 62, holdMs: 4400, lastMs: 8600, halfPx: 20, everyMs: 2300 } as const;

/** Balsa de espuma: sube, espera, baja y espera. */
export const RAFT = { speed: 58, waitMs: 1300, halfPx: 40, lastMs: 9000 } as const;

/** Nube de verde y azul: avanza pegada al suelo y se deshace. */
export const FUME = { speed: 46, ms: 4600, halfPx: 24, high: 30 } as const;

/** Ácido que sube por la Torre: rapidez, prisa si Rook se aleja, y con cuánta fuerza lo empuja al alcanzarlo. */
export const TIDE = { speed: 25, assist: 16, farPx: 210, hurry: 2.6, burnMs: 900, push: 560 } as const;

/** Lo que tarda en llenarse o vaciarse una pileta. */
export const POOL = { fillMs: 700, drainMs: 500 } as const;

/** Veneno en un enemigo: golpes que lo juntan, duración, cada cuánto quita vida y cuánto. */
export const VENOM = { stacks: 3, memoryMs: 5000, ms: 5200, everyMs: 640, damage: 1 } as const;

/** Sello ácido: cuánto tiempo envenenan los golpes después de tocar ácido. */
export const COAT_MS = 6000;

/** Guardia reflectora: con cuánta fuerza y a qué velocidad vuelve lo que se devuelve. */
export const REFLECT = { damage: 10, boost: 1.7 } as const;

/** Calmante: parte de la velocidad que queda y cada cuánto borra un estado. */
export const CALM = { slow: 0.58, cureMs: 700 } as const;

/** Cuánto hay que estar bajo el agua limpia. */
export const SHOWER = { ms: 450, halfPx: 14 } as const;
