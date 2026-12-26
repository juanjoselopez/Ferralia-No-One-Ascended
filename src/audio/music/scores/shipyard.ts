/** Astillero Coraza: el mar, un pueblo contento, hierro que se mueve y un mismo barco cuatro veces. */
import { arp, at, bass, beat, both, once, pad, rise, stab, strum, tune, when, type Part, type Score } from '../arrange';
import { old } from './old';

/** El Varadero: la primera música sin techo. Arpa que va y viene, y un corno lejos. */
export const strand: Score = {
  stepS: 0.26, bar: 6, room: { size: 4.4, bright: 0.5 }, echoSteps: 3, level: 0.92,
  sections: { A: 'D Bm G D G Em A Bm', B: 'D E Bm G Em A D D' },
  form: "A A' B A''",
  parts: [
    { inst: 'harp', vol: 0.7, pan: -0.25, room: 0.5, play: { '*': arp('0 1 2 4 3 2', 'D3', 0.44, 6), B: arp('0 2 3 5 4 3', 'D3', 0.46, 6) } },
    { inst: 'horn', vol: 0.62, pan: 0.15, room: 0.65, play: { "A'": tune(old('strand', 0), { hold: 6, vel: 0.66 }), "A''": tune(old('strand', 0), { hold: 6, vel: 0.72 }) } },
    { inst: 'oboe', vol: 0.5, pan: 0.05, room: 0.55, vibrato: 10, scoop: -60, release: 0.3, play: { A: tune(old('strand', 0), { hold: 6, vel: 0.62 }), B: tune(old('strand', 0), { hold: 6, vel: 0.7, from: 8 }) } },
    { inst: 'halo', vol: 0.13, room: 0.7, wide: true, attack: 1.6, release: 1.8, play: { '*': pad('A4', 3, 0.6) } },
    { inst: 'cello', vol: 0.55, pan: -0.1, room: 0.45, attack: 0.25, release: 0.6, play: { "A'": bass('R . . 5 . .', 'D2', 0.56), B: rise(0.7, bass('R . . 5 . .', 'D2', 0.64)), "A''": bass('R . . 5 . .', 'D2', 0.6) } },
    { inst: 'strings', vol: 0.17, room: 0.55, wide: true, attack: 0.8, release: 1.2, play: { B: rise(0.6, pad('D5', 3, 0.7)), "A''": pad('A4', 3, 0.62) } },
    { inst: 'drums', vol: 0.34, room: 0.7, play: { '*': beat({ shake: 'o....o|......' }), B: both(once('crash', 0.3), beat({ taiko: 'x.....|......', shake: 'o....o' })) } },
  ],
};

/** La Grada: acordeón, palmas y un pueblo con motivo. */
export const stand: Score = {
  stepS: 0.145, bar: 6, room: { size: 1.7, bright: 0.6 }, echoSteps: 3, level: 0.92,
  sections: { A: 'G G D7 G G C,Am D7 G', B: 'C C G G Am D G,D7 G' },
  form: "A A' B A''",
  parts: [
    { inst: 'accordion', vol: 0.54, pan: -0.15, room: 0.2, play: { A: tune(old('stand', 0), { hold: 2, vel: 0.72 }), "A''": tune(old('stand', 0), { hold: 2, vel: 0.8 }), B: stab('..x..x', 'G4', 3, 0.46), "A'": stab('..x..x', 'G4', 3, 0.44) } },
    { inst: 'recorder', vol: 0.5, pan: 0.2, room: 0.3, play: { "A'": tune(old('stand', 0), { hold: 2, vel: 0.7 }), "A''": at(0.7, tune(old('stand', 0), { hold: 2, scale: 'G major', degrees: 2, vel: 0.6 })) } },
    { inst: 'violin', vol: 0.48, pan: 0.1, room: 0.25, vibrato: 8, play: { B: tune(old('stand', 0), { hold: 3, vel: 0.8, from: 8 }) } },
    { inst: 'nylon', vol: 0.62, pan: -0.35, room: 0.12, play: { '*': strum('d . u d . u', 'G3', { voices: 3, vel: 0.5, spread: 0.04 }) } },
    { inst: 'upright', vol: 0.64, room: 0.08, play: { '*': bass('R . . 5 . .', 'G1', 0.76) } },
    { inst: 'glock', vol: 0.3, pan: 0.4, room: 0.4, play: { "A''": at(0.6, tune(old('stand', 0), { up: 12, hold: 1, vel: 0.5 })) } },
    { inst: 'drums', vol: 0.5, room: 0.15, play: { A: beat({ tamb: '..o..o', shake: 'o.oo.o' }), "A'": beat({ kick: 'x.....', tamb: '..o..o', shake: 'o.oo.o' }), B: beat({ kick: 'x..x..', tamb: '..x..x', rim: '...o..' }, { kick: 'x..x..', tamb: '..x.xx', rim: '...o.o' }), "A''": both(once('splash', 0.45), beat({ kick: 'x..x..', snare: '...o.o', tamb: '..x..x' })) } },
  ],
};

