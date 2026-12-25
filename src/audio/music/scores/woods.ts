/** Caída Verde: tocones, el pueblo de Nudo, la canción de Elia, el aserradero, el bosque y la mansión. */
import { arp, at, bass, beat, both, once, pad, rise, stab, strum, tune, when, type Score } from '../arrange';
import { old } from './old';

const ELIA = 'D G A D Bm7 G Em7 A';

/** Tocones: un violín solo contra el viento. */
export const stumps: Score = {
  stepS: 0.24, bar: 8, room: { size: 3, bright: 0.4 }, echoSteps: 3, level: 0.89,
  sections: { A: 'Dm7 Bbmaj7 Gm7/C Am7 Dm7 Bbmaj7 Gm7 Am7', B: 'Gm7 Dm Bbmaj7 F Gm7 Dm Eb A7' },
  form: "A A' B A'",
  parts: [
    { inst: 'nylon', vol: 0.51, pan: -0.3, room: 0.3, play: { A: tune(old('stumps', 0), { hold: 5, vel: 0.7 }), "A'": arp('0 . 2 3 4 . 3 2', 'D3', 0.62), B: arp('0 2 3 4 5 4 3 2', 'D3', 0.62) } },
    { inst: 'violin', vol: 0.87, pan: 0.12, room: 0.5, echo: 0.12, vibrato: 8, scoop: -60, attack: 0.05, release: 0.25, play: { '*': tune(old('stumps', 1)), B: tune('. . . . . . . . | . . . . . . A4 . | D5 . . . F5 . . . | C5 . . . A4 . . . | . . . . . . . . | . . . . . . D5 F5 | G5 . . . D#5 . . . | E5 . . . C#5 . . .', { vel: 0.74 }) } },
    { inst: 'cello', vol: 0.63, pan: -0.1, room: 0.45, attack: 0.08, release: 0.3, play: { "A'": bass('R . . . . . 5 .', 'C2', 0.72), B: tune('D4 . . . A#3 . G3 . | A3 . . . F3 . D3 . | F3 . . . A3 . . . | C4 . . . A3 . . . | D4 . . . G4 . F4 . | A3 . . . . . . . | G3 . . . A#3 . . . | A3 . . . G3 . . .', { vel: 0.86 }) } },
    { inst: 'strings', vol: 0.19, room: 0.55, wide: true, attack: 0.9, release: 1, bright: 3000, play: { A: at(0.6, pad('A3', 2)), "A'": pad('D4', 3, 0.75), B: rise(0.6, pad('F4', 4, 0.9)) } },
    { inst: 'oboe', vol: 1.22, pan: 0.35, room: 0.5, play: { "A'": when('.x.x.x.x', tune('. . A4 . G4 . F4 . | . . D5 . C5 . A4 .', { vel: 0.62 })) } },
    { inst: 'drums', vol: 0.37, room: 0.35, play: { "A'": beat({ drum: 'x.......', log: '....o..o' }), B: beat({ drum: 'x...o...', log: '..o..o..', log2: '......o.', shake: 'o.o.o.o.' }) } },
  ],
};

/** Nudo: el acompañamiento de una canción que nadie canta. Falta alguien, y se nota. */
export const knot: Score = {
  stepS: 0.2, bar: 6, room: { size: 1.4, bright: 0.45 }, level: 1.14,
  sections: { A: ELIA }, form: "A A'",
  parts: [
    { inst: 'nylon', vol: 0.9, pan: -0.15, room: 0.2, play: { '*': both(tune(old('knot', 0), { hold: 3, vel: 0.7 }), at(0.82, tune(old('knot', 1), { hold: 3 }))) } },
    { inst: 'pizz', vol: 0.7, pan: 0.3, room: 0.25, play: { "A'": stab('..x..o', 'A4', 3, 0.55) } },
    { inst: 'upright', vol: 0.54, room: 0.1, play: { "A'": bass("R . . 5' . .", 'A1', 0.75) } },
    { inst: 'accordion', vol: 0.18, pan: 0.15, room: 0.4, attack: 0.4, release: 0.5, bright: 2400, play: { "A'": pad('F#4', 3, 0.7) } },
    { inst: 'drums', vol: 1.11, room: 0.2, play: { "A'": beat({ log: 'o.....', rim: '...o..' }) } },
  ],
};

