/** Química Verdín: música amable en lugares que no lo son. */
import { arp, at, bass, beat, both, once, pad, rise, stab, strum, tune, when, type Score } from '../arrange';
import { old } from './old';

/** La Linde: un vals de cuento. La cuarta nota siempre queda un poco torcida. */
export const marsh: Score = {
  stepS: 0.2, bar: 6, room: { size: 3.4, bright: 0.55 }, echoSteps: 3, level: 0.9,
  sections: { A: 'Fmaj7 G/F Em7 Am7 Fmaj7 G/F Am7 E7', B: 'Dm7 G7 Cmaj7 Fmaj7 Bm7b5 E7 Am7 Am7' },
  form: "A A' B A'",
  parts: [
    { inst: 'ocarina', vol: 0.62, pan: 0.1, room: 0.45, echo: 0.2, scoop: -70, release: 0.2, play: { "A'": tune(old('marsh', 0), { vel: 0.74 }), B: tune('F5 . . E5 . D5 | B4 . . D5 . . | E5 . . D5 . C5 | A4 . . . . . | B4 . D5 . F5 . | E5 . . G#4 . . | A4 . . . . . | . . . . . .', { vel: 0.76 }) } },
    { inst: 'celesta', vol: 0.92, pan: -0.25, room: 0.5, echo: 0.25, play: { A: tune(old('marsh', 0), { up: 12, vel: 0.66 }), "A'": when('...x', arp('0 . 2 . 4 .', 'F4', 0.5)), B: when('.x', arp('. . 4 . 3 .', 'F4', 0.48)) } },
    { inst: 'harp', vol: 0.8, pan: 0.3, room: 0.4, play: { '*': arp('0 2 3 4 3 2', 'F2', 0.56, 8), B: arp('0 2 4 3 5 4', 'F2', 0.58, 8) } },
    { inst: 'pizz', vol: 0.6, pan: -0.4, room: 0.3, play: { "A'": stab('..x.x.', 'A3', 2, 0.56), B: stab('..x.x.', 'A3', 3, 0.56) } },
    { inst: 'strings', vol: 0.18, room: 0.55, wide: true, attack: 0.8, release: 1, bright: 3600, play: { "A'": at(0.8, pad('C5', 2)), B: rise(0.6, pad('F4', 3, 0.8)) } },
    { inst: 'upright', vol: 0.55, room: 0.12, play: { "A'": bass("R . . 5' . .", 'A1', 0.7), B: bass("R . . 5' . a'", 'A1', 0.72) } },
    { inst: 'drums', vol: 0.9, room: 0.4, play: { "A'": beat({ triangle: 'o.....|......', shake: '..o.o.' }), B: beat({ triangle: 'o.....|......', shake: '..o.oo', framedead: 'o.....' }) } },
  ],
};

/** Promedio: la misma nota, cinco veces por compás. Alguien, atrás, casi canta otra cosa. */
export const mean: Score = {
  stepS: 0.2, bar: 10, room: { size: 1.6, bright: 0.25 }, level: 0.78,
  sections: { A: 'C C Am C F F C C', B: 'Am Am F F Dm G C C' }, form: "A A' B",
  parts: [
    { inst: 'marimba', vol: 0.95, pan: -0.1, room: 0.2, play: { '*': tune(old('mean', 0), { hold: 2, vel: 0.66 }), B: tune('E4 . E4 . E4 . E4 . E4 . | E4 . E4 . E4 . E4 . E4 . | F4 . F4 . F4 . F4 . F4 . | F4 . F4 . F4 . F4 . F4 . | D4 . D4 . D4 . D4 . D4 . | D4 . D4 . D4 . D4 . B3 . | C4 . C4 . C4 . C4 . C4 . | C4 . C4 . C4 . C4 . C4 .', { hold: 2, vel: 0.64 }) } },
    { inst: 'rhodes', vol: 0.62, pan: 0.2, room: 0.3, bright: 2400, play: { '*': pad('E4', 3, 0.5) } },
    { inst: 'clarinet', vol: 0.5, pan: 0.15, room: 0.4, bright: 2400, attack: 0.08, play: { "A'": when('...x...x', tune('. . . . . . E5 . D5 . | . . . . . . . . . . | . . . . . . . . . . | . . . . C5 . D5 . E5 .', { vel: 0.6 })), B: tune('C5 . . . . . B4 . A4 . | E5 . . . . . . . . . | A4 . . . . . G4 . F4 . | C5 . . . . . . . . . | F4 . . . A4 . . . D5 . | B4 . . . . . . . . . | G4 . . . . . . . . . | . . . . . . . . . .', { vel: 0.66, hold: 9 }) } },
    { inst: 'upright', vol: 0.6, room: 0.1, play: { '*': bass("R . . . . . 5' . . .", 'A1', 0.7) } },
    { inst: 'drums', vol: 0.62, room: 0.2, play: { '*': beat({ rim: 'o.-.-.-.-.' }), B: beat({ rim: 'o.-.-.-.-.', shake: '.-.-.-.-.-' }) } },
  ],
};