/** La Grada después: la misma canción. Falta la percusión, y sobra lugar entre las notas. */
export const standafter: Score = {
  stepS: 0.3, bar: 6, room: { size: 3.4, bright: 0.35 }, echoSteps: 3, level: 1.12,
  sections: { A: 'Em G Am Em C Am D Em', B: 'C C Em Em Am D Bm Em' },
  form: 'A B',
  parts: [
    { inst: 'piano', vol: 0.76, pan: -0.1, room: 0.45, play: { '*': arp('0 . 2 . 3 .', 'E3', 0.4, 6) } },
    { inst: 'clarinet', vol: 0.5, pan: 0.15, room: 0.45, attack: 0.05, bright: 2800, play: { A: tune(old('stand', 0), { hold: 4, vel: 0.62 }) } },
    { inst: 'accordion', vol: 0.3, pan: 0.25, room: 0.5, attack: 0.1, play: { B: tune(old('stand', 0), { hold: 4, vel: 0.58, from: 8 }) } },
    { inst: 'cello', vol: 0.5, room: 0.45, attack: 0.3, release: 0.7, play: { B: bass('R . . . . .', 'E2', 0.56) } },
    { inst: 'warm', vol: 0.12, room: 0.6, attack: 1.4, release: 1.6, play: { '*': pad('G3', 3, 0.58) } },
  ],
};

/** El Dique: todo pesa. Trombones, timbales y un martillo que marca el paso. */
export const dry: Score = {
  stepS: 0.17, bar: 8, room: { size: 3, bright: 0.4 }, echoSteps: 3, level: 0.98,
  sections: { A: 'Dm C F Dm Gm Bb C A', B: 'Bb C Dm Dm Gm F Em7b5 A7' },
  form: "A A' B A''",
  parts: [
    { inst: 'trombone', vol: 0.56, pan: 0.1, room: 0.35, play: { "A'": tune(old('dry', 0), { hold: 6, vel: 0.74 }), "A''": tune(old('dry', 0), { hold: 6, vel: 0.82 }) } },
    { inst: 'bassoon', vol: 0.58, pan: -0.2, room: 0.3, play: { A: tune(old('dry', 0), { hold: 5, vel: 0.68 }) } },
    { inst: 'strings', vol: 0.2, room: 0.4, wide: true, attack: 0.2, play: { B: rise(0.6, pad('F4', 4, 0.76)), "A''": pad('D4', 3, 0.68) } },
    { inst: 'violin', vol: 0.46, pan: 0.2, room: 0.4, vibrato: 12, play: { B: tune('D5 . . . F5 . . . | E5 . . . G5 . . . | A5 . . . . . F5 . | D5 . . . . . . . | A#4 . . . D5 . . . | C5 . . . A4 . . . | G4 . . . A#4 . D5 . | C#5 . . . . . . .', { vel: 0.8 }) } },
    { inst: 'cello', vol: 0.62, pan: -0.15, room: 0.2, play: { '*': arp('0 . . 0 1 . 2 .', 'D2', 0.66, 2) } },
    { inst: 'contra', vol: 0.62, room: 0.12, play: { '*': bass('R . . R . . R .', 'D1', 0.78) } },
    { inst: 'timpani', vol: 0.42, room: 0.4, play: { "A'": bass("R . . . . . R' .", 'D2', 0.6), B: bass("R . . . R' . R' .", 'D2', 0.62), "A''": bass("R . . R' . . R' R'", 'D2', 0.66) } },
    { inst: 'drums', vol: 0.54, room: 0.3, play: {
      A: beat({ thud: 'x.......', brake: '....x...' }), "A'": beat({ taiko: 'x..x....', brake: '....x...|....x..o' }),
      B: both(once('crash', 0.5), beat({ taiko: 'X..x..x.', snare: '....x...', ride: 'x.x.x.x.' })), "A''": both(once('crash', 0.55), beat({ taiko: 'X..x..x.', brake: '....X..o', snare: '....x..o' }, { taiko: 'X.xxX.xX', snare: '....xxXX' })) } },
  ],
};

