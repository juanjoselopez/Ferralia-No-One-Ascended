/** El Archivo Hundido: una caja de música sin algunos dientes, una ciudad entera en silencio y el canto de una fiesta que era otra cosa. */
import { arp, at, bass, beat, both, once, pad, rise, stab, strum, tune, type Score } from '../arrange';
import { old } from './old';
import { boss } from './town';

/** La Escuela, antes de que Eco despierte: nadie le dio cuerda del todo. */
export const school: Score = {
  stepS: 0.3, bar: 6, room: { size: 3.4, bright: 0.45 }, echoSteps: 3, level: 0.92,
  sections: { A: 'C F C G Am F Dm G', B: 'F C G Am F Em Dm G' },
  form: 'A B',
  parts: [
    { inst: 'musicbox', vol: 0.6, pan: 0.1, room: 0.5, echo: 0.35, play: { A: tune(old('school', 0), { hold: 4, vel: 0.5 }), B: tune(old('school', 0), { hold: 4, vel: 0.5, from: 8 }) } },
    { inst: 'halo', vol: 0.12, room: 0.8, wide: true, attack: 2.2, release: 2.4, play: { '*': pad('G4', 3, 0.5) } },
    { inst: 'contra', vol: 0.34, room: 0.4, attack: 0.2, play: { B: bass('R . . . . .', 'C2', 0.44) } },
  ],
};

/** La misma, entera. */
export const recess: Score = {
  stepS: 0.27, bar: 6, room: { size: 2.6, bright: 0.5 }, echoSteps: 3, level: 0.96,
  sections: { A: 'C F C G Am F Dm G', B: 'F C G Am F Em Dm G' },
  form: "A A' B A''",
  parts: [
    { inst: 'musicbox', vol: 0.58, pan: 0.15, room: 0.4, echo: 0.25, play: { A: tune(old('recess', 0), { hold: 4, vel: 0.56 }), "A''": at(0.75, tune(old('recess', 0), { up: 12, hold: 3, vel: 0.5 })) } },
    { inst: 'recorder', vol: 0.44, pan: -0.15, room: 0.35, play: { "A'": tune(old('recess', 0), { hold: 4, vel: 0.6 }), "A''": tune(old('recess', 0), { hold: 4, vel: 0.56 }) } },
    { inst: 'clarinet', vol: 0.46, pan: 0, room: 0.4, attack: 0.05, play: { B: tune(old('recess', 0), { hold: 5, vel: 0.62, from: 8 }) } },
    { inst: 'nylon', vol: 0.5, pan: -0.3, room: 0.25, play: { '*': arp('0 . 2 3 . 2', 'C3', 0.42, 5) } },
    { inst: 'upright', vol: 0.46, room: 0.12, play: { "A'": bass('R . . 5 . .', 'C2', 0.56), B: bass('R . . 5 . .', 'C2', 0.6), "A''": bass('R . . 5 . .', 'C2', 0.56) } },
  ],
};

/** La Avenida: cuerdas largas y un piano con mucha sala. */
export const avenue: Score = {
  stepS: 0.3, bar: 8, room: { size: 6, bright: 0.34 }, echoSteps: 3, level: 0.98,
  sections: { A: 'Dm Bb F C Gm Dm A Dm', B: 'Bb C Dm Am Bb F Gm A' },
  form: "A A' B A''",
  parts: [
    { inst: 'piano', vol: 0.62, pan: 0.1, room: 0.65, echo: 0.35, play: { A: tune(old('avenue', 0), { hold: 8, vel: 0.52 }), "A''": tune(old('avenue', 0), { hold: 8, vel: 0.5 }) } },
    { inst: 'harp', vol: 0.5, pan: -0.3, room: 0.55, play: { "A'": arp('0 . 1 . 2 . 3 .', 'D3', 0.42, 8), B: arp('0 1 2 3 4 3 2 1', 'D3', 0.42, 7), "A''": arp('0 . 2 . 3 . 2 .', 'D3', 0.4, 8) } },
    { inst: 'cello', vol: 0.56, pan: -0.05, room: 0.55, attack: 0.2, release: 0.9, vibrato: 7, play: { "A'": tune(old('avenue', 0), { up: -12, hold: 8, vel: 0.62 }) } },
    { inst: 'violin', vol: 0.42, pan: 0.15, room: 0.6, attack: 0.18, release: 0.9, vibrato: 8, play: { B: tune(old('avenue', 0), { hold: 8, vel: 0.62, from: 8 }) } },
    { inst: 'strings', vol: 0.16, room: 0.6, wide: true, attack: 1.4, release: 1.8, play: { '*': pad('D4', 3, 0.6), B: rise(0.6, pad('F4', 4, 0.68)) } },
    { inst: 'halo', vol: 0.12, room: 0.8, wide: true, attack: 2.2, release: 2.4, play: { '*': pad('A4', 2, 0.5) } },
    { inst: 'contra', vol: 0.46, room: 0.4, attack: 0.15, play: { "A'": bass('R . . . 5 . . .', 'D1', 0.56), B: bass('R . . . 5 . . .', 'D1', 0.6), "A''": bass('R . . . . . . .', 'D1', 0.52) } },
  ],
};

