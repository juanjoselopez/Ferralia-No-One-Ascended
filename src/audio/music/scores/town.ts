/** Prólogo y Cogsend: madera, acordeón y viento al aire libre; guitarras y batería cuando hay que correr. */
import { arp, at, bass, beat, both, once, pad, power, rise, stab, strum, tune, when, type Score } from '../arrange';
import { old } from './old';

const FESTIVAL = 'Am C G Am F Dm C G Am F C F G C C/E,E Am';

/** Vertedero: guitarra de nailon al atardecer. La flauta canta; el violonchelo le contesta. */
export const dump: Score = {
  stepS: 0.21, bar: 8, room: { size: 2.4, bright: 0.5 }, echoSteps: 3, level: 1.12,
  sections: { I: 'Am7 Fmaj7 Cadd9 G', A: 'Am7 Fmaj7 Cadd9 G Am7 F Cadd9 G', B: 'F G Em7 Am7 F Gsus4,G E7 Am' },
  form: "I A A' B A'", loop: 1,
  parts: [
    { inst: 'nylon', vol: 0.34, pan: -0.25, room: 0.3, play: { '*': tune(old('dump', 0), { vel: 0.72, hold: 6 }), B: arp('0 2 3 4 5 4 3 2', 'A2', 0.66) } },
    { inst: 'flute', vol: 0.69, pan: 0.15, room: 0.45, echo: 0.18, play: { A: tune(old('dump', 1)), "A'": tune(old('dump', 1)), B: tune('. . . . . . . . | . . . . D5 . B4 . | . . . . . . . . | . . . . E5 . C5 . | . . . . . . . . | . . . . . . G5 . | G#5 . . . B5 . . . | A5 . . . . . . .', { vel: 0.7 }) } },
    { inst: 'clarinet', vol: 0.75, pan: -0.1, room: 0.4, play: { B: tune('A4 . C5 . F5 . E5 D5 | D5 . B4 . G4 . . . | G4 . B4 . E5 . D5 B4 | C5 . . . A4 . . . | A4 . C5 . F5 . G5 A5 | G5 . . D5 B4 . D5 . | E5 . . . D5 . B4 . | C5 . . . . . . .') } },
    { inst: 'cello', vol: 0.57, pan: 0.3, room: 0.4, attack: 0.08, release: 0.3, play: { "A'": tune('C4 . . . . . B3 . | A3 . . . . . . . | G3 . . . . . E3 . | D3 . . . G3 . . . | E4 . . . . . D4 . | C4 . . . A3 . . . | G3 . . . C4 . . . | B3 . . . . . G3 .'), B: tune('F3 . . . . . . . | G3 . . . . . . . | E3 . . . . . . . | A3 . . . . . . .') } },
    { inst: 'strings', vol: 0.17, room: 0.5, wide: true, attack: 0.5, release: 0.8, bright: 3600, play: { I: rise(0.3, pad('E4')), A: at(0.75, pad('E4')), "A'": pad('G4', 4), B: pad('A4', 4, 0.8) } },
    { inst: 'upright', vol: 0.38, room: 0.1, play: { A: bass('R . . . . . . .', 'A1'), "A'": bass("R . . . 5 . . a'", 'A1'), B: bass("R . . 5' . . 8 .", 'A1') } },
    { inst: 'drums', vol: 0.57, pan: 0.1, room: 0.25, play: {
      "A'": beat({ shake: 'o.x.o.x.', frame: 'x.....o.' }), B: beat({ shake: 'o.x-o.x-', frame: 'x..o..o.', finger: 'o...............' }, { shake: 'o.x-oxxx', frame: 'x..ox.xx' }) } },
  ],
};

