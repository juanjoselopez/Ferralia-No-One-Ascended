/** El Saldo: un camino de noche, un barco por dentro y todo lo que se le pregunta a una cuenta. */
import { arp, at, bass, beat, both, once, pad, rise, stab, strum, tune, when, type Score } from '../arrange';
import { old } from './old';

/** El camino de los postes. Una caja de música para volver a casa, y algo debajo que no camina al mismo paso. */
export const posts: Score = {
  stepS: 0.28, bar: 6, room: { size: 4.2, bright: 0.4 }, echoSteps: 3, level: 0.95,
  sections: { A: 'Am F C G Am Dm E Am', B: 'F C Dm Am F Dm E E7' },
  form: "A A' B A''",
  parts: [
    { inst: 'musicbox', vol: 0.5, pan: 0.2, room: 0.5, echo: 0.3, play: { A: tune(old('posts', 0), { hold: 4, vel: 0.56 }), "A''": at(0.7, tune(old('posts', 0), { up: 12, hold: 3, vel: 0.5 })) } },
    { inst: 'clarinet', vol: 0.5, pan: -0.1, room: 0.5, attack: 0.06, bright: 2600, play: { "A'": tune(old('posts', 0), { hold: 5, vel: 0.62 }), "A''": tune(old('posts', 0), { hold: 5, vel: 0.6 }) } },
    { inst: 'english', vol: 0.5, pan: 0.05, room: 0.55, vibrato: 9, play: { B: tune(old('posts', 0), { hold: 6, vel: 0.66, from: 8 }) } },
    { inst: 'harp', vol: 0.56, pan: -0.3, room: 0.45, play: { '*': arp('0 . 2 . 1 .', 'A2', 0.42, 6), B: arp('0 2 1 3 2 1', 'A2', 0.42, 6) } },
    { inst: 'halo', vol: 0.12, room: 0.7, wide: true, attack: 1.8, release: 2, play: { "A'": pad('E4', 3, 0.55), B: rise(0.6, pad('A4', 3, 0.62)), "A''": pad('E4', 3, 0.55) } },
    // Los pasos que no son de Rook.
    { inst: 'contra', vol: 0.42, room: 0.4, attack: 0.1, play: { "A'": when('.x', bass('. . R . . .', 'A1', 0.5)), B: bass('. . R . . R', 'A1', 0.5), "A''": bass('. . R . . R', 'A1', 0.54) } },
  ],
};

/** La Sentina: gotas, madera que cruje y una voz del otro lado. */
export const bilge: Score = {
  stepS: 0.24, bar: 8, room: { size: 5, bright: 0.28 }, echoSteps: 3, level: 1,
  sections: { A: 'Cm Ab Fm G Cm Db G Cm', B: 'Fm Cm Db G Ab Fm G G7' },
  form: "A A' B A'",
  parts: [
    { inst: 'vibes', vol: 0.56, pan: 0.3, room: 0.6, echo: 0.4, play: { '*': arp('. 3 . . . 2 . .', 'C4', 0.4, 6) } },
    { inst: 'bassoon', vol: 0.52, pan: -0.2, room: 0.45, play: { A: tune(old('bilge', 0), { hold: 6, vel: 0.6 }) } },
    { inst: 'cello', vol: 0.6, pan: 0.05, room: 0.45, attack: 0.12, release: 0.6, vibrato: 7, play: { "A'": tune(old('bilge', 0), { hold: 7, vel: 0.66 }) } },
    { inst: 'voice', vol: 0.34, pan: 0.1, room: 0.7, attack: 0.25, release: 0.9, play: { B: tune(old('bilge', 0), { hold: 7, vel: 0.56, from: 8 }) } },
    { inst: 'contra', vol: 0.6, room: 0.3, attack: 0.08, play: { '*': bass('R . . . . . 5 .', 'C1', 0.6) } },
    { inst: 'warm', vol: 0.12, room: 0.6, attack: 1.6, release: 1.8, play: { '*': pad('G3', 3, 0.6) } },
    { inst: 'drums', vol: 0.36, room: 0.7, play: { "A'": beat({ thud: 'x.......|........' }), B: beat({ thud: 'x.......|....x...', brake: '........|......o.' }) } },
  ],
};

