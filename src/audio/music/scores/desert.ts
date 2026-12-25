/** Subsuelo, Yermo de Vidrio y Fundición Crisol. */
import { arp, at, bass, beat, both, once, pad, power, rise, stab, strum, tune, when, type Score } from '../arrange';
import { old } from './old';

/** Subsuelo: contrabajo, vibráfono con eco y escobillas. */
export const sewer: Score = {
  stepS: 0.23, bar: 8, swing: 0.12, room: { size: 2.6, bright: 0.4 }, echoSteps: 3, level: 1.02,
  sections: { A: 'Dm7 Dm7 Bbmaj7 C6 Dm7 Dm7 Bbmaj7 C6', B: 'Gm7 Dm7 Gm7 A7 Gm7 Dm7 Bb A7' },
  form: "A A' B A''",
  parts: [
    { inst: 'upright', vol: 0.51, room: 0.12, play: { '*': tune(old('sewer', 0), { hold: 3, vel: 0.85 }), B: bass("R . 5' . R . 7 a", 'A1') } },
    { inst: 'vibes', vol: 1.1, pan: 0.25, room: 0.4, echo: 0.35, play: { '*': tune(old('sewer', 1), { hold: 6, vel: 0.72 }), B: at(0.7, stab('....x...|..x.....', 'F4', 3)) } },
    { inst: 'rhodes', vol: 0.34, pan: -0.3, room: 0.3, echo: 0.12, play: { "A'": stab('..x-...o|...x--..', 'F4', 4, 0.62), B: stab('x--...o.|..x--...', 'F4', 4, 0.62), "A''": stab('..x-...o|...x--..', 'F4', 4, 0.66) } },
    { inst: 'clarinet', vol: 0.67, pan: 0.05, room: 0.4, echo: 0.15, play: { B: tune('. . D4 . G4 . A#4 . | A4 . . . F4 . . . | . . G4 . A#4 . D5 . | C#5 . . . A4 . . . | D5 . . . A#4 . G4 . | A4 . . F4 . . D4 . | F4 . . . D4 . . . | E4 . . . C#4 . . .') } },
    { inst: 'bassoon', vol: 0.7, pan: -0.15, room: 0.35, play: { "A''": tune('. . . . . . D3 E3 | F3 . . A3 . . D3 . | . . . . . . D3 F3 | G3 . . E3 . . C3 .') } },
    { inst: 'warm', vol: 0.1, room: 0.5, attack: 0.8, release: 1, play: { A: pad('D3', 2, 0.6), "A'": pad('F3', 3, 0.7), B: pad('G3', 3, 0.75), "A''": pad('F3', 3, 0.75) } },
    { inst: 'drums', vol: 0.45, room: 0.22, play: {
      A: beat({ thud: 'x..o..x.', pedal: '..o...o.' }), "A'": beat({ thud: 'x..o..x.', ride: 'x.oox.oo', rim: '....x...' }),
      B: beat({ thud: 'x..x..x.', ride: 'x.oox.oo', ghost: '...o.o..', rim: '....x..o' }, { thud: 'x..x..x.', ghost: 'o.oxo.xx' }),
      "A''": beat({ thud: 'x..o..x.', ride: 'x.oox.oo', rim: '....x...', ghost: '.......o' }, { thud: 'x...x...', ghost: '..oxoxxx', rim: 'x.......' }) } },
  ],
};

