/** Bombas Anegadas: el Cauce, Puerto Salvia, las Galerías, el Pueblo hundido y las Compuertas. */
import { arp, at, bass, beat, both, once, pad, rise, stab, strum, tune, when, type Score } from '../arrange';
import { old } from './old';

/** El Cauce: la melodía de la fiesta, muy lenta, en un corno inglés. */
export const river: Score = {
  stepS: 0.3, bar: 8, room: { size: 3.4, bright: 0.4 }, echoSteps: 3, level: 0.88,
  sections: { A: 'Am9 Cadd9 Fmaj7 G6 Am9 Dm7 Cadd9 E7sus4', B: 'Fmaj7 C Dm7 Am Fmaj7 C E7sus4 E7' },
  form: "A A' B",
  parts: [
    { inst: 'english', vol: 1.12, pan: 0.05, room: 0.5, echo: 0.12, scoop: -50, play: { '*': tune(old('river', 0), { hold: 4 }), B: at(0.8, tune('. . . . . . . . | . . . . . . . . | . . . . . . . . | E4 . . D4 . C4 . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | G#3 . . B3 . . D4 .')) } },
    { inst: 'nylon', vol: 0.42, pan: -0.3, room: 0.35, play: { A: arp('0 . 2 . 3 . 4 .', 'A2', 0.58, 8), "A'": arp('0 . 2 3 4 . 3 2', 'A2', 0.6, 8), B: arp('0 2 3 4 5 4 3 2', 'A2', 0.62, 8) } },
    { inst: 'flute', vol: 0.53, pan: 0.25, room: 0.55, echo: 0.2, play: { "A'": tune('. . . . . . . . | . . . . . . . . | A4 . . G4 . . E4 . | . . D4 . . . . . | . . . . . . . . | . . . . A4 . . . | E5 . . D5 . . C5 . | B4 . . . . . . .', { vel: 0.68 }), B: tune('A4 . . C5 . . E5 . | G5 . . . E5 . . . | F5 . . E5 . . D5 . | C5 . . . . . . . | A5 . . G5 . . F5 . | E5 . . . G5 . . . | A5 . . . . . G#5 . | B5 . . . . . . .') } },
    { inst: 'cello', vol: 0.33, pan: -0.12, room: 0.5, attack: 0.15, release: 0.4, play: { '*': tune(old('river', 1), { up: 0, vel: 0.85 }), B: bass('R . . . 5 . . .', 'C2', 0.8) } },
    { inst: 'strings', vol: 0.2, room: 0.6, wide: true, attack: 0.9, release: 1.1, bright: 3200, play: { "A'": pad('E4', 3, 0.7), B: rise(0.5, pad('G4', 4, 0.9)) } },
    { inst: 'drums', vol: 0.29, room: 0.4, play: { A: beat({ drum: 'x.......|....o...' }), "A'": beat({ frame: 'x...o...', shake: '......o.' }), B: both(beat({ frame: 'x..o..o.', shake: 'o.o.o.o.', drum: 'x.......' }), once('splash', 0.45)) } },
  ],
};

