/** Central Jaula de Tormentas: música para quien se queda despierto. */
import { arp, at, bass, beat, both, once, pad, rise, stab, strum, tune, when, type Score } from '../arrange';
import { old } from './old';

/** El Tendido: galope de cuerdas contra el viento, y un corno que llama desde la otra torre. */
export const line: Score = {
  stepS: 0.15, bar: 12, room: { size: 3.2, bright: 0.4 }, echoSteps: 3, level: 0.98,
  sections: { A: 'Em Em C D Em G Am B7', B: 'C D Em Em Am G F#dim B7' },
  form: "A A' B A''",
  parts: [
    { inst: 'cello', vol: 0.62, pan: -0.2, room: 0.2, play: { '*': arp('0 . 2 0 . 1 0 . 2 0 . 1', 'E2', 0.66, 2), B: arp('0 . 2 1 . 2 0 . 3 1 . 2', 'E2', 0.7, 2) } },
    { inst: 'horn', vol: 0.86, pan: 0.1, room: 0.45, play: { "A'": tune(old('line', 0), { hold: 6, vel: 0.78 }), "A''": tune(old('line', 0), { hold: 6, vel: 0.86 }) } },
    { inst: 'english', vol: 0.66, pan: 0.25, room: 0.4, play: { A: tune(old('line', 0), { hold: 6, vel: 0.68 }) } },
    { inst: 'violin', vol: 0.5, pan: -0.1, room: 0.4, vibrato: 12, play: { B: tune('E5 . . . . . G5 . . E5 . . | F#5 . . . . . A5 . . F#5 . . | G5 . . . . . B5 . . . . . | E5 . . . . . . . . . . . | C5 . . . . . E5 . . A5 . . | G5 . . . . . D5 . . . . . | F#5 . . . . . C5 . . A4 . . | B4 . . . . . D#5 . . . . .', { vel: 0.82 }), "A''": at(0.55, when('.x', tune('. . . . . . B5 . . A5 . .'))) } },
    { inst: 'strings', vol: 0.2, room: 0.5, wide: true, attack: 0.4, release: 0.6, play: { "A'": pad('G4', 3, 0.62), B: rise(0.6, pad('B4', 4, 0.78)), "A''": pad('G4', 3, 0.72) } },
    { inst: 'contra', vol: 0.6, room: 0.15, play: { '*': bass('R . . . . . 5 . . . . .', 'E1', 0.76), B: bass("R . . R . . 5 . . 8 . .", 'E1', 0.8) } },
    { inst: 'timpani', vol: 0.46, room: 0.4, play: { "A'": bass("R . . . . . . . . R' . R'", 'E2', 0.6), B: bass("R . . R' . . R . . R' . R'", 'E2', 0.66), "A''": bass("R . . . . . R' . . R' . R'", 'E2', 0.66) } },
    { inst: 'drums', vol: 0.5, room: 0.3, play: {
      A: beat({ thud: 'x.....x.....', shake: 'o-oo-oo-oo-o' }), "A'": beat({ taiko: 'x.....x..x..', shake: 'o-oo-oo-oo-o' }),
      B: both(once('crash', 0.55), beat({ taiko: 'X..x..X..x.x', snare: '......x.....', ride: 'x.ox.ox.ox.o' })), "A''": both(once('crash', 0.6), beat({ taiko: 'X..x..X..x.x', snare: '......X..o.o', ride: 'x.ox.ox.ox.o' }, { taiko: 'X.xX.xX.xXxx', snare: '......xxxXXX' })) } },
  ],
};

/** Mediodía: una canción de cuna a pleno sol. Da la vuelta justo antes de terminar. */
export const noon: Score = {
  stepS: 0.19, bar: 8, room: { size: 1.8, bright: 0.6 }, echoSteps: 3, level: 0.84,
  sections: { A: 'F Dm Bb C F Dm Gm C7', B: 'Bb C Am Dm Gm C7 Bb C7' },
  form: "A A' B A'",
  parts: [
    { inst: 'musicbox', vol: 0.86, pan: 0.15, room: 0.4, echo: 0.2, play: { A: tune(old('noon', 0), { vel: 0.66 }), "A'": tune(old('noon', 0), { vel: 0.66 }), B: arp('0 . 2 . 4 . 3 .', 'F4', 0.5) } },
    { inst: 'nylon', vol: 0.7, pan: -0.25, room: 0.2, play: { '*': strum('d . u d . u . u', 'C4', { voices: 3, vel: 0.46, spread: 0.05 }) } },
    { inst: 'recorder', vol: 0.5, pan: 0.05, room: 0.45, scoop: -90, release: 0.2, play: { "A'": at(0.6, when('...x', tune('. . . . C6 . A5 .'))), B: tune('D5 . . . F5 . . . | E5 . . . G5 . . . | E5 . . C5 . . A4 . | D5 . . . . . . . | A#4 . . . D5 . . . | C5 . . . E5 . . . | D5 . . . F5 . . . | E5 . . . . . . .', { vel: 0.66 }) } },
    { inst: 'vibes', vol: 0.5, pan: 0.35, room: 0.4, play: { "A'": stab('....x...', 'A4', 2, 0.46), B: stab('....x...', 'A4', 2, 0.48) } },
    { inst: 'upright', vol: 0.62, room: 0.1, play: { '*': bass("R . . 5' . . R .", 'F1', 0.7) } },
    { inst: 'drums', vol: 0.5, room: 0.2, play: { A: beat({ shake: 'o-o-o-o-' }), "A'": beat({ shake: 'o-o-o-o-', rim: '..o...o.' }), B: beat({ shake: 'o-o-o-o-', rim: '..o..o..', triangle: 'o.......|........' }) } },
  ],
};

