/** La casa Vantorre: instrumentos de salón para melodías que nadie de la casa reconoce. */
import { arp, at, bass, beat, both, pad, rise, stab, tune, type Score } from '../arrange';
import { old } from './old';

/** El funicular: la fiesta de Cogsend, que se va quedando abajo. */
export const funicular: Score = {
  stepS: 0.19, bar: 6, room: { size: 5, bright: 0.4 }, echoSteps: 3, level: 1.1,
  sections: { A: 'Am C G Am F Dm C G Am F C F G C C/E,E Am' },
  form: "A A'",
  parts: [
    { inst: 'musicbox', vol: 0.5, pan: 0.2, room: 0.6, echo: 0.3, play: { A: tune(old('festival', 0), { up: 12, hold: 5, vel: 0.46 }) } },
    { inst: 'accordion', vol: 0.3, pan: -0.2, room: 0.7, play: { "A'": tune(old('festival', 0), { hold: 5, vel: 0.5 }) } },
    { inst: 'nylon', vol: 0.44, pan: -0.3, room: 0.4, play: { '*': arp('0 . 2 . 3 .', 'A2', 0.42, 6) } },
    { inst: 'strings', vol: 0.14, room: 0.7, wide: true, attack: 1.4, release: 1.8, play: { '*': rise(0.4, pad('E4', 3, 0.6)) } },
    { inst: 'contra', vol: 0.4, room: 0.4, play: { '*': bass('R . . . . .', 'A1', 0.54) } },
  ],
};

/** El Vestíbulo: un vals que cada tanto se detiene a esperar a alguien. */
export const waltz: Score = {
  stepS: 0.2, bar: 6, room: { size: 6, bright: 0.45 }, echoSteps: 3, level: 1.1,
  sections: { A: 'Dm C Dm Dm C Bb A A7 Dm A7 Bb Gm F A7 Dm Dm' },
  form: "A A'",
  parts: [
    { inst: 'harpsi', vol: 0.4, pan: 0.15, room: 0.5, play: { A: tune(old('waltz', 0), { hold: 4, vel: 0.56 }) } },
    { inst: 'violin', vol: 0.42, pan: 0.1, room: 0.6, vibrato: 8, play: { "A'": tune(old('waltz', 0), { hold: 5, vel: 0.62 }) } },
    { inst: 'pizz', vol: 0.4, pan: -0.25, room: 0.4, play: { '*': arp('. . 2 . 3 .', 'D3', 0.42, 2) } },
    { inst: 'cello', vol: 0.4, room: 0.5, play: { '*': bass('R . . . . .', 'D2', 0.56) } },
    { inst: 'celesta', vol: 0.26, pan: 0.4, room: 0.7, echo: 0.3, play: { "A'": arp('4 . . . . .', 'D4', 0.36, 5) } },
  ],
};

/** Un ala: la primera fábrica y la segunda, con otra ropa. */
const wing = (stepS: number, first: Parameters<typeof old>[0], second: Parameters<typeof old>[0], chords: readonly [string, string], [lead, reply]: readonly [Score['parts'][number]['inst'], Score['parts'][number]['inst']], comp: Score['parts'][number]['inst'], low: readonly [string, string]): Score => ({
  stepS, bar: 8, room: { size: 4, bright: 0.45 }, echoSteps: 3, level: 1.05,
  sections: { A: chords[0], B: chords[1] },
  form: "A A' B B'",
  parts: [
    { inst: lead, vol: 0.46, pan: 0.12, room: 0.4, attack: 0.03, play: { A: tune(old(first, 0), { hold: 4, vel: 0.6 }), B: tune(old(second, 0), { hold: 4, vel: 0.6 }) } },
    { inst: reply, vol: 0.44, pan: -0.1, room: 0.45, attack: 0.05, vibrato: 7, play: { "A'": tune(old(first, 0), { hold: 5, vel: 0.62 }), "B'": tune(old(second, 0), { hold: 5, vel: 0.64 }) } },
    { inst: comp, vol: 0.4, pan: -0.3, room: 0.35, play: { '*': arp('0 . 2 . 3 . 2 .', low[0], 0.44, 4), "B'": arp('0 2 3 2 4 2 3 2', low[0], 0.4, 3) } },
    { inst: 'strings', vol: 0.15, room: 0.55, wide: true, attack: 0.9, release: 1.2, play: { "A'": pad('A4', 3, 0.56), "B'": rise(0.6, pad('A4', 4, 0.68)) } },
    { inst: 'contra', vol: 0.46, room: 0.25, play: { '*': bass('R . . . 5 . . .', low[1], 0.6) } },
    { inst: 'drums', vol: 0.26, room: 0.35, play: { "A'": beat({ rim: '....o...' }), B: beat({ thud: 'x.......', rim: '....o..o' }), "B'": beat({ thud: 'x...o...', rim: '..o...oo' }) } },
  ],
});

