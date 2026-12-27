/**
 * Partituras. Cada pista es una lista de pasos: «A4» es una nota, «A3+C4» un acorde y «.» un silencio.
 * El tema de la fiesta y el de la Cámara Hacedora comparten melodía a propósito:
 * más adelante se descubre que era un canto fúnebre.
 */
import type { MusicId } from '../core/types';
import { aureliaThemes } from './aureliaThemes';
import { sunkenThemes } from './sunkenThemes';

export interface Track {
  wave: OscillatorType | 'drum';
  gain: number;
  /** Duración de cada nota en segundos. */
  length: number;
  attack?: number;
  notes: string[];
}

export interface Theme {
  stepS: number;
  tracks: Track[];
}

const seq = (text: string): string[] => text.trim().split(/[\s|]+/);
const times = (text: string, n: number): string => Array.from({ length: n }, () => text).join(' ');

const FESTIVAL_MELODY = seq(`
  E5 . G5 . A5 . | G5 . E5 . C5 . | D5 . E5 . D5 . | C5 . A4 . . . |
  A4 . C5 . E5 . | D5 . C5 . A4 . | G4 . A4 . C5 . | D5 . . . . . |
  E5 . G5 . A5 . | C6 . A5 . G5 . | E5 . D5 . C5 . | A4 . C5 . . . |
  D5 . E5 . G5 . | E5 . C5 . A4 . | C5 . D5 . B4 . | A4 . . . . . `);
const FESTIVAL_BASS = seq(`
  A2 . . . . . | C3 . . . . . | G2 . . . . . | A2 . . . . . | F2 . . . . . | D3 . . . . . | C3 . . . . . | G2 . . . . . |
  A2 . . . . . | F2 . . . . . | C3 . . . . . | F2 . . . . . | G2 . . . . . | C3 . . . . . | E2 . . . . . | A2 . . . . . `);

/** La canción que Elia cantaba al plantar. Barnaby la tararea en el capítulo 2. */
const ELIA_MELODY = `
  A4 . D5 . E5 . | F#5 . . E5 D5 . | E5 . C#5 . A4 . | D5 . . . . . |
  F#5 . E5 . D5 . | B4 . . D5 . . | E5 . G5 . F#5 . | E5 . . . . . `;
const ELIA_BASS = `
  D3 . . A3 . . | G2 . . D3 . . | A2 . . E3 . . | D3 . . A2 . . |
  B2 . . F#3 . . | G2 . . D3 . . | E3 . . B2 . . | A2 . . E3 . . `;
const ELIA_CHORDS = `
  . . D4+F#4 . . D4+F#4 | . . B3+D4 . . B3+D4 | . . C#4+E4 . . C#4+E4 | . . D4+F#4 . . . |
  . . B3+D4 . . B3+D4 | . . B3+D4 . . B3+D4 | . . B3+E4 . . B3+E4 | . . C#4+E4 . . . `;

/** La Grada: la única canción contenta con motivo. Después de la botadura es la misma, sin percusión y despacio. */
const STAND_MELODY = `
  D5 . B4 G4 . B4 | D5 . E5 D5 . . | C5 . A4 F#4 . A4 | B4 . . . . D5 | G5 . D5 B4 . D5 | E5 . C5 A4 . C5 | B4 . D5 C5 . A4 | G4 . . . . . |
  E5 . E5 E5 . D5 | C5 . E5 G5 . . | D5 . D5 D5 . C5 | B4 . D5 G5 . . | C5 . E5 A5 . G5 | F#5 . D5 A4 . . | B4 . G4 A4 . F#4 | G4 . . . . .`;
const STAND_BASS = `
  G2 . D3 G2 . D3 | G2 . D3 G2 . D3 | D2 . A2 D2 . A2 | G2 . D3 G2 . D3 | G2 . D3 G2 . D3 | C3 . G2 A2 . E2 | D2 . A2 D2 . A2 | G2 . D3 G2 . . |
  C3 . G2 C3 . G2 | C3 . G2 C3 . G2 | G2 . D3 G2 . D3 | G2 . D3 G2 . D3 | A2 . E3 A2 . E3 | D2 . A2 D2 . A2 | G2 . G2 D2 . D2 | G2 . . . . .`;

/** Los Cuatro cascos: la misma pieza, con menos pistas cada vez. */
const hullTheme = (count: number): Theme => ({
  stepS: 0.2,
  tracks: [
    { wave: 'triangle' as const, gain: 0.17, length: 0.9, notes: seq(`
      E5 . . C5 . . B4 . | A4 . . . . . . . | F5 . . D5 . . C5 . | B4 . . . . . . . | E5 . . C5 . . A4 . | G4 . . B4 . . D5 . | C5 . . . B4 . . . | A4 . . . . . . .`) },
    { wave: 'sine' as const, gain: 0.2, length: 0.8, notes: seq(`
      A2 . . . E3 . . . | F2 . . . C3 . . . | D2 . . . A2 . . . | E2 . . . B2 . . . | A2 . . . E3 . . . | G2 . . . D3 . . . | F2 . . . E2 . . . | A2 . . . E3 . . .`) },
    { wave: 'square' as const, gain: 0.03, length: 0.12, notes: seq(times('A4 . E4 . C5 . E4 .', 8)) },
  ].slice(0, count),
});