/** El Entrepuente: cuarenta y una personas, una olla y una guitarra a la que le falta una cuerda. */
export const tween: Score = {
  stepS: 0.21, bar: 6, room: { size: 1.8, bright: 0.45 }, echoSteps: 3, level: 0.98,
  sections: { A: 'G Em C D G Bm Am,D G', B: 'C G Am Em C G,B7 Am D' },
  form: "A A' B A''",
  parts: [
    { inst: 'nylon', vol: 0.7, pan: -0.25, room: 0.16, play: { '*': arp('0 2 3 1 3 2', 'G2', 0.5, 5), B: strum('d . u d . u', 'G3', { voices: 3, vel: 0.46, spread: 0.05 }) } },
    { inst: 'harmonica', vol: 0.42, pan: 0.15, room: 0.25, vibrato: 10, play: { A: tune(old('tween', 0), { hold: 4, vel: 0.62 }), "A''": tune(old('tween', 0), { hold: 4, vel: 0.68 }) } },
    { inst: 'recorder', vol: 0.44, pan: 0.3, room: 0.3, play: { "A'": tune(old('tween', 0), { hold: 3, vel: 0.62 }), "A''": at(0.6, tune(old('tween', 0), { scale: 'G major', degrees: 2, hold: 3, vel: 0.56 })) } },
    { inst: 'violin', vol: 0.44, pan: 0.05, room: 0.3, vibrato: 9, play: { B: tune(old('tween', 0), { hold: 5, vel: 0.68, from: 8 }) } },
    { inst: 'upright', vol: 0.6, room: 0.1, play: { "A'": bass('R . . 5 . .', 'G1', 0.66), B: bass('R . . 5 . .', 'G1', 0.7), "A''": bass('R . . 5 . 5', 'G1', 0.7) } },
    { inst: 'drums', vol: 0.4, room: 0.15, play: { "A'": beat({ shake: 'o.oo.o' }), B: beat({ thud: 'x.....', shake: 'o.oo.o' }), "A''": beat({ thud: 'x..x..', shake: 'o.oo.o', rim: '....o.' }) } },
  ],
};

/** El Depósito: relojes parados, puertas sin casa, y alguien que ordena muy bien. */
export const store: Score = {
  stepS: 0.17, bar: 8, room: { size: 3, bright: 0.45 }, echoSteps: 3, level: 0.96,
  sections: { A: 'Dm Dm Gm A Dm Bb Em7b5,A7 Dm', B: 'Bb F Gm Dm Bb C A A7' },
  form: "A A' B A''",
  parts: [
    { inst: 'pizz', vol: 0.66, pan: -0.25, room: 0.2, play: { A: tune(old('store', 0), { hold: 2, vel: 0.66 }), "A'": arp('0 . 2 . 3 . 2 .', 'D3', 0.52, 2), B: arp('0 2 3 2 0 2 3 2', 'D3', 0.5, 2), "A''": tune(old('store', 0), { hold: 2, vel: 0.72 }) } },
    { inst: 'bassoon', vol: 0.52, pan: 0.15, room: 0.25, play: { "A'": tune(old('store', 0), { up: -12, hold: 3, vel: 0.68 }), "A''": at(0.7, bass('R . . 5 . . 8 .', 'D2', 0.6)) } },
    { inst: 'celesta', vol: 0.4, pan: 0.35, room: 0.4, echo: 0.25, play: { "A'": arp('. . 3 . . . 4 .', 'D4', 0.42, 4), "A''": at(0.7, tune(old('store', 0), { up: 12, hold: 2, vel: 0.46 })) } },
    { inst: 'oboe', vol: 0.46, pan: 0, room: 0.35, vibrato: 9, play: { B: tune(old('store', 0), { hold: 5, vel: 0.68, from: 8 }) } },
    { inst: 'upright', vol: 0.62, room: 0.1, play: { '*': bass('R . . . 5 . . .', 'D1', 0.7), B: bass('R . . R 5 . . .', 'D1', 0.74) } },
    { inst: 'strings', vol: 0.14, room: 0.45, wide: true, attack: 0.5, play: { B: rise(0.6, pad('F4', 3, 0.68)) } },
    // El tic tac, un poco corrido: ninguno de esos relojes anda.
    { inst: 'drums', vol: 0.4, room: 0.25, play: { A: beat({ rim: 'o...o...' }), "A'": beat({ rim: 'o...o...|o...o..o', kick: 'x.......' }), B: beat({ rim: 'o.o.o.o.', kick: 'x...x...' }), "A''": beat({ rim: 'o...o..o', kick: 'x..x....', shake: 'o.o.o.o.' }) } },
  ],
};

