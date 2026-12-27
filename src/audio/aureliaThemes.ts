/**
 * Melodías del capítulo 12, en ondas de chip. Las cuatro alas no tienen música propia: tocan lo que vino de sus dos fábricas,
 * primero una y después la otra. Los arreglos con instrumentos están en music/scores/aurelia.ts.
 */
import type { Theme } from './themes';

const seq = (text: string): string[] => text.trim().split(/[\s|]+/);
const roots = (text: string, bar: number, fifth: number): string[] => text.trim().split(/\s+/).flatMap((pair) => {
  const [root = '.', next = '.'] = pair.split(',');
  return Array.from({ length: bar }, (_, i) => (i === 0 ? root : i === fifth ? next : '.'));
});
const duo = (stepS: number, melody: string[], bass: string[], long = 1, gain = 0.17): Theme => ({
  stepS,
  tracks: [{ wave: 'triangle', gain, length: long, attack: 0.02, notes: melody }, { wave: 'sine', gain: 0.2, length: long * 1.3, attack: 0.02, notes: bass }],
});

/** Un vals al que le falta la pareja: cada dos compases queda uno esperando. */
const WALTZ = `
  D5 . F5 . A5 . | G5 . . . E5 . | F5 . . . . . | . . . . . . | C5 . E5 . G5 . | F5 . . . D5 . | E5 . . . . . | . . . . . . |
  A4 . D5 . F5 . | E5 . . . C#5 . | D5 . . . A#4 . | G4 . . . . . | A4 . C5 . F5 . | E5 . . . C#5 . | D5 . . . . . | . . . . . . `;
const SENATE = `
  C5 . . . D#5 . D5 . | C5 . . . G4 . . . | G#4 . . . C5 . D#5 . | D5 . . . B4 . . . | C5 . . . D#5 . G5 . | F5 . . . C5 . . . | D#5 . D5 . C5 . B4 . | C5 . . . . . . . `;
const GUARDIAN = `
  A4 . . E5 . . D5 . | C5 . B4 . A4 . . . | F5 . . E5 . . C5 . | D5 . . . B4 . G#4 . | A4 . . E5 . . G5 . | F5 . E5 . D5 . . . | C5 . D5 . E5 . B4 . | A4 . . . G#4 . . . |
  F5 . . . A5 . . . | G5 . . . E5 . . . | F5 . . . D5 . . . | E5 . . . . . . . | D5 . . . F5 . . . | C5 . . . E5 . . . | B4 . . . D5 . . . | G#4 . . . B4 . . . `;
const MERIDIAN = `
  E4 G4 B4 E5 B4 G4 E4 B3 | E4 G4 B4 E5 B4 G4 E4 B3 | C4 E4 G4 C5 G4 E4 C4 G3 | C4 E4 G4 C5 G4 E4 C4 G3 | A3 C4 E4 A4 E4 C4 A3 E3 | A3 C4 E4 A4 E4 C4 A3 E3 | B3 D#4 F#4 B4 F#4 D#4 B3 F#3 | B3 D#4 F#4 B4 A4 F#4 D#4 B3 `;

export const aureliaThemes = (base: Readonly<Record<'festival' | 'sluice' | 'mill' | 'quarry' | 'tar' | 'forge' | 'lab' | 'grid' | 'flag' | 'mask' | 'recess' | 'miri' | 'title', Theme>>) => {
  /** La primera fábrica y después la segunda, con sus melodías de siempre. */
  const both = (stepS: number, a: Theme, b: Theme, long: number): Theme => {
    const lead = ({ tracks }: Theme): string[] => Array.from({ length: 64 }, (_, i) => tracks[0]?.notes[i % (tracks[0]?.notes.length || 1)] ?? '.');
    return { stepS, tracks: [{ wave: 'triangle', gain: 0.17, length: long, attack: 0.02, notes: [...lead(a), ...lead(b)] }] };
  };
  return {
    funicular: { ...base.festival, stepS: 0.19 },
    waltz: duo(0.2, seq(WALTZ), roots('D3,A3 C3,G3 D3,A3 D3,A3 C3,G3 D3,A3 A2,E3 A2,E3 D3,A3 A2,E3 A#2,F3 G2,D3 F2,C3 A2,E3 D3,A3 D3,A3', 6, 2), 1.1),
    garden: both(0.19, base.sluice, base.mill, 0.7),
    library: both(0.27, base.quarry, base.tar, 1.2),
    kitchen: both(0.16, base.forge, base.lab, 0.5),
    salon: both(0.17, base.grid, base.flag, 0.6),
    nursery: duo(0.5, seq('E5 . . . . . . . | . . . . C5 . . . | . . . . . . . . | A4 . . . . . . .'), seq('A2 . . . . . . . | . . . . . . . . | F2 . . . . . . . | . . . . . . . .'), 3, 0.09),
    senate: duo(0.24, seq(SENATE), roots('C2,G2 C2,G2 G#1,D#2 G1,D2 C2,G2 F2,C3 G2,D3 C2,G2', 8, 4), 1),
    guardian: duo(0.12, seq(GUARDIAN), roots('A2,E3 A2,E3 F2,C3 E2,B2 A2,E3 D3,A3 E2,B2 E2,B2 F2,C3 C3,G3 D3,A3 A2,E3 D3,A3 A2,E3 E2,B2 E2,B2', 8, 4), 0.42),
    varro: { ...base.mask, stepS: 0.115 },
    meridian: duo(0.13, seq(MERIDIAN), roots('E2,B2 E2,B2 C2,G2 C2,G2 A1,E2 A1,E2 B1,F#2 B1,F#2', 8, 4), 0.3, 0.13),
    doubt: { ...base.recess, stepS: 0.17 },
    rust: { stepS: 0.36, tracks: base.miri.tracks.slice(0, 1) },
    hope: { ...base.miri, stepS: 0.3 },
    dawn: { ...base.festival, stepS: 0.16 },
    vow: { ...base.miri, stepS: 0.34 },
    bloom: { ...base.miri, stepS: 0.27 },
    journey: { ...base.festival, stepS: 0.18 },
  } satisfies Record<string, Theme>;
};
