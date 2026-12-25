/** Pozo Negro: alquitrán, un pueblo sin noche, tanques, fuego y un pozo que siempre baja un poco más. */
import { arp, at, bass, beat, both, once, pad, power, rise, stab, tune, when, type Score } from '../arrange';
import { old } from './old';

/** La Mancha: las bombas marcan el pulso; arriba, una guitarra limpia y casi nada más. */
export const tar: Score = {
  stepS: 0.24, bar: 8, room: { size: 3, bright: 0.3 }, echoSteps: 3, level: 1.05,
  sections: { A: 'Dm7 Bbmaj7/D C6 Bbmaj7,A7sus4 Dm7 Bbmaj7/D C6 Bbmaj7,A7', B: 'Gm7 Dm7 Eb A7 Gm7 Dm7 Bb A7' },
  form: "A A' B A'",
  parts: [
    { inst: 'upright', vol: 0.58, room: 0.12, play: { '*': tune(old('tar', 0), { hold: 4, vel: 0.84 }), B: bass("R . . 5' . . 7 a", 'A1') } },
    { inst: 'clean', vol: 0.67, pan: 0.2, room: 0.4, echo: 0.4, vibrato: 6, play: { '*': tune(old('tar', 1), { vel: 0.74 }), B: arp('. 2 . 3 . 4 3 .', 'D3', 0.6, 6) } },
    { inst: 'contra', vol: 0.15, room: 0.4, attack: 0.6, release: 0.9, play: { "A'": bass('R . . . . . . .', 'A1', 0.7), B: bass('R . . . . . . .', 'A1', 0.75) } },
    { inst: 'cello', vol: 0.68, pan: -0.2, room: 0.5, attack: 0.1, release: 0.3, scoop: -80, play: { B: tune('A#3 . . . D4 . G4 . | F4 . . . D4 . A3 . | A#3 . . . G3 . D#3 . | E3 . . . G3 . C#4 . | D4 . . . A#3 . G3 . | A3 . . . F3 . . . | D4 . . . . . F4 . | E4 . . . C#4 . . .', { vel: 0.86 }) } },
    { inst: 'warm', vol: 0.11, room: 0.55, attack: 1, release: 1.2, play: { A: at(0.7, pad('A3', 2)), "A'": pad('D4', 3, 0.75), B: pad('F4', 3, 0.8) } },
    { inst: 'harmonica', vol: 0.99, pan: 0.4, room: 0.55, echo: 0.25, scoop: -90, play: { "A'": when('...x...x', tune('. . . . F4 . E4 .', { up: 12, vel: 0.6, hold: 2 })) } },
    { inst: 'drums', vol: 0.46, room: 0.3, play: { A: beat({ thud: 'x.......|........', chain: '......o.|..o.....' }), "A'": beat({ thud: 'x.....o.', brake: '........|....o...', chain: '......o.|..o.....', ride: 'o...o...' }), B: beat({ thud: 'x..o..x.', rim: '....x...', ride: 'x.o.x.oo', chain: '..o.....' }) } },
  ],
};