/** El Refugio: una fila que avanza de a un paso. */
export const shelter: Score = {
  stepS: 0.26, bar: 8, room: { size: 4.4, bright: 0.3 }, echoSteps: 3, level: 0.98,
  sections: { A: 'Em C G D Em Am B Em', B: 'C D Em Bm C G F# B' },
  form: "A A' B A''",
  parts: [
    { inst: 'pizz', vol: 0.5, pan: -0.25, room: 0.35, play: { '*': arp('0 . . 2 . . 1 .', 'E3', 0.46, 2) } },
    { inst: 'english', vol: 0.5, pan: 0.1, room: 0.5, vibrato: 8, play: { A: tune(old('shelter', 0), { hold: 6, vel: 0.6 }), "A''": tune(old('shelter', 0), { hold: 6, vel: 0.62 }) } },
    { inst: 'cello', vol: 0.58, pan: 0, room: 0.45, attack: 0.1, vibrato: 8, play: { "A'": tune(old('shelter', 0), { hold: 7, vel: 0.64 }) } },
    { inst: 'choir', vol: 0.16, room: 0.7, wide: true, attack: 0.8, release: 1.4, play: { B: rise(0.55, pad('E4', 3, 0.66)), "A''": pad('E4', 3, 0.5) } },
    { inst: 'violin', vol: 0.4, pan: 0.2, room: 0.5, vibrato: 9, play: { B: tune(old('shelter', 0), { hold: 8, vel: 0.66, from: 8 }) } },
    { inst: 'contra', vol: 0.54, room: 0.3, play: { '*': bass('R . . . 5 . . .', 'E1', 0.6) } },
    { inst: 'drums', vol: 0.34, room: 0.5, play: { "A'": beat({ thud: 'x.......|....o...' }), B: beat({ thud: 'x...o...' }), "A''": beat({ thud: 'x...o...', rim: '......o.' }) } },
  ],
};

/** La Plaza: cinco sirenas afinadas, cada una con su paso. Ninguna escucha a las demás. */
export const plaza: Score = {
  stepS: 0.22, bar: 10, room: { size: 5.4, bright: 0.4 }, echoSteps: 5, level: 0.98,
  sections: { A: 'Cm Ab Fm G Cm Eb Db G', B: 'Ab Bb Cm Gm Ab Fm D G' },
  form: "A A' B A''",
  parts: [
    { inst: 'horn', vol: 0.44, pan: -0.45, room: 0.6, attack: 0.06, play: { '*': arp('0 . . . . . . . . .', 'C3', 0.5, 5) } },
    { inst: 'muted', vol: 0.3, pan: 0.45, room: 0.5, play: { '*': arp('. . 2 . . . . 2 . .', 'C4', 0.42, 2) } },
    { inst: 'tubular', vol: 0.3, pan: 0.2, room: 0.7, play: { "A'": arp('. . . . 3 . . . . .', 'C4', 0.46, 6), "A''": arp('. . . . 3 . . . . .', 'C4', 0.46, 6) } },
    { inst: 'clarinet', vol: 0.5, pan: 0, room: 0.45, attack: 0.05, play: { A: tune(old('plaza', 0), { hold: 4, vel: 0.62 }) } },
    { inst: 'oboe', vol: 0.44, pan: 0.1, room: 0.45, vibrato: 8, play: { "A'": tune(old('plaza', 0), { hold: 4, vel: 0.64 }), "A''": tune(old('plaza', 0), { hold: 4, vel: 0.68 }) } },
    { inst: 'strings', vol: 0.17, room: 0.55, wide: true, attack: 0.9, release: 1.2, play: { "A'": pad('G4', 3, 0.58), B: rise(0.5, pad('C4', 4, 0.74)), "A''": pad('G4', 3, 0.62) } },
    { inst: 'violin', vol: 0.44, pan: 0.15, room: 0.5, vibrato: 10, play: { B: tune(old('plaza', 0), { hold: 9, vel: 0.7, from: 8 }) } },
    { inst: 'contra', vol: 0.54, room: 0.3, play: { '*': bass('R . . . . 5 . . . .', 'C1', 0.62) } },
    { inst: 'drums', vol: 0.34, room: 0.55, play: { "A'": beat({ thud: 'x....o....' }), B: beat({ taiko: 'x....o..o.' }), "A''": beat({ thud: 'x....o....', rim: '..o....o..' }) } },
  ],
};

