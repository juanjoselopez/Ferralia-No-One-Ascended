/** Notas, acordes y escalas: de texto a números. Una nota es su número MIDI (La 440 = 69). */

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

function pitchClass(letter: string, accidental: string): number {
  return ((SEMITONES[letter] ?? 0) + (accidental === '#' ? 1 : accidental === 'b' ? -1 : 0) + 12) % 12;
}

/** «A4» → 69. Devuelve 0 si no es una nota. */
export function midi(note: string): number {
  const match = /^([A-G])([#b]?)(\d)$/.exec(note);
  if (!match) return 0;
  return (SEMITONES[match[1] ?? 'C'] ?? 0) + (match[2] === '#' ? 1 : match[2] === 'b' ? -1 : 0) + (Number(match[3]) + 1) * 12;
}

/** Intervalos de cada acorde desde su fundamental. El orden es el de importancia al repartir voces. */
const QUALITIES: Record<string, readonly number[]> = {
  '': [0, 4, 7], m: [0, 3, 7], 5: [0, 7], 6: [0, 4, 7, 9], m6: [0, 3, 7, 9],
  7: [0, 4, 10, 7], m7: [0, 3, 10, 7], maj7: [0, 4, 11, 7], add9: [0, 4, 7, 2], madd9: [0, 3, 7, 2], m9: [0, 3, 10, 2], maj9: [0, 4, 11, 2],
  sus2: [0, 2, 7], sus4: [0, 5, 7], '7sus4': [0, 5, 10, 7], dim: [0, 3, 6], m7b5: [0, 3, 6, 10], aug: [0, 4, 8], '7b9': [0, 4, 10, 1],
};

export interface Chord {
  root: number;
  bass: number;
  /** Notas del acorde, de 0 a 11. */
  tones: readonly number[];
}

export function chord(name: string): Chord {
  const match = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(name);
  const intervals = QUALITIES[match?.[3] ?? '-'];
  if (!match || !intervals) throw new Error(`Acorde desconocido: ${name}`);
  const root = pitchClass(match[1] ?? 'C', match[2] ?? '');
  return { root, bass: match[4] ? pitchClass(match[4], match[5] ?? '') : root, tones: intervals.map((step) => (root + step) % 12) };
}

/** La nota de esa clase más cercana a `center`. */
export const nearest = (tone: number, center: number): number => center + ((((tone - center) % 12) + 18) % 12) - 6;

/** Reparte el acorde alrededor de `center`, moviendo cada voz lo menos posible respecto del anterior. */
export function voice({ tones }: Chord, center: number, voices: number, before: readonly number[]): number[] {
  const wanted = tones.slice(0, Math.max(voices, 1));
  const options: number[][] = [];
  for (let shift = -7; shift <= 7; shift++) {
    const placed = wanted.map((tone) => nearest(tone, center + shift)).sort((a, b) => a - b);
    while (placed.length < voices) placed.push((placed[placed.length - wanted.length] ?? center) + 12);
    options.push(placed);
  }
  const cost = (notes: number[]): number => {
    const middle = notes.reduce((sum, note) => sum + note, 0) / notes.length;
    const travel = before.length ? notes.reduce((sum, note, i) => sum + Math.abs(note - (before[i] ?? note)), 0) / notes.length : 0;
    // Dos notas pegadas en el grave suenan a barro, y a medio tono raspan en cualquier parte.
    const gaps = notes.slice(1).map((note, i) => note - (notes[i] ?? 0));
    const mud = gaps.some((gap, i) => gap < 3 && (notes[i] ?? 60) < 53) ? 6 : 0;
    return travel + Math.abs(middle - center) * 0.6 + mud + (gaps.includes(1) ? 12 : 0);
  };
  return options.reduce((best, notes) => (cost(notes) < cost(best) ? notes : best));
}

const MODES: Record<string, readonly number[]> = {
  major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], harmonic: [0, 2, 3, 5, 7, 8, 11],
};

/** Sube o baja `degrees` grados dentro de la escala: así una segunda voz acompaña sin salirse de la tonalidad. */
export function diatonic(note: number, scale: string, degrees: number): number {
  const [tonic = 'C', mode = 'major'] = scale.split(' ');
  const root = pitchClass(tonic[0] ?? 'C', tonic[1] ?? '');
  const steps = MODES[mode] ?? MODES['major'] ?? [];
  const offset = ((note - root) % 12 + 12) % 12;
  // Una nota de paso se trata como su vecina de abajo.
  const at = steps.reduce((found, step, i) => (step <= offset ? i : found), 0);
  const target = at + degrees;
  const octave = Math.floor(target / 7);
  return note - offset + octave * 12 + (steps[target - octave * 7] ?? 0);
}

/**
 * Segunda voz para una melodía: se mueve por la escala, pero si la melodía canta una nota del acorde,
 * la acompaña con otra nota del acorde. Así no raspa con quienes lo sostienen.
 */
export function companion(note: number, scale: string, degrees: number, { tones }: Chord): number {
  const free = diatonic(note, scale, degrees);
  if (!tones.includes(note % 12) || tones.includes(free % 12)) return free;
  const side = Math.sign(degrees);
  const options = tones.map((tone) => nearest(tone, free)).filter((option) => (option - note) * side >= 3 && !tones.some((tone) => (option - tone + 12) % 12 === 1 && tone !== option % 12));
  return options.sort((a, b) => Math.abs(a - free) - Math.abs(b - free))[0] ?? free;
}
