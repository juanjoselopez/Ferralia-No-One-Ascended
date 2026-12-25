/** Cantera Veta Hueca: todo se toca bajito, hasta que la Veta deja de oír. */
import { arp, at, bass, beat, both, once, pad, power, rise, stab, tune, when, type Score } from '../arrange';
import { old } from './old';

/** El Tajo: cuerda pulsada con muchos silencios. Nadie quiere tocar fuerte. */
export const quarry: Score = {
  stepS: 0.24, bar: 8, room: { size: 3, bright: 0.45 }, echoSteps: 3, level: 0.94,
  sections: { A: 'Dm9 Cadd9 Bbmaj7 A7 Dm9 C6 Gm7 A7', B: 'Fmaj7 C Gm7 Dm Bbmaj7 F Gm7 A7' },
  form: "A A' B A'",
  parts: [
    { inst: 'koto', vol: 0.94, pan: -0.25, room: 0.35, echo: 0.15, play: { A: tune(old('quarry', 0), { hold: 3, vel: 0.7 }), "A'": tune(old('quarry', 0), { hold: 3, vel: 0.7 }), B: arp('0 . 2 3 . 4 3 .', 'D3', 0.62) } },
    { inst: 'nylon', vol: 0.66, pan: 0.35, room: 0.3, play: { "A'": arp('. 2 . . 3 . . 4', 'D3', 0.5), B: arp('. . 5 . 4 . . 3', 'D3', 0.52) } },
    { inst: 'shaku', vol: 0.59, pan: 0.1, room: 0.55, echo: 0.2, scoop: -110, release: 0.25, play: { '*': tune(old('quarry', 1), { vel: 0.74 }), B: at(0.7, when('...x...x', tune('. . . . A5 . . .'))) } },
    { inst: 'oboe', vol: 0.88, pan: -0.05, room: 0.45, play: { B: tune('A4 . . C5 . . E5 . | G5 . . . E5 . . . | D5 . . F5 . . D5 . | A4 . . . . . . . | D5 . . F5 . . A5 . | G5 . . . F5 . C5 . | D5 . . . A#4 . G4 . | C#5 . . . . . . .') } },
    { inst: 'strings', vol: 0.2, room: 0.55, wide: true, attack: 0.9, release: 1, bright: 3000, play: { "A'": at(0.85, pad('D4', 3)), B: rise(0.6, pad('F4', 4, 0.85)) } },
    { inst: 'upright', vol: 0.5, room: 0.12, play: { "A'": bass('R . . . . . . .', 'A1', 0.72), B: bass("R . . . 5 . . a'", 'A1', 0.75) } },
    { inst: 'drums', vol: 0.57, pan: 0.05, room: 0.35, play: { A: beat({ framedead: 'x.....o.|....o...' }), "A'": beat({ framedead: 'x..o..o.', wood: '....o...|......o.' }), B: beat({ frame: 'x..o..o.', shake: 'o.o.o.o.', wood: '..o..o..' }) } },
  ],
};

/** Susurro: una caja de música envuelta en tela. */
export const felt: Score = {
  stepS: 0.26, bar: 6, room: { size: 1.3, bright: 0.25 }, level: 0.85,
  sections: { A: 'Fadd9 Dm7 C6 C/E Dm7 Bbmaj7 C7 F', B: 'Bbmaj7 F/A Gm7 C Am7 Dm7 Gm7 C7' },
  form: "A A' B A''",
  parts: [
    { inst: 'musicbox', vol: 1.53, pan: 0.15, room: 0.3, bright: 2600, play: { A: tune(old('felt', 0), { up: 12, vel: 0.62 }), "A''": tune(old('felt', 0), { up: 12, vel: 0.62 }) } },
    { inst: 'piano', vol: 0.72, pan: -0.15, room: 0.25, bright: 1700, play: { "A'": both(tune(old('felt', 0), { up: 0, vel: 0.66 }), arp('0 . 2 . 3 .', 'F2', 0.46, 6)), B: arp('0 2 3 4 3 2', 'F2', 0.5, 6), "A''": arp('0 . 2 3 . 2', 'F2', 0.48, 6) } },
    { inst: 'clarinet', vol: 0.76, pan: 0.05, room: 0.35, bright: 2600, play: { B: tune('D4 . F4 . A4 . | C5 . . . A4 . | A#4 . . . G4 . | E4 . . . C4 . | E4 . G4 . C5 . | A4 . . . F4 . | D4 . F4 . A#4 . | G4 . . . . .', { vel: 0.74 }) } },
    { inst: 'pizz', vol: 0.82, pan: 0.35, room: 0.2, bright: 2400, play: { "A'": stab('..o.o.', 'A3', 2, 0.6), "A''": stab('..o.o.', 'A3', 3, 0.6) } },
    { inst: 'warm', vol: 0.15, room: 0.4, attack: 0.9, release: 1, play: { '*': tune(old('felt', 1), { up: 12, hold: 6, vel: 0.62 }), B: pad('C4', 3, 0.72), "A''": pad('A3', 3, 0.7) } },
    { inst: 'upright', vol: 0.55, room: 0.08, bright: 1800, play: { "A'": bass('R . . . . .', 'A1', 0.66), B: bass("R . . 5' . .", 'A1', 0.68), "A''": bass("R . . 5' . .", 'A1', 0.66) } },
    { inst: 'drums', vol: 0.7, room: 0.2, play: { B: beat({ framedead: 'o..o..', shake: '..o..o' }), "A''": beat({ framedead: 'o..-..' }) } },
  ],
};