/** La canción de Elia, completa. */
export const song: Score = {
  stepS: 0.2, bar: 6, room: { size: 2, bright: 0.5 }, echoSteps: 3, level: 1.07,
  sections: { A: ELIA, B: 'Bm A G D Em7 Bm7 G A' },
  form: "A A' B A''",
  parts: [
    { inst: 'nylon', vol: 0.41, pan: -0.28, room: 0.22, play: { A: both(tune(old('song', 0), { hold: 3, vel: 0.68 }), at(0.8, tune(old('song', 1), { hold: 3 }))), "A'": arp('0 2 3 4 3 2', 'D3', 0.62), B: arp('0 2 3 4 3 2', 'B2', 0.64), "A''": strum('D . u d . u', 'F#4', { vel: 0.56 }) } },
    { inst: 'ocarina', vol: 0.8, pan: 0.1, room: 0.4, echo: 0.12, play: { A: tune(old('song', 2)), "A'": tune(old('song', 2)), "A''": tune(old('song', 2), { up: 12, vel: 0.58 }), B: when('...x...x', tune('. . . . F#5 E5 | . . . . . . ', { vel: 0.6 })) } },
    { inst: 'musicbox', vol: 0.35, pan: 0.4, room: 0.45, play: { "A'": tune(old('song', 3), { up: 12, vel: 0.6 }), "A''": tune(old('song', 3), { up: 12, vel: 0.6 }) } },
    { inst: 'violin', vol: 0.75, pan: 0.2, room: 0.4, vibrato: 7, attack: 0.04, release: 0.2, play: { "A'": tune(old('song', 2), { scale: 'D major', degrees: -2, vel: 0.64 }), B: tune('F#5 . B5 . A5 . | E5 . A5 . C#5 . | D5 . G5 . F#5 . | D5 . . A4 . . | G4 . B4 . E5 . | D5 . . F#5 . . | B4 . D5 . G5 . | E5 . . . . .'), "A''": tune(old('song', 2)) } },
    { inst: 'cello', vol: 0.5, pan: -0.12, room: 0.4, attack: 0.07, release: 0.25, play: { "A'": bass('R . . . . .', 'C2', 0.7), B: tune('D4 . . . . . | C#4 . . . . . | B3 . . . . . | A3 . . F#3 . . | G3 . . . . . | F#3 . . A3 . . | G3 . . B3 . . | A3 . . . . .', { vel: 0.8 }), "A''": tune('F#4 . . . . . | D4 . . . B3 . | C#4 . . . . . | F#4 . . D4 . . | D4 . . . . . | B3 . . . D4 . | E4 . . . . . | C#4 . . . . .', { vel: 0.76 }) } },
    { inst: 'strings', vol: 0.19, room: 0.5, wide: true, attack: 0.5, release: 0.7, bright: 4000, play: { B: rise(0.6, pad('F#4', 4, 0.85)), "A''": pad('A4', 4, 0.8) } },
    { inst: 'upright', vol: 0.43, room: 0.1, play: { "A'": bass("R . . 5' . .", 'A1'), B: bass("R . . 5' . a'", 'A1'), "A''": bass("R . . 5' . a'", 'A1') } },
    { inst: 'drums', vol: 0.29, room: 0.22, play: { "A'": beat({ frame: 'x..o..', shake: 'o.oo.o' }), B: beat({ frame: 'x..o.o', shake: 'o.oo.o', finger: `o.....${'......'.repeat(3)}` }), "A''": both(once('chimes', 0.4), beat({ frame: 'X..o.o', shake: 'oxooxo', tamb: '...o..' }, { frame: 'X.oxox', shake: 'oxoxox' })) } },
  ],
};

