/**
 * Los golpes de cada arma cuerpo a cuerpo: duración, tramo en que hieren (ms), daño, dibujo y zona.
 * La zona es relativa a los pies y mirando a la derecha. `heavy` rompe guardias.
 */
import type { MeleeId, SkillId } from '../data/skills';
import type { Rect } from '../core/types';

export type MoveId = 'first' | 'second' | 'third' | 'up' | 'spin' | 'rise' | 'hammer' | 'thrust';

export interface MoveDef {
  ms: number;
  from: number;
  to: number;
  damage: number;
  heavy?: boolean;
  pose: string;
  arc: string;
  dx: number;
  dy: number;
  box: Rect;
  /** La estela sale con el golpe y no antes: así se siente el peso. */
  late?: boolean;
}

export interface ArmDef {
  moves: Record<MoveId, MoveDef>;
  /** Golpes seguidos en el suelo, y la técnica que pide cada uno. */
  chain: readonly { move: MoveId; needs?: SkillId }[];
  /** Técnicas para girar en el aire y para golpear durante el Impulso. */
  spin?: SkillId;
  dash: SkillId;
  /** Pose de la picada. */
  dive: string;
  /** Prende fuego a lo que toca. */
  fire?: boolean;
}

const HAMMER: MoveDef = { ms: 640, from: 330, to: 420, damage: 9, heavy: true, pose: 'rook/hammer', arc: 'fx/arcmaul', dx: 20, dy: -26, box: { x: 0, y: -52, w: 62, h: 60 }, late: true };

export const ARMS: Record<MeleeId, ArmDef> = {
  wrench: {
    moves: {
      first: { ms: 240, from: 45, to: 150, damage: 2, pose: 'rook/slash', arc: 'fx/arc', dx: 10, dy: -24, box: { x: -4, y: -46, w: 44, h: 46 } },
      second: { ms: 230, from: 40, to: 150, damage: 2, pose: 'rook/slash2', arc: 'fx/arcback', dx: 12, dy: -26, box: { x: -4, y: -52, w: 48, h: 50 } },
      third: { ms: 400, from: 130, to: 260, damage: 4, heavy: true, pose: 'rook/slash3', arc: 'fx/archeavy', dx: 14, dy: -26, box: { x: -8, y: -64, w: 60, h: 64 } },
      up: { ms: 250, from: 45, to: 150, damage: 2, pose: 'rook/upslash', arc: 'fx/arcup', dx: 0, dy: -34, box: { x: -24, y: -76, w: 48, h: 46 } },
      spin: { ms: 300, from: 40, to: 260, damage: 2, pose: 'rook/spin', arc: 'fx/arcspin', dx: 0, dy: -22, box: { x: -36, y: -56, w: 72, h: 66 } },
      rise: { ms: 420, from: 10, to: 340, damage: 4, heavy: true, pose: 'rook/rise', arc: 'fx/arcup', dx: 4, dy: -40, box: { x: -16, y: -88, w: 46, h: 78 } },
      hammer: HAMMER,
      thrust: { ms: 260, from: 20, to: 240, damage: 3, heavy: true, pose: 'rook/thrust', arc: 'fx/arcthrust', dx: 30, dy: -20, box: { x: 0, y: -34, w: 58, h: 28 } },
    },
    chain: [{ move: 'first' }, { move: 'second', needs: 'combo2' }, { move: 'third', needs: 'finisher' }], spin: 'spin', dash: 'thrust', dive: 'rook/dive',
  },
  /** Largo alcance y fuego. Pega poco de una vez; lo que duele es que quede ardiendo. */
  lance: {
    moves: {
      first: { ms: 260, from: 50, to: 150, damage: 2, pose: 'spear/stab', arc: 'fx/arcspear', dx: 40, dy: -20, box: { x: 2, y: -34, w: 78, h: 26 } },
      second: { ms: 330, from: 70, to: 220, damage: 3, pose: 'spear/sweep', arc: 'fx/arcsweep', dx: 18, dy: -28, box: { x: -10, y: -70, w: 74, h: 70 } },
      third: { ms: 330, from: 70, to: 220, damage: 3, pose: 'spear/sweep', arc: 'fx/arcsweep', dx: 18, dy: -28, box: { x: -10, y: -70, w: 74, h: 70 } },
      up: { ms: 270, from: 45, to: 160, damage: 2, pose: 'spear/up', arc: 'fx/arcup', dx: 0, dy: -46, box: { x: -16, y: -100, w: 32, h: 72 } },
      spin: { ms: 330, from: 40, to: 290, damage: 2, pose: 'spear/spin', arc: 'fx/arcspin', dx: 0, dy: -22, box: { x: -44, y: -62, w: 88, h: 78 } },
      rise: { ms: 420, from: 10, to: 340, damage: 4, heavy: true, pose: 'spear/up', arc: 'fx/arcup', dx: 4, dy: -46, box: { x: -16, y: -100, w: 40, h: 90 } },
      hammer: HAMMER,
      thrust: { ms: 280, from: 10, to: 260, damage: 4, heavy: true, pose: 'spear/dash', arc: 'fx/arcspear', dx: 36, dy: -20, box: { x: 0, y: -36, w: 76, h: 30 } },
    },
    chain: [{ move: 'first' }, { move: 'second', needs: 'sweep' }], spin: 'sweep', dash: 'skewer', dive: 'spear/dive', fire: true,
  },
  /** Lento y pesado: cada golpe rompe guardias, pero hay que saber cuándo empezarlo. */
  maul: {
    moves: {
      first: { ms: 470, from: 200, to: 300, damage: 6, heavy: true, pose: 'maul/swing', arc: 'fx/arcmaul', dx: 20, dy: -28, box: { x: -4, y: -64, w: 66, h: 66 }, late: true },
      second: { ms: 460, from: 180, to: 290, damage: 6, heavy: true, pose: 'maul/back', arc: 'fx/arcmaul', dx: 18, dy: -30, box: { x: -8, y: -70, w: 68, h: 70 }, late: true },
      third: { ms: 460, from: 180, to: 290, damage: 6, heavy: true, pose: 'maul/back', arc: 'fx/arcmaul', dx: 18, dy: -30, box: { x: -8, y: -70, w: 68, h: 70 }, late: true },
      up: { ms: 420, from: 150, to: 260, damage: 5, heavy: true, pose: 'maul/up', arc: 'fx/arcup', dx: 0, dy: -38, box: { x: -28, y: -88, w: 56, h: 60 }, late: true },
      spin: { ms: 480, from: 90, to: 420, damage: 5, heavy: true, pose: 'maul/spin', arc: 'fx/arcspin', dx: 0, dy: -24, box: { x: -44, y: -64, w: 88, h: 80 } },
      rise: { ms: 440, from: 20, to: 360, damage: 6, heavy: true, pose: 'maul/up', arc: 'fx/arcup', dx: 4, dy: -42, box: { x: -20, y: -92, w: 54, h: 84 } },
      hammer: { ...HAMMER, ms: 600, from: 300, to: 400, damage: 13, box: { x: -8, y: -56, w: 78, h: 64 } },
      thrust: { ms: 300, from: 30, to: 260, damage: 6, heavy: true, pose: 'maul/swing', arc: 'fx/arcmaul', dx: 22, dy: -26, box: { x: 0, y: -52, w: 58, h: 52 } },
    },
    chain: [{ move: 'first' }, { move: 'second' }], dash: 'firm', dive: 'maul/dive',
  },
};