/** Galerías mudas: madera que cruje y un pulso muy bajo. */
export const shaft: Score = {
  stepS: 0.32, bar: 8, room: { size: 3.8, bright: 0.22 }, echoSteps: 3, level: 0.77,
  sections: { A: 'Gm Gm Eb D Gm Gm Eb D' }, form: "A A' A''",
  parts: [
    { inst: 'upright', vol: 1.14, room: 0.25, play: { '*': tune(old('shaft', 0), { hold: 5, vel: 0.76 }) } },
    { inst: 'rhodes', vol: 1.05, pan: 0.2, room: 0.6, echo: 0.35, bright: 2800, play: { '*': tune(old('shaft', 1), { vel: 0.66 }) } },
    { inst: 'contra', vol: 0.17, room: 0.5, attack: 1.2, release: 1.4, play: { "A'": bass('R . . . . . . .', 'A1', 0.66), "A''": bass('R . . . . . . .', 'A1', 0.72) } },
    { inst: 'cello', vol: 0.47, pan: -0.25, room: 0.6, attack: 0.4, release: 0.6, scoop: -60, play: { "A''": tune('. . . . D3 . . . | A#2 . . . . . . . | G2 . . . . . A#2 . | A2 . . . F#2 . . . | _ . . . D3 . . . | G3 . . . F3 . D3 . | D#3 . . . . . . . | D3 . . . . . . .', { vel: 0.78, up: 0 }) } },
    { inst: 'halo', vol: 0.1, room: 0.8, attack: 2, release: 2, bright: 1600, play: { "A'": pad('D4', 2, 0.65), "A''": pad('D4', 3, 0.7) } },
    { inst: 'drums', vol: 0.38, room: 0.5, play: { A: beat({ log: '.......o|...o....', chain: `................|......-.${'........'}` }), "A'": beat({ drum: 'o.......', log: '.......o|...o....', log2: '........|.....o..' }), "A''": beat({ drum: 'x.....o.', log: '.......o|...o....', log2: '...o....|.....o..', chain: '........|........|......o.|........' }) } },
  ],
};

/** La Geoda: las notas de los cristales, que casi nunca se repiten en el mismo orden. */
export const geode: Score = {
  stepS: 0.36, bar: 7, room: { size: 5, bright: 0.6 }, echoSteps: 2, level: 0.83,
  sections: { A: 'Fadd9 Fadd9 Dm9 Dm9 Bbmaj9 Bbmaj9 Cadd9 Cadd9', B: 'Dm9 Dm9 Am7 Am7 Bbadd9 Bbadd9 F C' }, form: "A A' B",
  parts: [
    { inst: 'celesta', vol: 1.28, pan: 0.2, room: 0.6, echo: 0.35, play: { '*': tune(old('geode', 0), { vel: 0.7 }), B: tune('A5 . . F5 . . . | . E5 . . . D5 . | . . G5 . . . . | E5 . . . C5 . . | . D5 . . . . F5 | . . . . A5 . . | C6 . . . . . . | . . G5 . . . .', { vel: 0.68 }) } },
    { inst: 'vibes', vol: 0.69, pan: -0.3, room: 0.6, echo: 0.3, play: { "A'": arp('. . 3 . . 4 .', 'F3', 0.52, 10), B: arp('. 2 . . 4 . 3', 'F3', 0.52, 10) } },
    { inst: 'harp', vol: 0.86, pan: 0.4, room: 0.55, play: { "A'": when('x.', arp('0 2 3 4 5 6 .', 'F2', 0.5, 12)), B: when('x.', arp('0 2 3 4 5 6 .', 'F2', 0.54, 12)) } },
    { inst: 'halo', vol: 0.13, room: 0.75, attack: 1.8, release: 2, play: { '*': tune(old('geode', 1), { hold: 14, up: 0, vel: 0.68 }), B: pad('A4', 3, 0.72) } },
    { inst: 'voice', vol: 0.17, room: 0.85, attack: 1.4, release: 1.6, bright: 3200, play: { "A'": pad('C4', 2, 0.7), B: rise(0.6, pad('E4', 3, 0.85)) } },
    { inst: 'contra', vol: 0.19, room: 0.5, attack: 1, release: 1.2, play: { "A'": bass('R . . . . . .', 'A1', 0.65), B: bass('R . . . . . .', 'A1', 0.68) } },
    { inst: 'drums', vol: 3.13, room: 0.7, play: { '*': beat({ triangle: `....o..|${'.......|'.repeat(3)}`, finger: `.......|.......|..o....|.......` }) } },
  ],
};