/** Las Naves: chispa sobre chispa. Nadie levanta la vista. */
export const weld: Score = {
  stepS: 0.13, bar: 8, room: { size: 2, bright: 0.55 }, echoSteps: 3, level: 0.98,
  sections: { A: 'C#m A C#m G# A E F#m G#', B: 'F#m F#m C#m C#m A B G# G#7' },
  form: "A A' B A''",
  parts: [
    { inst: 'muted', vol: 0.6, pan: -0.3, room: 0.08, play: { '*': arp('0 0 2 0 0 2 0 3', 'C#3', 0.58, 1) } },
    { inst: 'clavi', vol: 0.5, pan: 0.2, room: 0.15, echo: 0.3, play: { A: tune(old('weld', 0), { hold: 2, vel: 0.7 }), "A'": at(0.8, tune(old('weld', 0), { hold: 2, vel: 0.66 })) } },
    { inst: 'over', vol: 0.34, pan: 0.05, room: 0.25, scoop: -120, play: { "A'": tune(old('weld', 0), { hold: 3, vel: 0.72 }), "A''": tune(old('weld', 0), { hold: 3, vel: 0.8 }) } },
    { inst: 'violin', vol: 0.46, pan: 0.15, room: 0.3, vibrato: 14, play: { B: tune('F#5 . . . C#5 . . . | A5 . . . . . G#5 . | E5 . . . G#5 . . . | C#5 . . . . . . . | A4 . . . C#5 . . . | B4 . . . D#5 . . . | C5 . . . D#5 . . . | G#5 . . . F#5 . . .', { vel: 0.8 }) } },
    { inst: 'strings', vol: 0.17, room: 0.35, wide: true, attack: 0.2, play: { B: rise(0.6, pad('C#4', 4, 0.76)), "A''": pad('G#4', 3, 0.66) } },
    { inst: 'pick', vol: 0.58, room: 0.04, play: { '*': tune(old('weld', 1), { hold: 1, vel: 0.8 }), B: bass("R . R . R' . 5 .", 'C#1', 0.8) } },
    { inst: 'drums', vol: 0.56, room: 0.16, play: {
      A: beat({ kick: 'x...x...', hat: 'xoxoxoxo', brake: '......o.' }), "A'": beat({ kick: 'x...x.x.', snare: '....x...', hat: 'xoxoxoxo' }, { kick: 'x...x.x.', snare: '....x..x', hat: 'xoxoxoxo', brake: '..x...x.' }),
      B: both(once('splash', 0.5), beat({ kick: 'x..x..x.', snare: '....x..o', ride: 'x.x.x.x.' })), "A''": both(once('crash', 0.55), beat({ kick: 'X.x.X.x.', snare: '....X...', hat: 'xoxoxoxo', brake: '..x...x.' }, { kick: 'X.x.X.xx', snare: '..x.XxXX' })) } },
  ],
};