/** Fuego que dejan la lanza y sus técnicas: cuánto dura en el suelo, lo que hiere y cada cuánto. */
export const TRAIL = { ms: 2200, everyMs: 420, damage: 1, gapPx: 24, halfPx: 9, high: 18 } as const;
/** Avivar: cuántos golpes de fuego hacen falta, en cuánto tiempo, y el estallido. */
export const STOKE = { hits: 3, memoryMs: 4200, damage: 8, radius: 52 } as const;
/** Horno: lo que estalla cuando se juntan fuego y veneno. */
export const OVEN = { damage: 13, radius: 64 } as const;
/** Réplica del Martillo: segundo temblor, más ancho y más débil, un momento después. */
export const AFTERSHOCK = { ms: 420, damage: 4, radius: 74 } as const;
/** Contagio: hasta dónde salta el fuego de quien cae ardiendo. */
export const CONTAGION_PX = 96;
/** Martillo: aturdimiento del Campanazo, onda de cada golpe y piedras del Epicentro. */
export const MAUL = { bellMs: 1500, waveDamage: 2, stones: 4, stonePx: 46, stoneDamage: 5, stoneMs: 90, meteorDamage: 6, meteorPx: 70 } as const;
/**
 * Sierra: `holdMs` es lo que aguanta girando en el lugar; `biteMs`, cada cuánto vuelve a cortar ahí;
 * la Órbita da vueltas alrededor de Rook hasta que se cansa.
 */
export const SAW = { holdMs: 1500, biteMs: 230, teethDamage: 1, seekPx: 240, orbitMs: 3200, orbitPx: 46, orbitTurnMs: 620, twinMs: 160 } as const;
/** Parte de la experiencia de su par con que empieza un arma nueva. */
export const HEIRLOOM = 0.35;