const BASE = {
  // Portada: casi nada, y de a poco un poco más.
  title: {
    stepS: 0.34,
    tracks: [
      { wave: 'sine', gain: 0.2, length: 2.2, attack: 0.01, notes: seq(`
        A4 . . . . . . . | D5 . . . E5 . . . | A4 . . . . . . . | . . . . F4 . . . | A#4 . . . . . . . | D5 . . . C5 . . . | A4 . . . . . . . | . . . . . . . . |
        A4 . . D5 . . E5 . | . . F5 . E5 . D5 . | A4 . . . A#4 . D5 . | C#5 . . . A4 . . . | A4 . . D5 . . E5 . | . . G5 . F5 . C5 . | D5 . . . A#4 . G4 . | A4 . . . . . . .`) },
      { wave: 'triangle', gain: 0.15, length: 2.4, attack: 0.02, notes: seq(`
        D2 . . . . . . . | . . . . . . . . | A#1 . . . . . . . | . . . . . . . . | G2 . . . . . . . | . . . . . . . . | D2 . . . . . . . | . . . . . . . . |
        D2 . A2 . F3 . . . | A#1 . F2 . D3 . . . | G1 . D2 . A#2 . . . | A1 . E2 . C#3 . . . | D2 . A2 . F3 . . . | F2 . C3 . A3 . . . | G1 . D2 . A#2 . . . | A1 . E2 . D3 . . .`) },
    ],
  },
  dump: {
    stepS: 0.21,
    tracks: [
      { wave: 'triangle', gain: 0.24, length: 0.7, notes: seq(`
        A3 E4 A4 C5 B4 A4 E4 C4 | F3 C4 F4 A4 G4 F4 C4 A3 | C4 G4 C5 E5 D5 C5 G4 E4 | G3 D4 G4 B4 A4 G4 D4 B3`) },
      { wave: 'sine', gain: 0.2, length: 1.6, attack: 0.06, notes: seq(`
        . . . . E5 . . . | . . D5 . C5 . . . | . . . . G5 . . . | E5 . D5 . B4 . . . |
        . . . . A5 . . . | . . G5 . F5 . . . | E5 . . . . . D5 . | . . B4 . . . . .`) },
      { wave: 'sawtooth', gain: 0.045, length: 1.7, attack: 0.3, notes: seq(`
        A2+E3 . . . . . . . | F2+C3 . . . . . . . | C3+G3 . . . . . . . | G2+D3 . . . . . . .`) },
    ],
  },
  festival: {
    stepS: 0.14,
    tracks: [
      { wave: 'square', gain: 0.075, length: 0.26, notes: FESTIVAL_MELODY },
      { wave: 'triangle', gain: 0.28, length: 0.34, notes: FESTIVAL_BASS },
      { wave: 'triangle', gain: 0.1, length: 0.16, notes: seq(`
        . . C4+E4 . C4+E4 . | . . C4+G4 . C4+G4 . | . . B3+D4 . B3+D4 . | . . C4+E4 . C4+E4 . |
        . . A3+C4 . A3+C4 . | . . A3+D4 . A3+D4 . | . . C4+E4 . C4+E4 . | . . B3+D4 . B3+D4 .`) },
      { wave: 'drum', gain: 0.2, length: 0.1, notes: seq('k . h . h . | k . h . s .') },
    ],
  },
  chase: {
    stepS: 0.11,
    tracks: [
      { wave: 'sawtooth', gain: 0.1, length: 0.12, notes: seq(
        `${times('E2 E2 E3 E2 G2 E2 D3 E2', 2)} | ${times('C2 C2 C3 C2 E2 C2 B2 C2', 1)} | ${times('D2 D2 D3 D2 F#2 D2 A2 B2', 1)}`) },
      { wave: 'square', gain: 0.065, length: 0.2, notes: seq(`
        E5 . . B4 . . G4 . | A4 . B4 . D5 . B4 . | E5 . . G5 . . F#5 . | D5 . B4 . A4 . F#4 . |
        G4 . . B4 . . E5 . | F#5 . G5 . F#5 . D5 . | C5 . . E5 . . G5 . | F#5 . D5 . B4 . . .`) },
      { wave: 'drum', gain: 0.45, length: 0.1, notes: seq('k . h . s . h k | . k h . s . h h') },
    ],
  },
  boss: {
    stepS: 0.1,
    tracks: [
      { wave: 'sawtooth', gain: 0.12, length: 0.13, notes: seq(
        `${times('D2 D2 . D2 D2 . F2 D2', 2)} ${times('A#1 A#1 . A#1 A#1 . D2 A#1', 1)} ${times('C2 C2 . C2 C2 . E2 G2', 1)}`) },
      { wave: 'square', gain: 0.07, length: 0.24, notes: seq(`
        D5 . . . F5 . E5 . | D5 . A4 . . . . . | D5 . . . F5 . G5 . | A5 . G5 . F5 . E5 . |
        A#4 . . . D5 . F5 . | E5 . D5 . . . . . | C5 . . . E5 . G5 . | F5 . E5 . C5 . C#5 .`) },
      { wave: 'sawtooth', gain: 0.03, length: 0.8, attack: 0.05, notes: seq(`
        D4+A4 . . . . . . . | D4+A4 . . . . . . . | A#3+F4 . . . . . . . | C4+G4 . . . . . . .`) },
      { wave: 'drum', gain: 0.55, length: 0.1, notes: seq('k . h k s . h . | k k h . s . h s') },
    ],
  },
  // Subjefes: un duelo entre dos que se miden.
  rival: {
    stepS: 0.108,
    tracks: [
      { wave: 'sawtooth', gain: 0.1, length: 0.12, notes: seq(
        `${times('G1 . G1 G2 . G1 D2 G1', 2)} D#1 . D#1 D#2 . D#1 A#1 D#1 F1 . F1 F2 . F1 C2 F1 G1 . G1 G2 . G1 D2 G1 C2 . C2 C3 . C2 G2 C2 ${times('D2 . D2 D3 . D2 A2 D2', 2)}`) },
      { wave: 'square', gain: 0.065, length: 0.2, notes: seq(`
        G4 . A#4 D5 . C5 . A#4 | D5 . . F5 . D5 C5 . | D#5 . D5 . A#4 . G4 . | A4 . C5 . F5 . . . |
        G5 . F5 D5 . F5 . D5 | D#5 . . G5 . D#5 C5 . | D5 . F#5 . A5 . F#5 . | D5 . . . A4 . . .`) },
      { wave: 'drum', gain: 0.5, length: 0.1, notes: seq('k . h k s . k h') },
    ],
  },
  // Lo que caza a oscuras: un latido y una melodía que sube medio tono y se arrepiente.
  dread: {
    stepS: 0.17,
    tracks: [
      { wave: 'sine', gain: 0.24, length: 0.22, notes: seq('D2 . D2 . . . . . | D2 . D2 . . . . . | D#2 . D#2 . . . . . | D#2 . D#2 . . . . .') },
      { wave: 'triangle', gain: 0.16, length: 0.9, attack: 0.05, notes: seq(`
        D3 . . . . . F3 . | D3 . . . . . . . | D#3 . . . . . G3 . | D#3 . . . . . . . |
        A3 . . . F3 . . . | D3 . . . . . F3 . | G3 . . . A#3 . . . | A3 . . . C#3 . . .`) },
      { wave: 'drum', gain: 0.4, length: 0.12, notes: seq('k . k . . . . .') },
    ],
  },
  miri: {
    stepS: 0.27,
    tracks: [
      { wave: 'triangle', gain: 0.24, length: 1.3, notes: seq(`
        G4 . C5 . E5 . D5 . | C5 . . . B4 . C5 . | A4 . C5 . F5 . E5 . | D5 . . . . . . . |
        E5 . G5 . C6 . B5 . | A5 . . . G5 . E5 . | F5 . E5 . D5 . B4 . | C5 . . . . . . .`) },
      { wave: 'sine', gain: 0.2, length: 1.1, notes: seq(`
        C3 G3 E4 G3 C3 G3 E4 G3 | A2 E3 C4 E3 A2 E3 C4 E3 | F2 C3 A3 C3 F2 C3 A3 C3 | G2 D3 B3 D3 G2 D3 B3 D3`) },
    ],
  },
  sewer: {
    stepS: 0.23,
    tracks: [
      { wave: 'triangle', gain: 0.26, length: 0.5, notes: seq(`
        D3 . . A3 . . F3 . | D3 . . A3 . C4 . . | A#2 . . F3 . . D3 . | C3 . . G3 . E3 . .`) },
      { wave: 'sine', gain: 0.17, length: 1.2, attack: 0.02, notes: seq(`
        . . . . A5 . . . | . . . . . . F5 . | . . D5 . . . . . | . . . . E5 . G5 . |
        . . . . D6 . . . | . . . . C6 . A5 . | . . A#5 . . . F5 . | . . . . . . E5 .`) },
      { wave: 'sawtooth', gain: 0.035, length: 1.8, attack: 0.4, notes: seq(`
        D2+A2 . . . . . . . | D2+A2 . . . . . . . | A#1+F2 . . . . . . . | C2+G2 . . . . . . .`) },
      { wave: 'drum', gain: 0.14, length: 0.1, notes: seq('k . . h . . k . | . . h . s . . h') },
    ],
  },
  /** Yermo: un motivo corto que parece volver desde lejos. */
  glass: {
    stepS: 0.24,
    tracks: [
      { wave: 'sine', gain: 0.19, length: 1.5, attack: 0.01, notes: seq(`
        E5 . . B5 . . A5 . | . . F#5 . . . . . | E5 . . B5 . . D6 . | . . A5 . . . . . |
        G5 . . D6 . . B5 . | . . A5 . . F#5 . . | E5 . . . . . F#5 . | . . . . . . . .`) },
      { wave: 'triangle', gain: 0.2, length: 0.9, notes: seq(`
        E3 . B3 . E4 . B3 . | D3 . A3 . D4 . A3 . | C3 . G3 . C4 . G3 . | D3 . A3 . D4 . A3 .`) },
      { wave: 'sawtooth', gain: 0.03, length: 2, attack: 0.5, notes: seq(`
        E2+B2 . . . . . . . | D2+A2 . . . . . . . | C2+G2 . . . . . . . | D2+A2 . . . . . . .`) },
      { wave: 'drum', gain: 0.12, length: 0.1, notes: seq('k . . h . . h . | . . k . . h . .') },
    ],
  },
  /** Central solar: arpegio que gira como los espejos. */
  mirrors: {
    stepS: 0.17,
    tracks: [
      { wave: 'triangle', gain: 0.17, length: 0.3, notes: seq(`
        E4 B4 E5 G5 E5 B4 . . | F#4 B4 D5 F#5 D5 B4 . . | C4 G4 C5 E5 C5 G4 . . | D4 A4 D5 F#5 D5 A4 . .`) },
      { wave: 'sine', gain: 0.2, length: 1.3, attack: 0.02, notes: seq(`
        . . . . . . B5 . | . . . . . . . . | G5 . . . . . F#5 . | . . . . . . . .`) },
      { wave: 'sine', gain: 0.22, length: 1, notes: seq('E2 . . . . . . . | B2 . . . . . . . | C3 . . . . . . . | D3 . . . . . . .') },
      { wave: 'drum', gain: 0.13, length: 0.1, notes: seq('k . h . h . h .') },
    ],
  },
  /** La Zanja: casi nada. Una nota que insiste y un pulso debajo. */
  trench: {
    stepS: 0.32,
    tracks: [
      { wave: 'sine', gain: 0.2, length: 2, attack: 0.05, notes: seq(`
        A4 . . . . . . . | . . . . G4 . . . | A4 . . . . . . . | . . . . . . . . |
        C5 . . . . . B4 . | . . . . . . . . | A4 . . . E4 . . . | . . . . . . . .`) },
      { wave: 'sawtooth', gain: 0.03, length: 2.6, attack: 0.8, notes: seq('A1+E2 . . . . . . . | . . . . . . . . | F1+C2 . . . . . . . | . . . . . . . .') },
      { wave: 'drum', gain: 0.12, length: 0.1, notes: seq('k . . . . . . . | k k . . . . . .') },
    ],
  },
  /** Crisol: martillos a compás. La melodía entra donde el metal deja un hueco. */
  forge: {
    stepS: 0.15,
    tracks: [
      { wave: 'sawtooth', gain: 0.085, length: 0.16, notes: seq(`
        E2 . E2 . G2 . E2 . | E2 . E2 . A2 . G2 . | C2 . C2 . E2 . C2 . | D2 . D2 . F#2 . D2 .`) },
      { wave: 'triangle', gain: 0.2, length: 0.5, notes: seq(`
        . . . . E4 . G4 . | B4 . . A4 . . G4 . | . . . . E4 . G4 . | F#4 . . D4 . . . . |
        . . . . E4 . B4 . | C5 . . B4 . . A4 . | G4 . . E4 . . C4 . | D4 . . F#4 . . . .`) },
      { wave: 'sine', gain: 0.1, length: 0.12, notes: seq('E6 . . . . . B5 . | . . . . E6 . . .') },
      { wave: 'drum', gain: 0.4, length: 0.1, notes: seq('k . . s . . k . | k . . s . h s .') },
    ],
  },
  /** La Torre: un vals de salón, un poco demasiado tranquilo. */
  office: {
    stepS: 0.26,
    tracks: [
      { wave: 'triangle', gain: 0.2, length: 0.8, notes: seq(`
        E5 . . D#5 . . | E5 . . B4 . . | C5 . . B4 . . | A4 . . . . . | G4 . . A4 . . | B4 . . E4 . . | F#4 . . G4 . . | F#4 . . . . .`) },
      { wave: 'sine', gain: 0.18, length: 0.5, notes: seq(`
        E2 . B3 . B3 . | G2 . B3 . B3 . | A2 . C4 . C4 . | A2 . C4 . C4 . | E2 . B3 . B3 . | E2 . G3 . G3 . | B2 . D#4 . D#4 . | B2 . D#4 . D#4 .`) },
      { wave: 'drum', gain: 0.09, length: 0.1, notes: seq('h . . . . . | . . . . . . | . . h . . . | . . . . . .') },
    ],
  },
  inn: {
    stepS: 0.2,
    tracks: [
      { wave: 'triangle', gain: 0.22, length: 0.45, notes: seq(`
        A4 . C5 . E5 . D5 C5 | B4 . . G4 . . . . | A4 . C5 . D5 . E5 G5 | E5 . . . . . . . |
        F5 . E5 . D5 . C5 D5 | E5 . . C5 . . A4 . | B4 . C5 . B4 . G4 . | A4 . . . . . . .`) },
      { wave: 'sine', gain: 0.2, length: 0.6, notes: seq(`
        A2 . E3 . A3 . E3 . | G2 . D3 . G3 . D3 . | F2 . C3 . F3 . C3 . | A2 . E3 . A3 . E3 .`) },
      { wave: 'drum', gain: 0.12, length: 0.1, notes: seq('k . h . . h k .') },
    ],
  },
  chamber: {
    stepS: 0.36,
    tracks: [
      { wave: 'sine', gain: 0.22, length: 2.2, attack: 0.04, notes: FESTIVAL_MELODY },
      { wave: 'sine', gain: 0.2, length: 2.6, attack: 0.2, notes: FESTIVAL_BASS },
    ],
  },
  /** El Cauce: la melodía de la fiesta, muy lenta y con huecos, como un río que falta. */
  river: {
    stepS: 0.3,
    tracks: [
      { wave: 'triangle', gain: 0.2, length: 1.4, attack: 0.02, notes: seq(`
        E4 . . G4 . . A4 . | . . G4 . . . E4 . | C4 . . D4 . . E4 . | . . . . D4 . . . |
        A3 . . C4 . . E4 . | . . D4 . . . C4 . | G3 . . A3 . . C4 . | . . . . . . . .`) },
      { wave: 'sine', gain: 0.22, length: 2.6, attack: 0.1, notes: seq(`
        A2 . . . . . . . | C3 . . . . . . . | F2 . . . . . . . | G2 . . . . . . . |
        A2 . . . . . . . | D3 . . . . . . . | C3 . . . . . . . | E2 . . . . . . .`) },
      { wave: 'sawtooth', gain: 0.026, length: 2.4, attack: 0.7, notes: seq(`
        A3+C4+E4 . . . . . . . | . . . . . . . . | F3+A3+C4 . . . . . . . | G3+B3+D4 . . . . . . .`) },
      { wave: 'drum', gain: 0.16, length: 0.12, notes: seq('k . . . . . h . | . . . . k . . .') },
    ],
  },
  /** Puerto Salvia: un vals de acordeón a media luz. */
  harbor: {
    stepS: 0.24,
    tracks: [
      { wave: 'square', gain: 0.05, length: 0.6, attack: 0.03, notes: seq(`
        A4 . C5 | E5 . D5 | C5 . B4 | A4 . . | F4 . A4 | C5 . B4 | A4 . G#4 | A4 . . |
        E5 . F5 | G5 . E5 | D5 . C5 | B4 . . | C5 . A4 | F4 . E4 | G#4 . B4 | A4 . .`) },
      { wave: 'triangle', gain: 0.26, length: 0.6, notes: seq(`
        A2 . . | A2 . . | E2 . . | A2 . . | F2 . . | D3 . . | E3 . . | A2 . . |
        C3 . . | C3 . . | G2 . . | G2 . . | F2 . . | D3 . . | E3 . . | A2 . .`) },
      { wave: 'sawtooth', gain: 0.03, length: 0.3, attack: 0.02, notes: seq(`
        . A3+C4 A3+C4 | . A3+C4 A3+C4 | . G#3+B3 G#3+B3 | . A3+C4 A3+C4 | . A3+C4 A3+C4 | . A3+D4 A3+D4 | . G#3+D4 G#3+D4 | . A3+C4 A3+C4 |
        . G3+E4 G3+E4 | . G3+E4 G3+E4 | . G3+B3 G3+B3 | . G3+D4 G3+D4 | . A3+C4 A3+C4 | . A3+D4 A3+D4 | . G#3+D4 G#3+D4 | . A3+C4 A3+C4`) },
    ],
  },
  /** Galerías: arpegios que gotean. */
  gallery: {
    stepS: 0.2,
    tracks: [
      { wave: 'sine', gain: 0.2, length: 1.5, notes: seq(`
        D4 A4 F5 A4 E5 A4 D5 A4 | C4 G4 E5 G4 D5 G4 C5 G4 | A#3 F4 D5 F4 C5 F4 A#4 F4 | A3 E4 C#5 E4 B4 E4 A4 E4`) },
      { wave: 'triangle', gain: 0.13, length: 2.2, attack: 0.05, notes: seq(`
        . . . . A5 . . . | . . . . . . G5 . | . . . . F5 . . . | . . E5 . . . . . |
        D6 . . . . . C6 . | . . . . G5 . . . | A#5 . . . . . A5 . | . . . . . . . .`) },
      { wave: 'sawtooth', gain: 0.028, length: 1.8, attack: 0.5, notes: seq(`
        D3+A3 . . . . . . . | C3+G3 . . . . . . . | A#2+F3 . . . . . . . | A2+E3 . . . . . . .`) },
    ],
  },
  /** Pueblo hundido: el canto de la Cámara, oído desde el fondo. */
  drowned: {
    stepS: 0.42,
    tracks: [
      { wave: 'sine', gain: 0.2, length: 3.2, attack: 0.12, notes: seq(`
        E4 . . G4 . . | A4 . . . . . | G4 . . E4 . . | C4 . . . . . | D4 . . E4 . . | D4 . . C4 . . | A3 . . . . . | . . . . . .`) },
      { wave: 'triangle', gain: 0.18, length: 3, attack: 0.2, notes: seq(`
        A2 . . . . . | F2 . . . . . | C3 . . . . . | A2 . . . . . | D3 . . . . . | G2 . . . . . | F2 . . . . . | E2 . . . . .`) },
      { wave: 'sine', gain: 0.07, length: 1.2, notes: seq('. . . . B5 . | . . . . . . | . . E6 . . . | . . . . . .') },
    ],
  },
  /** Compuertas: ruedas que giran a tiempo. */
  sluice: {
    stepS: 0.15,
    tracks: [
      { wave: 'triangle', gain: 0.27, length: 0.24, notes: seq(`
        D2 . D3 . D2 . A2 . | D2 . D3 . F2 . A2 . | A#1 . A#2 . A#1 . F2 . | C2 . C3 . C2 . G2 .`) },
      { wave: 'square', gain: 0.055, length: 0.42, notes: seq(`
        A4 . . D5 . . F5 . | E5 . . D5 . . A4 . | A#4 . . D5 . . F5 . | G5 . . E5 . . C5 . |
        A4 . . . . . D5 . | F5 . . E5 . . D5 . | D5 . . F5 . . A#5 . | G5 . . . . . E5 .`) },
      { wave: 'sawtooth', gain: 0.026, length: 1.1, attack: 0.1, notes: seq(`
        D3+F3+A3 . . . . . . . | D3+F3+A3 . . . . . . . | A#2+D3+F3 . . . . . . . | C3+E3+G3 . . . . . . .`) },
      { wave: 'drum', gain: 0.32, length: 0.1, notes: seq('k . h . s . h . | k . h h s . h .') },
    ],
  },
  // Viento sobre tocones: dos notas que no terminan de resolverse.
  stumps: {
    stepS: 0.24,
    tracks: [
      { wave: 'triangle', gain: 0.24, length: 0.8, notes: seq(`
        D3 . A3 . C4 . A3 . | A#2 . F3 . A3 . F3 . | C3 . G3 . A#3 . G3 . | A2 . E3 . G3 . E3 .`) },
      { wave: 'sine', gain: 0.17, length: 1.9, attack: 0.1, notes: seq(`
        . . . . A4 . . . | . . . . . . G4 . | . . . . F4 . . . | . . E4 . . . . . |
        . . . . D5 . . . | . . . . . . C5 . | . . . . A#4 . G4 . | A4 . . . . . . .`) },
      { wave: 'sawtooth', gain: 0.03, length: 1.8, attack: 0.5, notes: seq(`
        D3+A3 . . . . . . . | A#2+F3 . . . . . . . | C3+G3 . . . . . . . | A2+E3 . . . . . . .`) },
    ],
  },
  // Nudo: el acompañamiento de una canción que nadie canta.
  knot: {
    stepS: 0.2,
    tracks: [
      { wave: 'triangle', gain: 0.24, length: 0.5, notes: seq(ELIA_BASS) },
      { wave: 'sine', gain: 0.1, length: 0.5, notes: seq(ELIA_CHORDS) },
    ],
  },
  // La canción de Elia, completa: suena cuando Pico termina su instrumento.
  song: {
    stepS: 0.2,
    tracks: [
      { wave: 'triangle', gain: 0.24, length: 0.5, notes: seq(ELIA_BASS) },
      { wave: 'sine', gain: 0.1, length: 0.5, notes: seq(ELIA_CHORDS) },
      { wave: 'triangle', gain: 0.24, length: 0.9, attack: 0.01, notes: seq(ELIA_MELODY) },
      { wave: 'square', gain: 0.02, length: 0.5, notes: seq(ELIA_MELODY) },
    ],
  },
  // Aserradero: la sierra marca el paso.
  mill: {
    stepS: 0.14,
    tracks: [
      { wave: 'triangle', gain: 0.28, length: 0.22, notes: seq(`
        E2 . E2 E3 . E2 . B2 | E2 . E2 E3 . G2 . B2 | A2 . A2 A3 . A2 . E3 | B2 . B2 B3 . F#2 . B2`) },
      { wave: 'square', gain: 0.05, length: 0.3, notes: seq(`
        B4 . . E5 . . D5 . | B4 . . G4 . . A4 . | C5 . . E5 . . D5 . | B4 . . F#4 . . . . |
        E5 . . G5 . . F#5 . | E5 . . D5 . . B4 . | C5 . . A4 . . C5 . | B4 . . . . D#5 . .`) },
      { wave: 'drum', gain: 0.32, length: 0.1, notes: seq('k . h h s . h . | k . h k s . h h') },
    ],
  },
  // Bosque con Nombres: la canción de Elia, muy lenta, como si la tarareara otro.
  woods: {
    stepS: 0.27,
    tracks: [
      { wave: 'sine', gain: 0.22, length: 1.7, attack: 0.05, notes: seq(ELIA_MELODY) },
      { wave: 'triangle', gain: 0.15, length: 1.1, notes: seq(`
        D3 A3 D4 F#4 A4 F#4 | G2 D3 G3 B3 D4 B3 | A2 E3 A3 C#4 E4 C#4 | D3 A3 D4 F#4 D4 A3 |
        B2 F#3 B3 D4 F#4 D4 | G2 D3 G3 B3 D4 B3 | E3 B3 E4 G4 E4 B3 | A2 E3 A3 C#4 E4 C#4`) },
      { wave: 'sawtooth', gain: 0.022, length: 1.9, attack: 0.6, notes: seq(`
        D3+F#3+A3 . . . . . | G2+B2+D3 . . . . . | A2+C#3+E3 . . . . . | D3+F#3+A3 . . . . . |
        B2+D3+F#3 . . . . . | G2+B2+D3 . . . . . | E3+G3+B3 . . . . . | A2+C#3+E3 . . . . .`) },
    ],
  },
  kiln: {
    stepS: 0.16,
    tracks: [
      { wave: 'triangle', gain: 0.28, length: 0.34, notes: seq(`
        C2 . . G2 . . C3 . | C2 . . G#2 . . C3 . | F2 . . C3 . . F3 . | G2 . . D3 . . B2 .`) },
      { wave: 'square', gain: 0.045, length: 0.5, attack: 0.02, notes: seq(`
        . . G4 . . . C5 . | . . D#5 . . . D5 . | . . C5 . . . G#4 . | . . B4 . . . . . |
        . . G4 . . . D#5 . | . . F5 . . . D#5 . | . . D5 . . . C5 . | . . B4 . D5 . . .`) },
      { wave: 'sawtooth', gain: 0.03, length: 1.2, attack: 0.3, notes: seq(`
        C3+D#3+G3 . . . . . . . | G#2+C3+D#3 . . . . . . . | F2+G#2+C3 . . . . . . . | G2+B2+D3 . . . . . . .`) },
      { wave: 'drum', gain: 0.26, length: 0.1, notes: seq('k . . h . . k . | k . . h . h s .') },
    ],
  },
  // Casa Cardo: un vals demasiado correcto.
  manor: {
    stepS: 0.17,
    tracks: [
      { wave: 'triangle', gain: 0.24, length: 0.4, notes: seq(`
        G2 . . . . . | D3 . . . . . | D#3 . . . . . | A#2 . . . . . | C3 . . . . . | G2 . . . . . | D3 . . . . . | D2 . . . . .`) },
      { wave: 'sine', gain: 0.11, length: 0.25, notes: seq(`
        . . A#3+D4 . A#3+D4 . | . . A3+C4 . A3+C4 . | . . G3+A#3 . G3+A#3 . | . . F3+D4 . F3+D4 . |
        . . G3+D#4 . G3+D#4 . | . . A#3+D4 . A#3+D4 . | . . A3+F#4 . A3+F#4 . | . . F#3+C4 . F#3+C4 .`) },
      { wave: 'square', gain: 0.05, length: 0.45, notes: seq(`
        D5 . . G5 . A5 | F#5 . . D5 . . | D#5 . . G5 . A#5 | A5 . F5 . D5 . | D#5 . C5 . G4 . | A#4 . . D5 . G5 | F#5 . A5 . C6 . | A5 . F#5 . D5 .`) },
    ],
  },
  // La Mancha: las bombas marcan el pulso; arriba, casi nada.
  tar: {
    stepS: 0.24,
    tracks: [
      { wave: 'triangle', gain: 0.3, length: 0.7, notes: seq(`
        D2 . . . A2 . . . | D2 . . . A#2 . . . | C2 . . . G2 . . . | A#1 . . . A2 . . .`) },
      { wave: 'sine', gain: 0.14, length: 1.6, attack: 0.05, notes: seq(`
        . . A4 . . . F4 . | . . . . D4 . . . | . . G4 . . . E4 . | . . . . F4 . E4 . |
        . . D5 . . . A4 . | . . . . A#4 . . . | . . G4 . . . . . | . . F4 . E4 . . .`) },
      { wave: 'sawtooth', gain: 0.024, length: 1.9, attack: 0.6, notes: seq(`
        D3+F3 . . . . . . . | D3+A#3 . . . . . . . | C3+G3 . . . . . . . | A#2+F3 . . . . . . .`) },
      { wave: 'drum', gain: 0.2, length: 0.1, notes: seq('k . . . . . h . | . . k . . . . .') },
    ],
  },
  // Candil: una canción de cuna para gente que no sabe qué es la noche.
  candle: {
    stepS: 0.22,
    tracks: [
      { wave: 'triangle', gain: 0.2, length: 0.8, notes: seq(`
        F2 C3 A3 | F2 C3 A3 | A#2 F3 D4 | A#2 F3 D4 | G2 D3 A#3 | C3 G3 E4 | F2 C3 A3 | C3 G3 A#3`) },
      { wave: 'sine', gain: 0.2, length: 1.1, attack: 0.02, notes: seq(`
        C5 . . | A4 . C5 | D5 . . | F5 . D5 | A#4 . D5 | C5 . G4 | A4 . . | . . . |
        C5 . . | F5 . E5 | D5 . . | A#4 . D5 | G4 . A#4 | A4 . G4 | F4 . . | . . .`) },
      { wave: 'square', gain: 0.018, length: 0.5, notes: seq(`
        . A5 . | . A5 . | . A#5 . | . A#5 . | . G5 . | . G5 . | . A5 . | . G5 .`) },
    ],
  },
  tank: {
    stepS: 0.17,
    tracks: [
      { wave: 'triangle', gain: 0.28, length: 0.3, notes: seq(`
        C2 . C2 . D#2 . C2 . | C2 . C2 . F2 . F#2 . | G#1 . G#1 . C2 . D#2 . | G1 . G1 . B1 . D2 .`) },
      { wave: 'square', gain: 0.04, length: 0.24, notes: seq(`
        . . G4 . . D#4 . . | . . G4 . . F#4 . . | . . D#4 . . C4 . . | . . D4 . . B3 . . |
        . . C5 . . G4 . . | . . A4 . . F#4 . . | . . G#4 . . D#4 . . | . . G4 . F4 . D4 .`) },
      { wave: 'drum', gain: 0.24, length: 0.1, notes: seq('k . h . . . h . | s . h . k . . .') },
    ],
  },
  // Ala Cerrada: la música se retira. Queda un zumbido y, muy de vez en cuando, una nota que no resuelve.
  ward: {
    stepS: 0.5,
    tracks: [
      { wave: 'sawtooth', gain: 0.022, length: 6.4, attack: 2.2, notes: seq('C2+G2 . . . . . . . . . . . | C2+F#2 . . . . . . . . . . .') },
      { wave: 'sine', gain: 0.07, length: 2.6, attack: 0.01, notes: seq(`
        . . . . . . . D#5 . . . . | . . . . . . . . . . . . | . . . . D5 . . . . . . . | . . . . . . . . . . A4 .`) },
    ],
  },
  burn: {
    stepS: 0.13,
    tracks: [
      { wave: 'triangle', gain: 0.28, length: 0.24, notes: seq(`
        A1 . A2 . A1 . G2 . | A1 . A2 . C3 . B2 . | F1 . F2 . F1 . E2 . | G1 . G2 . B2 . D3 .`) },
      { wave: 'square', gain: 0.05, length: 0.32, notes: seq(`
        E5 . . C5 . . A4 . | E5 . . D5 . C5 . . | F5 . . C5 . . A4 . | G5 . . F5 . D5 . . |
        E5 . . A5 . . G5 . | E5 . . D5 . B4 . . | C5 . . F5 . . E5 . | D5 . B4 . G4 . . .`) },
      { wave: 'sawtooth', gain: 0.026, length: 1, attack: 0.2, notes: seq(`
        A2+C3+E3 . . . . . . . | A2+C3+E3 . . . . . . . | F2+A2+C3 . . . . . . . | G2+B2+D3 . . . . . . .`) },
      { wave: 'drum', gain: 0.3, length: 0.1, notes: seq('k . h . s . h h | k . k . s . h .') },
    ],
  },
  // El Pozo: cada compás baja un poco más.
  pit: {
    stepS: 0.2,
    tracks: [
      { wave: 'triangle', gain: 0.3, length: 0.6, notes: seq(`
        E2 . . B2 . . E3 . | D#2 . . B2 . . D#3 . | D2 . . A2 . . D3 . | C#2 . . A2 . . C#3 . |
        C2 . . G2 . . C3 . | B1 . . F#2 . . B2 . | A#1 . . F#2 . . A#2 . | B1 . . F#2 . . . .`) },
      { wave: 'sine', gain: 0.13, length: 1.2, attack: 0.03, notes: seq(`
        . . B4 . . . G4 . | . . . . F#4 . . . | . . A4 . . . F#4 . | . . . . E4 . . . |
        . . G4 . . . E4 . | . . . . D#4 . . . | . . F#4 . . . C#4 . | . . D#4 . . . . .`) },
      { wave: 'drum', gain: 0.2, length: 0.1, notes: seq('k . . . h . . . | k . . . . . s .') },
    ],
  },
  // El Tajo: una tonada de cuerda pulsada, con muchos silencios. Nadie quiere tocar fuerte.
  quarry: {
    stepS: 0.24,
    tracks: [
      { wave: 'triangle', gain: 0.24, length: 0.5, notes: seq(`
        D3 . . A3 . . D4 . | C3 . . G3 . . C4 . | A#2 . . F3 . . A#3 . | A2 . . E3 . . C#4 . |
        D3 . . A3 . . F4 . | C3 . . G3 . . E4 . | G2 . . D3 . . A#3 . | A2 . . E3 . . . .`) },
      { wave: 'sine', gain: 0.12, length: 0.9, attack: 0.02, notes: seq(`
        . . F5 . E5 . D5 . | . . . . . . . . | D5 . C5 . . . A4 . | . . . . . . . . |
        . . A5 . G5 . F5 . | E5 . . . . . . . | D5 . A#4 . . . D5 . | C#5 . . . . . . .`) },
      { wave: 'drum', gain: 0.1, length: 0.1, notes: seq('k . . . . . h . | . . . . h . . .') },
    ],
  },
  // Susurro: una caja de música envuelta en tela.
  felt: {
    stepS: 0.26,
    tracks: [
      { wave: 'sine', gain: 0.17, length: 0.9, attack: 0.015, notes: seq(`
        F4 . A4 . C5 . | A4 . . . G4 . | E4 . G4 . C5 . | G4 . . . . . |
        D4 . F4 . A4 . | F4 . . . E4 . | C4 . E4 . G4 . | F4 . . . . . `) },
      { wave: 'triangle', gain: 0.14, length: 1.4, attack: 0.05, notes: seq(`
        F2 . . . . . | D3 . . . . . | C3 . . . . . | E3 . . . . . |
        D3 . . . . . | A#2 . . . . . | C3 . . . . . | F2 . . . . . `) },
    ],
  },
  // Galerías mudas: madera que cruje y un pulso muy bajo.
  shaft: {
    stepS: 0.32,
    tracks: [
      { wave: 'triangle', gain: 0.26, length: 1, notes: seq(`
        G2 . . . . . D2 . | G2 . . . . . . . | D#2 . . . . . A#1 . | D2 . . . . . . .`) },
      { wave: 'sine', gain: 0.09, length: 1.8, attack: 0.05, notes: seq(`
        . . . D5 . . . . | . . A#4 . . . . . | . . . G4 . . . . | . . . . F#4 . . . |
        . . . . . . . . | . . . D5 . D#5 . . | . . . . . A#4 . . | . . . . . . . .`) },
      { wave: 'drum', gain: 0.12, length: 0.08, notes: seq('. . . . . . . h | . . . h . . . .') },
    ],
  },
  // La Geoda: las cinco notas de los cristales, que casi nunca se repiten en el mismo orden.
  geode: {
    stepS: 0.36,
    tracks: [
      { wave: 'sine', gain: 0.13, length: 2.2, attack: 0.01, notes: seq(`
        C5 . . G5 . . . | . F5 . . . D5 . | . . A5 . . . . | G5 . . . C5 . . |
        . D5 . . . . F5 | . . . . G5 . . | A5 . . . . . . | . . C5 . . . .`) },
      { wave: 'triangle', gain: 0.08, length: 4.6, attack: 1.4, notes: seq(`
        F3+C4 . . . . . . | . . . . . . . | D3+A3 . . . . . . | . . . . . . . |
        A#2+F3 . . . . . . | . . . . . . . | C3+G3 . . . . . . | . . . . . . .`) },
    ],
  },
  // Oído Nueve: tres golpes, pausa, tres golpes. Alguien contesta más bajo.
  listen: {
    stepS: 0.3,
    tracks: [
      { wave: 'sine', gain: 0.24, length: 0.16, notes: seq(`
        G2 G2 G2 . . . . . | G2 G2 G2 . . . . . | . . . . . . . . | . . . . . . . . `) },
      { wave: 'sine', gain: 0.1, length: 0.16, notes: seq(`
        . . . . . . . . | . . . . . . . . | D2 D2 D2 . . . . . | D2 D2 D2 . . . . .`) },
      { wave: 'triangle', gain: 0.05, length: 7, attack: 2.4, notes: seq(`
        A#3+D4 . . . . . . . | . . . . . . . . . . . . . . . . | A3+D4 . . . . . . . | . . . . . . . . . . . . . . . .`) },
    ],
  },
  // La Veta: la máquina marca el compás.
  vein: {
    stepS: 0.16,
    tracks: [
      { wave: 'sawtooth', gain: 0.055, length: 0.26, notes: seq(`
        D2 . D2 . D3 . D2 . | D2 . D2 . C3 . A2 . | A#1 . A#1 . A#2 . A#1 . | C2 . C2 . E2 . G2 .`) },
      { wave: 'triangle', gain: 0.2, length: 0.4, notes: seq(`
        . . A4 . . G4 . F4 | . . . . E4 . . . | . . F4 . . D4 . F4 | . . E4 . . . C4 . |
        . . A4 . . A#4 . A4 | . . G4 . . . . . | . . F4 . . E4 . D4 | . . . . C#4 . . .`) },
      { wave: 'drum', gain: 0.3, length: 0.11, notes: seq('k . . h s . . . | k . k . s . . h') },
    ],
  },
  // La Linde: un vals precioso, con una nota que no es de ahí.
  marsh: {
    stepS: 0.2,
    tracks: [
      { wave: 'sine', gain: 0.16, length: 0.7, attack: 0.02, notes: seq(`
        A4 . B4 . C5 . | D5 . . B4 . . | G4 . . B4 . D5 | C5 . . . . . |
        A4 . B4 . C5 . | E5 . . D5 . . | C5 . A4 . E4 . | G#4 . . . . . `) },
      { wave: 'triangle', gain: 0.14, length: 1, attack: 0.03, notes: seq(`
        F2 . . C3 . . | F2 . . B2 . . | E2 . . B2 . . | A2 . . E3 . . |
        F2 . . C3 . . | F2 . . B2 . . | A2 . . E3 . . | E2 . . B2 . . `) },
    ],
  },
  // Promedio: cinco notas iguales. Todos los días.
  mean: {
    stepS: 0.2,
    tracks: [
      { wave: 'triangle', gain: 0.16, length: 0.3, notes: seq(`
        G4 . G4 . G4 . G4 . G4 . | G4 . G4 . G4 . G4 . G4 . | G4 . G4 . A4 . G4 . G4 . | G4 . G4 . G4 . G4 . G4 . |
        A4 . A4 . A4 . A4 . A4 . | A4 . A4 . G4 . A4 . A4 . | G4 . G4 . G4 . G4 . G4 . | G4 . G4 . G4 . G4 . G4 . `) },
      { wave: 'sine', gain: 0.18, length: 1.6, attack: 0.05, notes: seq(`
        C3 . . . . . G2 . . . | C3 . . . . . G2 . . . | A2 . . . . . E2 . . . | C3 . . . . . G2 . . . |
        F2 . . . . . C3 . . . | F2 . . . . . C3 . . . | C3 . . . . . G2 . . . | C3 . . . . . G2 . . . `) },
    ],
  },
  // Los Invernaderos: todo crece demasiado rápido.
  hothouse: {
    stepS: 0.15,
    tracks: [
      { wave: 'triangle', gain: 0.2, length: 0.36, notes: seq(`
        E4 . . F4 . . G4 . | A4 . G4 . F4 . . . | E4 . . B4 . . A4 . | G4 . . . F4 . . . |
        E5 . . D5 . . C5 . | B4 . . . G4 . . . | A4 . . C5 . . A4 . | B4 . . . D#5 . . . `) },
      { wave: 'sawtooth', gain: 0.05, length: 0.24, notes: seq(`
        E2 . E3 . B2 . E2 . | F2 . F3 . C3 . F2 . | E2 . E3 . B2 . E2 . | F2 . F3 . C3 . F2 . |
        E2 . E3 . B2 . E2 . | G2 . G3 . D3 . G2 . | F2 . F3 . C3 . F2 . | B1 . B2 . F#2 . B1 . `) },
      { wave: 'drum', gain: 0.2, length: 0.09, notes: seq('k . h k . h k . | k . h . s . h h') },
    ],
  },
  // Sala de mezclas: tres goteos que no terminan de ponerse de acuerdo.
  lab: {
    stepS: 0.17,
    tracks: [
      { wave: 'sine', gain: 0.17, length: 0.5, attack: 0.005, notes: seq(`
        C5 . . G4 . . D#4 . | G4 . . . . . . . | C5 . . D#5 . . D5 . | C5 . . . G4 . . . |
        G#4 . . C5 . . D#5 . | D5 . . . . . . . | F4 . . G#4 . . C5 . | B4 . . . . . . . `) },
      { wave: 'triangle', gain: 0.2, length: 0.4, notes: seq(`
        C2 . . C3 . . G2 . | C2 . . C3 . . G2 . | C2 . . C3 . . G2 . | D#2 . . D#3 . . A#2 . |
        G#1 . . G#2 . . D#2 . | G1 . . G2 . . D2 . | F2 . . F3 . . C3 . | G1 . . G2 . . D2 . `) },
      { wave: 'drum', gain: 0.12, length: 0.06, notes: seq('h . . h . . h .') },
    ],
  },
  // Programa Calma: la espera es parte del viaje.
  calm: {
    stepS: 0.21,
    tracks: [
      { wave: 'sine', gain: 0.15, length: 1, attack: 0.01, notes: seq(`
        E5 . . G5 . . B4 . | C5 . . . . . A4 . | F5 . . E5 . . D5 . | B4 . . . . . . . |
        G5 . . F#5 . . E5 . | C#5 . . . . . E5 . | F5 . . A4 . . C5 . | B4 . . . D5 . . . `) },
      { wave: 'triangle', gain: 0.16, length: 0.6, notes: seq(`
        C3 . . G2 . . C3 . | A2 . . E2 . . A2 . | D3 . . A2 . . D3 . | G2 . . D2 . . G2 . |
        E2 . . B2 . . E2 . | A2 . . E2 . . A2 . | D3 . . A2 . . D3 . | G2 . . D2 . . G2 . `) },
      { wave: 'drum', gain: 0.07, length: 0.05, notes: seq('h . h . h . h h') },
    ],
  },
  // La Torre: sube. No hay otra dirección.
  still: {
    stepS: 0.17,
    tracks: [
      { wave: 'triangle', gain: 0.2, length: 0.55, notes: seq(`
        D4 . F4 . A4 . . . | G4 . . . E4 . . . | F4 . A#4 . D5 . . . | C5 . . . . . . . |
        D5 . . . C5 . A4 . | C5 . . . F4 . . . | A#4 . . A4 . . G4 . | A4 . . . C#5 . . . `) },
      { wave: 'sawtooth', gain: 0.05, length: 0.3, notes: seq(`
        D2 . D3 . A2 . D3 . | C2 . C3 . G2 . C3 . | A#1 . A#2 . F2 . A#2 . | C2 . C3 . G2 . C3 . |
        D2 . D3 . A2 . D3 . | F2 . F3 . C3 . F3 . | G2 . G3 . D3 . G3 . | A1 . A2 . E2 . A2 . `) },
      { wave: 'drum', gain: 0.2, length: 0.1, notes: seq('k . h . s . h .') },
    ],
  },
  // El Tendido: la tormenta empuja, y no va a ningún lado.
  line: {
    stepS: 0.15,
    tracks: [
      { wave: 'triangle', gain: 0.2, length: 0.6, notes: seq(`
        E4 . . . . . G4 . . B4 . . | A4 . . G4 . . E4 . . . . . | C5 . . . . . B4 . . G4 . . | A4 . . . . . F#4 . . D4 . . |
        E4 . . . . . B4 . . E5 . . | D5 . . . . . B4 . . G4 . . | C5 . . . . . A4 . . E4 . . | F#4 . . . . . D#4 . . . . . `) },
      { wave: 'sawtooth', gain: 0.05, length: 0.3, notes: seq(`
        E2 . E3 E2 . B2 E2 . E3 E2 . B2 | E2 . E3 E2 . B2 E2 . E3 E2 . B2 | C2 . C3 C2 . G2 C2 . C3 C2 . G2 | D2 . D3 D2 . A2 D2 . D3 D2 . A2 |
        E2 . E3 E2 . B2 E2 . E3 E2 . B2 | G2 . G3 G2 . D3 G2 . G3 G2 . D3 | A2 . A3 A2 . E3 A2 . A3 A2 . E3 | B1 . B2 B1 . F#2 B1 . B2 B1 . F#2 `) },
      { wave: 'drum', gain: 0.18, length: 0.1, notes: seq('k . h . . h s . h . . h') },
    ],
  },
  // Mediodía: una canción de cuna que no se anima a terminar.
  noon: {
    stepS: 0.19,
    tracks: [
      { wave: 'sine', gain: 0.17, length: 0.9, attack: 0.01, notes: seq(`
        A4 . C5 . F5 . . . | E5 . D5 . . . . . | D5 . . . A#4 . D5 . | C5 . . . . . . . |
        A4 . C5 . F5 . . . | A5 . F5 . . . D5 . | G5 . . . F5 . D5 . | E5 . . . . . . . `) },
      { wave: 'triangle', gain: 0.15, length: 0.5, notes: seq(`
        F2 . . C3 . . F2 . | D2 . . A2 . . D2 . | A#1 . . F2 . . A#1 . | C2 . . G2 . . C2 . |
        F2 . . C3 . . F2 . | D2 . . A2 . . D2 . | G2 . . D3 . . G2 . | C2 . . G2 . . C2 . `) },
      { wave: 'drum', gain: 0.07, length: 0.05, notes: seq('h . h h . h h .') },
    ],
  },
  // La Subestación: suena, se corta, vuelve.
  grid: {
    stepS: 0.16,
    tracks: [
      { wave: 'square', gain: 0.06, length: 0.35, notes: seq(`
        C4 . D#4 . G4 . D#4 . | . . . . . . . . | C4 . D#4 . G#4 . G4 . | . . . . . . . . |
        F4 . G#4 . C5 . G#4 . | . . . . . . . . | G4 . B4 . D5 . B4 . | . . . . . . . . `) },
      { wave: 'triangle', gain: 0.22, length: 0.5, notes: seq(`
        C2 . . C2 . . C3 . | C2 . . . . . . . | G#1 . . G#1 . . G#2 . | G#1 . . . . . . . |
        F2 . . F2 . . F3 . | F2 . . . . . . . | G1 . . G1 . . G2 . | G1 . . . . . . . `) },
      { wave: 'drum', gain: 0.2, length: 0.08, notes: seq('k . h . s . h . . . . . . . h .') },
    ],
  },
  // Las Bobinas: dos líneas que se buscan y se rechazan.
  coil: {
    stepS: 0.14,
    tracks: [
      { wave: 'sawtooth', gain: 0.06, length: 0.4, notes: seq(`
        B4 . F#4 . B4 . D5 . | C5 . G4 . C5 . E5 . | B4 . F#4 . B4 . F#5 . | E5 . C5 . G4 . . . |
        G4 . B4 . E5 . G5 . | F#5 . C#5 . A#4 . F#4 . | G4 . B4 . D5 . G5 . | F#5 . E5 . C#5 . A#4 . `) },
      { wave: 'triangle', gain: 0.22, length: 0.4, notes: seq(`
        B1 . B2 . B1 B2 . B2 | C2 . C3 . C2 C3 . C3 | B1 . B2 . B1 B2 . B2 | C2 . C3 . C2 C3 . C3 |
        E2 . E3 . E2 E3 . E3 | F#1 . F#2 . F#1 F#2 . F#2 | G1 . G2 . G1 G2 . G2 | F#1 . F#2 . F#1 F#2 . F#2 `) },
      { wave: 'drum', gain: 0.2, length: 0.08, notes: seq('k h . h s . k h') },
    ],
  },
  // La Jaula: casi nada, y lejos.
  cage: {
    stepS: 0.3,
    tracks: [
      { wave: 'sine', gain: 0.15, length: 1.6, attack: 0.05, notes: seq(`
        A4 . . . . . E4 . | . . . . F4 . . . | E4 . . . . . . . | . . . . . . . . |
        A4 . . . . . C5 . | . . . . B4 . . . | G#4 . . . . . . . | . . . . . . . . `) },
      { wave: 'triangle', gain: 0.16, length: 2.2, attack: 0.2, notes: seq(`
        A2 . . . . . . . | F2 . . . . . . . | A2 . . . . . . . | E2 . . . . . . . |
        A2 . . . . . . . | D2 . . . . . . . | E2 . . . . . . . | E2 . . . . . . . `) },
    ],
  },
  // La Corona: un minué para una sola persona.
  crown: {
    stepS: 0.17,
    tracks: [
      { wave: 'square', gain: 0.05, length: 0.6, notes: seq(`
        G4 . A#4 . D5 . | F#5 . . D5 . . | G5 . F5 . D#5 . | D#5 . . C5 . . | A4 . C5 . F5 . | D5 . . A#4 . . | G4 . A#4 . D#5 . | D5 . . . . . |
        G5 . D5 . A#4 . | A4 . . D5 . . | A#4 . D5 . G5 . | G5 . . D#5 . . | C5 . F5 . A5 . | A#5 . . F5 . . | D#5 . C5 . A4 . | F#4 . . . . . `) },
      { wave: 'triangle', gain: 0.18, length: 0.4, notes: seq(`
        G2 . D3 . D3 . | D2 . A2 . A2 . | G2 . D3 . D3 . | C2 . G2 . G2 . | F2 . C3 . C3 . | A#1 . F2 . F2 . | D#2 . A#2 . A#2 . | D2 . A2 . A2 . |
        G2 . D3 . D3 . | D2 . A2 . A2 . | G2 . D3 . D3 . | C2 . G2 . G2 . | F2 . C3 . C3 . | A#1 . F2 . F2 . | C2 . D#2 . D#2 . | D2 . A2 . A2 . `) },
      { wave: 'drum', gain: 0.1, length: 0.05, notes: seq('k . h . h .') },
    ],
  },
  // El turno: la misma canción de cuna, y esta vez termina.
  shift: {
    stepS: 0.27,
    tracks: [
      { wave: 'triangle', gain: 0.17, length: 1.2, attack: 0.02, notes: seq(`
        A4 . C5 F5 . . | E5 . D5 . . . | D5 . A#4 D5 . . | C5 . . . . . |
        A4 . C5 E5 . . | D5 . A4 . . . | A#4 . D5 G4 . . | F4 . . . . . `) },
      { wave: 'sine', gain: 0.18, length: 1.4, notes: seq(`
        F2 . . C3 . . | D2 . . A2 . . | A#1 . . F2 . . | C2 . . G2 . . |
        A1 . . E2 . . | D2 . . A2 . . | G2 . . C2 . . | F2 . . C2 . . `) },
    ],
  },
  // Astillero Coraza. Los cuatro cascos comparten partitura; cada uno toca con una pista menos.
  strand: {
    stepS: 0.26,
    tracks: [
      { wave: 'triangle', gain: 0.19, length: 1.4, attack: 0.03, notes: seq(`
        A4 . . D5 . . | F#5 . . . E5 . | D5 . . B4 . . | A4 . . . . . | G4 . . B4 . . | E5 . . . D5 . | C#5 . . A4 . . | B4 . . . . . |
        F#5 . . A5 . . | G#5 . . E5 . . | F#5 . . D5 . . | B4 . . . . . | G5 . . . F#5 . | E5 . . C#5 . . | D5 . . . . . | . . . . . .`) },
      { wave: 'sine', gain: 0.18, length: 1.8, notes: seq(`
        D2 . . A2 . . | B2 . . F#2 . . | G2 . . D2 . . | D2 . . A2 . . | G2 . . D3 . . | E2 . . B2 . . | A2 . . E2 . . | B2 . . F#2 . . |
        D2 . . A2 . . | E2 . . B2 . . | B2 . . F#2 . . | G2 . . D2 . . | E2 . . B2 . . | A2 . . E2 . . | D2 . . A2 . . | D2 . . . . .`) },
    ],
  },
  stand: {
    stepS: 0.145,
    tracks: [
      { wave: 'square', gain: 0.075, length: 0.3, notes: seq(STAND_MELODY) },
      { wave: 'triangle', gain: 0.2, length: 0.4, notes: seq(STAND_BASS) },
    ],
  },
  standafter: {
    stepS: 0.3,
    tracks: [
      { wave: 'triangle', gain: 0.17, length: 1.1, attack: 0.02, notes: seq(STAND_MELODY) },
      { wave: 'sine', gain: 0.17, length: 1.5, notes: seq(`
        E2 . . B2 . . | G2 . . D3 . . | A2 . . E3 . . | E2 . . B2 . . | C3 . . G2 . . | A2 . . E3 . . | D3 . . A2 . . | E2 . . B2 . . |
        C3 . . G2 . . | C3 . . G2 . . | E2 . . B2 . . | E2 . . B2 . . | A2 . . E3 . . | D3 . . A2 . . | B2 . . F#2 . . | E2 . . . . .`) },
    ],
  },
  dry: {
    stepS: 0.17,
    tracks: [
      { wave: 'sawtooth', gain: 0.055, length: 0.7, attack: 0.03, notes: seq(`
        D4 . . . A4 . . . | G4 . F4 . E4 . . . | F4 . . . C5 . . . | A4 . . . . . . . | A#4 . . . A4 . G4 . | F4 . . . D4 . . . | E4 . . . G4 . A4 . | A4 . . . . . . .`) },
      { wave: 'triangle', gain: 0.22, length: 0.4, notes: seq(`
        D2 . . D2 F2 . G2 . | C2 . . C2 E2 . G2 . | F2 . . F2 A2 . C3 . | D2 . . D2 F2 . A2 . | G2 . . G2 A#2 . D3 . | A#1 . . A#1 D2 . F2 . | C2 . . C2 E2 . G2 . | A1 . . A1 C#2 . E2 .`) },
    ],
  },
  weld: {
    stepS: 0.13,
    tracks: [
      { wave: 'square', gain: 0.06, length: 0.34, notes: seq(`
        C#5 . . G#4 . . B4 . | A4 . . E4 . . F#4 . | G#4 . . C#5 . . E5 . | D#5 . . . . . . . | E5 . . C#5 . . A4 . | B4 . . G#4 . . E4 . | F#4 . . A4 . . C#5 . | C5 . . . G#4 . . .`) },
      { wave: 'triangle', gain: 0.22, length: 0.24, notes: seq(`
        C#2 . C#2 . C#3 . C#2 . | A1 . A1 . A2 . A1 . | C#2 . C#2 . C#3 . C#2 . | G#1 . G#1 . G#2 . G#1 . | A1 . A1 . A2 . A1 . | E2 . E2 . E3 . E2 . | F#1 . F#1 . F#2 . F#1 . | G#1 . G#1 . G#2 . C2 .`) },
    ],
  },
  hull: hullTheme(3), hull2: hullTheme(2), hull3: hullTheme(1), hull4: hullTheme(1),
  flag: {
    stepS: 0.16,
    tracks: [
      { wave: 'triangle', gain: 0.17, length: 0.5, attack: 0.02, notes: seq(`
        C5 . F5 . A5 . G5 F5 | G5 . . E5 C5 . . . | A#4 . D5 . F5 . E5 D5 | C5 . . . . . . . | D5 . F5 . A5 . C6 A5 | G5 . . . E5 . . . | F5 . E5 . D5 . G4 . | A4 . . . . . . .`) },
      { wave: 'sine', gain: 0.2, length: 0.6, notes: seq(`
        F2 . . . C3 . . . | C2 . . . G2 . . . | A#1 . . . F2 . . . | F2 . . . C3 . . . | D2 . . . A2 . . . | C2 . . . G2 . . . | A#1 . . . C2 . . . | D2 . . . A2 . . .`) },
      { wave: 'drum', gain: 0.05, length: 0.05, notes: seq(times('A5 . A5 A5 A5 . A5 .', 8)) },
    ],
  },
  foreman: {
    stepS: 0.115,
    tracks: [
      { wave: 'sawtooth', gain: 0.055, length: 0.36, notes: seq(`
        E4 . . G4 . . B4 . . A4 . G4 | F#4 . . A4 . . D5 . . B4 . A4 | G4 . . C5 . . E5 . . D5 . C5 | B4 . . . . . D#5 . . . . . |
        E5 . . B4 . . G4 . . E4 . G4 | D5 . . B4 . . G4 . . D4 . G4 | C5 . . A4 . . E4 . . A4 . C5 | B4 . . D#5 . . F#5 . . . . .`) },
      { wave: 'triangle', gain: 0.24, length: 0.2, notes: seq(`
        E2 . E2 E2 . E2 E2 . E2 E2 . E2 | D2 . D2 D2 . D2 D2 . D2 D2 . D2 | C2 . C2 C2 . C2 C2 . C2 C2 . C2 | B1 . B1 B1 . B1 B1 . B1 B1 . D#2 |
        E2 . E2 E2 . E2 E2 . E2 E2 . E2 | G2 . G2 G2 . G2 G2 . G2 G2 . G2 | A1 . A1 A1 . A1 A1 . A1 A1 . A1 | B1 . B1 B1 . B1 B1 . D#2 F#2 . B2`) },
      { wave: 'drum', gain: 0.07, length: 0.06, notes: seq(times('A4 . . A5 . . A4 . . A5 . A5', 8)) },
    ],
  },
  posts: {
    stepS: 0.28,
    tracks: [
      { wave: 'triangle', gain: 0.19, length: 1.4, attack: 0.03, notes: seq(`
        E4 . . A4 . B4 | C5 . . A4 . . | G4 . . E4 . G4 | D4 . . . . . | E4 . . A4 . C5 | D5 . . F5 . D5 | B4 . . G#4 . . | A4 . . . . . |
        A4 . . C5 . F5 | E5 . . . . C5 | D5 . . A4 . D5 | C5 . . . . . | A4 . . C5 . A4 | F5 . . E5 . D5 | B4 . . . . G#4 | E4 . . . . .`) },
      { wave: 'sine', gain: 0.18, length: 1.6, notes: seq(`
        A2 . . E3 . . | F3 . . C4 . . | C3 . . G3 . . | G3 . . D4 . . | A2 . . E3 . . | D3 . . A3 . . | E3 . . B3 . . | A2 . . E3 . . |
        F3 . . C4 . . | C3 . . G3 . . | D3 . . A3 . . | A2 . . E3 . . | F3 . . C4 . . | D3 . . A3 . . | E3 . . B3 . . | E3 . . B3 . .`) },
    ],
  },
  bilge: {
    stepS: 0.24,
    tracks: [
      { wave: 'triangle', gain: 0.19, length: 1.5, attack: 0.03, notes: seq(`
        G3 . . C4 . . D#4 . | C4 . . . G#3 . . . | F3 . . G#3 . . C4 . | B3 . . . . . . . | D#4 . . G4 . . F4 . | F4 . . . C#4 . . . | D4 . . B3 . . G3 . | C4 . . . . . . . |
        C5 . . . G#4 . . . | G4 . . . D#4 . . . | F4 . . . G#4 . . . | G4 . . . . . . . | D#5 . . . C5 . . . | G#4 . . . C5 . . . | B4 . . . D5 . . . | F4 . . . D4 . B3 .`) },
      { wave: 'sine', gain: 0.22, length: 1.2, notes: seq(`
        C2 . . . . . G2 . | G#2 . . . . . D#3 . | F2 . . . . . C3 . | G2 . . . . . D3 . | C2 . . . . . G2 . | C#2 . . . . . G#2 . | G2 . . . . . D3 . | C2 . . . . . G2 . |
        F2 . . . . . C3 . | C2 . . . . . G2 . | C#2 . . . . . G#2 . | G2 . . . . . D3 . | G#2 . . . . . D#3 . | F2 . . . . . C3 . | G2 . . . . . D3 . | G2 . . . . . D3 .`) },
    ],
  },
  tween: {
    stepS: 0.21,
    tracks: [
      { wave: 'triangle', gain: 0.2, length: 0.9, attack: 0.03, notes: seq(`
        D4 . G4 B4 . A4 | G4 . . E4 . . | C5 . B4 A4 . G4 | A4 . . . . . | B4 . D5 G5 . F#5 | D5 . . B4 . . | C5 . A4 F#4 . A4 | G4 . . . . . |
        E5 . . C5 . E5 | D5 . . B4 . . | C5 . . A4 . C5 | B4 . . . . . | E5 . . G5 . E5 | D5 . B4 D#5 . F#5 | E5 . C5 A4 . . | F#4 . . A4 . .`) },
      { wave: 'sine', gain: 0.2, length: 0.7, notes: seq(`
        G2 . . D3 . . | E3 . . B3 . . | C3 . . G3 . . | D3 . . A3 . . | G2 . . D3 . . | B2 . . F#3 . . | A2 . . E3 . . | G2 . . D3 . . |
        C3 . . G3 . . | G2 . . D3 . . | A2 . . E3 . . | E3 . . B3 . . | C3 . . G3 . . | G2 . . D3 . . | A2 . . E3 . . | D3 . . A3 . .`) },
    ],
  },
  store: {
    stepS: 0.17,
    tracks: [
      { wave: 'triangle', gain: 0.19, length: 0.5, attack: 0.03, notes: seq(`
        D4 . F4 . A4 . . F4 | E4 . D4 . A3 . . . | A#4 . A4 . G4 . . D4 | E4 . . . C#4 . . . | D4 . F4 . A4 . . D5 | C5 . A#4 . F4 . . . | G4 . E4 . C#4 . E4 . | D4 . . . . . . . |
        D5 . . . A#4 . . . | C5 . . . A4 . . . | A#4 . . D5 . . G4 . | A4 . . . F4 . . . | D5 . . F5 . . D5 . | E5 . . C5 . . G4 . | A4 . C#5 . E5 . . . | G4 . E4 . C#4 . . .`) },
      { wave: 'sine', gain: 0.22, length: 0.5, notes: seq(`
        D2 . . . A2 . . . | D2 . . . A2 . . . | G2 . . . D3 . . . | A2 . . . E3 . . . | D2 . . . A2 . . . | A#2 . . . F3 . . . | E2 . . . B2 . . . | D2 . . . A2 . . . |
        A#2 . . . F3 . . . | F2 . . . C3 . . . | G2 . . . D3 . . . | D2 . . . A2 . . . | A#2 . . . F3 . . . | C3 . . . G3 . . . | A2 . . . E3 . . . | A2 . . . E3 . . .`) },
    ],
  },
  books: {
    stepS: 0.125,
    tracks: [
      { wave: 'square', gain: 0.05, length: 0.35, notes: seq(`
        B4 . F#4 B4 . D5 . C#5 . . | B4 . F#4 B4 . A4 . F#4 . . | G4 . E4 G4 . B4 . A4 . . | F#4 . . A#4 . . C#5 . . . | D5 . B4 D5 . F#5 . E5 . . | D5 . B4 G4 . B4 . D5 . . | E5 . D5 B4 . G4 . E4 . . | C#5 . . A#4 . . F#4 . . . |
        B4 . . . . D5 . . . . | A4 . . . . F#4 . . . . | G4 . . . . B4 . . . . | F#4 . . . . . . . . . | D5 . . . . G5 . . . . | E5 . . . . C#5 . . . . | A#4 . . . . C#5 . . . . | E5 . . . . A#4 . . . .`) },
      { wave: 'triangle', gain: 0.22, length: 0.25, notes: seq(`
        B1 . . B1 . . F#2 . F#2 . | B1 . . B1 . . F#2 . F#2 . | E2 . . E2 . . B2 . B2 . | F#2 . . F#2 . . C#3 . C#3 . | B1 . . B1 . . F#2 . F#2 . | G2 . . G2 . . D3 . D3 . | E2 . . E2 . . B2 . B2 . | F#2 . . F#2 . . C#3 . C#3 . |
        G2 . . G2 . . D3 . D3 . | D2 . . D2 . . A2 . A2 . | E2 . . E2 . . B2 . B2 . | B1 . . B1 . . F#2 . F#2 . | G2 . . G2 . . D3 . D3 . | A2 . . A2 . . E3 . E3 . | F#2 . . F#2 . . C#3 . C#3 . | F#2 . . F#2 . . C#3 . C#3 .`) },
    ],
  },
  weather: {
    stepS: 0.115,
    tracks: [
      { wave: 'sawtooth', gain: 0.05, length: 0.6, attack: 0.03, notes: seq(`
        G4 . . A#4 . . D5 . . C5 . A#4 | A#4 . . G4 . . D#4 . . G4 . . | F4 . . A#4 . . D5 . . F5 . D5 | C5 . . . . . A4 . . . . . | D5 . . G5 . . F5 . . D5 . A#4 | D#5 . . C5 . . G4 . . C5 . D#5 | D5 . . F#4 . . A4 . . C5 . . | A#4 . . . . . G4 . . . . . |
        G5 . . . . . D#5 . . . . . | F5 . . . . . D5 . . . . . | D#5 . . . . . C5 . . D5 . D#5 | D5 . . . . . A#4 . . . . . | G5 . . F5 . . D#5 . . G5 . . | A5 . . F5 . . C5 . . F5 . . | F#5 . . . . . A5 . . . . . | C5 . . . . . F#4 . . A4 . C5`) },
      { wave: 'triangle', gain: 0.22, length: 0.3, notes: seq(`
        G2 . . G2 . . D3 . . D3 . . | D#2 . . D#2 . . A#2 . . A#2 . . | A#2 . . A#2 . . F3 . . F3 . . | F2 . . F2 . . C3 . . C3 . . | G2 . . G2 . . D3 . . D3 . . | C3 . . C3 . . G3 . . G3 . . | D2 . . D2 . . A2 . . A2 . . | G2 . . G2 . . D3 . . D3 . . |
        D#2 . . D#2 . . A#2 . . A#2 . . | A#2 . . A#2 . . F3 . . F3 . . | C3 . . C3 . . G3 . . G3 . . | G2 . . G2 . . D3 . . D3 . . | D#2 . . D#2 . . A#2 . . A#2 . . | F2 . . F2 . . C3 . . C3 . . | D2 . . D2 . . A2 . . A2 . . | D2 . . D2 . . A2 . . A2 . .`) },
    ],
  },
  mask: {
    stepS: 0.125,
    tracks: [
      { wave: 'sawtooth', gain: 0.055, length: 0.4, attack: 0.03, notes: seq(`
        F4 . . G#4 . . C5 . | A#4 . G#4 . F4 . . . | C#5 . . G#4 . . F4 . | G4 . . E4 . . C4 . | F4 . . C5 . . F5 . | D#5 . C5 . G#4 . . . | C#5 . . A#4 . . F4 . | G4 . . . E4 . . . |
        F5 . . . C#5 . . . | G5 . . . D#5 . . . | G#5 . . G5 . . F5 . | C5 . . . . . . . | F5 . . C#5 . . A#4 . | G#4 . . C#5 . . F5 . | E5 . . . G5 . . . | A#4 . . . C5 . E5 .`) },
      { wave: 'triangle', gain: 0.24, length: 0.2, notes: seq(`
        F2 . F2 F2 . F2 C3 . | F2 . F2 F2 . F2 C3 . | C#2 . C#2 C#2 . C#2 G#2 . | C2 . C2 C2 . C2 G2 . | F2 . F2 F2 . F2 C3 . | G#2 . G#2 G#2 . G#2 D#3 . | A#2 . A#2 A#2 . A#2 F3 . | C2 . C2 C2 . C2 G2 . |
        C#2 . C#2 C#2 . C#2 G#2 . | D#2 . D#2 D#2 . D#2 A#2 . | F2 . F2 F2 . F2 C3 . | F2 . F2 F2 . F2 C3 . | A#2 . A#2 A#2 . A#2 F3 . | C#2 . C#2 C#2 . C#2 G#2 . | C2 . C2 C2 . C2 G2 . | C2 . C2 C2 . C2 G2 .`) },
    ],
  },
  audit: {
    stepS: 0.105,
    tracks: [
      { wave: 'square', gain: 0.05, length: 0.45, notes: seq(`
        G#4 . . . C#5 . . . E5 . D#5 . | C#5 . . . A4 . . . E4 . . . | A4 . . . C#5 . . . F#5 . E5 . | D#5 . . . C5 . . . G#4 . . . | E5 . . . G#5 . . . F#5 . E5 . | B4 . . . G#4 . . . B4 . . . | A4 . . . D5 . . . F#5 . . . | D#5 . . . . . C5 . . . . . |
        E5 . . . . . . . C#5 . . . | B4 . . . . . . . G#4 . . . | A4 . . . . . . . C#5 . . . | G#4 . . . . . . . . . . . | C#5 . . . E5 . . . A5 . . . | F#5 . . . D#5 . . . B4 . . . | C5 . . . D#5 . . . G#5 . . . | F#5 . . . D#5 . . . C5 . . .`) },
      { wave: 'triangle', gain: 0.24, length: 0.3, notes: seq(`
        C#2 . . . G#2 . . . G#2 . . . | A2 . . . E3 . . . E3 . . . | F#2 . . . C#3 . . . C#3 . . . | G#2 . . . D#3 . . . D#3 . . . | C#2 . . . G#2 . . . G#2 . . . | E2 . . . B2 . . . B2 . . . | D2 . . . A2 . . . A2 . . . | G#2 . . . D#3 . . . D#3 . . . |
        A2 . . . E3 . . . E3 . . . | E2 . . . B2 . . . B2 . . . | F#2 . . . C#3 . . . C#3 . . . | C#2 . . . G#2 . . . G#2 . . . | A2 . . . E3 . . . E3 . . . | B2 . . . F#3 . . . F#3 . . . | G#2 . . . D#3 . . . D#3 . . . | G#2 . . . D#3 . . . D#3 . . .`) },
    ],
  },
  sinking: {
    stepS: 0.42,
    tracks: [
      { wave: 'sine', gain: 0.2, length: 2.4, attack: 0.03, notes: seq(`
        E5 . . . . . C5 . | B4 . . . . . . . | A4 . . . . . C5 . | G4 . . . . . . . | F4 . . . . . A4 . | E4 . . . . . . . | D4 . . . E4 . . . | . . . . . . . . |
        A4 . . . C5 . . . | B4 . . . D5 . . . | C5 . . . E5 . . . | B4 . . . . . . . | A4 . . . F4 . . . | D4 . . . F4 . . . | E4 . . . G#4 . . . | A4 . . . . . . .`) },
      { wave: 'sine', gain: 0.16, length: 2.4, notes: seq(`
        A2 . . . . . . . | E3 . . . . . . . | F3 . . . . . . . | C3 . . . . . . . | D3 . . . . . . . | A2 . . . . . . . | E3 . . . . . . . | A2 . . . . . . . |
        F3 . . . . . . . | G3 . . . . . . . | A2 . . . . . . . | E3 . . . . . . . | F3 . . . . . . . | D3 . . . . . . . | E3 . . . . . . . | A2 . . . . . . .`) },
    ],
  },
  ...sunkenThemes,
} satisfies Record<string, Theme>;

export const THEMES: Record<Exclude<MusicId, 'none'>, Theme> = { ...BASE, ...aureliaThemes(BASE) };