/** Candil: una canción de cuna para gente que no sabe qué es la noche. */
export const candle: Score = {
  stepS: 0.22, bar: 3, room: { size: 2.2, bright: 0.5 }, echoSteps: 3, level: 0.99,
  sections: { A: 'Fadd9 F Bb Bb Gm7 C7 F C7 Fadd9 F Bb Bb Gm7 C7 F F', B: 'Dm7 Dm7 Am7 Am7 Bbmaj7 Bb F F Gm7 Gm7 Dm Dm Bb Bb C7 C7' },
  form: "A A' B A''",
  parts: [
    { inst: 'musicbox', vol: 0.76, pan: 0.15, room: 0.4, echo: 0.15, play: { A: tune(old('candle', 1), { up: 12, vel: 0.62 }), "A''": tune(old('candle', 1), { up: 12, vel: 0.62 }), B: arp('4 3 2', 'F4', 0.5, 4) } },
    { inst: 'clarinet', vol: 0.68, pan: -0.05, room: 0.4, play: { "A'": tune(old('candle', 1), { hold: 4 }), B: tune('F5 . . | A5 . F5 | E5 . . | C5 . . | D5 . . | F5 . D5 | C5 . . | A4 . . | D5 . . | G5 . D5 | F5 . . | D5 . . | A#4 . . | D5 . F5 | E5 . . | G4 . .', { hold: 5 }) } },
    { inst: 'violin', vol: 0.75, pan: 0.25, room: 0.45, vibrato: 7, attack: 0.05, release: 0.2, play: { "A''": tune(old('candle', 1), { hold: 4, scale: 'F major', degrees: -2, vel: 0.68 }) } },
    { inst: 'harp', vol: 0.43, pan: -0.25, room: 0.35, play: { '*': tune(old('candle', 0), { hold: 3, vel: 0.62 }), B: arp('0 2 3', 'F2', 0.6, 6) } },
    { inst: 'accordion', vol: 0.21, pan: -0.35, room: 0.35, attack: 0.3, release: 0.4, bright: 3000, play: { "A'": pad('A4', 3, 0.65), "A''": pad('A4', 3, 0.7) } },
    { inst: 'strings', vol: 0.2, room: 0.55, wide: true, attack: 0.8, release: 1, bright: 3400, play: { B: rise(0.6, pad('C5', 4, 0.85)), "A''": pad('F4', 3, 0.75) } },
    { inst: 'upright', vol: 0.37, room: 0.1, play: { "A'": bass('R . .', 'A1', 0.72), B: bass('R . . | . . .', 'A1', 0.78), "A''": bass("R . . | 5' . .", 'A1', 0.75) } },
    { inst: 'drums', vol: 1.44, room: 0.4, play: { "A''": beat({ triangle: 'o..|...|...|...' }), B: beat({ finger: 'o..|...|...|...', shake: '.oo' }) } },
  ],
};

/** Patio de tanques: bajo golpeado, trompeta con sordina y una batería que tropieza a propósito. */
export const tank: Score = {
  stepS: 0.17, bar: 8, swing: 0.14, room: { size: 1.8, bright: 0.45 }, echoSteps: 3, level: 1.17,
  sections: { A: 'Cm7 Cm7 Abmaj7 G7 Cm7 Cm7 Abmaj7 G7', B: 'Fm7 Bb7 Ebmaj7 Abmaj7 Dm7b5 G7 Cm Cm' },
  form: "A A' B A''",
  parts: [
    { inst: 'slap', vol: 0.66, room: 0.05, play: { '*': tune(old('tank', 0), { hold: 1, vel: 0.86 }), B: bass("R . 8 . R' 5 7 a", 'A1') } },
    { inst: 'clavi', vol: 0.42, pan: -0.4, room: 0.1, play: { "A'": stab('.x..x.o.|..x.x..o', 'D#4', 3, 0.62), B: stab('.x..x.o.', 'G4', 3, 0.62), "A''": stab('.x.ox.o.|..x.xo.o', 'D#4', 3, 0.66) } },
    { inst: 'harmon', vol: 0.63, pan: 0.15, room: 0.35, echo: 0.25, scoop: -80, play: { '*': tune(old('tank', 1), { hold: 4 }), B: tune('. . G#4 . C5 . D#5 . | D5 . . C5 . . A#4 . | G4 . . A#4 . . D5 . | C5 . . . . . G#4 . | F5 . . D5 . . G#4 . | B4 . . D5 . . F5 . | D#5 . . D5 . . C5 . | G4 . . . . . . .') } },
    { inst: 'rhodes', vol: 0.23, pan: 0.35, room: 0.25, echo: 0.1, play: { "A'": stab('x-----..|..x---..', 'D#4', 4, 0.58), B: stab('x-----..|...x--..', 'G4', 4, 0.6), "A''": stab('x-----..|..x---..', 'D#4', 4, 0.62) } },
    { inst: 'trombone', vol: 1.09, pan: -0.15, room: 0.3, play: { "A''": when('...x', stab('..x.x-X-', 'G3', 3, 0.7)), B: at(0.8, when('.x.x.x.x', stab('....x.x-', 'G3', 3, 0.68))) } },
    { inst: 'drums', vol: 0.44, room: 0.14, play: {
      A: beat({ kick: 'X..x..x.', brake: '....x...', hat: 'x.o.x.o.' }), "A'": beat({ kick: 'X.ox..x.|X..x.xx.', snare: '....X..o', hat: 'x.oxx.ox', ghost: '..o...o.' }, { kick: 'X..x....', snare: '....X.xX', brake: '..x...x.' }),
      B: beat({ kick: 'X..x..x.', snare: '....X..o', ride: 'x.xox.xo', ghost: '..o..o..' }, { kick: 'X.x.X...', snare: '...x.xXX', tomlo: '....x...' }), "A''": both(once('splash', 0.6), beat({ kick: 'X.ox..x.|X..x.xx.', snare: '....X..o', hat: 'xoxxxoxx', open: '.......o', ghost: '..o...o.' }, { kick: 'X..xX...', snare: '..x.xxXX' })) } },
  ],
};