/** Los Invernaderos: madera y tambores de mano, siempre un paso más rápido de lo cómodo. */
export const hothouse: Score = {
  stepS: 0.15, bar: 8, room: { size: 2.2, bright: 0.4 }, echoSteps: 3, level: 1.02,
  sections: { A: 'Em F Em F Em G F B7', B: 'Am Bdim C D Am F B7 B7' },
  form: "A A' B A''",
  parts: [
    { inst: 'marimba', vol: 0.95, pan: -0.3, room: 0.18, play: { '*': arp('0 2 3 2 4 2 3 1', 'E3', 0.6, 2), B: arp('0 3 2 4 3 5 4 2', 'E3', 0.62, 2) } },
    { inst: 'shaku', vol: 0.62, pan: 0.15, room: 0.4, echo: 0.2, scoop: -120, release: 0.18, play: { "A'": tune(old('hothouse', 0), { up: 12, vel: 0.78 }), B: at(0.7, when('.x', tune('. . . . E5 . D5 .'))) } },
    { inst: 'bassoon', vol: 0.6, pan: 0.3, room: 0.2, play: { A: tune(old('hothouse', 0), { up: -12, vel: 0.74, hold: 2 }), "A''": tune(old('hothouse', 0), { up: -12, vel: 0.78, hold: 2 }) } },
    { inst: 'violin', vol: 0.5, pan: -0.1, room: 0.35, vibrato: 14, play: { B: tune('A4 . . . C5 . . . | D5 . . . F5 . . . | E5 . . . G5 . . . | F#5 . . . D5 . . . | E5 . . . . . C5 . | A4 . . . C5 . . . | D#5 . . . F#5 . . . | B4 . . . . . . .', { vel: 0.8 }), "A''": tune(old('hothouse', 0), { up: 12, vel: 0.84 }) } },
    { inst: 'pizz', vol: 0.7, pan: 0.4, room: 0.2, play: { '*': stab('..x..x..', 'B3', 2, 0.6) } },
    { inst: 'strings', vol: 0.18, room: 0.4, wide: true, attack: 0.3, play: { B: rise(0.55, pad('E4', 4, 0.8)), "A''": pad('G4', 3, 0.7) } },
    { inst: 'finger', vol: 0.62, room: 0.05, play: { '*': bass("R . 8' . 5 . R' .", 'E1', 0.78), B: bass("R . R' 8 . 5 . a", 'E1', 0.8) } },
    { inst: 'drums', vol: 0.6, room: 0.2, play: {
      A: beat({ dum: 'x..x..x.', tek: '..o..o.o' }), "A'": beat({ dum: 'x..x..x.', tek: '..o.xo.o', shake: 'o-o-o-o-' }, { dum: 'x.x.x...', tek: 'o.xoxxxx' }),
      B: beat({ dum: 'x..x..x.', tek: '..o.xo.o', shake: 'xoxoxoxo', tamb: '....x...' }, { tomhi: 'x.x.....', tomlo: '....x.xx' }), "A''": both(once('splash', 0.6), beat({ kick: 'x..x..x.', dum: '..x..x..', tek: 'o.o.xo.o', shake: 'xoxoxoxo', tamb: '....x...' }, { tomhi: 'x.xx....', tomlo: '....x.xx' })) } },
  ],
};

