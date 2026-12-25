/**
 * Lenguaje de los arreglos. Una partitura tiene secciones con sus acordes, y partes que saben qué tocar en cada una.
 * Los acompañamientos se escriben como estilos (un arpegio, un rasgueo, un bajo) y se adaptan solos a los acordes.
 */
import { chord, companion, midi, nearest, voice, type Chord } from './harmony';
import type { InstrumentId } from './instruments';

/** `at` y `len` van en pasos; `vel`, de 0 a 1. */
export interface Note {
  at: number;
  len: number;
  note: number;
  vel: number;
  /** Golpe de percusión, en vez de una nota. */
  hit?: string;
}

export interface Section {
  id: string;
  bars: number;
  /** Pasos por compás. */
  bar: number;
  steps: number;
  /** Acorde que suena en un paso, y cuánto falta para el siguiente. */
  chordAt(step: number): { chord: Chord; from: number; until: number; next: Chord };
}

export type Line = (section: Section) => Note[];

export interface Part {
  inst: InstrumentId | 'drums';
  /** Volumen, lado (-1 a 1), y cuánto va a la sala y al eco. */
  vol: number;
  pan?: number;
  room?: number;
  echo?: number;
  /** Segundos de entrada y de salida de cada nota. */
  attack?: number;
  release?: number;
  /** Corta los agudos por encima de esta frecuencia. */
  bright?: number;
  /** Dos copias apenas desafinadas, una a cada lado. */
  wide?: boolean;
  /** Vibrato, en centésimas de semitono. */
  vibrato?: number;
  /** Centésimas desde las que resbala hasta su nota. */
  scoop?: number;
  play: Record<string, Line>;
}

export interface Score {
  stepS: number;
  /** Pasos por compás. */
  bar: number;
  /** Atrasa los pasos impares, en fracción de paso. */
  swing?: number;
  /** Sala: segundos de cola y brillo, de 0 a 1. */
  room: { size: number; bright: number };
  /** Cada cuántos pasos repite el eco. */
  echoSteps?: number;
  /** Volumen del tema entero, para que todos suenen parejo. */
  level: number;
  /** Acordes por compás de cada sección. «Am,E» reparte el compás. */
  sections: Record<string, string>;
  /** Orden en que se tocan. Al terminar vuelve a `loop`, o al principio. */
  form: string;
  loop?: number;
  parts: Part[];
}

export const seq = (text: string): string[] => text.trim().split(/[\s|]+/);
type Tune = string | readonly string[];
const steps = (tune: Tune): readonly string[] => (typeof tune === 'string' ? seq(tune) : tune);

// ------------------------------------------------------------ melodías

interface TuneOptions {
  /** Semitonos de más o de menos. */
  up?: number;
  /** Segunda voz: tonalidad y grados. */
  scale?: string;
  degrees?: number;
  vel?: number;
  /** Lo que dura una nota como mucho, en pasos. */
  hold?: number;
  /** Compás de la melodía por el que empieza. */
  from?: number;
}

/** Toca una melodía. Cada nota dura hasta la siguiente; «_» la corta antes. */
export const tune = (source: Tune, { up = 0, scale, degrees = 0, vel = 0.82, hold = 6, from = 0 }: TuneOptions = {}): Line => ({ steps: total, bar, chordAt }) => {
  const list = steps(source);
  const notes: Note[] = [];
  const at = (step: number): string => list[(step + from * bar) % list.length] ?? '.';
  for (let step = 0; step < total; step++) {
    const token = at(step);
    if (token === '.' || token === '_') continue;
    let len = 1;
    while (len < hold && step + len < total && at(step + len) === '.') len++;
    // El primer tiempo pesa más, y las notas altas cantan un poco más.
    const accent = step % bar === 0 ? 0.1 : step % 2 ? -0.06 : 0;
    for (const name of token.split('+')) {
      const base = midi(name);
      if (!base) throw new Error(`Nota desconocida: ${name}`);
      const note = (scale ? companion(base, scale, degrees, chordAt(step).chord) : base) + up;
      notes.push({ at: step, len, note, vel: Math.min(1, vel + accent + (note - 72) * 0.003) });
    }
  }
  return notes;
};

/** Varias líneas a la vez en la misma parte. */
export const both = (...lines: Line[]): Line => (section) => lines.flatMap((line) => line(section));

/** Solo suena en algunos compases: «xx..» se repite. */
export const when = (mask: string, line: Line): Line => (section) => line(section).filter(({ at }) => mask[Math.floor(at / section.bar) % mask.length] === 'x');

/** La misma línea, más fuerte o más suave. */
export const at = (factor: number, line: Line): Line => (section) => line(section).map((note) => ({ ...note, vel: note.vel * factor }));