/** Ala Cerrada: la música se retira. Un zumbido, un arco sobre metal y una caja de música que no termina la frase. */
export const ward: Score = {
  stepS: 0.5, bar: 12, room: { size: 5.5, bright: 0.2 }, echoSteps: 1, level: 0.61,
  sections: { A: 'Cm Cdim Cm Cdim' }, form: 'A',
  parts: [
    { inst: 'contra', vol: 0.26, room: 0.5, attack: 2.4, release: 2.5, bright: 900, play: { '*': tune(old('ward', 0), { hold: 12, vel: 0.72 }) } },
    { inst: 'musicbox', vol: 1.28, pan: 0.3, room: 0.8, echo: 0.3, bright: 3200, play: { '*': tune(old('ward', 1), { vel: 0.62 }) } },
    { inst: 'choir', vol: 0.21, room: 0.95, attack: 3, release: 3, bright: 1200, play: { '*': when('.x.x', tune('. . . F#3+C4 . . . . . . . .', { hold: 8, vel: 0.7 })) } },
    { inst: 'drums', vol: 0.77, room: 0.9, play: { '*': beat({ bowed: `........o...|${'............|'.repeat(3)}`, drum: '-...........|............' }) } },
  ],
};

/** Torres de quema: rock en llamas. */
export const burn: Score = {
  stepS: 0.13, bar: 8, room: { size: 1.5, bright: 0.6 }, echoSteps: 3, level: 1.21,
  sections: { A: 'Am Am F G Am Am F G', B: 'F G Em Am F G E7 E7' },
  form: "A A' B A''",
  parts: [
    { inst: 'pick', vol: 0.6, room: 0.05, play: { '*': tune(old('burn', 0), { hold: 2, vel: 0.84 }), B: bass("R R' 8 R' R R' 5 a", 'A1') } },
    { inst: 'dist', vol: 0.22, pan: 0.5, room: 0.12, play: { A: power('X-..x-..|..x-x-..', 'E2'), "A'": power('Xo.xXo.x', 'E2'), B: power('X-------', 'E2'), "A''": power('Xo.xXo.x', 'E2') } },
    { inst: 'muted', vol: 0.34, pan: -0.5, room: 0.1, play: { A: arp('0 0 3 0 0 3 0 3', 'A3', 0.72, 1), "A'": arp('0 0 3 0 0 3 0 3', 'A3', 0.75, 1), B: arp('0 2 3 2 4 2 3 2', 'A3', 0.72, 1), "A''": arp('0 0 3 0 0 3 0 3', 'A3', 0.78, 1) } },
    { inst: 'over', vol: 0.62, pan: 0.12, room: 0.25, echo: 0.22, vibrato: 14, scoop: -90, play: { '*': tune(old('burn', 1), { hold: 5 }), B: tune('A5 . . . C6 . A5 . | B5 . . . G5 . D5 . | E5 . . G5 . . B5 . | C6 . B5 . A5 . . . | A5 . . . F5 . C5 . | D5 . . . G5 . B5 . | G#5 . . . B5 . G#5 . | E5 . G#5 . B5 . . .') } },
    { inst: 'violin', vol: 0.87, pan: -0.15, room: 0.35, play: { "A''": tune(old('burn', 1), { hold: 5, scale: 'A minor', degrees: 2, vel: 0.72 }) } },
    { inst: 'brass', vol: 0.26, pan: -0.2, room: 0.3, play: { "A'": when('..xx', stab('X--.x-x-', 'C5', 3, 0.7)), B: stab('X-------', 'A4', 3, 0.7), "A''": when('..xx', stab('X--.x-x-', 'C5', 3, 0.72)) } },
    { inst: 'strings', vol: 0.19, room: 0.35, wide: true, attack: 0.03, play: { "A'": at(0.8, pad('E4', 3)), B: stab('xxxxxxxx', 'A4', 3, 0.62), "A''": pad('A4', 4, 0.8) } },
    { inst: 'drums', vol: 0.34, room: 0.14, play: {
      A: both(once('crash'), beat({ kick: 'X..xX...|X.xx..x.', snare: '....X...', hat: 'x.x.x.x.' }, { kick: 'X.x.X.x.', snare: '..x.XxXX' })), "A'": beat({ kick: 'X..xX.x.', snare: '....X..o', hat: 'xoxoxoxo' }, { kick: 'X.x.X.x.', snare: 'x.xx..XX', tomhi: '....xx..' }),
      B: both(once('crash'), beat({ kick: 'X.xxX.xx', snare: '....X...', ride: 'x.xxx.xx' }, { kick: 'X.X.X.X.', snare: 'xxxxXXXX' })), "A''": both(once('crash'), beat({ kick: 'X.xxX.x.', snare: '....X..o', hat: 'xoxoxoxo', open: '......x.' }, { kick: 'X.x.X.x.', snare: '..x.XxXX' })) } },
  ],
};