/** Los Libros: cinco tiempos, como quien copia una línea y cuenta los renglones que faltan. */
export const books: Score = {
  stepS: 0.125, bar: 10, room: { size: 2.2, bright: 0.5 }, echoSteps: 3, level: 0.96,
  sections: { A: 'Bm Bm Em F# Bm G Em F#', B: 'G D Em Bm G A F# F#7' },
  form: "A A' B A''",
  parts: [
    { inst: 'harpsi', vol: 0.46, pan: -0.25, room: 0.2, play: { '*': arp('0 2 3 2 0 2 3 2 4 2', 'B2', 0.5, 1) } },
    { inst: 'clavi', vol: 0.44, pan: 0.2, room: 0.18, play: { A: tune(old('books', 0), { hold: 2, vel: 0.68 }), "A''": at(0.8, tune(old('books', 0), { hold: 2, vel: 0.7 })) } },
    { inst: 'flute', vol: 0.46, pan: 0.05, room: 0.3, play: { "A'": tune(old('books', 0), { hold: 3, vel: 0.68 }), "A''": tune(old('books', 0), { up: 12, hold: 3, vel: 0.56 }) } },
    { inst: 'violin', vol: 0.46, pan: 0.1, room: 0.35, vibrato: 11, play: { B: tune(old('books', 0), { hold: 9, vel: 0.74, from: 8 }) } },
    { inst: 'cello', vol: 0.56, pan: -0.1, room: 0.2, play: { '*': bass('R . . R . . 5 . 5 .', 'B1', 0.66) } },
    { inst: 'strings', vol: 0.15, room: 0.4, wide: true, attack: 0.3, play: { B: rise(0.55, pad('D4', 4, 0.72)), "A''": pad('F#4', 3, 0.6) } },
    // Teclas y sellos.
    { inst: 'drums', vol: 0.46, room: 0.14, play: {
      A: beat({ rim: 'o.oo.o.o.o', kick: 'x.........' }), "A'": beat({ rim: 'ooxo.oxo.o', kick: 'x.....x...', hat: 'x.x.x.x.x.' }),
      B: beat({ rim: 'o.oo.o.o.o', kick: 'x.....x...', snare: '........x.' }), "A''": both(once('splash', 0.4), beat({ rim: 'ooxo.oxo.o', kick: 'x..x..x...', snare: '........X.', hat: 'x.x.x.x.x.' })) } },
  ],
};