const HULL_PARTS: Part[] = [
  { inst: 'vibes', vol: 0.78, pan: 0.1, room: 0.45, echo: 0.3, play: { A: tune(old('hull', 0), { hold: 6, vel: 0.6 }), "A'": tune(old('hull', 0), { hold: 6, vel: 0.62 }), B: tune('F5 . . . D5 . . . | E5 . . . C5 . . . | B4 . . . G#4 . . . | A4 . . . . . . . | F5 . . . A5 . . . | F5 . . . C5 . . . | E5 . . . B4 . . . | G#4 . . . . . . .', { hold: 6, vel: 0.62 }) } },
  { inst: 'cello', vol: 0.6, pan: -0.2, room: 0.35, attack: 0.05, play: { '*': bass('R . . . 5 . . .', 'A1', 0.64), B: bass('R . . 5 . . 8 .', 'A1', 0.66) } },
  { inst: 'pizz', vol: 0.62, pan: 0.35, room: 0.2, play: { '*': arp('. 0 . 2 . 3 . 2', 'A3', 0.5, 1) } },
  { inst: 'bassoon', vol: 0.5, pan: -0.35, room: 0.3, play: { "A'": when('.x', arp('0 . . 2 . . 1 .', 'A2', 0.56, 2)), B: arp('0 . . 2 . . 1 .', 'A2', 0.58, 2) } },
  { inst: 'drums', vol: 0.42, room: 0.4, play: { '*': beat({ rim: 'x..o..x.', shake: 'o.o.o.o.' }) } },
];

/** Los Cuatro cascos. La melodía es siempre la misma; en cada barco falta alguien más de la banda. */
const hullWith = (count: number): Score => ({
  stepS: 0.2, bar: 8, room: { size: 2.8 + (4 - count) * 0.6, bright: 0.45 }, echoSteps: 3, level: 0.9,
  sections: { A: 'Am F Dm E Am G F,E Am', B: 'Dm Am E Am Dm F E E7' },
  form: "A A' B A'",
  parts: HULL_PARTS.slice(0, count),
});
export const hull = hullWith(5);
export const hull2 = hullWith(3);
export const hull3 = hullWith(2);
export const hull4 = hullWith(1);

/** La Capitana: una marcha al amanecer. La banda toca bien; lo que está mal es el barco. */
export const flag: Score = {
  stepS: 0.16, bar: 8, room: { size: 3, bright: 0.55 }, echoSteps: 3, level: 0.98,
  sections: { A: 'F C Bb F Dm C Bb,C Dm', B: 'Bb C Am Dm Gm F E7 A7' },
  form: "A A' B A''",
  parts: [
    { inst: 'brass', vol: 0.42, pan: 0.1, room: 0.35, play: { "A'": tune(old('flag', 0), { hold: 3, vel: 0.72 }), "A''": tune(old('flag', 0), { hold: 3, vel: 0.82 }) } },
    { inst: 'flute', vol: 0.5, pan: -0.2, room: 0.4, play: { A: tune(old('flag', 0), { hold: 3, vel: 0.66 }), "A''": at(0.6, tune(old('flag', 0), { up: 12, hold: 2, vel: 0.5 })) } },
    { inst: 'horn', vol: 0.6, pan: -0.1, room: 0.45, play: { B: tune('D4 . . . F4 . . . | E4 . . . G4 . . . | C5 . . . A4 . . . | F4 . . . . . . . | A#4 . . . G4 . . . | A4 . . . F4 . . . | G#4 . . . B4 . . . | C#5 . . . . . . .', { vel: 0.78 }), "A'": at(0.6, pad('F3', 2, 0.6)) } },
    { inst: 'strings', vol: 0.2, room: 0.45, wide: true, attack: 0.25, play: { "A'": pad('C5', 3, 0.6), B: rise(0.55, pad('D4', 4, 0.8)), "A''": pad('C5', 3, 0.72) } },
    { inst: 'contra', vol: 0.62, room: 0.12, play: { '*': bass('R . . . 5 . . .', 'F1', 0.78), B: bass('R . . R 5 . 8 .', 'F1', 0.8) } },
    { inst: 'timpani', vol: 0.42, room: 0.4, play: { "A'": bass("R . . . R' . . .", 'F2', 0.58), B: bass("R . R' . R . R' R'", 'F2', 0.62), "A''": bass("R . . . R' . R' R'", 'F2', 0.66) } },
    { inst: 'drums', vol: 0.5, room: 0.25, play: {
      A: beat({ snare: 'o..oo.o.' }), "A'": beat({ kick: 'x...x...', snare: 'o..oo.oo' }), B: both(once('crash', 0.5), beat({ taiko: 'X..x..x.', snare: 'o.ooo.oo' })),
      "A''": both(once('crash', 0.6), beat({ kick: 'X...X...', snare: 'x.ooX.oo', ride: 'x.x.x.x.' }, { kick: 'X...X.X.', snare: 'x.ooXxXX' })) } },
  ],
};