/** La Estación Ascenso: una esperanza muy bien construida. */
export const ascent: Score = {
  stepS: 0.25, bar: 8, room: { size: 5.6, bright: 0.45 }, echoSteps: 3, level: 0.97,
  sections: { A: 'D A Bm G D F#m G A', B: 'G D Em Bm G A F# F#7' },
  form: "A A' B A''",
  parts: [
    { inst: 'celesta', vol: 0.46, pan: 0.25, room: 0.5, echo: 0.3, play: { '*': arp('0 2 3 4 3 2 3 2', 'D4', 0.36, 5) } },
    { inst: 'flute', vol: 0.46, pan: 0, room: 0.5, play: { A: tune(old('ascent', 0), { hold: 6, vel: 0.58 }), "A''": tune(old('ascent', 0), { up: 12, hold: 5, vel: 0.46 }) } },
    { inst: 'horn', vol: 0.5, pan: -0.1, room: 0.55, attack: 0.08, play: { "A'": tune(old('ascent', 0), { hold: 6, vel: 0.64 }) } },
    { inst: 'violin', vol: 0.46, pan: 0.1, room: 0.5, vibrato: 9, play: { B: tune(old('ascent', 0), { hold: 8, vel: 0.68, from: 8 }), "A''": tune(old('ascent', 0), { hold: 6, vel: 0.58 }) } },
    { inst: 'strings', vol: 0.18, room: 0.55, wide: true, attack: 1, release: 1.4, play: { "A'": pad('F#4', 3, 0.6), B: rise(0.5, pad('D4', 4, 0.74)), "A''": pad('F#4', 3, 0.58) } },
    { inst: 'contra', vol: 0.5, room: 0.3, attack: 0.1, play: { '*': bass('R . . . 5 . . .', 'D1', 0.58) } },
    { inst: 'timpani', vol: 0.3, room: 0.5, play: { B: bass('R . . . . . . .', 'D2', 0.5) } },
  ],
};

/** El Reparto: válvulas, tambores y una cuenta que no cierra. */
export const supply: Score = {
  stepS: 0.17, bar: 8, room: { size: 3, bright: 0.45 }, echoSteps: 3, level: 1,
  sections: { A: 'Gm Gm Cm D Gm Eb D Gm', B: 'Eb Bb F Cm Eb Gm A D' },
  form: "A A' B A''",
  parts: [
    { inst: 'marimba', vol: 0.56, pan: -0.25, room: 0.25, play: { '*': arp('0 2 . 3 0 . 2 .', 'G2', 0.54, 1), B: arp('0 2 3 2 0 2 3 2', 'G2', 0.52, 1) } },
    { inst: 'bassoon', vol: 0.52, pan: 0.15, room: 0.25, play: { A: tune(old('supply', 0), { up: -12, hold: 3, vel: 0.68 }) } },
    { inst: 'clarinet', vol: 0.5, pan: 0.05, room: 0.3, attack: 0.04, play: { "A'": tune(old('supply', 0), { hold: 3, vel: 0.68 }), "A''": tune(old('supply', 0), { hold: 3, vel: 0.7 }) } },
    { inst: 'violin', vol: 0.46, pan: 0.15, room: 0.4, vibrato: 10, play: { B: tune(old('supply', 0), { hold: 6, vel: 0.72, from: 8 }) } },
    { inst: 'strings', vol: 0.16, room: 0.45, wide: true, attack: 0.5, play: { B: rise(0.55, pad('G4', 3, 0.7)), "A''": pad('D4', 3, 0.6) } },
    { inst: 'upright', vol: 0.62, room: 0.1, play: { '*': bass('R . . R 5 . . .', 'G1', 0.72), B: bass("R . R . 5 . R' .", 'G1', 0.74) } },
    { inst: 'drums', vol: 0.46, room: 0.25, play: { A: beat({ brake: 'o...o...', thud: 'x.......' }), "A'": beat({ kick: 'x..x....', brake: 'o...o..o' }), B: beat({ taiko: 'x...x.x.', brake: '..o...o.' }), "A''": beat({ kick: 'x..x..x.', brake: 'o...o..o', snare: '....o...' }) } },
  ],
};

