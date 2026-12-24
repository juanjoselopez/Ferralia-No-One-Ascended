/** Efectos de sonido: cada uno es una o más capas que barren de una frecuencia a otra. */
interface Layer {
  wave: OscillatorType | 'noise';
  from: number;
  to: number;
  time: number;
  gain: number;
  delay?: number;
}

const SOUNDS = {
  jump: [{ wave: 'square', from: 220, to: 480, time: 0.13, gain: 0.16 }],
  land: [{ wave: 'noise', from: 400, to: 120, time: 0.08, gain: 0.3 }],
  slash: [{ wave: 'noise', from: 3200, to: 700, time: 0.12, gain: 0.45 }],
  shoot: [{ wave: 'square', from: 920, to: 260, time: 0.1, gain: 0.16 }],
  hit: [
    { wave: 'noise', from: 1600, to: 300, time: 0.12, gain: 0.7 },
    { wave: 'square', from: 260, to: 70, time: 0.12, gain: 0.25 },
  ],
  clank: [
    { wave: 'triangle', from: 1500, to: 1100, time: 0.16, gain: 0.3 },
    { wave: 'square', from: 2100, to: 1900, time: 0.05, gain: 0.1 },
  ],
  kill: [
    { wave: 'noise', from: 900, to: 90, time: 0.3, gain: 0.8 },
    { wave: 'sawtooth', from: 320, to: 50, time: 0.25, gain: 0.2 },
  ],
  hurt: [
    { wave: 'sawtooth', from: 420, to: 90, time: 0.28, gain: 0.35 },
    { wave: 'noise', from: 900, to: 200, time: 0.15, gain: 0.4 },
  ],
  dash: [
    { wave: 'noise', from: 600, to: 3600, time: 0.2, gain: 0.5 },
    { wave: 'sine', from: 300, to: 900, time: 0.18, gain: 0.2 },
  ],
  pickup: [
    { wave: 'triangle', from: 660, to: 670, time: 0.1, gain: 0.3 },
    { wave: 'triangle', from: 990, to: 1000, time: 0.2, gain: 0.3, delay: 0.08 },
  ],
  save: [
    { wave: 'sine', from: 523, to: 524, time: 0.5, gain: 0.25 },
    { wave: 'sine', from: 659, to: 660, time: 0.5, gain: 0.25, delay: 0.1 },
    { wave: 'sine', from: 784, to: 785, time: 0.9, gain: 0.25, delay: 0.2 },
  ],
  ability: [
    { wave: 'triangle', from: 392, to: 393, time: 0.3, gain: 0.3 },
    { wave: 'triangle', from: 523, to: 524, time: 0.3, gain: 0.3, delay: 0.14 },
    { wave: 'triangle', from: 659, to: 660, time: 0.3, gain: 0.3, delay: 0.28 },
    { wave: 'triangle', from: 1046, to: 1047, time: 1.1, gain: 0.35, delay: 0.42 },
  ],
  talk: [{ wave: 'square', from: 340, to: 300, time: 0.03, gain: 0.05 }],
  select: [{ wave: 'square', from: 520, to: 700, time: 0.07, gain: 0.12 }],
  door: [
    { wave: 'noise', from: 500, to: 180, time: 0.18, gain: 0.5 },
    { wave: 'triangle', from: 180, to: 90, time: 0.2, gain: 0.3, delay: 0.08 },
  ],
  gate: [{ wave: 'noise', from: 200, to: 90, time: 0.6, gain: 0.9 }],
  slashHeavy: [
    { wave: 'noise', from: 1800, to: 240, time: 0.22, gain: 0.45 },
    { wave: 'triangle', from: 220, to: 60, time: 0.2, gain: 0.35 },
  ],
  splash: [
    { wave: 'noise', from: 1400, to: 200, time: 0.4, gain: 0.45 },
    { wave: 'sine', from: 300, to: 90, time: 0.3, gain: 0.2 },
  ],
  gust: [
    { wave: 'noise', from: 500, to: 2200, time: 0.34, gain: 0.5 },
    { wave: 'sine', from: 240, to: 420, time: 0.3, gain: 0.12 },
  ],
  /** Hongo que rebota. */
  boing: [{ wave: 'sine', from: 180, to: 520, time: 0.2, gain: 0.34 }],
  grip: [{ wave: 'noise', from: 2600, to: 1500, time: 0.07, gain: 0.25 }],
  /** La sirena de la represa: la misma en el Cauce y en el Pueblo hundido. */
  siren: [
    { wave: 'sawtooth', from: 330, to: 587, time: 0.9, gain: 0.16 },
    { wave: 'sawtooth', from: 587, to: 330, time: 1.1, gain: 0.16, delay: 0.9 },
    { wave: 'triangle', from: 165, to: 293, time: 0.9, gain: 0.3 },
    { wave: 'triangle', from: 293, to: 165, time: 1.1, gain: 0.3, delay: 0.9 },
  ],
  freeze: [
    { wave: 'triangle', from: 1400, to: 2600, time: 0.16, gain: 0.25 },
    { wave: 'triangle', from: 2100, to: 3300, time: 0.2, gain: 0.18, delay: 0.07 },
    { wave: 'noise', from: 5200, to: 2600, time: 0.22, gain: 0.25 },
  ],
  roll: [{ wave: 'noise', from: 500, to: 1500, time: 0.26, gain: 0.4 }],
  bubble: [{ wave: 'sine', from: 260, to: 620, time: 0.12, gain: 0.3 }],
  chalk: [{ wave: 'noise', from: 3800, to: 2600, time: 0.09, gain: 0.35 }],
  /** Aviso de ataque: el mismo timbre para todos los jefes. */
  warn: [{ wave: 'square', from: 760, to: 1140, time: 0.2, gain: 0.2 }],
  roar: [
    { wave: 'sawtooth', from: 110, to: 260, time: 0.35, gain: 0.4 },
    { wave: 'sawtooth', from: 260, to: 70, time: 0.8, gain: 0.4, delay: 0.3 },
    { wave: 'noise', from: 500, to: 160, time: 1, gain: 0.4 },
  ],
  boom: [
    { wave: 'noise', from: 500, to: 50, time: 0.5, gain: 1 },
    { wave: 'sine', from: 120, to: 32, time: 0.5, gain: 0.7 },
  ],
  missile: [{ wave: 'noise', from: 900, to: 2400, time: 0.3, gain: 0.4 }],
  spark: [
    { wave: 'sawtooth', from: 1800, to: 300, time: 0.16, gain: 0.2 },
    { wave: 'noise', from: 5000, to: 1500, time: 0.2, gain: 0.4 },
  ],
  eco: [
    { wave: 'sine', from: 880, to: 1320, time: 0.12, gain: 0.2 },
    { wave: 'sine', from: 1320, to: 990, time: 0.18, gain: 0.2, delay: 0.12 },
  ],
  jet: [{ wave: 'noise', from: 300, to: 1100, time: 0.28, gain: 0.22 }],
  lanternOff: [{ wave: 'sine', from: 420, to: 180, time: 0.25, gain: 0.12 }],
} satisfies Record<string, Layer[]>;

export type SfxId = keyof typeof SOUNDS;
export const SFX: Record<SfxId, Layer[]> = SOUNDS;