/** Aserradero: la sierra marca el paso y el violín le discute. */
export const mill: Score = {
  stepS: 0.14, bar: 8, room: { size: 1.4, bright: 0.55 }, echoSteps: 3, level: 1.39,
  sections: { A: 'Em Em Am B7 Em Em Am B7', B: 'C G D Em C G B7 B7' },
  form: "A A' B A''",
  parts: [
    { inst: 'pick', vol: 0.61, room: 0.06, play: { '*': tune(old('mill', 0), { hold: 2, vel: 0.85 }), B: bass("R . R' 5 . R' 5 a", 'A1') } },
    { inst: 'steel', vol: 0.25, pan: -0.45, room: 0.12, play: { A: strum('D . x u . u x u', 'E4', { vel: 0.56 }), "A'": strum('D . x u . u x u', 'E4', { vel: 0.6 }), B: strum('D . d u D u d u', 'G4', { vel: 0.6 }), "A''": strum('D u x u D u x u', 'E4', { vel: 0.6 }) } },
    { inst: 'violin', vol: 0.96, pan: 0.15, room: 0.25, vibrato: 9, scoop: -90, play: { '*': tune(old('mill', 1), { hold: 4 }), B: tune('G5 . E5 . C5 . E5 G5 | D5 . B4 . G4 . B4 D5 | F#5 . A5 . F#5 . D5 . | E5 . . . B4 . . . | G5 . . E5 . . C5 . | B4 . . D5 . . G5 . | F#5 . D#5 . B4 . D#5 . | F#5 . A5 . B5 . . .', { hold: 3 }) } },
    { inst: 'recorder', vol: 0.7, pan: 0.4, room: 0.35, play: { "A''": tune(old('mill', 1), { hold: 4, up: 12, scale: 'E minor', degrees: -2, vel: 0.62 }), B: when('..x...x.', tune('A5 . F#5 . D5 . F#5 .', { up: 12, vel: 0.55 })) } },
    { inst: 'over', vol: 0.34, pan: 0.5, room: 0.15, play: { "A''": at(0.8, stab('X--.x---', 'B3', 2)), B: at(0.7, stab('X-------', 'B3', 2)) } },
    { inst: 'drums', vol: 0.36, room: 0.16, play: {
      A: beat({ kick: 'X.....x.', log: '..x..x.o', chain: '....X...', wood: 'x.o.x.o.' }), "A'": beat({ kick: 'X..x..x.', snare: '....X...', log: '..x..x.o', chain: 'o.......', hat: 'x.x.x.x.' }, { kick: 'X.x.X...', snare: '..x.X.xx' }),
      B: both(once('crash', 0.7), beat({ kick: 'X..x..x.', snare: '....X...', tamb: 'x.x.x.x.', clap: '....x...' }, { kick: 'X.x.X.x.', snare: 'x.xxXxXX' })),
      "A''": beat({ kick: 'X.xx..x.', snare: '....X..o', log: '..x..x.o', chain: '....o...', hat: 'xoxoxoxo' }, { kick: 'X.x.X.x.', tomhi: 'x.x.....', tomlo: '....x.xx' }) } },
  ],
};

/** Bosque con Nombres: la canción de Elia, tarareada muy despacio. */
export const woods: Score = {
  stepS: 0.27, bar: 6, room: { size: 4, bright: 0.35 }, echoSteps: 3, level: 0.95,
  sections: { A: ELIA }, form: "A A' A''",
  parts: [
    { inst: 'voice', vol: 0.35, room: 0.7, attack: 0.12, release: 0.5, play: { A: tune(old('woods', 0)), "A'": at(0.6, pad('F#4', 3)), "A''": tune(old('woods', 0)) } },
    { inst: 'harp', vol: 0.57, pan: -0.25, room: 0.45, play: { '*': tune(old('woods', 1), { hold: 8, vel: 0.58 }) } },
    { inst: 'english', vol: 0.92, pan: 0.15, room: 0.5, echo: 0.12, scoop: -40, play: { "A'": tune(old('woods', 0)), "A''": tune('. . . . . . | . . B3 . D4 . | _ . . . . . | . . F#4 . A4 . | _ . . . . . | . . B3 . D4 . | G4 . . B3 . . | C#4 . . . . .', { vel: 0.64 }) } },
    { inst: 'strings', vol: 0.15, room: 0.65, wide: true, attack: 1, release: 1.3, bright: 3000, play: { A: at(0.5, pad('D4', 3)), "A'": at(0.8, pad('D4', 3)), "A''": pad('F#4', 4, 0.85) } },
    { inst: 'cello', vol: 0.34, pan: -0.1, room: 0.5, attack: 0.25, release: 0.6, play: { "A'": bass('R . . . . .', 'C2', 0.7), "A''": bass('R . . 5 . .', 'C2', 0.75) } },
    { inst: 'celesta', vol: 0.77, pan: 0.4, room: 0.6, echo: 0.35, play: { "A''": when('...x', arp('. . 3 . 4 5', 'D5', 0.5, 6)) } },
  ],
};