/** La Cubierta: el barco por fuera. Por primera vez se oye que hay mar. */
export const weather: Score = {
  stepS: 0.115, bar: 12, room: { size: 4, bright: 0.45 }, echoSteps: 3, level: 0.98,
  sections: { A: 'Gm Eb Bb F Gm Cm D7 Gm', B: 'Eb Bb Cm Gm Eb F D D7' },
  form: "A A' B A''",
  parts: [
    { inst: 'cello', vol: 0.62, pan: -0.2, room: 0.2, play: { '*': arp('0 . 1 2 . 1 0 . 1 2 . 1', 'G2', 0.6, 1) } },
    { inst: 'horn', vol: 0.6, pan: 0.15, room: 0.45, play: { A: tune(old('weather', 0), { hold: 5, vel: 0.7 }), "A''": tune(old('weather', 0), { hold: 5, vel: 0.8 }) } },
    { inst: 'violin', vol: 0.5, pan: 0.1, room: 0.4, vibrato: 12, play: { "A'": tune(old('weather', 0), { hold: 5, vel: 0.76 }), B: tune(old('weather', 0), { hold: 7, vel: 0.8, from: 8 }), "A''": at(0.75, tune(old('weather', 0), { up: 12, hold: 4, vel: 0.66 })) } },
    { inst: 'strings', vol: 0.18, room: 0.45, wide: true, attack: 0.25, play: { "A'": pad('G4', 3, 0.62), B: rise(0.55, pad('D4', 4, 0.78)), "A''": pad('G4', 3, 0.7) } },
    { inst: 'contra', vol: 0.62, room: 0.14, play: { '*': bass('R . . . . . 5 . . . . .', 'G1', 0.76), B: bass('R . . R . . 5 . . 8 . .', 'G1', 0.78) } },
    { inst: 'drums', vol: 0.54, room: 0.35, play: {
      A: beat({ taiko: 'x.....o.....' }), "A'": beat({ taiko: 'x..o..x.....', ride: 'x..x..x..x..' }), B: both(once('crash', 0.5), beat({ taiko: 'X..x..X..x.x', snare: '......o.....' })),
      "A''": both(once('crash', 0.55), beat({ taiko: 'X..x..X..x..', snare: '...o.....o.o', ride: 'x..x..x..x..' }, { taiko: 'X..x..X.xXxX', snare: '...o..xxxXXX' })) } },
  ],
};

/** Agua, Grano y Aire: el mismo tema para tres personas que nunca aprendieron otro. */
export const mask: Score = {
  stepS: 0.125, bar: 8, room: { size: 2.4, bright: 0.5 }, level: 1,
  sections: { A: 'Fm Fm Db C Fm Ab Bbm C', B: 'Db Eb Fm Fm Bbm Db C C7' },
  form: "A A' B A''",
  parts: [
    { inst: 'marimba', vol: 0.6, pan: -0.25, room: 0.18, play: { '*': arp('0 2 3 0 2 3 0 2', 'F2', 0.6, 1) } },
    { inst: 'muted', vol: 0.56, pan: 0.25, room: 0.1, play: { A: tune(old('mask', 0), { hold: 2, vel: 0.72 }), "A''": stab('x..x..x.', 'F3', 2, 0.6) } },
    { inst: 'brass', vol: 0.4, pan: 0.1, room: 0.3, play: { "A'": tune(old('mask', 0), { hold: 3, vel: 0.76 }), "A''": tune(old('mask', 0), { hold: 3, vel: 0.84 }) } },
    { inst: 'violin', vol: 0.5, pan: 0.15, room: 0.3, vibrato: 13, play: { B: tune(old('mask', 0), { hold: 4, vel: 0.82, from: 8 }) } },
    { inst: 'choir', vol: 0.18, room: 0.5, wide: true, attack: 0.3, play: { B: rise(0.6, pad('C4', 4, 0.76)), "A''": pad('F4', 3, 0.66) } },
    { inst: 'pick', vol: 0.62, room: 0.04, play: { '*': bass("R . R R' . R 5 .", 'F1', 0.82) } },
    { inst: 'drums', vol: 0.62, room: 0.2, play: {
      A: beat({ taiko: 'X..x..x.', rim: '..o..o.o' }), "A'": beat({ taiko: 'X..x..x.', snare: '....x...', rim: '..o..o.o' }),
      B: both(once('crash', 0.55), beat({ taiko: 'X.x.X.x.', snare: '....X..o', ride: 'x.x.x.x.' })), "A''": both(once('crash', 0.6), beat({ taiko: 'X..xX.x.', snare: '....X..x', rim: '..o..o.o' }, { taiko: 'X.xXX.xX', snare: '..x.XxXX' })) } },
  ],
};