/** Yermo: cuerda pulsada, flauta de bambú y darbuka sobre una nota tenida. */
export const glass: Score = {
  stepS: 0.24, bar: 8, room: { size: 3.2, bright: 0.45 }, echoSteps: 4, level: 1.11,
  sections: { A: 'Em9 D Cmaj7 D Em9 D Cmaj7 D', B: 'Am7 Em F Em Am7 Em F B7' },
  form: "A A' B A'",
  parts: [
    { inst: 'dulcimer', vol: 0.47, pan: -0.3, room: 0.35, echo: 0.12, play: { '*': tune(old('glass', 1), { hold: 5, vel: 0.7 }), B: arp('0 . 2 3 . 4 3 2', 'A2', 0.68) } },
    { inst: 'koto', vol: 0.64, pan: 0.4, room: 0.4, echo: 0.25, play: { "A'": arp('. 4 . 3 . 5 . 4', 'E3', 0.55), B: arp('. . 5 . 6 . 5 4', 'A2', 0.55) } },
    { inst: 'shaku', vol: 0.46, pan: 0.1, room: 0.55, echo: 0.25, scoop: -120, release: 0.25, play: { '*': tune(old('glass', 0)), B: when('...x...x', tune('B5 . . A5 . . G5 .', { vel: 0.6 })) } },
    { inst: 'english', vol: 1.31, pan: -0.1, room: 0.45, scoop: -60, play: { B: tune('A4 . . . G4 . E4 . | B4 . . . . . A4 G4 | A4 . F4 . . . E4 . | E4 . . . . . . . | C5 . . . B4 . A4 . | B4 . G4 . E4 . . . | F4 . . . A4 . F4 . | F#4 . D#4 . B3 . . .') } },
    { inst: 'contra', vol: 0.15, room: 0.4, attack: 0.5, release: 0.8, play: { '*': bass('R . . . . . . .', 'A1', 0.7), B: bass('R . . . . . . .', 'A1', 0.8) } },
    { inst: 'strings', vol: 0.19, room: 0.6, wide: true, attack: 0.9, release: 1.1, bright: 3000, play: { "A'": pad('B3', 3), B: rise(0.5, pad('C4', 4, 0.85)) } },
    { inst: 'drums', vol: 0.73, pan: 0.08, room: 0.3, play: {
      A: beat({ dum: 'x..o....' }), "A'": beat({ dum: 'X..o..x.', tek: '..x..x..', ka: '.o..o..o', finger: `o...............${'................'}` }),
      B: beat({ dum: 'X.o.x.o.', tek: '..x..x.x', ka: '.o.o..o.', shake: 'o.o.o.o.' }, { dum: 'X.x.X...', tek: '.x.x.xxx' }) } },
  ],
};

/** Central solar: arpegios que giran, con pulso de máquina bien aceitada. */
export const mirrors: Score = {
  stepS: 0.17, bar: 8, room: { size: 2, bright: 0.65 }, echoSteps: 3, level: 1.10,
  sections: { A: 'Em9 Bm7 Cmaj7 Dadd9 Em9 Bm7 Cmaj7 Dadd9', B: 'G D Am7 Em G D C B7' },
  form: "A A' B B' A'",
  parts: [
    { inst: 'marimba', vol: 0.55, pan: -0.3, room: 0.25, echo: 0.1, play: { '*': tune(old('mirrors', 0), { hold: 2, vel: 0.72 }), B: arp('0 2 3 4 3 2 3 5', 'G3', 0.66, 2), "B'": arp('0 2 3 4 3 2 3 5', 'G3', 0.7, 2) } },
    { inst: 'celesta', vol: 0.69, pan: 0.3, room: 0.45, echo: 0.35, play: { '*': tune(old('mirrors', 1), { vel: 0.72 }), "B'": arp('. 6 . 5 . 7 . 6', 'G3', 0.5) } },
    { inst: 'rhodes', vol: 0.32, pan: 0.15, room: 0.3, play: { "A'": stab('x--..x..|...x--..', 'G4', 4, 0.6), B: stab('x-------', 'B4', 4, 0.55), "B'": stab('x--..x..|...x--..', 'B4', 4, 0.62) } },
    { inst: 'clarinet', vol: 0.71, pan: -0.05, room: 0.35, echo: 0.12, play: { B: tune('D5 . . B4 . . G4 . | A4 . . D5 . . F#5 . | E5 . . C5 . . A4 . | B4 . . . . . . . | D5 . . G5 . . B5 . | A5 . . F#5 . . D5 . | E5 . . . D5 . C5 . | D#5 . . . B4 . . .'), "B'": tune('D5 . . B4 . . G4 . | A4 . . D5 . . F#5 . | E5 . . C5 . . A4 . | B4 . . . . . . . | D5 . . G5 . . B5 . | A5 . . F#5 . . D5 . | E5 . . . D5 . C5 . | D#5 . . . B4 . . .') } },
    { inst: 'violin', vol: 0.67, pan: 0.2, room: 0.45, play: { "B'": tune('B5 . . G5 . . D5 . | F#5 . . A5 . . D6 . | C6 . . A5 . . E5 . | G5 . . . . . . . | B5 . . D6 . . G6 . | F#6 . . D6 . . A5 . | G5 . . . F#5 . E5 . | F#5 . . . D#5 . . .', { vel: 0.66 }) } },
    { inst: 'finger', vol: 0.54, room: 0.06, play: { A: tune(old('mirrors', 2), { hold: 5 }), "A'": bass("R . . R' . 5' . 8", 'A1'), B: bass("R . . R' . . 5 a", 'A1'), "B'": bass("R . 8' R' . 5' . a", 'A1') } },
    { inst: 'pizz', vol: 0.47, pan: 0.45, room: 0.3, play: { "A'": stab('..x...x.', 'E4', 3, 0.6), B: arp('0 . 1 . 2 . 1 .', 'D4', 0.6, 2), "B'": arp('0 . 1 . 2 . 1 .', 'D4', 0.65, 2) } },
    { inst: 'drums', vol: 0.39, room: 0.15, play: {
      A: beat({ thud: 'x.......', shake: 'o.o.o.o.' }), "A'": beat({ kick: 'x..x....', rim: '....x..o', hat: 'x.oox.oo', triangle: 'o...............' }),
      B: beat({ kick: 'x..x..x.', rim: '....x...', hat2: 'xoxoxoxo' }, { kick: 'x..x..x.', ghost: 'o.oxoxxx' }), "B'": beat({ kick: 'x..xx.x.', snare: '....x...', hat: 'xoxoxoxo', open: '.......o' }, { kick: 'x.x.x...', snare: '..x.xoxx' }) } },
  ],
};

