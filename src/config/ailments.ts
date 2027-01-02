/**
 * Estados que dejan los golpes y los lugares. Todos funcionan igual: se juntan de a uno, con una pausa entre uno y otro;
 * al completarse hacen efecto un tiempo, y después hay un descanso en que no se puede volver a juntar.
 */
import type { EnemyKind } from '../core/types';

export const AILMENTS = ['burn', 'poison', 'wet', 'fear', 'daze', 'cramp', 'ballast'] as const;
export type Ailment = (typeof AILMENTS)[number];

/** Con qué se hizo daño: decide qué estado se junta. */
export type Element = 'fire' | 'poison' | 'water' | 'fear' | 'noise' | 'shock' | 'rivet';

export const AILMENT_OF: Record<Element, Ailment> = { fire: 'burn', poison: 'poison', water: 'wet', fear: 'fear', noise: 'daze', shock: 'cramp', rivet: 'ballast' };

interface AilmentRule {
  /** Cuántos hay que juntar. */
  stacks: number;
  /** Pausa antes de poder sumar otro. */
  gapMs: number;
  /** Sin nuevos, cada cuánto se pierde uno. */
  fadeMs: number;
  /** Duración del efecto. */
  lastMs: number;
  /** Descanso después del efecto. */
  immuneMs: number;
  /** Cada cuánto quita vida, cuántas veces y hasta dónde puede bajarla. */
  bite?: { everyMs: number; times: number; floor: number };
  /** Color con que se anuncia cada uno que se suma. Claro, porque va sobre un borde oscuro. */
  color: number;
}

export const AILMENT_RULES: Record<Ailment, AilmentRule> = {
  /** Rápida, pero nunca acaba con Rook. */
  burn: { color: 0xff9a4a, stacks: 3, gapMs: 900, fadeMs: 6500, lastMs: 5400, immuneMs: 6000, bite: { everyMs: 1700, times: 3, floor: 1 } },
  /** Lento y con menos mordidas, pero sí puede ser el final. */
  poison: { color: 0xa8f060, stacks: 3, gapMs: 900, fadeMs: 9000, lastMs: 11_500, immuneMs: 7000, bite: { everyMs: 5400, times: 2, floor: 0 } },
  /** El golpe siguiente quita uno más. */
  wet: { color: 0x7ad0ff, stacks: 3, gapMs: 2200, fadeMs: 6000, lastMs: 9000, immuneMs: 8000 },
  /** El golpe siguiente manda a volar. */
  fear: { color: 0xc8a0f8, stacks: 5, gapMs: 3600, fadeMs: 1500, lastMs: 14_000, immuneMs: 9000 },
  /** Se cruzan izquierda y derecha, igual que con las esporas. */
  daze: { color: 0xffe070, stacks: 4, gapMs: 900, fadeMs: 5000, lastMs: 2400, immuneMs: 8000 },
  /** El cuerpo se traba un instante. La ropa mojada lo adelanta. */
  cramp: { color: 0xfff4a0, stacks: 3, gapMs: 900, fadeMs: 5200, lastMs: 700, immuneMs: 6000 },
  /** Remaches encima: Rook pesa. Salta menos y cae más rápido, pero nada lo mueve de donde está. */
  ballast: { color: 0xd0d4e0, stacks: 3, gapMs: 260, fadeMs: 6500, lastMs: 6500, immuneMs: 5000 },
};

/** Lo que el golpe de más quita con la ropa mojada, y el envión de quien está asustado. */
export const WET_DAMAGE = 1;
export const PANIC = { x: 330, y: -310, lockMs: 620 } as const;
/** En una cueva donde algo se ve, el miedo se junta a esta parte de la velocidad. */
export const DIM_FEAR = 0.45;
/** Hasta qué distancia aturde un ruido ajeno, como parte de lo que alcanza. */
export const LOUD = 0.8;

/** Lo que deja el contacto con cada enemigo. Los jefes lo dicen en su propia clase. */
export const ELEMENT_OF: Partial<Record<EnemyKind, Element>> = {
  torch: 'fire', burner: 'fire', slag: 'fire', welder: 'fire', bellows: 'fire', helio: 'fire', mirrorer: 'fire', walker: 'fire',
  blob: 'poison', crawler: 'poison', vial: 'poison', twin: 'poison', reagent: 'poison', scorpion: 'poison', lamprey: 'poison', bramble: 'poison',
  eel: 'water', jelly: 'water', suit: 'water', turtle: 'water', net: 'water',
  absent: 'fear', dropper: 'fear', queue: 'fear', dangler: 'fear',
  echobat: 'noise', listener: 'noise',
  rodman: 'shock', polar: 'shock', jumper: 'shock', shifter: 'shock', spool: 'shock',
  riveter: 'rivet', barnacle: 'water',
  swan: 'water', cooker: 'fire', gilded: 'shock',
};