/** El Silo: cuenta de a cinco, y siempre le da lo mismo. */
export const argus: Score = {
  stepS: 0.21, bar: 10, room: { size: 4.6, bright: 0.3 }, echoSteps: 5, level: 0.98,
  sections: { A: 'Fm Db Bbm C Fm Ab Gb C', B: 'Db Eb Fm C Db Bbm G C' },
  form: "A A' B A''",
  parts: [
    { inst: 'cello', vol: 0.56, pan: -0.15, room: 0.35, play: { '*': arp('0 . 0 . 0 . 0 . 0 .', 'F2', 0.52, 1) } },
    { inst: 'bassoon', vol: 0.52, pan: 0.15, room: 0.4, play: { A: tune(old('argus', 0), { up: -12, hold: 4, vel: 0.62 }) } },
    { inst: 'horn', vol: 0.5, pan: 0, room: 0.5, attack: 0.06, play: { "A'": tune(old('argus', 0), { hold: 5, vel: 0.66 }), "A''": tune(old('argus', 0), { hold: 5, vel: 0.7 }) } },
    { inst: 'choir', vol: 0.18, room: 0.65, wide: true, attack: 0.7, release: 1.2, play: { B: rise(0.55, pad('F4', 3, 0.7)), "A''": pad('C4', 3, 0.6) } },
    { inst: 'violin', vol: 0.42, pan: 0.15, room: 0.5, vibrato: 11, play: { B: tune(old('argus', 0), { hold: 9, vel: 0.7, from: 8 }) } },
    { inst: 'contra', vol: 0.56, room: 0.2, play: { '*': bass('R . . . . . 5 . . .', 'F1', 0.66) } },
    { inst: 'drums', vol: 0.4, room: 0.45, play: { A: beat({ rim: 'x.o.o.o.o.' }), "A'": beat({ rim: 'x.o.o.o.o.', thud: 'x.........' }), B: beat({ taiko: 'x.....x...', rim: 'x.o.o.o.o.' }), "A''": beat({ taiko: 'x.....x.x.', rim: 'x.o.o.o.o.' }) } },
  ],
};

/** El Archivo: casi nada. */
export const archive: Score = {
  stepS: 0.5, bar: 8, room: { size: 7, bright: 0.4 }, level: 0.86,
  sections: { A: 'C C Am Am F F G G' },
  form: 'A',
  parts: [
    { inst: 'halo', vol: 0.2, room: 0.85, wide: true, attack: 3, release: 3, play: { '*': pad('E4', 2, 0.6) } },
    { inst: 'celesta', vol: 0.3, pan: 0.2, room: 0.8, echo: 0.4, play: { A: tune(old('archive', 0), { hold: 6, vel: 0.4 }) } },
  ],
};