/** El Pozo: cada compás baja un poco más. */
export const pit: Score = {
  stepS: 0.2, bar: 8, room: { size: 3.6, bright: 0.3 }, echoSteps: 3, level: 1.15,
  sections: { A: 'Em B/D# D A/C# C B F#/A# B7' }, form: "A A' A'' A'''",
  parts: [
    { inst: 'cello', vol: 0.92, pan: -0.15, room: 0.25, play: { '*': tune(old('pit', 0), { hold: 2, vel: 0.84 }), "A'''": arp('0 2 1 2 3 2 1 2', 'C2', 0.76, 1) } },
    { inst: 'upright', vol: 0.37, room: 0.1, play: { '*': tune(old('pit', 0), { hold: 3, vel: 0.8 }), "A'''": bass('R . . R . . R .', 'A1') } },
    { inst: 'piano', vol: 0.77, pan: 0.2, room: 0.45, echo: 0.2, play: { A: tune(old('pit', 1), { vel: 0.72, hold: 4 }), "A'": both(tune(old('pit', 1), { vel: 0.72, hold: 4 }), at(0.7, tune(old('pit', 1), { up: 12, hold: 4 }))), "A''": arp('. 3 4 5 . 5 4 3', 'E3', 0.55) } },
    { inst: 'violin', vol: 0.69, pan: 0.1, room: 0.5, vibrato: 8, attack: 0.05, release: 0.25, play: { "A''": tune(old('pit', 1), { up: 12, hold: 4 }), "A'''": tune('E5 . . . G5 . B5 . | F#5 . . . D#5 . B4 . | A5 . . . F#5 . D5 . | E5 . . . C#5 . . . | G5 . . . E5 . C5 . | D#5 . . . B4 . . . | C#5 . . . A#4 . F#4 . | D#5 . . . F#5 . B5 .') } },
    { inst: 'tremolo', vol: 0.16, room: 0.4, wide: true, attack: 0.3, release: 0.4, play: { "A'": at(0.7, pad('B3', 3)), "A''": pad('E4', 3, 0.78), "A'''": pad('G4', 4, 0.9) } },
    { inst: 'choir', vol: 0.09, room: 0.75, attack: 0.5, release: 0.8, bright: 2400, play: { "A''": pad('E4', 3, 0.72), "A'''": pad('G4', 4, 0.88) } },
    { inst: 'timpani', vol: 0.65, room: 0.35, play: { "A'''": bass("R . . R' . . 5 .", 'A2') } },
    { inst: 'drums', vol: 0.24, room: 0.3, play: { A: beat({ thud: 'x...o...', drum: 'x.......' }), "A'": beat({ thud: 'x..o..x.', rim: '....x..o', shake: 'o.o.o.o.' }), "A''": beat({ taiko: 'x.....x.', rim: '..x..x..', hat2: 'x.oox.oo' }), "A'''": both(once('splash', 0.7), beat({ taiko: 'X..x..x.', tomlo: '..x..x..', snare: '....x...' }, { taiko: 'X.x.X...', snare: 'ooxxxXXX' })) } },
  ],
};