/** La Zanja: casi nada. Una nota que insiste, un pulso y un violonchelo lejos. */
export const trench: Score = {
  stepS: 0.32, bar: 8, room: { size: 4.5, bright: 0.25 }, echoSteps: 3, level: 1.09,
  sections: { A: 'Am Am F F Am Am F F', B: 'Dm Am E7 Am Dm Bb E7 Am' }, form: "A A' B",
  parts: [
    { inst: 'rhodes', vol: 0.49, pan: 0.12, room: 0.6, echo: 0.4, bright: 2600, play: { '*': tune(old('trench', 0), { vel: 0.7, hold: 8 }), B: tune('A4 . . . . . . . | . . . . E4 . . . | . . . . . . . . | A4 . . . . . . . | . . . . . . . . | . . . . . . F4 . | E4 . . . . . . . | . . . . . . . .', { vel: 0.66 }) } },
    { inst: 'cello', vol: 0.51, pan: -0.2, room: 0.6, attack: 0.15, release: 0.4, play: { "A'": tune('. . . . . . . . | E3 . . . . . . . | F3 . . . . . . . | C3 . . . . . . . | . . . . . . . . | A3 . . . . . G3 . | F3 . . . . . . . | C3 . . . . . . .'), B: tune('F3 . . . E3 . D3 . | E3 . . . C3 . . . | B2 . . . D3 . G#3 . | A3 . . . . . . . | A3 . . . F3 . D3 . | F3 . . . D3 . . . | E3 . . . G#2 . . . | A2 . . . . . . .') } },
    { inst: 'contra', vol: 0.11, room: 0.5, attack: 1, release: 1.4, play: { '*': pad('A2', 2, 0.7) } },
    { inst: 'choir', vol: 0.08, room: 0.85, attack: 1.6, release: 1.6, bright: 1700, play: { "A'": when('..xx', pad('C4', 3, 0.7)), B: pad('D4', 3, 0.75) } },
    { inst: 'drums', vol: 0.29, room: 0.5, play: { '*': beat({ drum: `x.......|x.o.....|${'........|x.......'}` }), B: beat({ drum: 'x...o...|x.o.....', bowed: `o...............${'................'.repeat(3)}` }) } },
  ],
};