/** Sala de mezclas: vidrio, goteo y un bajo que camina de puntillas. */
export const lab: Score = {
  stepS: 0.17, bar: 8, room: { size: 2.6, bright: 0.6 }, echoSteps: 3, level: 0.98,
  sections: { A: 'Cm Cm Cm Eb Ab G Fm G7', B: 'Fm Cm G7 Cm Ab Eb Dm7b5 G7' },
  form: "A A' B A''",
  parts: [
    { inst: 'vibes', vol: 0.86, pan: 0.15, room: 0.4, echo: 0.3, play: { A: tune(old('lab', 0), { vel: 0.7 }), "A'": tune(old('lab', 0), { vel: 0.72 }), "A''": tune(old('lab', 0), { vel: 0.74 }) } },
    { inst: 'glock', vol: 0.5, pan: -0.4, room: 0.5, echo: 0.3, play: { '*': arp('. . 2 . . 4 . .', 'C5', 0.42), B: arp('3 . . 4 . . 5 .', 'C5', 0.44) } },
    { inst: 'pizz', vol: 0.8, pan: 0.35, room: 0.2, play: { "A'": arp('0 . . 2 . . 3 .', 'C4', 0.6, 1), B: stab('x..x..x.', 'G3', 3, 0.6), "A''": arp('0 . 3 2 . 3 4 .', 'C4', 0.62, 1) } },
    { inst: 'harpsi', vol: 0.42, pan: -0.2, room: 0.25, play: { B: arp('0 2 3 4 3 2 3 1', 'C4', 0.56, 2), "A''": arp('0 2 3 2 4 3 2 1', 'C4', 0.5, 2) } },
    { inst: 'bassoon', vol: 0.66, pan: 0.1, room: 0.25, play: { B: tune('F3 . . G#3 . . C4 . | G3 . . . D#3 . . . | F3 . . D3 . . B2 . | C3 . . . . . . . | G#3 . . C4 . . D#4 . | A#3 . . . G3 . . . | F3 . . G#3 . . D3 . | G3 . . . B3 . . .', { vel: 0.8 }) } },
    { inst: 'warm', vol: 0.16, room: 0.4, attack: 0.6, release: 0.8, play: { "A'": pad('G3', 3, 0.68), "A''": pad('C4', 3, 0.72) } },
    { inst: 'finger', vol: 0.6, room: 0.06, play: { '*': tune(old('lab', 1), { hold: 2, vel: 0.78 }), B: bass("R . . 5' . . 8 a'", 'E1', 0.78) } },
    { inst: 'drums', vol: 0.52, room: 0.25, play: {
      A: beat({ wood: 'o..o..o.' }), "A'": beat({ thud: 'x.....x.', rim: '...x....', hat: 'o.oo.oo.' }), B: beat({ thud: 'x..x..x.', rim: '....x...', hat: 'ooo.ooo.', wood: '.......o' }, { thud: 'x..x..xx', rim: 'o.xx.xxx' }), "A''": beat({ kick: 'x..x..x.', rim: '....x..o', hat: 'xoxoxoxo', chain: '......o.|........' }) } },
  ],
};

/** Programa Calma: bossa de sala de espera. No tiene nada de malo, y dura demasiado. */
export const calm: Score = {
  stepS: 0.21, bar: 8, room: { size: 3.6, bright: 0.5 }, echoSteps: 4, level: 0.72,
  sections: { A: 'Cmaj7 Am7 Dm7 G7 Em7 A7 Dm7 G7', B: 'Fmaj7 Fm6 Em7 A7b9 Dm7 G7sus4 Cmaj7 Cmaj7' }, form: "A A' B A'",
  parts: [
    { inst: 'vibes', vol: 0.9, pan: 0.1, room: 0.4, echo: 0.15, play: { A: tune(old('calm', 0), { vel: 0.66 }), "A'": both(tune(old('calm', 0), { vel: 0.66 })), B: arp('. . 3 . . 4 . 2', 'F4', 0.5) } },
    { inst: 'nylon', vol: 0.72, pan: -0.25, room: 0.25, play: { '*': strum('d . u d . u . d', 'E4', { voices: 3, vel: 0.5, spread: 0.05 }) } },
    { inst: 'flute', vol: 0.5, pan: 0.2, room: 0.5, release: 0.25, vibrato: 10, play: { B: tune('A4 . . C5 . . E5 . | G#4 . . . . . F4 . | G4 . . B4 . . D5 . | C#5 . . . . . . . | F5 . . E5 . . C5 . | D5 . . . . . C5 . | B4 . . . . . . . | . . . . . . . .', { vel: 0.7 }), "A'": at(0.55, when('...x', tune('. . B5 . . A5 . . '))) } },
    { inst: 'halo', vol: 0.1, room: 0.7, attack: 1.8, release: 2, bright: 1800, play: { "A'": pad('G4', 3, 0.64), B: pad('A4', 3, 0.66) } },
    { inst: 'upright', vol: 0.66, room: 0.1, play: { '*': bass("R . . 5' . . 5 .", 'A1', 0.7) } },
    { inst: 'drums', vol: 0.5, room: 0.25, play: { A: beat({ shake: 'o-o-o-o-' }), "A'": beat({ shake: 'o-o-o-o-', rim: 'o..o..o.|..o..o..' }), B: beat({ shake: 'o-o-o-o-', rim: 'o..o..o.|..o..o..', triangle: '......o.|........' }) } },
  ],
};