/** Oído Nueve: tres golpes, pausa, tres golpes. Alguien contesta más bajo. */
export const listen: Score = {
  stepS: 0.3, bar: 8, room: { size: 4.6, bright: 0.18 }, echoSteps: 2, level: 0.75,
  sections: { A: 'Gm Gm Gm Gm D7sus4 D7sus4 D7sus4 D7sus4' }, form: "A A'",
  parts: [
    { inst: 'upright', vol: 1.04, room: 0.4, bright: 900, play: { '*': tune(old('listen', 0), { hold: 1, vel: 0.86 }) } },
    { inst: 'pizz', vol: 0.27, pan: 0.5, room: 0.75, bright: 1100, play: { '*': tune(old('listen', 1), { hold: 1, vel: 0.7 }) } },
    { inst: 'drums', vol: 0.86, room: 0.5, play: { '*': beat({ log: `xxo.....|xxo.....|${'........|........'}` }) } },
    { inst: 'halo', vol: 0.09, room: 0.8, attack: 2.4, release: 2.4, bright: 1500, play: { '*': tune('A#3+D4 . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . . | A3+D4 . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . . . . .', { hold: 24, vel: 0.68 }) } },
    { inst: 'cello', vol: 0.36, pan: -0.2, room: 0.7, attack: 0.5, release: 1, play: { "A'": tune('. . . . . . . . | . . . . . . . . | . . . . D3 . . . | A#2 . . . . . . . | . . . . . . . . | . . . . . . . . | . . . . C3 . . . | A2 . . . . . . .', { hold: 8, vel: 0.74 }) } },
  ],
};

/** La Veta: la máquina marca el compás. Aquí ya no hace falta callar. */
export const vein: Score = {
  stepS: 0.16, bar: 8, room: { size: 2, bright: 0.45 }, echoSteps: 3, level: 1.30,
  sections: { A: 'Dm Dm7 Bb C Dm Dm7 Bb C,A7', B: 'Gm Bb C Dm Gm Bb A7 A7' },
  form: "A A' B A''",
  parts: [
    { inst: 'pick', vol: 0.52, room: 0.06, play: { '*': tune(old('vein', 0), { hold: 2, vel: 0.85 }), B: bass("R . R' . R . 5 a", 'A1') } },
    { inst: 'dist', vol: 0.25, pan: 0.45, room: 0.15, play: { "A'": power('X-..x-..|X-......', 'D2', 0.78), B: power('X---x---', 'D2', 0.78), "A''": power('X-.ox-.o', 'D2') } },
    { inst: 'horn', vol: 0.89, pan: -0.1, room: 0.35, play: { '*': tune(old('vein', 1), { hold: 5 }), B: tune('A#4 . . . D5 . . . | F4 . . A#4 . . D5 . | E5 . . . C5 . G4 . | A4 . . . . . . . | A#4 . . D5 . . G5 . | F5 . . . D5 . A#4 . | C#5 . . . E5 . . . | A4 . . . C#5 . . .') } },
    { inst: 'trombone', vol: 0.46, pan: 0.15, room: 0.3, play: { "A'": when('..xx', stab('x--.x--.', 'F3', 3, 0.7)), B: at(0.85, stab('X---x---', 'G3', 3, 0.7)), "A''": tune(old('vein', 1), { hold: 5, up: -12, vel: 0.86 }) } },
    { inst: 'strings', vol: 0.21, room: 0.35, wide: true, attack: 0.02, play: { "A'": arp('0 1 2 1 3 1 2 1', 'D4', 0.68, 1), B: pad('D5', 4, 0.8), "A''": arp('0 1 2 1 3 1 2 1', 'D4', 0.74, 1) } },
    { inst: 'choir', vol: 0.17, room: 0.6, attack: 0.15, release: 0.4, play: { B: pad('D4', 3, 0.75) } },
    { inst: 'drums', vol: 0.43, room: 0.22, play: {
      A: beat({ taiko: 'X.....x.', anvil: '....x...', chain: '..o...o.' }), "A'": beat({ kick: 'X..x..x.', snare: '....X...', anvil: '....o...|..o.....', hat: 'x.x.x.x.', chain: '..o.....' }, { kick: 'X.x.X...', tomlo: '..x.x.xx' }),
      B: both(once('crash', 0.7), beat({ taiko: 'X..x..x.', snare: '....x...', brake: '..x...x.', ride: 'x.x.x.x.' }, { taiko: 'X.x.X.x.', snare: 'ooxxxXXX' })), "A''": both(once('crash', 0.7), beat({ kick: 'X.xx..x.', snare: '....X..o', anvil: '....x...|..x...x.', hat: 'xoxoxoxo' }, { kick: 'X.x.X.x.', snare: '..x.XxXX', anvil: 'x.....x.' })) } },
  ],
};