/** Secaderos: humo, órgano de fuelle y marimba. */
export const kiln: Score = {
  stepS: 0.16, bar: 8, swing: 0.1, room: { size: 1.9, bright: 0.35 }, echoSteps: 3, level: 1.06,
  sections: { A: 'Cm7 Abmaj7 Fm7 G7 Cm7 Abmaj7 Fm6 G7', B: 'Fm7 Cm G7 Cm Fm7 Cm D7 G7' },
  form: "A A' B A''",
  parts: [
    { inst: 'upright', vol: 0.49, room: 0.08, play: { '*': tune(old('kiln', 0), { hold: 3, vel: 0.85 }), B: bass("R . . 5 . . R' a", 'A1') } },
    { inst: 'marimba', vol: 0.56, pan: -0.4, room: 0.25, play: { '*': arp('. 2 . 3 2 . 4 .', 'C3', 0.62, 2), B: arp('3 2 . 4 . 3 2 .', 'C3', 0.62, 2) } },
    { inst: 'clarinet', vol: 0.71, pan: 0.15, room: 0.35, echo: 0.15, scoop: -40, play: { '*': tune(old('kiln', 1), { hold: 5 }), B: at(0.6, tune('. . . . . . G4 . | . . . . . . D#4 . | . . . . . . F4 . | . . . . . . . .', { hold: 2 })) } },
    { inst: 'bassoon', vol: 0.79, pan: -0.1, room: 0.35, play: { "A''": tune(old('kiln', 1), { hold: 5, up: -12, scale: 'C harmonic', degrees: -2, vel: 0.8 }) } },
    { inst: 'trombone', vol: 0.77, pan: -0.05, room: 0.35, scoop: -90, play: { B: tune('G#3 . . . C4 . F3 . | G3 . . . D#3 . . . | B3 . . . D4 . G3 . | C4 . . . . . . . | C4 . . . D#4 . C4 . | G3 . . . C4 . . . | F#3 . A3 . C4 . D4 . | B3 . . . G3 . . .', { vel: 0.86 }) } },
    { inst: 'reed', vol: 0.11, room: 0.35, attack: 0.15, release: 0.3, bright: 2600, play: { "A'": pad('D#4', 3, 0.7), B: pad('G4', 4, 0.75), "A''": pad('D#4', 4, 0.75) } },
    { inst: 'drums', vol: 0.39, room: 0.18, play: {
      A: beat({ thud: 'x..o..x.', pedal: '....x...', shake: 'o.o.o.o.' }), "A'": beat({ kick: 'x..o..x.', rim: '....x...', hat2: 'x.oox.oo' }),
      B: beat({ kick: 'x..x..x.', rim: '....x..o', ride: 'x.oox.oo', ghost: '..o..o..' }, { kick: 'x.x.x...', ghost: '.oxoxoxx' }), "A''": beat({ kick: 'x..o..x.', snare: '....x...', hat2: 'x.oox.oo', ghost: '.......o' }, { kick: 'x..x..x.', ghost: '..oxoxxx' }) } },
  ],
};

/** Casa Cardo: un vals demasiado correcto, con clavecín. */
export const manor: Score = {
  stepS: 0.17, bar: 6, room: { size: 1.8, bright: 0.5 }, level: 1.14,
  sections: { A: 'Gm D7 Eb Bbmaj7 Cm Gm D D7 Gm D7 Eb Bbmaj7 Cm Gm D D7', B: 'Eb Bb F7 Gm Cm Gm A7 D7 Eb Bb F7 Gm Cm Gm,A7 D7 D7' },
  form: "A A' B A'",
  parts: [
    { inst: 'harpsi', vol: 0.54, pan: -0.25, room: 0.25, play: { '*': both(at(0.8, stab('..x.x.', 'A#3', 3, 0.62)), bass('R . . . . .', 'G2', 0.62)), B: arp('0 2 3 4 3 2', 'G3', 0.6, 2) } },
    { inst: 'violin', vol: 0.9, pan: 0.15, room: 0.35, vibrato: 8, play: { '*': tune(old('manor', 2), { hold: 4 }), "A'": tune(old('manor', 2), { hold: 4 }), B: at(0.7, tune('. . . . . . | . . . . . . | . . A5 . C6 . | A#5 . . . . . | . . . . . . | . . . . . . | . . C#5 . E5 . | F#5 . . . . .')) } },
    { inst: 'flute', vol: 0.59, pan: 0.35, room: 0.4, play: { "A'": tune(old('manor', 2), { hold: 4, scale: 'G harmonic', degrees: 2, vel: 0.62 }), B: tune('G5 . . A#5 . D#6 | D6 . . A#5 . . | C6 . . A5 . F5 | G5 . . . . . | D#6 . . C6 . G5 | A#5 . . G5 . . | A5 . G5 . E5 . | F#5 . . D5 . .', { hold: 4 }) } },
    { inst: 'cello', vol: 0.51, pan: -0.1, room: 0.3, play: { "A'": tune(old('manor', 0), { hold: 5, vel: 0.8 }), B: bass('R . . 5 . .', 'C2', 0.8) } },
    { inst: 'pizz', vol: 0.48, pan: 0.45, room: 0.25, play: { "A'": stab('..x.x.', 'D4', 3, 0.55) } },
    { inst: 'musicbox', vol: 0.36, pan: -0.45, room: 0.4, play: { B: arp('5 . 4 . 3 .', 'G4', 0.5, 3) } },
    { inst: 'drums', vol: 0.31, room: 0.3, play: { B: beat({ triangle: `o.....${'......'.repeat(3)}`, drum: 'o.....' }) } },
  ],
};