/** Puerto Salvia: vals de acordeón a media luz. En el medio, el sol sale un rato. */
export const harbor: Score = {
  stepS: 0.24, bar: 3, room: { size: 1.7, bright: 0.5 }, level: 1.20,
  sections: {
    A: 'Am Am E7 Am F Dm E7 Am C C G G F Dm E7 Am',
    B: 'A A E7 E7 Bm E7 A A D D A A Bm E7 A E7',
  },
  form: "A A' B A''",
  parts: [
    { inst: 'accordion', vol: 0.73, pan: -0.12, room: 0.25, play: {
      '*': tune(old('harbor', 0), { hold: 3 }), "A'": tune(old('harbor', 0), { hold: 3, scale: 'A minor', degrees: -2, vel: 0.64 }),
      B: tune('C#5 . E5 | A5 . G#5 | B5 . A5 | G#5 . . | D5 . F#5 | E5 . D5 | C#5 . . | E5 . . | F#5 . A5 | D6 . C#6 | C#6 . A5 | E5 . . | D5 . F#5 | G#5 . B5 | A5 . . | G#5 . .', { hold: 3 }) } },
    { inst: 'violin', vol: 0.67, pan: 0.25, room: 0.35, vibrato: 8, scoop: -40, play: { "A'": tune(old('harbor', 0), { hold: 3 }), B: tune('A4 . . | C#5 . . | D5 . . | B4 . . | F#5 . . | G#5 . . | A5 . . | . . . | A5 . . | F#5 . . | E5 . . | C#5 . . | F#5 . . | E5 . D5 | C#5 . . | B4 . .', { vel: 0.66, hold: 6 }), "A''": tune(old('harbor', 0), { hold: 3, up: 12, vel: 0.6 }) } },
    { inst: 'nylon', vol: 0.42, pan: 0.35, room: 0.2, play: { '*': stab('.xo', 'E4', 3, 0.62), B: strum('. d u', 'E4', { vel: 0.6 }) } },
    { inst: 'clarinet', vol: 0.51, pan: -0.35, room: 0.35, play: { "A''": tune('C4 . . | E4 . . | D4 . . | C4 . . | C4 . . | F4 . . | D4 . E4 | C4 . . | G4 . . | E4 . . | B3 . . | D4 . . | C4 . . | A3 . . | B3 . D4 | C4 . .', { hold: 3, vel: 0.7 }) } },
    { inst: 'glock', vol: 0.73, pan: 0.45, room: 0.5, play: { B: when('...x', arp('4 . 5', 'A4', 0.55, 4)) } },
    { inst: 'upright', vol: 0.35, room: 0.1, play: { A: tune(old('harbor', 1), { hold: 2 }), "A'": bass('R . . | 5 . .', 'A1'), B: bass("R . . | 5 . a'", 'A1'), "A''": bass("R . . | 5 . .", 'A1') } },
    { inst: 'drums', vol: 0.45, room: 0.2, play: { "A'": beat({ ghost: '.oo' }), B: beat({ thud: 'o..', ghost: '.oo', jingle: 'x..|...', ride: 'x..' }), "A''": beat({ thud: 'o..', ghost: '.oo' }) } },
  ],
};

/** Galerías de vidrio: arpa que gotea. */
export const gallery: Score = {
  stepS: 0.2, bar: 8, room: { size: 3.4, bright: 0.55 }, echoSteps: 3, level: 1.01,
  sections: { A: 'Dm9 Cadd9 Bbmaj7 A7sus4 Dm9 Cadd9 Bb A7', B: 'Gm7 Dm Ebmaj7 A7 Gm7 F Ebmaj7 A7' },
  form: "A A' B A'",
  parts: [
    { inst: 'harp', vol: 0.53, pan: -0.2, room: 0.45, echo: 0.15, play: { '*': tune(old('gallery', 0), { hold: 7, vel: 0.68 }), B: arp('0 2 3 4 5 4 3 2', 'D3', 0.64, 7) } },
    { inst: 'flute', vol: 0.46, pan: 0.2, room: 0.55, echo: 0.28, play: { '*': tune(old('gallery', 1), { vel: 0.72 }), B: tune('A#5 . . . A5 . G5 . | F5 . . . D5 . . . | G5 . . . A#5 . D6 . | C#6 . . . A5 . . . | D6 . . . C6 . A#5 . | A5 . . . C6 . . . | A#5 . . . G5 . D#5 . | E5 . . . C#5 . . .') } },
    { inst: 'vibes', vol: 0.54, pan: 0.4, room: 0.45, echo: 0.3, play: { "A'": arp('. . . 4 . . 5 .', 'D4', 0.52, 6), B: stab('....x...', 'F4', 3, 0.55) } },
    { inst: 'voice', vol: 0.13, room: 0.75, attack: 0.6, release: 0.9, play: { A: at(0.7, pad('A3', 2)), "A'": pad('D4', 3, 0.75), B: pad('F4', 4, 0.8) } },
    { inst: 'cello', vol: 0.36, pan: -0.1, room: 0.45, attack: 0.2, release: 0.5, play: { "A'": bass('R . . . . . . .', 'C2', 0.75), B: bass('R . . . 5 . . .', 'C2', 0.8) } },
    { inst: 'drums', vol: 0.2, room: 0.45, play: { "A'": beat({ triangle: `o.......${'........'.repeat(3)}`, drum: 'o.......' }), B: beat({ finger: 'o.......|........', drum: 'x...o...', shake: '..o...o.' }) } },
  ],
};

