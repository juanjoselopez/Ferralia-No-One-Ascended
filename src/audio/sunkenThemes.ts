/** Melodías del capítulo 11, en su versión de ondas de chip. Los arreglos con instrumentos están en music/scores/sunken.ts. */
import type { Theme } from './themes';

const seq = (text: string): string[] => text.trim().split(/[\s|]+/);

/** El bajo de cada compás: fundamental y quinta, y nada más. */
const roots = (text: string, bar: number, fifth: number): string[] => text.trim().split(/\s+/).flatMap((pair) => {
  const [root = '.', next = '.'] = pair.split(',');
  return Array.from({ length: bar }, (_, i) => (i === 0 ? root : i === fifth ? next : '.'));
});

const duo = (stepS: number, melody: string[], bass: string[], long = 1.1, wave: OscillatorType = 'triangle', gain = 0.18): Theme => ({
  stepS,
  tracks: [
    { wave, gain, length: long, attack: 0.03, notes: melody },
    { wave: 'sine', gain: 0.2, length: long * 1.3, attack: 0.03, notes: bass },
  ],
});

const RECESS = seq(`
  E5 . G5 E5 . . | F5 . A5 F5 . . | E5 . C5 G4 . . | D5 . . . . . | C5 . E5 C5 . . | A4 . C5 F5 . . | D5 . F5 A4 . . | B4 . . . . . |
  A5 . . F5 . . | G5 . . E5 . . | D5 . E5 D5 . B4 | C5 . . . . . | A4 . C5 F5 . A5 | G5 . . E5 . . | F5 . E5 D5 . . | G4 . . . . .`);
const RECESS_BASS = roots('C3,G3 F2,C3 C3,G3 G2,D3 A2,E3 F2,C3 D3,A3 G2,D3 F2,C3 C3,G3 G2,D3 A2,E3 F2,C3 E2,B2 D3,A3 G2,D3', 6, 3);
/** A la caja de música le faltan dientes: siempre los mismos. */
const MISSING = new Set([2, 9, 14, 20, 27, 31, 38, 45, 50, 57, 62, 68, 75, 82, 87, 92]);
const gaps = RECESS.map((note, i) => (MISSING.has(i) || i % 12 === 6 ? '.' : note));

const PLAZA = seq(`
  G4 . C5 . D#5 . C5 . . . | G#4 . C5 . D#5 . . . . . | F4 . G#4 . C5 . G#4 . . . | B4 . D5 . . . . . . . | C5 . D#5 . G5 . D#5 . . . | A#4 . D#5 . G5 . . . . . | G#4 . C#5 . F5 . C#5 . . . | D5 . B4 . G4 . . . . . |
  C5 . . . . D#5 . . . . | D5 . . . . F5 . . . . | G5 . . . . D#5 . . . . | D5 . . . . A#4 . . . . | C5 . . . . G#5 . . . . | F5 . . . . C5 . . . . | F#5 . . . . A5 . . . . | B4 . . . . D5 . . . .`);
const PLAZA_BASS = roots('C2,G2 G#2,D#3 F2,C3 G2,D3 C2,G2 D#2,A#2 C#2,G#2 G2,D3 G#2,D#3 A#2,F3 C2,G2 G2,D3 G#2,D#3 F2,C3 D2,A2 G2,D3', 10, 5);

const ARGUS = seq(`
  F4 . . G#4 . . C5 . . . | C#5 . . G#4 . . F4 . . . | A#4 . . C#5 . . F5 . . . | E5 . . . . . . . . . | F5 . . C5 . . G#4 . . . | D#5 . . C5 . . G#4 . . . | F#4 . . A#4 . . C#5 . . . | C5 . . G4 . . E4 . . . |
  G#5 . . . . F5 . . . . | G5 . . . . D#5 . . . . | F5 . . . . C5 . . . . | E5 . . . . . . . . . | C#5 . . . . G#5 . . . . | A#4 . . . . F5 . . . . | D5 . . . . B4 . . . . | C5 . . . . . . . . .`);