/** La subida: el tema de Ferralia, entero por primera vez. El de la fiesta, el de la Cámara. */
export const uprun: Score = {
  stepS: 0.15, bar: 6, room: { size: 3.6, bright: 0.55 }, echoSteps: 3, level: 1.1,
  sections: { A: 'Am C G Am F Dm C G', B: 'Am F C F G C E Am', C: 'F G C Am F C Dm E' },
  form: "A B A' B' C B''",
  parts: [
    { inst: 'strings', vol: 0.24, room: 0.35, wide: true, attack: 0.05, play: { '*': arp('0 1 2 3 2 1', 'A3', 0.6, 1), C: rise(0.5, pad('C5', 4, 0.8)) } },
    { inst: 'violin', vol: 0.56, pan: 0.15, room: 0.35, vibrato: 11, play: { A: tune(old('uprun', 0), { hold: 5, vel: 0.72 }), B: tune(old('uprun', 0), { hold: 5, vel: 0.74, from: 8 }), "A'": tune(old('uprun', 0), { up: 12, hold: 4, vel: 0.64 }), "B'": tune(old('uprun', 0), { hold: 5, vel: 0.78, from: 8 }), C: tune(old('uprun', 0), { hold: 6, vel: 0.82, from: 16 }), "B''": tune(old('uprun', 0), { up: 12, hold: 5, vel: 0.7, from: 8 }) } },
    { inst: 'horn', vol: 0.56, pan: -0.15, room: 0.45, play: { "A'": tune(old('uprun', 0), { hold: 5, vel: 0.76 }), "B'": tune(old('uprun', 0), { hold: 5, vel: 0.78, from: 8 }), C: at(0.8, stab('x..x..', 'A3', 3)), "B''": tune(old('uprun', 0), { hold: 5, vel: 0.84, from: 8 }) } },
    { inst: 'accordion', vol: 0.34, pan: -0.3, room: 0.25, play: { "B'": at(0.6, stab('..x.x.', 'C5')), "B''": tune(old('uprun', 0), { hold: 4, scale: 'A minor', degrees: -2, vel: 0.6, from: 8 }) } },
    { inst: 'choir', vol: 0.22, room: 0.55, wide: true, attack: 0.3, play: { C: rise(0.4, pad('E4', 4, 0.86)), "B''": pad('A4', 3, 0.8) } },
    { inst: 'steel', vol: 0.24, pan: 0.4, play: { "A'": strum('D . u d . u', 'E4'), "B'": strum('D . u d . u', 'E4'), "B''": strum('D . u d . u', 'E4') } },
    { inst: 'upright', vol: 0.6, room: 0.1, play: { '*': bass("R . R 5 . R'", 'A1', 0.76) } },
    { inst: 'timpani', vol: 0.42, room: 0.4, play: { C: bass('R . . 5 . .', 'A2', 0.6), "B''": bass('R . . 5 . .', 'A2', 0.66) } },
    { inst: 'drums', vol: 0.5, room: 0.22, play: {
      A: beat({ kick: 'x.....', snare: '...o.o' }), B: beat({ kick: 'x..x..', snare: '...o.o', hat: 'x.x.x.' }), "A'": both(once('crash', 0.5), beat({ kick: 'X..x..', snare: '...x.o', hat: 'x.x.x.' })), "B'": beat({ kick: 'X..x..', snare: '...x.o', hat: 'xoxoxo' }),
      C: both(once('crash', 0.55), beat({ taiko: 'X..x.x', ride: 'x..x..' }, { taiko: 'X.xXxX', snare: 'x.xXXX' })), "B''": both(once('crash', 0.6), beat({ kick: 'X.xX.x', snare: '...X.x', hat: 'xoxoxo' })) } },
  ],
};

/** Centinela de Ración: la marcha de alguien que sella papeles. */
export const sentinel: Score = {
  stepS: 0.12, bar: 8, room: { size: 2.2, bright: 0.5 }, level: 1,
  sections: { A: 'Dm Dm Gm A Dm C Bb A', B: 'F C Gm Dm Bb F E A' },
  form: "A A' B A''",
  parts: [
    { inst: 'bassoon', vol: 0.58, pan: -0.15, room: 0.2, play: { A: tune(old('sentinel', 0), { up: -12, hold: 2, vel: 0.76 }), "A''": at(0.8, tune(old('sentinel', 0), { up: -12, hold: 2, vel: 0.76 })) } },
    { inst: 'muted', vol: 0.5, pan: 0.2, room: 0.2, play: { "A'": tune(old('sentinel', 0), { hold: 2, vel: 0.76 }), "A''": tune(old('sentinel', 0), { hold: 2, vel: 0.82 }) } },
    { inst: 'violin', vol: 0.5, pan: 0.15, room: 0.35, vibrato: 12, play: { B: tune(old('sentinel', 0), { hold: 5, vel: 0.8, from: 8 }) } },
    { inst: 'pizz', vol: 0.5, pan: -0.3, room: 0.15, play: { '*': arp('0 . 3 . 0 . 3 .', 'D3', 0.56, 1) } },
    { inst: 'strings', vol: 0.18, room: 0.4, wide: true, attack: 0.15, play: { B: rise(0.55, pad('A4', 3, 0.78)), "A''": stab('x..x..x.', 'A4', 3, 0.6) } },
    { inst: 'pick', vol: 0.56, room: 0.05, play: { '*': bass("R . R . 5 . R' .", 'D1', 0.8) } },
    { inst: 'drums', vol: 0.58, room: 0.18, play: { A: beat({ kick: 'X...x...', rim: '..o...oo' }), "A'": beat({ kick: 'X...x.x.', snare: '....X..o', rim: '..o...oo' }), B: both(once('crash', 0.5), beat({ taiko: 'X..xX.x.', snare: '....X...' })), "A''": both(once('crash', 0.55), beat({ kick: 'X..xX.x.', snare: '....X..o', hat: 'x.x.x.x.' }, { kick: 'X.x.X.xX', snare: '..xxXxXX' })) } },
  ],
};

