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
  chain: [{ wave: 'noise', from: 5200, to: 2100, time: 0.09, gain: 0.34 }, { wave: 'square', from: 1650, to: 1180, time: 0.06, gain: 0.1, delay: 0.03 }, { wave: 'square', from: 1420, to: 990, time: 0.06, gain: 0.1, delay: 0.09 }],
  drag: [{ wave: 'noise', from: 520, to: 240, time: 0.42, gain: 0.42 }],
  stamp: [{ wave: 'noise', from: 900, to: 140, time: 0.12, gain: 0.6 }, { wave: 'sine', from: 170, to: 70, time: 0.16, gain: 0.45 }],
  bead: [{ wave: 'triangle', from: 1900, to: 1500, time: 0.035, gain: 0.2 }],
  paper: [{ wave: 'noise', from: 4200, to: 6400, time: 0.1, gain: 0.24 }],
  swap: [{ wave: 'sine', from: 420, to: 1260, time: 0.14, gain: 0.26 }, { wave: 'sine', from: 1260, to: 420, time: 0.14, gain: 0.26, delay: 0.09 }],
  chalk: [{ wave: 'noise', from: 3800, to: 2600, time: 0.09, gain: 0.35 }],
  /** Los altavoces de la Plaza: una orden que ya no se entiende. */
  hail: [
    { wave: 'square', from: 392, to: 370, time: 0.34, gain: 0.09 },
    { wave: 'triangle', from: 196, to: 185, time: 0.5, gain: 0.3 },
    { wave: 'noise', from: 1500, to: 700, time: 0.22, gain: 0.1 },
  ],
  /** El Cañón Hacedor: primero junta aire, después no se oye otra cosa. */
  hum: [{ wave: 'sine', from: 60, to: 320, time: 0.85, gain: 0.4 }, { wave: 'triangle', from: 480, to: 1900, time: 0.85, gain: 0.08 }],
  maker: [
    { wave: 'noise', from: 7200, to: 60, time: 1.1, gain: 1 },
    { wave: 'sine', from: 210, to: 28, time: 1.5, gain: 0.8 },
    { wave: 'triangle', from: 1760, to: 1740, time: 1.8, gain: 0.12, delay: 0.12 },
  ],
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
  /** Pozo Negro. */
  pulseOn: [{ wave: 'sine', from: 90, to: 180, time: 0.16, gain: 0.16 }, { wave: 'square', from: 60, to: 62, time: 0.1, gain: 0.03 }],
  pulseOff: [{ wave: 'sine', from: 170, to: 60, time: 0.2, gain: 0.13 }],
  zap: [
    { wave: 'sawtooth', from: 1900, to: 240, time: 0.13, gain: 0.16 },
    { wave: 'noise', from: 5200, to: 1400, time: 0.12, gain: 0.34 },
  ],
  thunder: [
    { wave: 'noise', from: 5600, to: 700, time: 0.1, gain: 0.6 },
    { wave: 'noise', from: 520, to: 46, time: 1.5, gain: 1, delay: 0.03 },
    { wave: 'sine', from: 92, to: 30, time: 1.1, gain: 0.45, delay: 0.03 },
  ],
  polar: [
    { wave: 'sine', from: 180, to: 520, time: 0.22, gain: 0.26 },
    { wave: 'triangle', from: 520, to: 260, time: 0.24, gain: 0.14, delay: 0.1 },
  ],
  snore: [
    { wave: 'noise', from: 170, to: 330, time: 0.85, gain: 0.2 },
    { wave: 'noise', from: 520, to: 260, time: 0.7, gain: 0.08, delay: 1.1 },
  ],
  zip: [{ wave: 'noise', from: 900, to: 2400, time: 0.35, gain: 0.2 }],
  lampOn: [
    { wave: 'triangle', from: 900, to: 1500, time: 0.08, gain: 0.22 },
    { wave: 'sine', from: 420, to: 640, time: 0.3, gain: 0.14, delay: 0.04 },
  ],
  lampOff: [
    { wave: 'triangle', from: 1100, to: 500, time: 0.09, gain: 0.2 },
    { wave: 'sine', from: 360, to: 160, time: 0.22, gain: 0.12, delay: 0.03 },
  ],
  burst: [
    { wave: 'sine', from: 1900, to: 700, time: 0.5, gain: 0.3 },
    { wave: 'noise', from: 6400, to: 1800, time: 0.4, gain: 0.4 },
  ],
  drip: [{ wave: 'sine', from: 980, to: 380, time: 0.09, gain: 0.42 }],
  breath: [
    { wave: 'noise', from: 340, to: 620, time: 0.75, gain: 0.34 },
    { wave: 'noise', from: 560, to: 260, time: 0.9, gain: 0.26, delay: 0.85 },
  ],
  /** Metal que se acomoda, lejos. */
  creak: [
    { wave: 'sawtooth', from: 92, to: 128, time: 0.5, gain: 0.12 },
    { wave: 'triangle', from: 610, to: 480, time: 0.42, gain: 0.08, delay: 0.1 },
  ],
  step: [
    { wave: 'noise', from: 260, to: 110, time: 0.1, gain: 0.5 },
    { wave: 'sine', from: 90, to: 55, time: 0.1, gain: 0.3 },
  ],
  form: [
    { wave: 'sawtooth', from: 70, to: 190, time: 0.5, gain: 0.3 },
    { wave: 'noise', from: 300, to: 1200, time: 0.45, gain: 0.4 },
  ],
  dissolve: [
    { wave: 'noise', from: 2600, to: 400, time: 0.5, gain: 0.3 },
    { wave: 'sine', from: 520, to: 180, time: 0.4, gain: 0.14 },
  ],
  flare: [{ wave: 'noise', from: 260, to: 900, time: 0.8, gain: 0.6 }],
  glint: [
    { wave: 'triangle', from: 1320, to: 1330, time: 0.3, gain: 0.14 },
    { wave: 'triangle', from: 1980, to: 1990, time: 0.4, gain: 0.1, delay: 0.06 },
  ],
  alarm: [
    { wave: 'square', from: 640, to: 640, time: 0.16, gain: 0.16 },
    { wave: 'square', from: 480, to: 480, time: 0.16, gain: 0.16, delay: 0.18 },
    { wave: 'square', from: 640, to: 640, time: 0.16, gain: 0.16, delay: 0.36 },
  ],
  train: [
    { wave: 'triangle', from: 392, to: 370, time: 1.3, gain: 0.26 },
    { wave: 'triangle', from: 494, to: 466, time: 1.3, gain: 0.2 },
    { wave: 'noise', from: 700, to: 500, time: 1.2, gain: 0.16 },
  ],
  /** El motor de la Draga, un golpe por vuelta. Suena seguido: por eso es tan bajo. */
  chug: [{ wave: 'noise', from: 190, to: 70, time: 0.13, gain: 0.3 }, { wave: 'sine', from: 92, to: 54, time: 0.16, gain: 0.22 }],
  jet: [{ wave: 'noise', from: 300, to: 1100, time: 0.28, gain: 0.22 }],
  lanternOff: [{ wave: 'sine', from: 420, to: 180, time: 0.25, gain: 0.12 }],
  /** Veta Hueca: casi todo son avisos, porque aquí sonar tiene consecuencias. */
  rubble: [
    { wave: 'noise', from: 700, to: 120, time: 0.32, gain: 0.7 },
    { wave: 'noise', from: 1900, to: 500, time: 0.12, gain: 0.3, delay: 0.09 },
  ],
  crack: [
    { wave: 'noise', from: 2800, to: 500, time: 0.08, gain: 0.6 },
    { wave: 'triangle', from: 340, to: 120, time: 0.18, gain: 0.3 },
  ],
  quake: [
    { wave: 'sine', from: 82, to: 34, time: 0.7, gain: 0.8 },
    { wave: 'noise', from: 340, to: 70, time: 0.6, gain: 0.8 },
  ],
  wheel: [{ wave: 'triangle', from: 740, to: 690, time: 0.1, gain: 0.07 }],
  squeak: [{ wave: 'square', from: 900, to: 1500, time: 0.09, gain: 0.1 }],
  ping: [
    { wave: 'sine', from: 1560, to: 1540, time: 0.34, gain: 0.2 },
    { wave: 'sine', from: 780, to: 770, time: 0.2, gain: 0.12 },
  ],
  /** Cinco cristales, cinco notas. */
  chime0: [{ wave: 'sine', from: 523, to: 522, time: 1.3, gain: 0.26 }, { wave: 'sine', from: 1569, to: 1566, time: 0.6, gain: 0.08 }],
  chime1: [{ wave: 'sine', from: 587, to: 586, time: 1.3, gain: 0.26 }, { wave: 'sine', from: 1761, to: 1758, time: 0.6, gain: 0.08 }],
  chime2: [{ wave: 'sine', from: 698, to: 697, time: 1.3, gain: 0.26 }, { wave: 'sine', from: 2094, to: 2091, time: 0.6, gain: 0.08 }],
  chime3: [{ wave: 'sine', from: 784, to: 783, time: 1.3, gain: 0.26 }, { wave: 'sine', from: 2352, to: 2349, time: 0.6, gain: 0.08 }],
  chime4: [{ wave: 'sine', from: 880, to: 879, time: 1.3, gain: 0.26 }, { wave: 'sine', from: 2640, to: 2637, time: 0.6, gain: 0.08 }],
  horn: [
    { wave: 'sawtooth', from: 174, to: 170, time: 0.5, gain: 0.14 },
    { wave: 'triangle', from: 261, to: 257, time: 0.6, gain: 0.24 },
  ],
  tick: [{ wave: 'square', from: 1200, to: 1100, time: 0.03, gain: 0.12 }],
  /** Golpe seco en una pared o una tubería. */
  knock: [
    { wave: 'sine', from: 190, to: 110, time: 0.13, gain: 0.6 },
    { wave: 'noise', from: 800, to: 300, time: 0.05, gain: 0.25 },
  ],
  /** La zapadora avanzando dentro de la roca, y al salir de ella. */
  dig: [
    { wave: 'noise', from: 260, to: 140, time: 0.42, gain: 0.7 },
    { wave: 'sawtooth', from: 58, to: 48, time: 0.42, gain: 0.3 },
  ],
  drillroar: [
    { wave: 'sawtooth', from: 74, to: 190, time: 0.6, gain: 0.34 },
    { wave: 'noise', from: 900, to: 300, time: 0.8, gain: 0.7 },
  ],
  /** La campana de Cogsend: chica, algo rajada, y se oye desde el puente. */
  townbell: [
    { wave: 'sine', from: 588, to: 584, time: 2.6, gain: 0.5 },
    { wave: 'sine', from: 705, to: 701, time: 1.9, gain: 0.24 },
    { wave: 'triangle', from: 1480, to: 1470, time: 0.7, gain: 0.12 },
    { wave: 'noise', from: 5200, to: 1800, time: 0.05, gain: 0.3 },
  ],
  /** La campana de Susurro. Suena una sola vez en todo el juego. */
  bell: [
    { wave: 'sine', from: 131, to: 130, time: 5.5, gain: 0.8 },
    { wave: 'sine', from: 262, to: 261, time: 4.6, gain: 0.42 },
    { wave: 'sine', from: 311, to: 310, time: 3.8, gain: 0.3 },
    { wave: 'sine', from: 393, to: 392, time: 3, gain: 0.22 },
    { wave: 'triangle', from: 786, to: 784, time: 1.8, gain: 0.12 },
    { wave: 'noise', from: 2400, to: 400, time: 0.16, gain: 0.5 },
  ],
} satisfies Record<string, Layer[]>;

export type SfxId = keyof typeof SOUNDS;
export const SFX: Record<SfxId, Layer[]> = SOUNDS;