/** La Subestación: medio compás con luz y medio sin. El silencio también lleva el ritmo. */
export const grid: Score = {
  stepS: 0.16, bar: 8, room: { size: 2.4, bright: 0.5 }, echoSteps: 3, level: 1.02,
  sections: { A: 'Cm Cm Ab Ab Fm Fm G G', B: 'Eb Bb Cm Cm Ab Fm G G7' },
  form: "A A' B A''",
  parts: [
    { inst: 'clavi', vol: 0.6, pan: -0.2, room: 0.15, echo: 0.3, play: { A: tune(old('grid', 0), { vel: 0.7, hold: 1 }), "A'": tune(old('grid', 0), { vel: 0.72, hold: 1 }), "A''": tune(old('grid', 0), { vel: 0.76, hold: 1 }) } },
    { inst: 'muted', vol: 0.62, pan: 0.3, room: 0.1, play: { "A'": when('x.', arp('0 . 0 2 . 0 3 .', 'C3', 0.6, 1)), B: arp('0 . 0 2 . 0 3 .', 'C3', 0.62, 1), "A''": when('x.', arp('0 0 2 0 3 0 2 0', 'C3', 0.64, 1)) } },
    { inst: 'vibes', vol: 0.62, pan: 0.15, room: 0.5, echo: 0.3, play: { A: when('.x', arp('. . 4 . . . 3 .', 'C4', 0.46)), "A'": when('.x', arp('. . 4 . . . 3 .', 'C4', 0.48)) } },
    { inst: 'bassoon', vol: 0.66, pan: 0.1, room: 0.25, play: { B: tune('G3 . . . D#4 . . . | F3 . . . D4 . . . | D#4 . . D4 . . C4 . | G3 . . . . . . . | G#3 . . . C4 . . . | F3 . . . G#3 . . . | G3 . . B3 . . D4 . | B3 . . . . . . .', { vel: 0.78 }), "A''": when('.x', tune('G3 . . . C4 . . . | G3 . . . C4 . . . | G#3 . . . C4 . . . | G#3 . . . D#4 . . . | F3 . . . C4 . . . | G#3 . . . C4 . . . | G3 . . . D4 . . . | G3 . . . B3 . . .', { vel: 0.7 })) } },
    { inst: 'warm', vol: 0.15, room: 0.45, attack: 0.5, release: 0.7, play: { B: rise(0.7, pad('C4', 3, 0.72)), "A''": pad('G3', 3, 0.66) } },
    { inst: 'finger', vol: 0.64, room: 0.05, play: { '*': tune(old('grid', 1), { hold: 2, vel: 0.8 }), B: bass("R . . R . . 8 5", 'C1', 0.8) } },
    { inst: 'drums', vol: 0.56, room: 0.2, play: {
      A: beat({ kick: 'x..x....|........', rim: '....x...|........', hat: 'o.o.o.o.|......o.' }), "A'": beat({ kick: 'x..x..x.|........', rim: '....x...|........', hat: 'ooo.ooo.|....o.o.' }),
      B: beat({ kick: 'x..x..x.', snare: '....x...', hat: 'xoxoxoxo' }, { kick: 'x..x..xx', snare: '....x.xx' }), "A''": both(once('crash', 0.5), beat({ kick: 'X..x..x.|x.......', snare: '....X...|........', hat: 'xoxoxoxo|....o.o.', brake: '.......o|........' })) } },
  ],
};