/** Remache: una canción de trabajo a la que se le cortaron los tirantes. */
export const foreman: Score = {
  stepS: 0.115, bar: 12, room: { size: 2, bright: 0.5 }, level: 1,
  sections: { A: 'Em D C B7 Em G Am B7', B: 'Am Am Em Em C D B7 B7' },
  form: "A A' B A''",
  parts: [
    { inst: 'trombone', vol: 0.52, pan: 0.15, room: 0.25, play: { A: tune(old('foreman', 0), { hold: 4, vel: 0.78 }), "A''": tune(old('foreman', 0), { hold: 4, vel: 0.84 }) } },
    { inst: 'over', vol: 0.4, pan: -0.15, room: 0.2, scoop: -120, play: { "A'": tune(old('foreman', 0), { hold: 4, vel: 0.8 }), "A''": tune(old('foreman', 0), { hold: 4, scale: 'E minor', degrees: 2, vel: 0.7 }) } },
    { inst: 'violin', vol: 0.5, pan: 0.2, room: 0.3, vibrato: 14, play: { B: tune('E5 . . C5 . . A4 . . C5 . E5 | A5 . . . . . G5 . . E5 . . | G5 . . E5 . . B4 . . E5 . G5 | F#5 . . . . . E5 . . . . . | C5 . . E5 . . G5 . . E5 . . | D5 . . F#5 . . A5 . . F#5 . . | B5 . . A5 . . F#5 . . D#5 . . | F#5 . . . . . B4 . . . . .', { vel: 0.84 }) } },
    { inst: 'dist', vol: 0.3, pan: -0.35, room: 0.1, play: { "A'": stab('x.xx.xx.xx.x', 'E2', 2, 0.66), B: stab('X--X--X--X--', 'E2', 2, 0.7), "A''": stab('x.xx.xx.xx.x', 'E2', 2, 0.72) } },
    { inst: 'strings', vol: 0.18, room: 0.35, wide: true, attack: 0.15, play: { B: rise(0.65, pad('E4', 4, 0.8)), "A''": pad('G4', 3, 0.7) } },
    { inst: 'pick', vol: 0.64, room: 0.04, play: { '*': bass("R . R R . R R . R 5 . 8", 'E1', 0.84) } },
    { inst: 'drums', vol: 0.62, room: 0.18, play: {
      A: beat({ kick: 'x.....x.....', brake: '...x.....x.x' }), "A'": beat({ kick: 'x..x..x.....', snare: '...x.....x..', brake: 'x.....x.....', hat: 'x.xx.xx.xx.x' }),
      B: both(once('crash', 0.55), beat({ kick: 'X..x..X..x..', snare: '...X.....X.o', ride: 'x.xx.xx.xx.x' })), "A''": both(once('crash', 0.6), beat({ kick: 'X.xX.xX.xX.x', snare: '...X.....X.x', brake: 'x.....x.....', hat: 'x.xx.xx.xx.x' }, { kick: 'X.xX.xX.xX.x', snare: '...X..xxXxXX' })) } },
  ],
};