/** La Torre: la misma figura, cada vez un poco más arriba. */
export const still: Score = {
  stepS: 0.17, bar: 8, room: { size: 2.8, bright: 0.45 }, echoSteps: 3, level: 1.08,
  sections: { A: 'Dm C Bb C Dm F Gm A7', B: 'Bb C Dm Dm Gm F Em7b5 A7' },
  form: "A A' B A''",
  parts: [
    { inst: 'strings', vol: 0.24, room: 0.3, wide: true, attack: 0.02, play: { A: arp('0 1 2 3 2 1 2 1', 'D4', 0.62, 1), "A'": arp('0 1 2 3 2 1 2 1', 'D4', 0.7, 1), B: rise(0.6, pad('D5', 4, 0.8)), "A''": arp('0 2 3 4 5 4 3 2', 'D4', 0.76, 1) } },
    { inst: 'horn', vol: 0.86, pan: -0.1, room: 0.35, play: { "A'": tune(old('still', 0), { hold: 5, vel: 0.8 }), "A''": tune(old('still', 0), { hold: 5, vel: 0.88 }) } },
    { inst: 'oboe', vol: 0.7, pan: 0.25, room: 0.35, play: { A: tune(old('still', 0), { hold: 5, vel: 0.72 }), B: tune('D5 . . . F5 . . . | E5 . . . G5 . . . | A5 . . . . . F5 . | D5 . . . . . . . | A#4 . . D5 . . G5 . | F5 . . . C5 . . . | D5 . . . A#4 . G4 . | C#5 . . . E5 . . .', { vel: 0.8 }) } },
    { inst: 'harp', vol: 0.66, pan: 0.4, room: 0.35, play: { '*': arp('0 2 3 4 5 6 7 8', 'D3', 0.46, 6), "A''": when('x.', arp('0 2 3 4 5 6 7 8', 'D3', 0.5, 6)) } },
    { inst: 'trombone', vol: 0.42, pan: 0.15, room: 0.3, play: { B: at(0.8, stab('X---x---', 'F3', 3, 0.68)), "A''": stab('x--.x--.', 'F3', 3, 0.66) } },
    { inst: 'choir', vol: 0.16, room: 0.6, attack: 0.3, release: 0.5, play: { B: pad('D4', 3, 0.74), "A''": pad('F4', 3, 0.76) } },
    { inst: 'finger', vol: 0.62, room: 0.06, play: { '*': tune(old('still', 1), { hold: 2, vel: 0.8 }), B: bass("R . R' 5 . R . a", 'E1', 0.82) } },
    { inst: 'timpani', vol: 0.5, room: 0.35, play: { B: bass("R . . . . . R' R'", 'E2', 0.66), "A''": bass("R . . . R' . . .", 'E2', 0.66) } },
    { inst: 'drums', vol: 0.55, room: 0.24, play: {
      A: beat({ thud: 'x...x...', ride: 'o.o.o.o.' }), "A'": beat({ kick: 'x..x..x.', snare: '....x...', ride: 'x.o.x.o.' }, { snare: '..oox.xx', kick: 'x...x...' }),
      B: both(once('crash', 0.6), beat({ taiko: 'X..x..x.', snare: '....x...', ride: 'x.x.x.x.' }, { taiko: 'X.x.X.x.', snare: 'ooxxxxXX' })), "A''": both(once('crash', 0.65), beat({ kick: 'X.x..x.x', snare: '....X..o', hat: 'xoxoxoxo', brake: '......o.|........' }, { kick: 'X.x.X.x.', snare: '..x.XxXX' })) } },
  ],
};