/** El Auditor: un vals de tiza. Correcto, frío, y nunca apurado. */
export const audit: Score = {
  stepS: 0.105, bar: 12, room: { size: 3.6, bright: 0.5 }, level: 1,
  sections: { A: 'C#m A F#m G# C#m E D G#', B: 'A E F#m C#m A B G# G#7' },
  form: "A A' B A''",
  parts: [
    { inst: 'harpsi', vol: 0.56, pan: -0.15, room: 0.25, play: { A: tune(old('audit', 0), { hold: 3, vel: 0.74 }), "A'": arp('0 2 3 4 3 2 0 2 3 4 3 2', 'C#3', 0.56, 1), B: arp('0 2 3 4 3 2 0 2 3 4 3 2', 'C#3', 0.5, 1), "A''": tune(old('audit', 0), { hold: 3, vel: 0.8 }) } },
    { inst: 'violin', vol: 0.54, pan: 0.15, room: 0.35, vibrato: 12, play: { "A'": tune(old('audit', 0), { hold: 4, vel: 0.8 }), B: tune(old('audit', 0), { hold: 8, vel: 0.82, from: 8 }), "A''": tune(old('audit', 0), { hold: 4, scale: 'C# minor', degrees: 2, vel: 0.72 }) } },
    { inst: 'strings', vol: 0.22, room: 0.4, wide: true, attack: 0.15, play: { "A'": pad('E4', 3, 0.7), B: rise(0.55, pad('C#4', 4, 0.84)), "A''": pad('G#4', 4, 0.76) } },
    { inst: 'choir', vol: 0.2, room: 0.55, wide: true, attack: 0.35, play: { B: rise(0.5, pad('E4', 3, 0.8)), "A''": pad('C#4', 3, 0.7) } },
    { inst: 'tubular', vol: 0.4, pan: 0.3, room: 0.6, play: { "A'": when('x...', bass('R . . . . . . . . . . .', 'C#3', 0.6)), "A''": when('x.x.', bass('R . . . . . . . . . . .', 'C#3', 0.66)) } },
    { inst: 'contra', vol: 0.64, room: 0.12, play: { '*': bass('R . . . 5 . . . 5 . . .', 'C#1', 0.78), "A''": bass("R . R . 5 . 5 . R' . 5 .", 'C#1', 0.8) } },
    { inst: 'timpani', vol: 0.46, room: 0.4, play: { "A'": bass('R . . . . . . . 5 . 5 .', 'C#2', 0.62), B: bass("R . . . R . . . R' . R' .", 'C#2', 0.64), "A''": bass("R . . . R . . . R' R' R' R'", 'C#2', 0.68) } },
    { inst: 'drums', vol: 0.58, room: 0.22, play: {
      A: beat({ rim: 'x...o...o...' }), "A'": beat({ kick: 'X...........', snare: '....o...o.oo', rim: 'x...x...x...' }),
      B: both(once('crash', 0.5), beat({ taiko: 'X...x...x.x.', snare: '....o...o.oo' })), "A''": both(once('crash', 0.6), beat({ kick: 'X.....X.....', snare: '....X...X.xx', ride: 'x.x.x.x.x.x.' }, { kick: 'X.....X.....', snare: 'x.xxX.xxXXXX' })) } },
  ],
};

/** La caída. Tres instrumentos, y cada vez más lugar entre ellos. */
export const sinking: Score = {
  stepS: 0.42, bar: 8, room: { size: 6, bright: 0.3 }, echoSteps: 3, level: 0.92,
  sections: { A: 'Am Em F C Dm Am E Am', B: 'F G Am Em F Dm E A' },
  form: 'A B',
  parts: [
    { inst: 'piano', vol: 0.62, pan: 0.05, room: 0.65, echo: 0.35, play: { A: tune(old('sinking', 0), { hold: 8, vel: 0.5 }), B: tune(old('sinking', 0), { hold: 8, vel: 0.56, from: 8 }) } },
    { inst: 'halo', vol: 0.18, room: 0.8, wide: true, attack: 2.4, release: 2.6, play: { '*': pad('A4', 3, 0.6) } },
    { inst: 'cello', vol: 0.46, pan: -0.15, room: 0.6, attack: 0.4, release: 1.2, play: { B: bass('R . . . . . . .', 'A1', 0.56) } },
    { inst: 'voice', vol: 0.24, pan: 0.2, room: 0.8, attack: 0.5, release: 1.4, play: { B: at(0.7, tune(old('sinking', 0), { up: 12, hold: 8, vel: 0.5, from: 8 })) } },
  ],
};