const ARGUS_BASS = roots('F2,C3 C#2,G#2 A#2,F3 C2,G2 F2,C3 G#2,D#3 F#2,C#3 C2,G2 C#2,G#2 D#2,A#2 F2,C3 C2,G2 C#2,G#2 A#2,F3 G2,D3 C2,G2', 10, 6);

export const sunkenThemes = {
  school: duo(0.3, gaps, RECESS_BASS, 1.6, 'sine'),
  recess: duo(0.27, RECESS, RECESS_BASS, 1.4, 'sine'),
  avenue: duo(0.3, seq(`
    A4 . . . D5 . F5 . | D5 . . . A#4 . . . | C5 . . . A4 . . . | G4 . . . . . . . | A#4 . . . D5 . G5 . | F5 . . . D5 . . . | E5 . . . C#5 . . . | D5 . . . . . . . |
    F5 . . . D5 . . . | E5 . . . G5 . . . | F5 . . . A5 . . . | E5 . . . . . . . | D5 . . . F5 . . . | C5 . . . A4 . . . | A#4 . . . D5 . . . | C#5 . . . E5 . . .`),
  roots('D2,A2 A#2,F3 F2,C3 C3,G3 G2,D3 D2,A2 A2,E3 D2,A2 A#2,F3 C3,G3 D3,A3 A2,E3 A#2,F3 F2,C3 G2,D3 A2,E3', 8, 4), 1.8),
  shelter: duo(0.26, seq(`
    B4 . . E4 . . G4 . | E4 . . . C5 . . . | B4 . . G4 . . D4 . | F#4 . . . . . . . | G4 . . B4 . . E5 . | C5 . . A4 . . E4 . | D#4 . . F#4 . . B4 . | E4 . . . . . . . |
    E5 . . . C5 . . . | D5 . . . A4 . . . | G4 . . B4 . . E5 . | D5 . . . B4 . . . | C5 . . . E5 . . . | D5 . . . B4 . . . | A#4 . . . C#5 . . . | D#5 . . . B4 . . .`),
  roots('E2,B2 C2,G2 G2,D3 D2,A2 E2,B2 A2,E3 B2,F#3 E2,B2 C2,G2 D2,A2 E2,B2 B2,F#3 C2,G2 G2,D3 F#2,C#3 B2,F#3', 8, 4), 1.3),
  plaza: duo(0.22, PLAZA, PLAZA_BASS, 1.1),
  ascent: duo(0.25, seq(`
    F#4 . A4 . D5 . . . | E5 . . . C#5 . . . | D5 . . . B4 . F#4 . | G4 . . . . . B4 . | A4 . D5 . F#5 . . . | C#5 . . . A4 . . . | B4 . D5 . G5 . . . | E5 . . . . . . . |
    D5 . . . G5 . . . | F#5 . . . D5 . . . | E5 . . . B4 . . . | D5 . . . . . . . | B4 . D5 . G5 . B5 . | A5 . . . E5 . . . | F#5 . . . C#5 . . . | A#4 . . . . . . .`),
  roots('D2,A2 A2,E3 B2,F#3 G2,D3 D2,A2 F#2,C#3 G2,D3 A2,E3 G2,D3 D2,A2 E2,B2 B2,F#3 G2,D3 A2,E3 F#2,C#3 F#2,C#3', 8, 4), 1.5),
  supply: duo(0.17, seq(`
    G4 . . A#4 . D5 . . | C5 . A#4 . G4 . . . | D#5 . . C5 . G4 . . | F#4 . . . A4 . . . | G4 . . D5 . G5 . . | F5 . D#5 . A#4 . . . | A4 . . C5 . F#5 . . | G5 . . . . . . . |
    G5 . . . D#5 . . . | F5 . . . D5 . . . | C5 . . F5 . . A5 . | G5 . . . . . . . | D#5 . . . G5 . . . | D5 . . . A#4 . . . | C#5 . . E5 . . A5 . | F#5 . . . D5 . . .`),
  roots('G2,D3 G2,D3 C2,G2 D2,A2 G2,D3 D#2,A#2 D2,A2 G2,D3 D#2,A#2 A#2,F3 F2,C3 C2,G2 D#2,A#2 G2,D3 A2,E3 D2,A2', 8, 4), 0.7),
  argus: duo(0.21, ARGUS, ARGUS_BASS, 0.9),
  archive: duo(0.5, seq(`
    E5 . . . . . . . | . . . . G5 . . . | A5 . . . . . . . | . . . . E5 . . . | F5 . . . . . . . | . . . . A5 . . . | G5 . . . . . . . | . . . . . . . .`),
  roots('C3 C3 A2 A2 F2 F2 G2 G2', 8, 4), 3.4, 'sine', 0.14),
  uprun: duo(0.15, seq(`
    E5 . G5 . A5 . | G5 . E5 . C5 . | D5 . E5 . D5 . | C5 . A4 . . . | A4 . C5 . E5 . | D5 . C5 . A4 . | G4 . A4 . C5 . | D5 . . . . . |
    E5 . G5 . A5 . | C6 . A5 . G5 . | E5 . D5 . C5 . | A4 . C5 . . . | D5 . E5 . G5 . | E5 . C5 . A4 . | C5 . D5 . B4 . | A4 . . . . . |
    A5 . . C6 . . | B5 . . G5 . . | E5 . . G5 . . | A5 . . . . . | F5 . . A5 . . | G5 . . E5 . . | D5 . . F5 . . | E5 . . . . .`),
  roots('A2,E3 C3,G3 G2,D3 A2,E3 F2,C3 D3,A3 C3,G3 G2,D3 A2,E3 F2,C3 C3,G3 F2,C3 G2,D3 C3,G3 E2,B2 A2,E3 F2,C3 G2,D3 C3,G3 A2,E3 F2,C3 C3,G3 D3,A3 E2,B2', 6, 3), 0.5),
  sentinel: duo(0.12, seq(`
    D4 . D4 F4 . A4 . . | D5 . C5 A4 . F4 . . | G4 . G4 A#4 . D5 . . | C#5 . A4 . E4 . . . | D5 . D5 F5 . D5 . . | E5 . C5 G4 . . . . | F5 . D5 A#4 . F4 . . | E4 . A4 C#5 . E5 . . |
    A5 . . . F5 . . . | G5 . . . E5 . . . | D5 . . G5 . . A#5 . | A5 . . . F5 . . . | D5 . . . F5 . . . | C5 . . . A4 . . . | B4 . . E5 . . G#5 . | A5 . . . E5 . C#5 .`),
  roots('D2,A2 D2,A2 G2,D3 A2,E3 D2,A2 C2,G2 A#2,F3 A2,E3 F2,C3 C2,G2 G2,D3 D2,A2 A#2,F3 F2,C3 E2,B2 A2,E3', 8, 4), 0.4),
  choir: duo(0.13, PLAZA, PLAZA_BASS, 0.6, 'square', 0.05),
  diver11: duo(0.21, seq(`
    E5 . . C5 . A4 | B4 . . G4 . . | A4 . . C5 . F5 | E5 . . . . . | D5 . . F5 . A5 | E5 . . C5 . . | B4 . . G#4 . B4 | A4 . . . . . |
    C5 . . F5 . . | D5 . . G5 . . | E5 . . G5 . E5 | C5 . . . . . | F5 . . D5 . A4 | A4 . . C5 . . | B4 . . E5 . D5 | G#4 . . . . .`),
  roots('A2,E3 E2,B2 F2,C3 C3,G3 D3,A3 A2,E3 E2,B2 A2,E3 F2,C3 G2,D3 C3,G3 A2,E3 D3,A3 F2,C3 E2,B2 E2,B2', 6, 3), 0.9),
  cerberus: duo(0.125, seq(`
    D5 . . . F5 . E5 . | D5 . A4 . . . . . | D5 . . . F5 . G5 . | A5 . G5 . F5 . E5 . | A#4 . . . D5 . F5 . | E5 . D5 . . . . . | C5 . . . E5 . G5 . | F5 . E5 . C5 . C#5 .`),
  roots('D2,A2 D2,A2 A#1,F2 C2,G2 A#1,F2 G2,D3 C2,G2 C2,A2', 8, 4), 0.4),
  argument: duo(0.115, ARGUS, ARGUS_BASS, 0.45, 'sawtooth', 0.06),
} satisfies Record<string, Theme>;