/** Bombas y Aserradero. */
export const garden = wing(0.19, 'sluice', 'mill', ['Dm7 Dm7 Bbmaj7 C6 Dm7 Dm7 Bbmaj7 C6', 'Em Em Am B7 Em Em Am B7'], ['harp', 'flute'], 'nylon', ['D3', 'D2']);
/** Cantera y Refinería. */
export const library = wing(0.27, 'quarry', 'tar', ['Dm9 Cadd9 Bbmaj7 A7 Dm9 C6 Gm7 A7', 'Dm7 Bbmaj7/D C6 Bbmaj7,A7sus4 Dm7 Bbmaj7/D C6 Bbmaj7,A7'], ['clarinet', 'cello'], 'piano', ['D3', 'D2']);
/** Crisol y Verdín. */
export const kitchen = wing(0.16, 'forge', 'lab', ['Em Em C D Em Em C D', 'Cm Cm Cm Eb Ab G Fm G7'], ['marimba', 'bassoon'], 'pizz', ['C3', 'C2']);
/** Central y Astillero. */
export const salon = wing(0.17, 'grid', 'flag', ['Cm Cm Ab Ab Fm Fm G G', 'F C Bb F Dm C Bb,C Dm'], ['harpsi', 'violin'], 'clavi', ['C3', 'C2']);

/** El cuarto cerrado: casi nada. */
export const nursery: Score = {
  stepS: 0.5, bar: 8, room: { size: 7, bright: 0.25 }, echoSteps: 3, level: 1.3,
  sections: { A: 'Am Am F F Dm Dm E E' }, form: 'A',
  parts: [
    { inst: 'musicbox', vol: 0.3, pan: 0.2, room: 0.8, echo: 0.4, play: { A: tune(old('nursery', 0), { hold: 8, vel: 0.36 }) } },
    { inst: 'halo', vol: 0.1, room: 0.9, wide: true, attack: 3, release: 3, play: { A: pad('A3', 2, 0.44) } },
  ],
};

/** El Ala del Senescal: pasos medidos. */
export const senate: Score = {
  stepS: 0.24, bar: 8, room: { size: 4.6, bright: 0.35 }, echoSteps: 3, level: 1.05,
  sections: { A: 'Cm Cm Ab G Cm Fm G7 Cm', B: 'Ab Eb Fm Cm Ab Fm D7 G7' }, form: "A A' B",
  parts: [
    { inst: 'harpsi', vol: 0.36, pan: 0.15, room: 0.4, play: { '*': arp('0 . 2 . 3 . 2 .', 'C3', 0.46, 3) } },
    { inst: 'bassoon', vol: 0.5, room: 0.4, play: { A: tune(old('senate', 0), { up: -12, hold: 6, vel: 0.62 }) } },
    { inst: 'english', vol: 0.46, pan: -0.1, room: 0.5, vibrato: 7, play: { "A'": tune(old('senate', 0), { hold: 6, vel: 0.62 }) } },
    { inst: 'strings', vol: 0.16, room: 0.55, wide: true, attack: 0.9, play: { "A'": pad('G4', 3, 0.56), B: rise(0.5, pad('C5', 4, 0.7)) } },
    { inst: 'contra', vol: 0.5, room: 0.3, play: { '*': bass('R . . . 5 . . .', 'C2', 0.62) } },
    { inst: 'drums', vol: 0.24, room: 0.4, play: { '*': beat({ rim: 'o...o...' }) } },
  ],
};

/** Los guardianes. */
export const guardian: Score = {
  stepS: 0.12, bar: 8, room: { size: 2.4, bright: 0.5 }, echoSteps: 3, level: 1.15,
  sections: { A: 'Am Am F E Am Dm E E7', B: 'F C Dm Am Dm Am E E7' }, form: "A A' B B'",
  parts: [
    { inst: 'harpsi', vol: 0.4, pan: 0.2, room: 0.2, play: { '*': arp('0 2 3 2 4 2 3 2', 'A2', 0.56, 2) } },
    { inst: 'violin', vol: 0.5, pan: 0.05, room: 0.3, vibrato: 9, play: { A: tune(old('guardian', 0), { hold: 4, vel: 0.72 }), B: tune(old('guardian', 0), { hold: 6, vel: 0.76, from: 8 }) } },
    { inst: 'horn', vol: 0.46, pan: -0.15, room: 0.4, play: { "A'": tune(old('guardian', 0), { up: -12, hold: 5, vel: 0.74 }), "B'": tune(old('guardian', 0), { up: -12, hold: 6, vel: 0.78, from: 8 }) } },
    { inst: 'strings', vol: 0.2, room: 0.35, wide: true, attack: 0.05, play: { '*': stab('X..x..x.', 'A3', 3, 0.7), "B'": rise(0.6, pad('A4', 4, 0.76)) } },
    { inst: 'contra', vol: 0.6, room: 0.15, play: { '*': bass("R . R . 5 . R' .", 'A1', 0.76) } },
    { inst: 'timpani', vol: 0.34, room: 0.4, play: { "A'": bass('R . . . . . R .', 'A2', 0.6), "B'": bass('R . . R . . R .', 'A2', 0.66) } },
    { inst: 'drums', vol: 0.46, room: 0.25, play: { '*': beat({ kick: 'x...x...', snare: '....x..o' }), "B'": beat({ taiko: 'x..x..x.', snare: '....x..x' }) } },
  ],
};