/** Pueblo hundido: el canto de la Cámara, oído desde el fondo. */
export const drowned: Score = {
  stepS: 0.42, bar: 6, room: { size: 5, bright: 0.25 }, echoSteps: 2, level: 0.77,
  sections: { A: 'Am7 Fmaj7 Cadd9 Am7 Dsus2 Gsus4 Fmaj7 E7sus4' }, form: "A A'",
  parts: [
    { inst: 'voice', vol: 0.34, room: 0.85, attack: 0.25, release: 0.7, bright: 3400, play: { '*': tune(old('drowned', 0), { hold: 6 }) } },
    { inst: 'rhodes', vol: 0.16, pan: -0.25, room: 0.6, echo: 0.4, bright: 2800, play: { A: arp('. 2 . 3 . 4', 'A2', 0.5, 10), "A'": arp('0 2 3 4 3 2', 'A2', 0.52, 10) } },
    { inst: 'cello', vol: 0.38, pan: 0.2, room: 0.7, attack: 0.3, release: 0.8, scoop: -130, play: { "A'": tune('C4 . . . . . | A3 . . . . . | G3 . . . E3 . | G3 . . . . . | F3 . . A3 . . | G3 . . . . . | C4 . . A3 . . | B3 . . . . .', { vel: 0.78 }) } },
    { inst: 'contra', vol: 0.18, room: 0.6, attack: 0.5, release: 1, play: { '*': tune(old('drowned', 1), { hold: 6, vel: 0.7 }) } },
    { inst: 'halo', vol: 0.12, room: 0.8, attack: 1.4, release: 1.6, bright: 2200, play: { '*': pad('E4', 3, 0.7) } },
    { inst: 'tubular', vol: 0.6, pan: 0.4, room: 0.9, echo: 0.3, bright: 3000, play: { '*': tune(old('drowned', 2), { up: -12, vel: 0.6 }) } },
  ],
};

/** Compuertas: ruedas que giran a tiempo, con bajo de dedo y marimba. */
export const sluice: Score = {
  stepS: 0.15, bar: 8, room: { size: 1.8, bright: 0.55 }, echoSteps: 3, level: 1.11,
  sections: { A: 'Dm7 Dm7 Bbmaj7 C6 Dm7 Dm7 Bbmaj7 C6', B: 'Gm7 C7 Fmaj7 Bb Gm7 A7 Dm7 Dm7' },
  form: "A A' B A''",
  parts: [
    { inst: 'slap', vol: 0.62, room: 0.05, play: { '*': tune(old('sluice', 0), { hold: 1, vel: 0.85 }), B: bass("R . 8 R' . 7 8 a", 'D2') } },
    { inst: 'marimba', vol: 0.43, pan: -0.35, room: 0.2, play: { '*': arp('0 2 3 . 2 3 4 .', 'D3', 0.64, 2), B: arp('0 3 2 4 3 2 3 5', 'D3', 0.66, 2) } },
    { inst: 'harmon', vol: 0.63, pan: 0.12, room: 0.3, echo: 0.2, scoop: -60, play: { '*': tune(old('sluice', 1), { hold: 5 }), B: at(0.85, stab('...x..x-', 'A4', 3, 0.66)) } },
    { inst: 'saw', vol: 0.61, pan: -0.1, room: 0.3, echo: 0.25, vibrato: 14, scoop: -80, bright: 4200, play: { "A''": tune(old('sluice', 1), { hold: 5, scale: 'D minor', degrees: 2, vel: 0.74 }), B: tune('A#4 . D5 . G5 . F5 . | E5 . . C5 . . G4 . | A4 . C5 . F5 . E5 . | D5 . . . . . A#4 . | G4 . A#4 . D5 . G5 . | E5 . C#5 . A4 . . . | D5 . . F5 . . A5 . | D5 . . . . . . .') } },
    { inst: 'clavi', vol: 0.35, pan: 0.45, room: 0.12, play: { "A'": stab('..x..x.o', 'D4', 3, 0.62), B: stab('x..x..x.', 'F4', 3, 0.62), "A''": stab('..x..x.o', 'D4', 3, 0.66) } },
    { inst: 'strings', vol: 0.19, room: 0.4, wide: true, attack: 0.25, release: 0.4, play: { "A'": pad('A4', 3, 0.62), B: pad('C5', 4, 0.75), "A''": pad('A4', 4, 0.75) } },
    { inst: 'drums', vol: 0.42, room: 0.12, play: {
      A: beat({ kick: 'X..x..x.', rim: '....x...', hat: 'x.o.x.o.', chain: '.......o' }), "A'": beat({ kick: 'X..xo.x.', snare: '....X...', hat: 'xoxoxoxo', ghost: '..o....o' }, { kick: 'X..x..x.', snare: '....X.xx' }),
      B: both(once('crash', 0.6), beat({ kick: 'X.x..xx.', snare: '....X...', ride: 'x.xox.xo', ghost: '...o...o' }, { kick: 'X.x.X...', snare: '...x.xXX', tomhi: '....x...' })),
      "A''": beat({ kick: 'X..xo.x.', snare: '....X...', hat: 'xoxoxoxo', open: '......x.', ghost: '..o....o' }, { kick: 'X.xxX.xx', snare: '..x.X.xX' }) } },
  ],
};