/** Las Bobinas: violín y clave que se persiguen a un semitono de tocarse. */
export const coil: Score = {
  stepS: 0.14, bar: 8, room: { size: 2.2, bright: 0.55 }, echoSteps: 3, level: 1,
  sections: { A: 'Bm C Bm C Em F# G F#', B: 'Em Em Bm Bm C G F# F#7' },
  form: "A A' B A''",
  parts: [
    { inst: 'harpsi', vol: 0.5, pan: -0.3, room: 0.2, play: { '*': arp('0 2 3 2 4 2 3 1', 'B3', 0.56, 1), B: arp('0 3 2 4 3 5 4 2', 'B3', 0.6, 1) } },
    { inst: 'violin', vol: 0.5, pan: 0.2, room: 0.3, vibrato: 14, play: { "A'": tune(old('coil', 0), { hold: 2, vel: 0.8 }), "A''": tune(old('coil', 0), { hold: 2, vel: 0.86 }), B: tune('E5 . . . B4 . . . | G5 . . . . . F#5 . | D5 . . . F#5 . . . | B4 . . . . . . . | C5 . . . E5 . . . | D5 . . . B4 . . . | A#4 . . . C#5 . . . | F#5 . . . E5 . . .', { vel: 0.82 }) } },
    { inst: 'clavi', vol: 0.5, pan: 0.35, room: 0.1, play: { A: tune(old('coil', 0), { hold: 1, vel: 0.66 }), B: stab('x..x..x.', 'F#3', 2, 0.56) } },
    { inst: 'cello', vol: 0.6, pan: -0.1, room: 0.25, play: { "A'": arp('0 . . 2 . . 1 .', 'B2', 0.66, 2), B: tune('G3 . . . . . E3 . | B3 . . . . . . . | F#3 . . . . . D3 . | B2 . . . . . . . | E3 . . . G3 . . . | G3 . . . D3 . . . | F#3 . . . A#3 . . . | C#4 . . . A#3 . . .', { vel: 0.78 }), "A''": arp('0 . 2 . 3 . 2 1', 'B2', 0.7, 2) } },
    { inst: 'strings', vol: 0.17, room: 0.4, wide: true, attack: 0.25, play: { B: rise(0.6, pad('F#4', 4, 0.78)), "A''": pad('F#4', 3, 0.68) } },
    { inst: 'slap', vol: 0.56, room: 0.04, play: { '*': tune(old('coil', 1), { hold: 1, vel: 0.78 }), B: bass("R . R' 5 . R 8 .", 'E1', 0.8) } },
    { inst: 'drums', vol: 0.56, room: 0.18, play: {
      A: beat({ kick: 'x..x..x.', rim: '....x...', hat: 'xoxoxoxo' }), "A'": beat({ kick: 'x..x..x.', snare: '....x...', hat: 'xoxoxoxo' }, { kick: 'x..x..xx', snare: '....xxxx' }),
      B: both(once('splash', 0.5), beat({ kick: 'x.x...x.', snare: '....x..o', ride: 'x.x.x.x.' }, { kick: 'x.x.x.x.', tomhi: '....xx..', tomlo: '......xx' })), "A''": both(once('crash', 0.55), beat({ kick: 'X..x.xx.', snare: '....X..o', hat: 'xoxoxoxo', tamb: '..x...x.' }, { kick: 'X.x.X.x.', snare: '..xxXxXX' })) } },
  ],
};

/** La Jaula: aire, una campana lejos y alguien que respira. */
export const cage: Score = {
  stepS: 0.3, bar: 8, room: { size: 4.6, bright: 0.25 }, echoSteps: 3, level: 0.9,
  sections: { A: 'Am F Am E Am Dm E E', B: 'F C Dm Am Bdim E Am Am' },
  form: 'A B',
  parts: [
    { inst: 'halo', vol: 0.13, room: 0.8, wide: true, attack: 2.2, release: 2.4, bright: 1500, play: { '*': pad('E4', 3, 0.62) } },
    { inst: 'tubular', vol: 0.5, pan: 0.2, room: 0.8, echo: 0.3, play: { A: tune(old('cage', 0), { vel: 0.5 }) } },
    { inst: 'shaku', vol: 0.44, pan: -0.25, room: 0.7, echo: 0.3, scoop: -160, release: 0.4, play: { B: tune('A4 . . . . . C5 . | G4 . . . . . . . | F4 . . . . . A4 . | E4 . . . . . . . | F4 . . . D4 . . . | E4 . . . G#4 . . . | A4 . . . . . . . | . . . . . . . .', { vel: 0.62 }) } },
    { inst: 'cello', vol: 0.5, room: 0.5, attack: 0.4, release: 0.8, play: { A: tune(old('cage', 1), { hold: 8, vel: 0.58 }), B: bass('R . . . . . . .', 'A2', 0.6) } },
    { inst: 'harp', vol: 0.5, pan: 0.35, room: 0.7, play: { B: arp('. . . 3 . . 4 .', 'A3', 0.4, 6) } },
    { inst: 'drums', vol: 0.42, room: 0.7, play: { '*': beat({ thud: 'x.x.....|........' }) } },
  ],
};