/** El Coro de Alarmas: la Plaza, con todos gritando. */
export const choir: Score = {
  stepS: 0.13, bar: 10, room: { size: 3.4, bright: 0.5 }, echoSteps: 5, level: 1,
  sections: { A: 'Cm Ab Fm G Cm Eb Db G', B: 'Ab Bb Cm Gm Ab Fm D G' },
  form: "A A' B A''",
  parts: [
    { inst: 'brass', vol: 0.44, pan: -0.35, room: 0.35, play: { '*': stab('x....x....', 'C3', 2, 0.66) } },
    { inst: 'muted', vol: 0.42, pan: 0.35, room: 0.3, play: { "A'": stab('..x....x..', 'G4', 2, 0.6), "A''": stab('..x.x..x..', 'G4', 2, 0.66) } },
    { inst: 'oboe', vol: 0.54, pan: 0, room: 0.3, vibrato: 10, play: { A: tune(old('choir', 0), { hold: 2, vel: 0.74 }) } },
    { inst: 'violin', vol: 0.54, pan: 0.15, room: 0.35, vibrato: 13, play: { "A'": tune(old('choir', 0), { hold: 3, vel: 0.8 }), B: tune(old('choir', 0), { hold: 5, vel: 0.84, from: 8 }), "A''": tune(old('choir', 0), { up: 12, hold: 2, vel: 0.68 }) } },
    { inst: 'choir', vol: 0.22, room: 0.55, wide: true, attack: 0.2, play: { B: rise(0.45, pad('G4', 4, 0.84)), "A''": pad('C5', 3, 0.7) } },
    { inst: 'cello', vol: 0.58, pan: -0.1, room: 0.2, play: { '*': arp('0 0 2 0 0 2 0 0 2 0', 'C2', 0.66, 1) } },
    { inst: 'contra', vol: 0.6, room: 0.12, play: { '*': bass('R . . . . 5 . . . .', 'C1', 0.78) } },
    { inst: 'drums', vol: 0.56, room: 0.25, play: { A: beat({ taiko: 'X....x..x.' }), "A'": beat({ kick: 'X....x..x.', snare: '...o....o.', rim: 'x.x.x.x.x.' }), B: both(once('crash', 0.5), beat({ taiko: 'X..x.X..x.', snare: '.....x...o' })), "A''": both(once('crash', 0.6), beat({ kick: 'X..x.X..x.', snare: '.....X..oo', ride: 'x.x.x.x.x.' }, { kick: 'X..x.X..x.', snare: 'x.xxXxxXXX' })) } },
  ],
};