/** Varro: el tema de los Tasadores, contado por quien lo inventó. */
export const varro: Score = {
  stepS: 0.115, bar: 8, room: { size: 2.2, bright: 0.45 }, echoSteps: 3, level: 1.1,
  sections: { A: 'Fm Fm Db C Fm Ab Bbm C', B: 'Db Eb Fm Fm Bbm Db C C7' }, form: "A A' B A'",
  parts: [
    { inst: 'harpsi', vol: 0.44, pan: 0.15, room: 0.25, play: { '*': arp('0 2 . 3 2 . 3 .', 'F3', 0.56, 2) } },
    { inst: 'bassoon', vol: 0.54, pan: -0.1, room: 0.25, play: { A: tune(old('mask', 0), { up: -12, hold: 4, vel: 0.74 }) } },
    { inst: 'trombone', vol: 0.4, room: 0.35, play: { "A'": tune(old('mask', 0), { up: -12, hold: 5, vel: 0.74 }) } },
    { inst: 'violin', vol: 0.48, pan: 0.1, room: 0.35, vibrato: 10, play: { B: tune(old('mask', 0), { hold: 6, vel: 0.78, from: 8 }) } },
    { inst: 'strings', vol: 0.18, room: 0.35, wide: true, attack: 0.05, play: { "A'": stab('x.o.x.o.', 'F3', 3, 0.66), B: rise(0.55, pad('F4', 4, 0.74)) } },
    { inst: 'upright', vol: 0.6, room: 0.12, play: { '*': bass('R . 5 . R . 5 .', 'F1', 0.76) } },
    { inst: 'drums', vol: 0.44, room: 0.25, play: { '*': beat({ rim: 'x.x.x.xx', kick: 'x...x...' }), B: beat({ taiko: 'x..x..x.', rim: '..o...oo' }) } },
  ],
};

/** MERIDIAN: una máquina perfecta. No se equivoca, y no respira. */
export const meridian: Score = {
  stepS: 0.13, bar: 8, room: { size: 3.4, bright: 0.65 }, echoSteps: 3, level: 1.05,
  sections: { A: 'Em Em C C Am Am B B7' }, form: "A A' A''",
  parts: [
    { inst: 'glock', vol: 0.3, pan: 0.25, room: 0.35, play: { '*': tune(old('meridian', 0), { up: 12, hold: 1, vel: 0.5 }) } },
    { inst: 'clavi', vol: 0.4, pan: -0.25, room: 0.15, play: { '*': tune(old('meridian', 0), { hold: 1, vel: 0.6 }) } },
    { inst: 'brass', vol: 0.36, room: 0.4, play: { "A'": stab('X-------', 'E3', 3, 0.7), "A''": stab('X---x---', 'E3', 4, 0.74) } },
    { inst: 'strings', vol: 0.18, room: 0.45, wide: true, attack: 0.3, play: { "A''": rise(0.5, pad('B4', 4, 0.76)) } },
    { inst: 'contra', vol: 0.6, room: 0.15, play: { '*': bass("R . R . R . R' .", 'E1', 0.76) } },
    { inst: 'drums', vol: 0.44, room: 0.2, play: { '*': beat({ kick: 'x...x...', hat: 'o.o.o.o.' }), "A''": beat({ kick: 'x.x.x.x.', snare: '....x...' }) } },
  ],
};