/** La fiesta: acordeón, violín y palmas. */
export const festival: Score = {
  stepS: 0.14, bar: 6, room: { size: 1.5, bright: 0.6 }, level: 1.17,
  sections: { A: FESTIVAL, B: 'F C G Am F C Dm,E Am' },
  form: "A A' B A''",
  parts: [
    { inst: 'accordion', vol: 0.78, pan: -0.2, room: 0.25, play: {
      A: tune(old('festival', 0), { hold: 4 }), "A'": tune(old('festival', 0), { hold: 4, scale: 'A minor', degrees: -2, vel: 0.68 }),
      B: at(0.55, stab('..x.x.', 'C5')), "A''": tune(old('festival', 0), { hold: 4 }) } },
    { inst: 'violin', vol: 1, pan: 0.25, room: 0.3, scoop: -70, vibrato: 9, play: {
      "A'": tune(old('festival', 0), { hold: 5 }), "A''": tune(old('festival', 0), { hold: 5, up: 12, vel: 0.66 }),
      B: tune('A5 . F5 . C5 . | G5 . E5 . C5 . | B4 . D5 . G5 . | E5 . . . A4 . | A5 . F5 . C5 D5 | E5 . G5 . E5 . | F5 . D5 . E5 . | A4 . . . . .', { hold: 5 }) } },
    { inst: 'recorder', vol: 0.88, pan: 0.45, room: 0.35, play: { "A''": when('....xxxx', tune(old('festival', 0), { hold: 4, up: 12, scale: 'A minor', degrees: 2, vel: 0.62 })) } },
    { inst: 'steel', vol: 0.26, pan: -0.45, play: { '*': strum('D . u d . u', 'E4') } },
    { inst: 'upright', vol: 0.38, room: 0.08, play: { '*': bass("R . . 5' . .", 'A1'), "A''": bass("R . R' 5 . a'", 'A1') } },
    { inst: 'drums', vol: 0.4, room: 0.2, play: {
      A: beat({ frame: 'X..o.o', tamb: '...x..' }), "A'": beat({ frame: 'X..o.o', tamb: '...x..', clap: '......|...x..' }, { frame: 'X.xx.x', tamb: '...xxx' }),
      B: beat({ frame: 'X.ox.o', jingle: 'x.ox.o' }, { frame: 'X.xXxx', tamb: 'x.xxxx' }), "A''": beat({ frame: 'X.ox.o', tamb: 'o..x.o', clap: '...x..', shake: 'o.oo.o' }, { frame: 'X.xXxx', tamb: 'x.xxxx' }) } },
  ],
};

const RUN = 'Em Em C D Em Em C D';