/** Crisol: martillos a compás, trombones y yunque. */
export const forge: Score = {
  stepS: 0.15, bar: 8, room: { size: 2.2, bright: 0.45 }, echoSteps: 3, level: 1.21,
  sections: { A: 'Em Em C D Em Em C D', B: 'C D Em Em C D B7 B7' },
  form: "A A' B A''",
  parts: [
    { inst: 'pick', vol: 0.65, room: 0.06, play: { '*': tune(old('forge', 0), { hold: 2, vel: 0.85 }), B: bass("R . R' . 5 . R' .", 'B1') } },
    { inst: 'dist', vol: 0.25, pan: 0.45, room: 0.15, play: { "A'": power('X-..x-..', 'E2', 0.75), B: power('X-------', 'E2', 0.75), "A''": power('X-.ox-.o', 'E2') } },
    { inst: 'trombone', vol: 0.79, pan: -0.15, room: 0.3, play: { '*': tune(old('forge', 1), { up: -12, hold: 5, vel: 0.92 }), B: tune('G3 . . . E3 . C3 . | A3 . . . F#3 . D3 . | B3 . . . . . G3 . | E3 . . . . . . . | E3 . . . G3 . C4 . | D4 . . . A3 . F#3 . | B3 . . . D#4 . . . | F#3 . . . A3 . . .', { vel: 0.92 }) } },
    { inst: 'horn', vol: 0.48, pan: 0.15, room: 0.4, play: { "A''": tune(old('forge', 1), { hold: 5 }), B: pad('G3', 3, 0.7) } },
    { inst: 'strings', vol: 0.21, room: 0.35, wide: true, attack: 0.02, play: { "A'": stab('x.x.xxx.', 'E4', 3, 0.62), B: pad('E4', 4, 0.8), "A''": stab('x.x.xxx.', 'G4', 3, 0.7) } },
    { inst: 'glock', vol: 0.38, pan: 0.4, room: 0.35, echo: 0.25, play: { '*': tune(old('forge', 2), { hold: 2, vel: 0.7 }) } },
    { inst: 'timpani', vol: 0.51, room: 0.3, play: { B: bass("R . . . R . 5 .", 'A2') } },
    { inst: 'drums', vol: 0.34, room: 0.25, play: {
      A: beat({ taiko: 'X.....x.', anvil: '...o....|...o..x.', chain: '....x...' }), "A'": beat({ kick: 'X..x..x.', snare: '....x...', anvil: '...x....|...x..x.', hat: 'x.x.x.x.' }),
      B: beat({ taiko: 'X..x..x.', tomlo: '..x..x..', brake: '....X...' }, { taiko: 'X.x.X.x.', anvil: 'x.x.x.xx' }),
      "A''": both(once('crash'), beat({ kick: 'X..x.xx.', snare: '....X..o', anvil: 'x..x....|...x..x.', hat: 'xoxoxoxo' }, { kick: 'X.x.X...', snare: '..x.XxXX', anvil: 'x...x...' })) } },
  ],
};

/** La Torre: un vals de salón, un poco demasiado tranquilo. */
export const office: Score = {
  stepS: 0.26, bar: 6, room: { size: 1.4, bright: 0.5 }, level: 1.04,
  sections: { A: 'Emadd9 G6 Am9 Am Em C B7sus4 B7', B: 'Am7 D7 Gmaj7 Cmaj7 F#m7b5 B7 Em B7' },
  form: "A A' B A'",
  parts: [
    { inst: 'piano', vol: 0.82, pan: -0.1, room: 0.25, play: { A: both(tune(old('office', 0), { hold: 6 }), at(0.7, tune(old('office', 1), { hold: 2 }))), "A'": at(0.75, tune(old('office', 1), { hold: 2 })), B: stab('..x.x.', 'E4', 4, 0.5) } },
    { inst: 'clarinet', vol: 0.8, pan: 0.2, room: 0.3, play: { "A'": tune(old('office', 0), { hold: 5 }), B: tune('C5 . . E5 . A5 | F#5 . . D5 . . | B4 . . D5 . G5 | E5 . . . . . | A4 . . C5 . E5 | D#5 . . B4 . . | E5 . . G4 . . | F#4 . . . . .', { hold: 5 }) } },
    { inst: 'violin', vol: 0.91, pan: 0.35, room: 0.35, vibrato: 8, play: { B: tune('. . . . . . | . . . . A5 F#5 | . . . . . . | . . . . G5 E5 | . . . . . . | . . . . B5 A5 | G5 . . . . . | D#5 . . . . .', { vel: 0.68 }) } },
    { inst: 'pizz', vol: 0.46, pan: -0.35, room: 0.25, play: { "A'": stab('..x.x.', 'B3', 3, 0.62), B: stab('..x.o.', 'B3', 3, 0.6) } },
    { inst: 'upright', vol: 0.52, room: 0.1, play: { "A'": bass('R . . . . .', 'A1'), B: bass("R . . . . a'", 'A1') } },
    { inst: 'harpsi', vol: 0.41, pan: 0.45, room: 0.3, play: { B: arp('4 3 2 3 2 1', 'E4', 0.5, 2) } },
    { inst: 'drums', vol: 0.64, room: 0.2, play: { A: beat({ pedal: '..o.o.' }), "A'": beat({ thud: 'o.....', ghost: '..o.o.', ride: 'x...o.' }), B: beat({ thud: 'o.....', ghost: '..o.oo', ride: 'x.o.o.', triangle: `o.....${'......'.repeat(3)}` }) } },
  ],
};