/** Crece desde `from` hasta el volumen normal a lo largo de la sección. */
export const rise = (from: number, line: Line): Line => (section) => line(section).map((note) => ({ ...note, vel: note.vel * (from + (1 - from) * (note.at / section.steps)) }));

// ------------------------------------------------------ acompañamientos

const center = (note: string): number => midi(note);

/** Acorde sostenido, repartido alrededor de una nota. */
export const pad = (around: string, voices = 3, vel = 0.7): Line => ({ steps: total, chordAt }) => {
  const notes: Note[] = [];
  let before: number[] = [];
  for (let step = 0; step < total;) {
    const { chord: now, until } = chordAt(step);
    let end = until;
    // Un acorde que no cambia se deja sonar.
    while (end < total && chordAt(end).chord.root === now.root && chordAt(end).chord.tones.join() === now.tones.join() && end - step < 32) end = chordAt(end).until;
    before = voice(now, center(around), voices, before);
    before.forEach((note) => notes.push({ at: step, len: Math.min(end, total) - step, note, vel }));
    step = Math.min(end, total);
  }
  return notes;
};

/** Patrón de notas del acorde: 0 es la fundamental cerca de `base`, 1 la siguiente hacia arriba… «.» descansa. */
export const arp = (pattern: string, base: string, vel = 0.7, ring = 6): Line => ({ steps: total, bar, chordAt }) => {
  const list = seq(pattern);
  const notes: Note[] = [];
  for (let step = 0; step < total; step++) {
    const token = list[step % list.length] ?? '.';
    if (token === '.') continue;
    const { chord: now, until } = chordAt(step);
    const low = nearest(now.bass, center(base));
    const tones = [...now.tones].map((tone) => (tone - now.bass + 12) % 12).sort((a, b) => a - b);
    const index = Number(token);
    const octave = Math.floor(index / tones.length);
    notes.push({ at: step, len: Math.min(ring, Math.max(2, until - step)), note: low + (tones[index - octave * tones.length] ?? 0) + octave * 12, vel: vel + (step % bar === 0 ? 0.12 : step % 2 ? -0.05 : 0) });
  }
  return notes;
};

/** Rasgueo: «D» abajo fuerte, «d» abajo, «u» arriba, «x» apagado. */
export const strum = (pattern: string, around: string, { voices = 4, vel = 0.62, spread = 0.09 } = {}): Line => ({ steps: total, chordAt }) => {
  const list = seq(pattern);
  const notes: Note[] = [];
  let before: number[] = [];
  let last = -1;
  for (let step = 0; step < total; step++) {
    const stroke = list[step % list.length] ?? '.';
    if (stroke === '.') continue;
    const { chord: now, from, until } = chordAt(step);
    if (from !== last) before = voice(now, center(around), voices, before);
    last = from;
    const order = stroke === 'u' ? [...before].reverse().slice(0, 3) : before;
    order.forEach((note, i) => notes.push({ at: step + i * spread, len: stroke === 'x' ? 0.4 : Math.min(until - step, 5), note, vel: vel * (stroke === 'D' ? 1.2 : stroke === 'x' ? 0.7 : 0.85) }));
  }
  return notes;
};

/** Golpes de acorde a ritmo: «X» fuerte, «x» normal, «o» suave. Una letra seguida de guiones se sostiene. */
export const stab = (rhythm: string, around: string, voices = 3, vel = 0.75): Line => ({ steps: total, chordAt }) => {
  const list = rhythm.replace(/[|\s]/g, '');
  const notes: Note[] = [];
  let before: number[] = [];
  let last = -1;
  for (let step = 0; step < total; step++) {
    const mark = list[step % list.length] ?? '.';
    if (mark === '.' || mark === '-') continue;
    let len = 1;
    while (step + len < total && list[(step + len) % list.length] === '-') len++;
    const { chord: now, from } = chordAt(step);
    if (from !== last) before = voice(now, center(around), voices, before);
    last = from;
    before.forEach((note) => notes.push({ at: step, len: len * 0.92, note, vel: vel * (mark === 'X' ? 1.2 : mark === 'o' ? 0.6 : 1) }));
  }
  return notes;
};

/** Quintas de guitarra: fundamental, quinta y octava. */
export const power = (rhythm: string, low: string, vel = 0.8): Line => ({ steps: total, chordAt }) => {
  const list = rhythm.replace(/[|\s]/g, '');
  const notes: Note[] = [];
  for (let step = 0; step < total; step++) {
    const mark = list[step % list.length] ?? '.';
    if (mark === '.' || mark === '-') continue;
    let len = 1;
    while (step + len < total && list[(step + len) % list.length] === '-') len++;
    const root = lowest(chordAt(step).chord.bass, center(low));
    for (const step5 of mark === 'o' ? [0] : [0, 7, 12]) notes.push({ at: step, len: len * 0.95, note: root + step5, vel: vel * (mark === 'X' ? 1.15 : mark === 'o' ? 0.75 : 1) });
  }
  return notes;
};