/** Persecución: guitarras, bajo a púa y batería completa. */
export const chase: Score = {
  stepS: 0.11, bar: 8, room: { size: 1.3, bright: 0.6 }, echoSteps: 3, level: 1.37,
  sections: { A: RUN, B: 'C D Em Em C D B B', C: 'Em D C B7 Em D C B7' },
  form: "A A' B C A'",
  parts: [
    { inst: 'pick', vol: 0.54, room: 0.05, play: { '*': tune(old('chase', 0), { hold: 1, vel: 0.85 }), B: bass("R R' 8 R' R R' 5 R'", 'B1'), C: bass("R . . R' . . R .", 'B1') } },
    { inst: 'muted', vol: 0.3, pan: -0.5, room: 0.1, play: { A: arp('0 0 3 0 0 3 0 0', 'E3', 0.72, 1), "A'": arp('0 0 3 0 0 3 0 0', 'E3', 0.76, 1), B: arp('0 0 3 0 4 0 3 0', 'E3', 0.78, 1) } },
    { inst: 'dist', vol: 0.24, pan: 0.5, room: 0.12, play: { "A'": power('X-..x-..|..x-x-..', 'E2'), B: power('X-------|X---x-x-', 'E2'), C: at(0.8, power('X-------', 'E2')) } },
    { inst: 'over', vol: 0.63, pan: 0.12, room: 0.25, echo: 0.22, vibrato: 14, scoop: -90, play: {
      A: tune(old('chase', 1), { hold: 5 }), "A'": tune(old('chase', 1), { hold: 5 }),
      B: tune('E5 . . . D5 . C5 . | D5 . . F#5 . . A5 . | G5 . F#5 . E5 . B4 . | E5 . . . . . . . | G5 . . . F#5 . E5 . | F#5 . . A5 . . D6 . | B5 . . . A5 . F#5 . | D#5 . F#5 . B5 . . .') } },
    { inst: 'violin', vol: 0.67, pan: -0.2, room: 0.35, play: { "A'": tune(old('chase', 1), { hold: 5, scale: 'E minor', degrees: 2, vel: 0.72 }), C: tune('B5 . . . . . . . | A5 . . . . . F#5 . | G5 . . . . . . . | F#5 . . . D#5 . . . | E5 . . . . . G5 . | F#5 . . . A5 . . . | G5 . . . . . E5 . | D#5 . . . F#5 . . .', { up: 0 }) } },
    { inst: 'strings', vol: 0.2, room: 0.35, wide: true, attack: 0.04, play: { "A'": stab('X--.x--.', 'E5', 3, 0.7), B: pad('G4', 4, 0.8), C: stab('x.x.x.x.x.x.x.xx', 'E4', 3, 0.7) } },
    { inst: 'piano', vol: 0.26, pan: 0.25, room: 0.2, play: { C: arp('0 2 3 4 5 4 3 2', 'E3', 0.7) } },
    { inst: 'drums', vol: 0.34, room: 0.14, play: {
      A: both(once('crash'), beat({ kick: 'X...x...|X..xx...', snare: '....X...', hat: 'x.x.x.x.' }, { kick: 'X.x.x.x.', snare: '..x.xxXX' })),
      "A'": both(once('crash'), beat({ kick: 'X..xx...|X.xxx...', snare: '....X...', hat: 'xoxoxoxo' }, { kick: 'X.x.x.x.', snare: 'x.xx..XX', tomhi: '....x...', tomlo: '.....x..' })),
      B: both(once('crash'), beat({ kick: 'X.xxX.xx', snare: '....X..o', ride: 'x.x.x.x.' }, { kick: 'X.X.X.X.', snare: 'xxXXxxXX' })),
      C: beat({ kick: 'X.......', tomlo: '...x..x.', tomhi: '......x.', hat: 'o.o.o.o.' }, { kick: 'X.x.X.x.', snare: 'o.x.xXXX', tomlo: 'x.x.....' }) } },
  ],
};