/** La Corona: un minué espléndido para un salón donde nunca hay nadie. */
export const crown: Score = {
  stepS: 0.17, bar: 6, room: { size: 3, bright: 0.6 }, level: 0.96,
  sections: { A: 'Gm D7 Gm Cm F Bb Eb D7 Gm D7 Gm Cm F Bb Cm D7', B: 'Eb Bb Cm Gm Eb Bb Am7b5 D7' },
  form: "A B A'",
  parts: [
    { inst: 'harpsi', vol: 0.62, pan: -0.15, room: 0.3, play: { A: tune(old('crown', 0), { vel: 0.72, hold: 3 }), B: arp('0 2 3 4 3 2', 'G3', 0.54, 2), "A'": arp('0 2 3 4 3 2', 'G3', 0.54, 2) } },
    { inst: 'violin', vol: 0.5, pan: 0.2, room: 0.4, vibrato: 12, play: { "A'": tune(old('crown', 0), { vel: 0.84, hold: 3 }), B: tune('G5 . . . D#5 . | F5 . . . D5 . | D#5 . . C5 . . | D5 . . . . . | A#4 . . D#5 . . | D5 . . F5 . . | C5 . . D#5 . . | A4 . . F#5 . .', { vel: 0.8 }) } },
    { inst: 'pizz', vol: 0.66, pan: 0.35, room: 0.25, play: { '*': stab('..x.x.', 'A#3', 2, 0.56) } },
    { inst: 'strings', vol: 0.18, room: 0.45, wide: true, attack: 0.3, release: 0.5, play: { B: rise(0.65, pad('D4', 4, 0.76)), "A'": pad('G4', 3, 0.7) } },
    { inst: 'brass', vol: 0.34, pan: 0.05, room: 0.35, play: { "A'": at(0.8, stab('X.....', 'G3', 3, 0.66)) } },
    { inst: 'contra', vol: 0.6, room: 0.15, play: { '*': bass('R . . . . .', 'F1', 0.74), "A'": bass("R . . 5 . .", 'F1', 0.76) } },
    { inst: 'timpani', vol: 0.4, room: 0.35, play: { "A'": bass("R . . . R' R'", 'F2', 0.58) } },
    { inst: 'drums', vol: 0.4, room: 0.3, play: { A: beat({ triangle: 'o.....|......' }), B: beat({ triangle: 'o.....', tamb: '..o.o.' }), "A'": both(once('crash', 0.45), beat({ snare: 'x.o.o.', tamb: '..x.x.' })) } },
  ],
};

/** El turno: la canción de cuna de Mediodía, despacio, y por fin con su última nota. */
export const shift: Score = {
  stepS: 0.27, bar: 6, room: { size: 3, bright: 0.4 }, echoSteps: 3, level: 0.92,
  sections: { A: 'F Dm Bb C Am Dm Gm F', B: 'Bb C Am Dm Bb F C C7' },
  form: "A A' B A''",
  parts: [
    { inst: 'piano', vol: 0.8, room: 0.4, play: { '*': arp('0 2 3 4 3 2', 'F3', 0.46, 6), A: both(tune(old('shift', 0), { vel: 0.6 }), arp('0 . 2 . 3 .', 'F2', 0.4, 6)) } },
    { inst: 'cello', vol: 0.66, pan: -0.15, room: 0.4, vibrato: 10, play: { "A'": tune(old('shift', 0), { up: -12, vel: 0.74 }), B: tune('D4 . . F4 . . | E4 . . G4 . . | E4 . C4 . . . | D4 . . . . . | A#3 . . D4 . . | C4 . . A3 . . | G3 . . C4 . . | E4 . . . . .', { vel: 0.76 }) } },
    { inst: 'clarinet', vol: 0.5, pan: 0.2, room: 0.45, bright: 3000, attack: 0.05, play: { "A''": tune(old('shift', 0), { vel: 0.68 }) } },
    { inst: 'warm', vol: 0.15, room: 0.5, attack: 1, release: 1.2, play: { "A'": pad('A3', 3, 0.6), B: rise(0.7, pad('A3', 3, 0.68)), "A''": pad('A3', 3, 0.64) } },
    { inst: 'upright', vol: 0.5, room: 0.15, play: { "A'": bass("R . . . . .", 'F1', 0.62), B: bass("R . . 5' . .", 'F1', 0.64), "A''": bass("R . . 5' . .", 'F1', 0.64) } },
  ],
};