/** La nota de esa clase igual o por encima de `floor`. */
const lowest = (tone: number, floor: number): number => floor + ((((tone - floor) % 12) + 12) % 12);

/** Bajo: R fundamental, 3, 5 y 7 del acorde, 8 octava, «a» acerca al acorde siguiente. Con «'» suena más suave. */
export const bass = (pattern: string, low: string, vel = 0.85): Line => ({ steps: total, bar, chordAt }) => {
  const list = seq(pattern);
  const notes: Note[] = [];
  for (let step = 0; step < total; step++) {
    const token = list[step % list.length] ?? '.';
    if (token === '.' || token === '_') continue;
    let len = 1;
    while (step + len < total && list[(step + len) % list.length] === '.') len++;
    const { chord: now, next } = chordAt(step);
    const root = lowest(now.bass, center(low));
    const above = (tone: number | undefined, fallback: number): number => root + (tone === undefined ? fallback : (tone - now.bass + 12) % 12);
    const target = lowest(next.bass, center(low));
    const note = { R: root, 8: root + 12, 5: above(now.tones.find((tone) => [6, 7, 8].includes((tone - now.root + 12) % 12)), 7), 3: above(now.tones[1], 7), 7: above(now.tones[2], 7), a: target + (target > root ? -1 : target < root ? 1 : 7) }[token.replace("'", '')];
    if (note === undefined) throw new Error(`Bajo desconocido: ${token}`);
    notes.push({ at: step, len, note, vel: vel * (token.endsWith("'") ? 0.7 : 1) * (step % bar === 0 ? 1.08 : 1) });
  }
  return notes;
};

const FORCE: Record<string, number> = { X: 1, x: 0.76, o: 0.46, '-': 0.28 };

/** Batería: una tira de pasos por golpe. `fill` reemplaza el último compás de la sección. */
export const beat = (lanes: Record<string, string>, fill?: Record<string, string>): Line => ({ steps: total, bar }) => {
  const notes: Note[] = [];
  const play = (from: number, until: number, strips: Record<string, string>): void => {
    for (const [hit, strip] of Object.entries(strips)) {
      const list = strip.replace(/[|\s]/g, '');
      for (let step = from; step < until; step++) {
        const vel = FORCE[list[(step - from) % list.length] ?? '.'];
        if (vel) notes.push({ at: step, len: 1, note: 0, vel, hit });
      }
    }
  };
  play(0, fill ? total - bar : total, lanes);
  if (fill) play(total - bar, total, fill);
  return notes;
};

/** Un solo golpe al empezar la sección. */
export const once = (hit: string, vel = 0.8, step = 0): Line => () => [{ at: step, len: 1, note: 0, vel, hit }];

// ---------------------------------------------------------- armar todo

function section(id: string, text: string, bar: number): Section {
  const spans: { from: number; until: number; chord: Chord }[] = [];
  const names = seq(text);
  names.forEach((entry, i) => {
    const split = entry.split(',');
    split.forEach((name, j) => spans.push({ from: i * bar + (j * bar) / split.length, until: i * bar + ((j + 1) * bar) / split.length, chord: chord(name) }));
  });
  const total = names.length * bar;
  return {
    id, bars: names.length, bar, steps: total,
    chordAt(step) {
      const index = Math.max(0, spans.findIndex(({ until }) => step < until));
      const span = spans[index] ?? spans[0];
      if (!span) throw new Error(`Sección sin acordes: ${id}`);
      return { ...span, next: (spans[index + 1] ?? spans[0] ?? span).chord };
    },
  };
}

export interface Performance {
  /** Notas de cada parte, en orden, contadas desde el principio. */
  parts: Note[][];
  steps: number;
  /** Paso al que vuelve al terminar. */
  loop: number;
}

/** Convierte una partitura en notas. Una parte sin nada escrito para una sección, calla. */
export function perform({ sections, form, loop = 0, bar, swing = 0, parts }: Score): Performance {
  const order = seq(form);
  const starts: number[] = [];
  let total = 0;
  const built = order.map((id) => {
    const text = sections[id.replace(/'+$/, '')];
    if (!text) throw new Error(`Falta la sección ${id}`);
    const now = section(id, text, bar);
    starts.push(total);
    total += now.steps;
    return now;
  });
  return {
    steps: total,
    loop: starts[loop] ?? 0,
    parts: parts.map(({ play }) => built.flatMap((now, i) => {
      // «A'» usa lo escrito para «A'» y, si no hay, calla: cada vuelta decide quién toca.
      const line = play[now.id] ?? play['*'];
      return (line?.(now) ?? []).map((note) => ({ ...note, at: (starts[i] ?? 0) + note.at + (Math.floor(note.at) % 2 ? swing : 0) }));
    }).sort((a, b) => a.at - b.at)),
  };
}