/** Jefes: riff de guitarra, metales y coro. */
export const boss: Score = {
  stepS: 0.1, bar: 8, room: { size: 1.7, bright: 0.55 }, echoSteps: 3, level: 1.35,
  sections: { I: 'Dm Dm Bb C', A: 'Dm Dm Bb C Bb Gm6 C C,A7', B: 'Eb Dm Eb Dm Gm Dm A7 A7', C: 'Dm Bb Gm A7 Dm Bb Eb A7' },
  form: "I A A' B C A'", loop: 1,
  parts: [
    { inst: 'pick', vol: 0.49, room: 0.05, play: { '*': bass("R R' . R R' . 3' R", 'A1'), B: bass("R R' R R' 5 5' 8 5'", 'A1'), C: bass("R . . R . . R' .", 'A1') } },
    { inst: 'dist', vol: 0.23, pan: 0.5, room: 0.12, play: { '*': power('Xo.Xo.x-', 'D2'), B: power('X---X---|x-x-X---', 'D2'), C: at(0.7, power('X-------', 'D2')) } },
    { inst: 'muted', vol: 0.29, pan: -0.5, room: 0.1, play: { I: arp('0 0 0 3 0 0 3 0', 'D3', 0.75, 1), A: arp('0 0 0 3 0 0 3 0', 'D3', 0.75, 1), "A'": arp('0 0 3 0 4 0 3 0', 'D3', 0.8, 1), C: arp('0 . 3 . 4 . 3 .', 'D3', 0.6, 1) } },
    { inst: 'brass', vol: 0.75, pan: -0.12, room: 0.3, play: { A: tune(old('boss', 1), { hold: 6 }), "A'": tune(old('boss', 1), { hold: 6 }), B: at(0.9, stab('X--.X--.|x.x.X---', 'D4', 3)), C: when('...x', stab('X.x.X---', 'D4', 3)) } },
    { inst: 'over', vol: 0.61, pan: 0.2, room: 0.25, echo: 0.2, vibrato: 16, scoop: -100, play: {
      "A'": tune(old('boss', 1), { hold: 6, scale: 'D minor', degrees: 2, vel: 0.76 }),
      B: tune('G5 . . . F5 . D#5 . | D5 . . . A4 . . . | G5 . . . A#5 . G5 . | A5 . . . F5 . . . | D5 . . G5 . . A#5 . | A5 . . F5 . . D5 . | C#5 . . E5 . . G5 . | A5 . G5 . E5 . C#5 .') } },
    { inst: 'strings', vol: 0.23, room: 0.35, wide: true, attack: 0.02, play: { I: stab('x.x.x.x.x.xxx.x.', 'A4', 3), A: at(0.8, pad('A4', 3)), "A'": stab('x.xxx.x.', 'A4', 3), B: pad('D5', 4, 0.8), C: arp('0 1 2 3 2 1 2 1', 'D4', 0.75, 1) } },
    { inst: 'choir', vol: 0.17, room: 0.55, attack: 0.05, play: { B: pad('F4', 4, 0.85), C: rise(0.35, pad('A4', 3, 0.9)) } },
    { inst: 'timpani', vol: 0.5, room: 0.3, play: { I: bass('R . . . . . . .', 'A2'), C: bass("R . . R' . . 5 .", 'A2') } },
    { inst: 'drums', vol: 0.28, room: 0.15, play: {
      I: beat({ tomlo: 'x..x..x.', kick: 'X...X...' }, { snare: 'ooxxxxXX', kick: 'X...X...' }),
      A: both(once('crash'), beat({ kick: 'X.xxX.x.', snare: '....X...', hat: 'x.x.x.x.' }, { kick: 'X.x.X.x.', snare: '..xxXxXX' })),
      "A'": both(once('crash'), beat({ kick: 'XxxxX.xx', snare: '....X..o', hat: 'xoxoxoxo' }, { kick: 'XxxxXxxx', snare: 'x.x.XXXX' })),
      B: beat({ kick: 'X.x.X.xx', snare: '....X...', ride: 'x.xxx.xx', crash: 'X...............' }, { kick: 'X.X.X.X.', tomhi: 'xx..xx..', tomlo: '..xx..xx' }),
      C: beat({ taiko: 'X.....x.', tomlo: 'x.xx..x.', hat: 'o...o...' }, { taiko: 'X...X...', snare: 'ooxxxXXX' }) } },
  ],
};

