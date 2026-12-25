/** Música de pelea: la de los subjefes y la de lo que caza a oscuras. La de los jefes de capítulo está en town.ts, con la de GARM-7. */
import { arp, at, bass, beat, both, once, pad, power, rise, stab, tune, when, type Score } from '../arrange';
import { old } from './old';

/** Subjefes: un duelo. Más liviana que la de los jefes: bajo inquieto, clavinet y un violín que contesta. */
export const rival: Score = {
  stepS: 0.108, bar: 8, room: { size: 1.5, bright: 0.6 }, echoSteps: 3, level: 1.5,
  sections: { A: 'Gm Gm Eb F Gm Cm D7 D7', B: 'Cm Gm Ab Eb Cm Gm A7 D7', C: 'Gm Ab Gm Ab Cm D7 Cm D7' },
  form: "A A' B C A'",
  parts: [
    { inst: 'slap', vol: 0.5, room: 0.05, play: { '*': bass("R . R' 8 . R' 5 R'", 'G1'), B: bass("R R' . 5 R . 8 5'", 'G1'), C: bass("R . . R' . . 8 .", 'G1') } },
    { inst: 'clavi', vol: 0.36, pan: -0.45, room: 0.12, play: { A: stab('x.ox..x.|.x.ox.x.', 'D4', 3, 0.66), "A'": stab('x.ox.oxx|.x.ox.x.', 'D4', 3, 0.7), B: arp('0 2 3 2 4 3 2 3', 'G3', 0.66, 1) } },
    { inst: 'muted', vol: 0.27, pan: 0.5, room: 0.1, play: { "A'": arp('0 0 3 0 0 3 0 3', 'G3', 0.72, 1), B: arp('0 . 3 0 . 3 0 .', 'G3', 0.7, 1), C: arp('0 0 0 0 3 0 0 3', 'G3', 0.62, 1) } },
    { inst: 'violin', vol: 0.86, pan: -0.1, room: 0.28, vibrato: 14, scoop: -70, play: {
      A: tune(old('rival', 1), { hold: 5 }), "A'": tune(old('rival', 1), { hold: 5 }),
      B: tune('C5 . . D#5 . . G5 . | A#5 . . . G5 . D5 . | G#5 . . . G5 . D#5 . | G5 . . . . . . . | C6 . . A#5 . . G5 . | A#5 . . D5 . . G5 . | G5 . E5 . C#5 . E5 . | F#5 . . . A5 . D6 .') } },
    { inst: 'over', vol: 0.5, pan: 0.22, room: 0.22, echo: 0.2, vibrato: 14, scoop: -90, play: { "A'": tune(old('rival', 1), { hold: 5, scale: 'G minor', degrees: -3, vel: 0.74 }), C: tune('D5 . . . D#5 . D5 . | C5 . . G#4 . . . . | D5 . . . F5 . D5 . | D#5 . . C5 . . . . | G5 . . . F5 . D#5 . | F#5 . . D5 . . . . | G5 . . A5 . . A#5 . | A5 . . F#5 . D5 . .') } },
    { inst: 'strings', vol: 0.2, room: 0.35, wide: true, attack: 0.03, play: { "A'": stab('x..x..x.', 'D5', 3, 0.72), B: pad('G4', 4, 0.8), C: stab('x.x.x.x.', 'G4', 3, 0.6) } },
    { inst: 'dist', vol: 0.18, pan: -0.5, room: 0.1, play: { B: power('X--X--x-', 'G2'), "A'": when('...x', power('X-X-x-x-', 'G2')) } },
    { inst: 'drums', vol: 0.32, room: 0.14, play: {
      A: both(once('crash', 0.6), beat({ kick: 'X..x..x.', snare: '....X...', hat: 'x.xox.xo' }, { kick: 'X..x..x.', snare: '....X.xX' })),
      "A'": both(once('crash'), beat({ kick: 'X..xx.x.', snare: '....X..o', hat: 'xoxoxoxo' }, { kick: 'X.x.X.x.', snare: '..x.xxXX' })),
      B: both(once('crash'), beat({ kick: 'X.xX..x.', snare: '....X...', ride: 'x.xxx.xx' }, { kick: 'X.X.X.X.', snare: 'x.xxXXXX' })),
      C: beat({ kick: 'X.....x.', tomlo: '...x..x.', rim: '....x...', hat: 'o.o.o.o.' }, { tomhi: 'xx..x...', tomlo: '..xx.xXX' }) } },
  ],
};

/** Lo que caza a oscuras: un latido, cuerdas graves y un piano que no se decide a sonar. */
export const dread: Score = {
  stepS: 0.17, bar: 8, room: { size: 3, bright: 0.35 }, echoSteps: 3, level: 1.06,
  sections: { A: 'Dm Dm Eb Eb Dm Dm Gm A7', B: 'Bb Bb A7 A7 Gm Gm Eb A7' },
  form: "A A' B A'",
  parts: [
    { inst: 'contra', vol: 0.62, room: 0.3, attack: 0.03, play: { A: bass("R . . . . . . .", 'D1', 0.8), "A'": bass("R R' . R . R' . R", 'D1'), B: bass("R . R' R . . 5 .", 'D1') } },
    { inst: 'cello', vol: 0.8, pan: -0.15, room: 0.35, vibrato: 10, play: { A: tune(old('dread', 1), { hold: 7 }), "A'": tune(old('dread', 1), { hold: 7 }), B: tune('D4 . . . . . F4 . | D4 . . . A#3 . . . | C#4 . . . . . E4 . | G4 . . . E4 . . . | A#4 . . . . . A4 . | G4 . . . D4 . . . | D#4 . . . G4 . . . | A4 . . . C#4 . . .') } },
    { inst: 'piano', vol: 0.44, pan: 0.3, room: 0.5, echo: 0.3, play: { A: stab('x.......|......o.', 'D3', 3, 0.7), "A'": arp('0 . . 3 . . 2 .', 'D3', 0.62), B: stab('X...x...', 'D3', 3, 0.75) } },
    { inst: 'tremolo', vol: 0.2, room: 0.5, wide: true, attack: 0.3, play: { "A'": rise(0.4, pad('A4', 3, 0.8)), B: rise(0.5, pad('D5', 3, 0.95)) } },
    { inst: 'choir', vol: 0.16, room: 0.7, attack: 0.4, release: 0.8, play: { B: pad('D4', 3, 0.8) } },
    { inst: 'halo', vol: 0.09, pan: -0.4, room: 0.7, attack: 0.8, release: 1.2, play: { A: at(0.8, pad('D5', 2, 0.6)) } },
    { inst: 'timpani', vol: 0.4, room: 0.35, play: { B: bass("R . . R' . . R .", 'A1') } },
    { inst: 'drums', vol: 0.36, room: 0.3, play: {
      A: beat({ taiko: 'X.x.....' }),
      "A'": beat({ taiko: 'X.x...x.', kick: 'x...x...', tomlo: '.....o.o', shake: 'o.o.o.o.' }, { taiko: 'X...X.X.', tomlo: '..x..xxx' }),
      B: both(once('crash', 0.5), beat({ taiko: 'X..x..X.', kick: 'X..x..x.', snare: '....o...', tomlo: '......xx' }, { taiko: 'X.X.X.X.', snare: 'oxxxxXXX' })) } },
  ],
};