/** El Buzo Sin Nombre: no es una pelea. Alguien llega tarde, y sigue llegando. */
export const diver11: Score = {
  stepS: 0.21, bar: 6, room: { size: 4.6, bright: 0.36 }, echoSteps: 3, level: 0.98,
  sections: { A: 'Am Em F C Dm Am E Am', B: 'F G C Am Dm F E E7' },
  form: "A A' B A''",
  parts: [
    { inst: 'cello', vol: 0.62, pan: 0, room: 0.4, attack: 0.08, release: 0.6, vibrato: 9, play: { A: tune(old('diver11', 0), { up: -12, hold: 5, vel: 0.7 }), "A''": tune(old('diver11', 0), { up: -12, hold: 5, vel: 0.72 }) } },
    { inst: 'violin', vol: 0.5, pan: 0.15, room: 0.45, vibrato: 11, play: { "A'": tune(old('diver11', 0), { hold: 5, vel: 0.72 }), B: tune(old('diver11', 0), { hold: 6, vel: 0.78, from: 8 }), "A''": tune(old('diver11', 0), { hold: 5, vel: 0.68 }) } },
    { inst: 'harp', vol: 0.52, pan: -0.3, room: 0.4, play: { '*': arp('0 1 2 3 2 1', 'A2', 0.5, 5) } },
    { inst: 'strings', vol: 0.2, room: 0.5, wide: true, attack: 0.6, release: 1, play: { "A'": pad('C4', 3, 0.6), B: rise(0.5, pad('A4', 4, 0.76)), "A''": pad('C4', 3, 0.64) } },
    { inst: 'contra', vol: 0.56, room: 0.25, play: { '*': bass('R . . 5 . .', 'A1', 0.64) } },
    // Un latido, o un golpe en un casco.
    { inst: 'drums', vol: 0.44, room: 0.45, play: { '*': beat({ thud: 'xo....' }), B: beat({ taiko: 'xo.x..' }) } },
  ],
};

/** Cancerbero-1: el tema de GARM-7, más lento y con menos gente. */
export const cerberus: Score = { ...boss, stepS: 0.125, level: 1.18, room: { size: 3, bright: 0.42 }, parts: boss.parts.filter(({ inst }) => !['dist', 'over', 'muted'].includes(inst)) };

/** El Último Argumento: la cuenta del Silo, sin nadie que la corte. */
export const argument: Score = {
  stepS: 0.115, bar: 10, room: { size: 3, bright: 0.45 }, echoSteps: 5, level: 1.04,
  sections: { A: 'Fm Db Bbm C Fm Ab Gb C', B: 'Db Eb Fm C Db Bbm G C' },
  form: "A A' B A''",
  parts: [
    { inst: 'pick', vol: 0.6, room: 0.05, play: { '*': bass("R . R . R . 5 . R' .", 'F1', 0.82) } },
    { inst: 'cello', vol: 0.56, pan: -0.2, room: 0.15, play: { '*': arp('0 0 2 0 3 0 2 0 3 0', 'F2', 0.66, 1) } },
    { inst: 'brass', vol: 0.5, pan: -0.1, room: 0.3, play: { A: tune(old('argument', 0), { hold: 3, vel: 0.78 }), "A''": tune(old('argument', 0), { hold: 3, vel: 0.86 }), B: at(0.8, stab('X.x.x.X.x.', 'F3', 3, 0.7)) } },
    { inst: 'violin', vol: 0.54, pan: 0.15, room: 0.35, vibrato: 13, play: { "A'": tune(old('argument', 0), { hold: 3, vel: 0.8 }), B: tune(old('argument', 0), { hold: 5, vel: 0.86, from: 8 }), "A''": tune(old('argument', 0), { up: 12, hold: 2, vel: 0.7 }) } },
    { inst: 'choir', vol: 0.24, room: 0.55, wide: true, attack: 0.2, play: { "A'": pad('F4', 3, 0.7), B: rise(0.4, pad('C5', 4, 0.88)), "A''": pad('F4', 4, 0.8) } },
    { inst: 'timpani', vol: 0.5, room: 0.35, play: { "A'": bass('R . . . . . 5 . . .', 'F2', 0.66), B: bass("R . . . R . 5 . R' .", 'F2', 0.7), "A''": bass("R . R . R . 5 . R' R'", 'F2', 0.74) } },
    { inst: 'drums', vol: 0.62, room: 0.2, play: {
      A: beat({ taiko: 'X.x.x.x.x.' }), "A'": both(once('crash', 0.5), beat({ kick: 'X...x.X...', snare: '..o...x.o.', rim: 'x.x.x.x.x.' })),
      B: both(once('crash', 0.6), beat({ taiko: 'X.x.X.X.x.', snare: '......X...', ride: 'x.x.x.x.x.' })), "A''": both(once('crash', 0.65), beat({ kick: 'X.x.X.X.x.', snare: '..x...X.xx', hat: 'xoxoxoxoxo' }, { kick: 'X.X.X.X.X.', snare: 'x.x.xxXXXX' })) } },
  ],
};