/** La duda: encima de la máquina entra la caja de música de la escuela, entera. */
export const doubt: Score = {
  stepS: 0.17, bar: 6, room: { size: 3.2, bright: 0.6 }, echoSteps: 3, level: 1.15,
  sections: { A: 'C F C G Am F Dm G', B: 'F C G Am F Em Dm G' }, form: "A A' B B'",
  parts: [
    { inst: 'musicbox', vol: 0.56, pan: 0.15, room: 0.4, echo: 0.25, play: { '*': tune(old('recess', 0), { hold: 4, vel: 0.6 }), B: tune(old('recess', 0), { hold: 4, vel: 0.62, from: 8 }), "B'": tune(old('recess', 0), { hold: 4, vel: 0.62, from: 8 }) } },
    { inst: 'clavi', vol: 0.34, pan: -0.3, room: 0.15, play: { '*': arp('0 2 3 4 3 2', 'C3', 0.5, 1) } },
    { inst: 'violin', vol: 0.48, room: 0.4, vibrato: 9, play: { "A'": tune(old('recess', 0), { up: 12, hold: 5, vel: 0.66 }), "B'": tune(old('recess', 0), { up: 12, hold: 5, vel: 0.72, from: 8 }) } },
    { inst: 'choir', vol: 0.2, room: 0.6, wide: true, attack: 0.5, play: { "A'": pad('G4', 3, 0.6), "B'": rise(0.6, pad('C5', 4, 0.78)) } },
    { inst: 'contra', vol: 0.56, room: 0.2, play: { '*': bass('R . R 5 . R', 'C2', 0.72) } },
    { inst: 'drums', vol: 0.42, room: 0.25, play: { '*': beat({ kick: 'x..x..', snare: '...x..' }), "B'": beat({ taiko: 'x..x.x', snare: '...x..' }) } },
  ],
};

/** Óxido: la Linterna, con una sola voz. */
export const rust: Score = {
  stepS: 0.36, bar: 8, room: { size: 6, bright: 0.3 }, echoSteps: 3, level: 1.4,
  sections: { A: 'Cadd9 Am7 Fmaj7 Gsus4,G Cmaj7 Am7 Dm7,G7 C' }, form: 'A',
  parts: [{ inst: 'piano', vol: 0.56, room: 0.7, echo: 0.2, play: { A: tune(old('miri', 0), { hold: 8, vel: 0.46 }) } }],
};

/** Amanecer: el tema de Ferralia, completo, y tocado entre todos. */
const THEME = 'A4 . . D5 . . E5 . | . . F5 . E5 . D5 . | A4 . . . A#4 . D5 . | C#5 . . . A4 . . . | A4 . . D5 . . E5 . | . . F5 . A5 . F5 . | G5 . . . F5 . D5 . | D5 . . . . . . .';
const LIFT = 'D5 . . . F5 . . . | E5 . . . G5 . . . | E5 . . . C5 . A4 . | D5 . . . . . . . | A#4 . . . D5 . F5 . | G5 . . . F5 . D5 . | E5 . . . . . C5 . | C#5 . . . E5 . . .';
export const dawn: Score = {
  stepS: 0.27, bar: 8, room: { size: 4.6, bright: 0.45 }, echoSteps: 6, level: 1.05,
  sections: { A: 'Dm Bb Gm9 A Dm Bb C Dm', B: 'Bb C6 Am7 Dm Gm9 C7sus4 F A7' }, form: "A A' B A''",
  parts: [
    { inst: 'nylon', vol: 0.5, pan: -0.25, room: 0.35, play: { '*': arp('0 . 2 . 3 . 2 .', 'D3', 0.46, 6) } },
    { inst: 'piano', vol: 0.56, room: 0.5, play: { A: tune(THEME, { hold: 8, vel: 0.6 }), "A''": both(tune(THEME, { hold: 8, vel: 0.62 }), at(0.5, tune(THEME, { up: 12, hold: 8, vel: 0.6 }))) } },
    { inst: 'recorder', vol: 0.4, pan: 0.2, room: 0.45, play: { "A'": tune(THEME, { up: 12, hold: 6, vel: 0.54 }) } },
    { inst: 'violin', vol: 0.46, pan: 0.05, room: 0.5, vibrato: 8, play: { B: tune(LIFT, { hold: 8, vel: 0.72 }), "A''": tune(THEME, { up: 12, hold: 8, vel: 0.6 }) } },
    { inst: 'accordion', vol: 0.24, pan: -0.35, room: 0.4, play: { "A'": pad('A3', 3, 0.5), "A''": pad('A3', 3, 0.56) } },
    { inst: 'choir', vol: 0.18, room: 0.7, attack: 1, release: 1.6, play: { B: rise(0.5, pad('D4', 3, 0.66)), "A''": pad('A4', 3, 0.7) } },
    { inst: 'strings', vol: 0.18, room: 0.6, wide: true, attack: 1, release: 1.4, play: { B: rise(0.4, pad('A4', 3, 0.7)), "A''": pad('D5', 4, 0.72) } },
    { inst: 'contra', vol: 0.46, room: 0.3, play: { '*': bass('R . . . 5 . . .', 'D2', 0.6) } },
    { inst: 'drums', vol: 0.32, room: 0.4, play: { "A'": beat({ thud: 'x...o...' }), B: beat({ thud: 'x...x...', rim: '..o...o.' }), "A''": beat({ taiko: 'x...o...', rim: '..o...oo' }) } },
  ],
};