/** Miri: piano solo. Los demás llegan cuando ya la conoces. */
export const miri: Score = {
  stepS: 0.27, bar: 8, room: { size: 2.8, bright: 0.45 }, echoSteps: 4, level: 1.12,
  sections: { A: 'Cadd9 Am7 Fmaj7 Gsus4,G Cmaj7 Am7 Dm7,G7 C', B: 'Am7 Em7 Fmaj7 C Dm7 Em7 F Gsus4,G' },
  form: "A A' B A''",
  parts: [
    { inst: 'piano', vol: 0.52, room: 0.35, play: {
      A: both(tune(old('miri', 0), { hold: 7 }), at(0.62, tune(old('miri', 1), { hold: 6 }))), "A'": arp('0 2 3 4 5 4 3 2', 'C3', 0.52, 8),
      B: arp('0 2 3 4 6 4 3 2', 'A2', 0.55, 8), "A''": both(tune(old('miri', 0), { hold: 7 }), arp('0 2 3 4 5 4 3 2', 'C3', 0.5, 8)) } },
    { inst: 'violin', vol: 0.62, pan: 0.18, room: 0.5, vibrato: 6, attack: 0.05, release: 0.2, play: { "A'": tune(old('miri', 0)), "A''": tune(old('miri', 0), { up: 12, vel: 0.6 }) } },
    { inst: 'cello', vol: 0.54, pan: -0.2, room: 0.45, attack: 0.06, release: 0.25, play: {
      "A'": tune('E3 . . . . . D3 . | C3 . . . . . E3 . | A3 . . . . . G3 . | F3 . . . D3 . . . | E3 . . . G3 . . . | A3 . . . . . G3 . | F3 . . . G3 . . . | C3 . . . . . . .'),
      B: tune('A4 . . . C5 . E5 . | D5 . B4 . G4 . . . | A4 . C5 . F5 . A5 . | G5 . . . E5 . . . | F5 . . . A5 . F5 . | G5 . . . E5 . B4 . | C5 . . . D5 . E5 . | D5 . . . . . . .', { up: -12, vel: 0.88 }),
      "A''": tune('E4 . . . . . D4 . | C4 . . . . . B3 . | A3 . . . . . C4 . | D4 . . . B3 . . . | E4 . . . . . D4 . | C4 . . . . . E4 . | F4 . . . D4 . . . | E4 . . . . . . .') } },
    { inst: 'strings', vol: 0.17, room: 0.55, wide: true, attack: 0.7, release: 0.9, bright: 4200, play: { "A'": pad('E4', 3, 0.7), B: rise(0.6, pad('G4', 4, 0.85)), "A''": pad('G4', 4, 0.8) } },
    { inst: 'flute', vol: 0.93, pan: 0.35, room: 0.5, play: { B: when('...x...x', tune('C6 . B5 . G5 . D5 .', { vel: 0.6 })) } },
    { inst: 'celesta', vol: 0.38, pan: 0.4, room: 0.5, echo: 0.2, play: { "A''": tune(old('miri', 0), { up: 12, hold: 4, vel: 0.6 }) } },
    { inst: 'upright', vol: 0.53, room: 0.1, play: { "A'": bass('R . . . . . . .', 'A1', 0.7), B: bass("R . . . 5 . . .", 'A1', 0.75), "A''": bass("R . . . 5 . . a'", 'A1', 0.75) } },
    { inst: 'drums', vol: 1.3, room: 0.5, play: { B: both(once('splash', 0.4), beat({ triangle: `o...............${'................'}` })), "A''": once('chimes', 0.35) } },
  ],
};

/** Cámara Hacedora: la melodía de la fiesta, como un canto fúnebre. */
export const chamber: Score = {
  stepS: 0.36, bar: 6, room: { size: 4.2, bright: 0.35 }, echoSteps: 4, level: 0.93,
  sections: { A: FESTIVAL }, form: "A A'",
  parts: [
    { inst: 'voice', vol: 0.37, room: 0.8, attack: 0.18, release: 0.5, play: { A: tune(old('chamber', 0), { hold: 6 }), "A'": tune(old('chamber', 0), { hold: 6, scale: 'A minor', degrees: -2, vel: 0.62 }) } },
    { inst: 'celesta', vol: 0.32, pan: 0.25, room: 0.7, echo: 0.3, play: { A: at(0.7, tune(old('chamber', 0), { up: 12 })), "A'": at(0.8, tune(old('chamber', 0), { up: 12 })) } },
    { inst: 'violin', vol: 0.48, pan: 0.2, room: 0.7, attack: 0.12, release: 0.4, vibrato: 6, play: { "A'": tune(old('chamber', 0), { hold: 6 }) } },
    { inst: 'harp', vol: 0.45, pan: -0.3, room: 0.6, play: { A: arp('0 . 2 . 3 .', 'A2', 0.55, 10), "A'": arp('0 2 3 4 3 2', 'A2', 0.55, 10) } },
    { inst: 'choir', vol: 0.11, room: 0.8, attack: 0.9, release: 1.2, bright: 2600, play: { A: at(0.7, pad('C4', 3)), "A'": pad('E4', 4) } },
    { inst: 'contra', vol: 0.19, room: 0.5, attack: 0.3, release: 0.6, play: { '*': bass('R . . . . .', 'A1', 0.7) } },
    { inst: 'tubular', vol: 0.61, pan: 0.1, room: 0.9, play: { A: when('x.......', arp('0 . . . . .', 'A4', 0.6, 12)), "A'": when('x...', arp('0 . . . . .', 'A4', 0.6, 12)) } },
  ],
};