/** El Parador: violín, armónica y una guitarra que conoce el camino. */
export const inn: Score = {
  stepS: 0.2, bar: 8, swing: 0.16, room: { size: 1.2, bright: 0.5 }, echoSteps: 3, level: 1.15,
  sections: { A: 'Am G F Am Dm Am Em Am', B: 'C G Am F C G E7 Am' },
  form: "A A' B A''",
  parts: [
    { inst: 'steel', vol: 0.33, pan: -0.35, room: 0.15, play: { A: arp('0 . 3 4 2 . 4 3', 'E3', 0.66), "A'": strum('D . d u . u d u', 'E4'), B: strum('D . d u . u d u', 'G4'), "A''": strum('D . d u x u d u', 'E4') } },
    { inst: 'violin', vol: 0.93, pan: 0.2, room: 0.25, vibrato: 8, scoop: -80, play: { '*': tune(old('inn', 0), { hold: 5 }), B: at(0.8, tune('. . . . . . . . | . . . . B4 D5 G5 . | . . . . . . . . | . . . . C5 . A4 . | . . . . . . . . | . . . . D5 . B4 . | G#4 . B4 . D5 . E5 . | A4 . . . . . . .')) } },
    { inst: 'harmonica', vol: 0.71, pan: -0.05, room: 0.3, scoop: -60, play: { B: tune('E5 . G5 . C6 . G5 . | D5 . . B4 . . . . | C5 . E5 . A5 . E5 . | F5 . . . . . . . | G5 . E5 . C5 . E5 . | D5 . . G5 . . . . | E5 . . . D5 . B4 . | A4 . . . . . . .'), "A''": tune(old('inn', 0), { hold: 5, up: 12, scale: 'A minor', degrees: -2, vel: 0.6 }) } },
    { inst: 'upright', vol: 0.4, room: 0.08, play: { A: tune(old('inn', 1), { hold: 2, vel: 0.62 }), "A'": bass("R . . . 5 . . a'", 'A1'), B: bass("R . 5' . R . 5 a", 'A1'), "A''": bass("R . . R' 5 . . a'", 'A1') } },
    { inst: 'piano', vol: 0.41, pan: 0.4, room: 0.2, play: { B: stab('..x...x.', 'C5', 3, 0.6), "A''": stab('..x...x.', 'A4', 3, 0.6) } },
    { inst: 'drums', vol: 0.4, room: 0.18, play: {
      A: beat({ thud: 'x...o...', shake: 'o.x.o.x.' }), "A'": beat({ thud: 'x...x...', shake: 'oxxoxxox', rim: '..x...x.' }),
      B: beat({ thud: 'x..xx...', tamb: '..x...x.', shake: 'o.oxo.ox' }, { thud: 'x.x.x...', ghost: '..oxo.xx' }), "A''": beat({ thud: 'x..xx...', clap: '..x...x.', shake: 'oxxoxxox' }) } },
  ],
};
