/** La casa Vantorre: instrumentos de salón para melodías que nadie de la casa reconoce. */
import { arp, at, bass, beat, both, once, pad, rise, stab, strum, tune, type Score } from '../arrange';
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
  stepS: 0.36, bar: 8, room: { size: 6, bright: 0.3 }, echoSteps: 3, level: 1.75,
  sections: { A: 'Cadd9 Am7 Fmaj7 Gsus4,G Cmaj7 Am7 Dm7,G7 C' }, form: 'A',
  parts: [{ inst: 'piano', vol: 0.56, room: 0.7, echo: 0.2, play: { A: tune(old('miri', 0), { hold: 8, vel: 0.46 }) } }],
};

/**
 * Amanecer. El tema de Ferralia siempre estuvo en menor. Desde que Rook baja el arma pasa a mayor, y ya no vuelve:
 * `hope` en la plaza, `dawn` en el Astillero, `vow` y `bloom` en la Linterna, y `journey` por los nueve pueblos.
 */
const HOPE = 'A4 . . D5 . . E5 . | . . F#5 . E5 . D5 . | A4 . . . B4 . D5 . | C#5 . . . A4 . . . | A4 . . D5 . . E5 . | . . F#5 . A5 . F#5 . | G5 . . . F#5 . E5 . | D5 . . . . . . .';
const CLIMB = 'D5 . . . G5 . . . | E5 . . . A5 . . . | F#5 . . . D5 . B4 . | A4 . . . . . . . | B4 . . . D5 . G5 . | F#5 . . . E5 . D5 . | E5 . . . . . G5 . | F#5 . . . E5 . . .';
const HOPE_CHORDS = 'D Bm Gadd9 A D Bm Em,A D';
const CLIMB_CHORDS = 'G A Bm F#m G D/F# Em A';
const UNDER = 'F#3 . . . . . E3 . | D3 . . . . . F#3 . | G3 . . . . . B3 . | A3 . . . . . G3 . | F#3 . . . . . A3 . | B3 . . . . . A3 . | G3 . . . A3 . . . | D3 . . . . . . .';

/** La plaza: al principio casi nada, como quien todavía no se anima. Con cada vuelta se suma alguien. */
export const hope: Score = {
  stepS: 0.29, bar: 8, room: { size: 4.4, bright: 0.45 }, echoSteps: 6, level: 1.2,
  sections: { I: 'D D/F# Gadd9 A', A: HOPE_CHORDS, B: CLIMB_CHORDS }, form: "I A A' B A''", loop: 1,
  parts: [
    { inst: 'harp', vol: 0.5, pan: -0.25, room: 0.45, play: { I: rise(0.5, arp('0 . 2 . 4 . 3 .', 'D3', 0.5, 8)), '*': arp('0 . 2 . 4 . 3 .', 'D3', 0.46, 8) } },
    { inst: 'piano', vol: 0.58, room: 0.5, play: { A: tune(HOPE, { hold: 8, vel: 0.56 }), "A'": at(0.8, tune(HOPE, { hold: 8, vel: 0.58 })), "A''": both(tune(HOPE, { hold: 8, vel: 0.64 }), at(0.5, tune(HOPE, { up: 12, hold: 8, vel: 0.6 }))) } },
    { inst: 'cello', vol: 0.44, pan: -0.15, room: 0.5, attack: 0.25, release: 0.6, vibrato: 7, play: { "A'": tune(UNDER, { hold: 8, vel: 0.62 }), "A''": tune(UNDER, { hold: 8, vel: 0.66 }) } },
    { inst: 'violin', vol: 0.48, pan: 0.15, room: 0.55, vibrato: 7, attack: 0.08, play: { B: rise(0.7, tune(CLIMB, { hold: 8, vel: 0.7 })), "A''": tune(HOPE, { up: 12, hold: 8, vel: 0.56 }) } },
    { inst: 'strings', vol: 0.18, room: 0.65, wide: true, attack: 1.2, release: 1.5, play: { "A'": rise(0.4, pad('F#4', 3, 0.62)), B: rise(0.5, pad('A4', 3, 0.74)), "A''": pad('A4', 4, 0.72) } },
    { inst: 'horn', vol: 0.26, pan: 0.3, room: 0.6, attack: 0.3, release: 0.8, play: { B: tune('D4 . . . . . . . | C#4 . . . . . . . | D4 . . . . . . . | C#4 . . . . . . . | B3 . . . . . . . | D4 . . . . . . . | E4 . . . . . . . | C#4 . . . E4 . . .', { hold: 8, vel: 0.56 }) } },
    { inst: 'contra', vol: 0.44, room: 0.3, play: { "A'": bass('R . . . . . . .', 'D2', 0.56), B: bass('R . . . 5 . . .', 'D2', 0.6), "A''": bass('R . . . 5 . . .', 'D2', 0.62) } },
    { inst: 'drums', vol: 0.3, room: 0.6, play: { B: both(once('chimes', 0.3), beat({ thud: 'o.......' })), "A''": beat({ taiko: 'o...-...', triangle: '....-...' }) } },
  ],
};

/** El Astillero: el mismo tema, con todo el mundo trabajando encima. */
export const dawn: Score = {
  stepS: 0.225, bar: 8, room: { size: 3.8, bright: 0.5 }, echoSteps: 6, level: 1.05,
  sections: { A: HOPE_CHORDS, B: CLIMB_CHORDS }, form: "A A' B A''",
  parts: [
    { inst: 'nylon', vol: 0.5, pan: -0.25, room: 0.3, play: { '*': arp('0 . 2 3 4 . 3 2', 'D3', 0.48, 5) } },
    { inst: 'steel', vol: 0.3, pan: 0.3, room: 0.3, play: { "A'": strum('D . . u D . d u', 'A3', { vel: 0.4 }), B: strum('D . . u D . d u', 'A3', { vel: 0.44 }), "A''": strum('D . d u D . d u', 'A3', { vel: 0.48 }) } },
    { inst: 'recorder', vol: 0.4, pan: 0.15, room: 0.4, play: { A: tune(HOPE, { up: 12, hold: 6, vel: 0.54 }), "A''": at(0.8, tune(HOPE, { up: 12, hold: 6, vel: 0.56 })) } },
    { inst: 'accordion', vol: 0.32, pan: -0.3, room: 0.35, play: { "A'": tune(HOPE, { hold: 6, vel: 0.6 }), "A''": pad('A4', 3, 0.5) } },
    { inst: 'violin', vol: 0.5, pan: 0.05, room: 0.45, vibrato: 8, play: { B: tune(CLIMB, { hold: 8, vel: 0.74 }), "A''": tune(HOPE, { up: 12, hold: 8, vel: 0.62 }) } },
    { inst: 'cello', vol: 0.4, pan: -0.1, room: 0.4, attack: 0.1, vibrato: 6, play: { "A'": tune(UNDER, { hold: 8, vel: 0.6 }), "A''": tune(UNDER, { hold: 8, vel: 0.66 }) } },
    { inst: 'brass', vol: 0.2, pan: 0.3, room: 0.5, attack: 0.1, release: 0.4, play: { "A''": stab('x---....x---....', 'A3', 3, 0.56) } },
    { inst: 'choir', vol: 0.18, room: 0.65, attack: 0.8, release: 1.4, play: { B: rise(0.5, pad('D4', 3, 0.66)), "A''": pad('A4', 3, 0.7) } },
    { inst: 'strings', vol: 0.18, room: 0.55, wide: true, attack: 0.8, release: 1.2, play: { B: rise(0.5, pad('A4', 3, 0.7)), "A''": pad('D5', 4, 0.72) } },
    { inst: 'upright', vol: 0.56, room: 0.15, play: { '*': bass("R . . 5' 8 . 5 .", 'D2', 0.64) } },
    { inst: 'drums', vol: 0.36, room: 0.3, play: { A: beat({ thud: 'x...o...', shake: '-.o.-.o.' }), "A'": beat({ thud: 'x..ox...', shake: 'o.o.o.oo' }), B: beat({ thud: 'x..ox.o.', tamb: '..o...o.', shake: 'o.o.o.oo' }), "A''": beat({ taiko: 'x..ox.o.', tamb: '..x...x.', shake: 'oooooooo' }) } },
  ],
};

/** La Linterna de noche. Los acordes de Miri y los del tema de Ferralia son los mismos: estuvieron todo el juego esperando a sonar juntos. */
const MIRI_CHORDS = 'Cadd9 Am Fadd9 G C Am Dm,G C';
const MIRI_B = 'Am Em F C Dm Em F G';
const MIRI_LOW = 'E3 . . . . . D3 . | C3 . . . . . E3 . | A3 . . . . . G3 . | F3 . . . D3 . . . | E3 . . . G3 . . . | A3 . . . . . G3 . | F3 . . . G3 . . . | C3 . . . . . . .';
export const vow: Score = {
  stepS: 0.31, bar: 8, room: { size: 4.6, bright: 0.4 }, echoSteps: 4, level: 1.3,
  sections: { A: MIRI_CHORDS, B: MIRI_B }, form: "A A' B A''",
  parts: [
    { inst: 'piano', vol: 0.5, room: 0.5, play: { A: both(tune(old('miri', 0), { hold: 7, vel: 0.6 }), arp('0 . 2 . 4 . 2 .', 'C3', 0.4, 8)), "A'": arp('0 . 2 . 4 . 3 .', 'C3', 0.44, 8), B: arp('0 . 2 . 4 . 3 .', 'A2', 0.46, 8), "A''": both(tune(old('miri', 0), { hold: 7, vel: 0.6 }), arp('0 . 2 . 4 . 3 .', 'C3', 0.42, 8)) } },
    { inst: 'celesta', vol: 0.3, pan: 0.35, room: 0.65, echo: 0.3, play: { "A'": tune(old('miri', 0), { up: 12, hold: 4, vel: 0.46 }) } },
    { inst: 'cello', vol: 0.48, pan: -0.2, room: 0.5, attack: 0.15, release: 0.5, vibrato: 7, play: { "A'": tune(MIRI_LOW, { hold: 8, vel: 0.64 }), "A''": tune(HOPE, { up: -14, hold: 8, vel: 0.7 }) } },
    { inst: 'english', vol: 0.4, pan: 0.2, room: 0.55, play: { B: tune('A4 . . . C5 . E5 . | D5 . B4 . G4 . . . | A4 . C5 . F5 . . . | E5 . . . . . . . | F5 . . . D5 . F5 . | E5 . . . B4 . G4 . | C5 . . . D5 . E5 . | D5 . . . . . . .', { hold: 8, vel: 0.6 }) } },
    { inst: 'strings', vol: 0.17, room: 0.65, wide: true, attack: 1.2, release: 1.6, play: { B: rise(0.4, pad('E4', 3, 0.64)), "A''": pad('G4', 3, 0.68) } },
    { inst: 'contra', vol: 0.4, room: 0.3, play: { B: bass('R . . . . . . .', 'A1', 0.52), "A''": bass('R . . . . . . .', 'A1', 0.56) } },
  ],
};

/** Lo que nadie cuenta: los dos temas a la vez. */
export const bloom: Score = {
  stepS: 0.3, bar: 8, room: { size: 5, bright: 0.45 }, echoSteps: 4, level: 1.05,
  sections: { A: MIRI_CHORDS, B: MIRI_B }, form: "A B A'",
  parts: [
    { inst: 'violin', vol: 0.5, pan: 0.15, room: 0.55, vibrato: 8, attack: 0.08, play: { A: rise(0.7, tune(old('miri', 0), { hold: 8, vel: 0.68 })), B: tune('A5 . . . G5 . E5 . | D5 . . . G5 . . . | F5 . . . A5 . . . | G5 . . . E5 . . . | F5 . . . A5 . . . | G5 . . . B4 . E5 . | F5 . . . . . A5 . | G5 . . . D5 . . .', { hold: 8, vel: 0.7 }), "A'": tune(old('miri', 0), { up: 12, hold: 8, vel: 0.7 }) } },
    { inst: 'cello', vol: 0.56, pan: -0.18, room: 0.5, attack: 0.12, release: 0.5, vibrato: 8, play: { A: tune(HOPE, { up: -14, hold: 8, vel: 0.72 }), B: tune('A2 . . . C3 . . . | E3 . . . . . B2 . | F3 . . . C3 . . . | E3 . . . G3 . . . | D3 . . . F3 . . . | E3 . . . B2 . . . | F3 . . . A3 . . . | G3 . . . D3 . . .', { hold: 8, vel: 0.66 }), "A'": tune(HOPE, { up: -14, hold: 8, vel: 0.78 }) } },
    { inst: 'harp', vol: 0.5, pan: -0.35, room: 0.5, play: { '*': arp('0 2 3 4 6 4 3 2', 'C3', 0.5, 8) } },
    { inst: 'piano', vol: 0.46, room: 0.4, play: { "A'": both(tune(old('miri', 0), { hold: 8, vel: 0.62 }), arp('0 . 2 . 4 . 2 .', 'C2', 0.46, 8)) } },
    { inst: 'strings', vol: 0.22, room: 0.65, wide: true, attack: 0.9, release: 1.4, play: { A: rise(0.4, pad('G4', 3, 0.74)), B: pad('G4', 3, 0.76), "A'": pad('G4', 4, 0.82) } },
    { inst: 'horn', vol: 0.26, pan: 0.3, room: 0.6, attack: 0.25, release: 0.8, play: { "A'": tune(HOPE, { up: -14, hold: 8, vel: 0.56 }) } },
    { inst: 'choir', vol: 0.18, room: 0.75, attack: 1, release: 1.6, play: { B: rise(0.4, pad('E4', 3, 0.62)), "A'": pad('G4', 3, 0.7) } },
    { inst: 'contra', vol: 0.48, room: 0.3, play: { '*': bass('R . . . 5 . . .', 'A1', 0.62) } },
    { inst: 'drums', vol: 0.4, room: 0.7, play: { A: once('chimes', 0.4), "A'": both(once('splash', 0.36), once('taiko', 0.44), once('taiko', 0.38, 32)) } },
  ],
};

/**
 * Los nueve pueblos, de corrido: cuatro compases para cada uno, con el comienzo de su propia música, y al final el tema entero.
 * Cada pueblo dura `TOWN_S` segundos: story/credits.ts cambia de cuadro con ese pulso.
 */
const JOURNEY_STEP_S = 0.2;
export const TOWN_S = JOURNEY_STEP_S * 8 * 4;
const TOWNS = {
  /** Cogsend: la fiesta. */
  C: 'E5 . G5 . A5 . . . | G5 . E5 . C5 . . . | D5 . E5 . D5 . C5 . | A4 . . . G4 . . .',
  /** El Parador. */
  P: 'A4 . C5 . E5 . D5 C5 | B4 . . G4 . . . . | A4 . C5 . D5 . E5 G5 | E5 . . . . . . .',
  /** Puerto Salvia: el vals, sin apuro. */
  S: 'A4 . C5 . E5 . . D5 | C5 . B4 . A4 . . . | F4 . A4 . C5 . . B4 | A4 . . . G4 . . .',
  /** Nudo: la canción de Elia. */
  N: 'A4 . D5 . E5 . . . | F#5 . . . E5 . D5 . | E5 . C#5 . A4 . . . | D5 . . . . . . .',
  /** Candil. */
  K: 'A4 . . . F#4 . A4 . | B4 . . . D5 . B4 . | G4 . B4 . A4 . E4 . | F#4 . . . . . . .',
  /** Susurro. */
  H: 'D4 . F#4 . A4 . . . | F#4 . . . E4 . . . | C#4 . E4 . A4 . . . | E4 . . . . . . .',
  /** Promedio: la misma nota de siempre, que esta vez va a alguna parte. */
  M: 'D4 . D4 . D4 . D4 . | D4 . F#4 . A4 . . . | G4 . G4 . G4 . A4 . | G4 . A4 . A#4 . C5 .',
  /** Mediodía. */
  D: 'A4 . C5 . F5 . . . | E5 . D5 . . . . . | D5 . . . A#4 . D5 . | C5 . . . . . . .',
  /** La Grada: el canto de la tribuna. */
  G: 'C5 . A4 . F4 . A4 . | C5 . D5 . C5 . . . | A#4 . G4 . E4 . G4 . | A4 . . . C5 . . .',
} as const;
const LAST = 'C5 . . F5 . . G5 . | . . A5 . G5 . F5 . | C5 . . . D5 . F5 . | E5 . . . C5 . . . | C5 . . F5 . . G5 . | . . A5 . C6 . A5 . | A#5 . . . A5 . G5 . | F5 . . . . . . .';
const cry = (id: keyof typeof TOWNS, up = 0, vel = 0.6, hold = 6) => tune(TOWNS[id], { up, vel, hold });
export const journey: Score = {
  stepS: JOURNEY_STEP_S, bar: 8, room: { size: 4.2, bright: 0.5 }, echoSteps: 4, level: 1.05,
  sections: {
    I: 'C G/B Fadd9 G', C: 'C Am G F,C', P: 'F G Am C', S: 'Am Am Dm G,A', N: 'D Bm A D', K: 'D G Em,A D', H: 'D Bm A A', M: 'G D/F# Gm C7', D: 'F Dm Bb C', G: 'F Dm C7 F',
    Z: 'F Dm Bb C F Dm Gm,C F',
  },
  form: "I C P S N K H M D G Z Z'", loop: 10,
  parts: [
    { inst: 'harp', vol: 0.46, pan: -0.3, room: 0.45, play: { '*': arp('0 . 2 3 4 . 3 2', 'D3', 0.46, 6), H: arp('0 . . 2 . . 3 .', 'D3', 0.42, 8) } },
    { inst: 'accordion', vol: 0.34, pan: 0.1, room: 0.35, play: { C: cry('C', 0, 0.62), D: pad('A3', 3, 0.42), Z: pad('A3', 3, 0.46), "Z'": pad('A3', 3, 0.5) } },
    { inst: 'nylon', vol: 0.62, pan: -0.1, room: 0.3, play: { P: cry('P', 0, 0.72), C: arp('0 . 2 . 3 . 2 .', 'C3', 0.4, 5), D: arp('0 2 3 2 4 2 3 2', 'F3', 0.4, 4), G: arp('0 2 3 2 4 2 3 2', 'F3', 0.42, 4) } },
    { inst: 'harmonica', vol: 0.36, pan: 0.2, room: 0.45, play: { S: cry('S', 0, 0.62) } },
    { inst: 'recorder', vol: 0.42, pan: 0.2, room: 0.45, play: { N: cry('N', 12, 0.6), P: cry('P', 12, 0.36), D: cry('D', 12, 0.5) } },
    { inst: 'violin', vol: 0.48, pan: 0.1, room: 0.5, vibrato: 8, attack: 0.06, play: { N: cry('N', 0, 0.66, 8), G: cry('G', 0, 0.66), Z: tune(LAST, { hold: 8, vel: 0.68 }), "Z'": tune(LAST, { hold: 8, vel: 0.72 }) } },
    { inst: 'celesta', vol: 0.42, pan: 0.35, room: 0.6, echo: 0.25, play: { K: cry('K', 12, 0.6), H: cry('H', 24, 0.34) } },
    { inst: 'marimba', vol: 0.5, pan: -0.15, room: 0.4, play: { H: cry('H', 0, 0.66, 4), M: at(0.8, cry('M', 0, 0.6, 2)) } },
    { inst: 'clarinet', vol: 0.4, pan: -0.2, room: 0.4, play: { K: at(0.8, cry('K', 0, 0.56, 8)), M: cry('M', 0, 0.6, 3) } },
    { inst: 'vibes', vol: 0.5, pan: 0.2, room: 0.45, play: { D: cry('D', 0, 0.62) } },
    { inst: 'brass', vol: 0.26, pan: 0.25, room: 0.5, attack: 0.05, release: 0.3, play: { G: cry('G', -12, 0.62), "Z'": tune(LAST, { up: -12, hold: 8, vel: 0.56 }) } },
    { inst: 'cello', vol: 0.42, pan: -0.2, room: 0.45, attack: 0.15, release: 0.4, vibrato: 6, play: { S: tune('A3 . . . . . . . | E3 . . . . . . . | D3 . . . . . . . | B2 . . . C#3 . . .', { hold: 8, vel: 0.56 }), N: tune('D3 . . . F#3 . . . | D3 . . . F#3 . . . | E3 . . . C#3 . . . | D3 . . . . . . .', { hold: 8, vel: 0.6 }), Z: tune('A3 . . . . . G3 . | F3 . . . . . A3 . | D3 . . . . . F3 . | E3 . . . . . G3 . | A3 . . . . . G3 . | F3 . . . . . A3 . | D3 . . . E3 . . . | F3 . . . . . . .', { hold: 8, vel: 0.64 }), "Z'": tune('A3 . . . . . G3 . | F3 . . . . . A3 . | D3 . . . . . F3 . | E3 . . . . . G3 . | A3 . . . . . G3 . | F3 . . . . . A3 . | D3 . . . E3 . . . | F3 . . . . . . .', { hold: 8, vel: 0.68 }) } },
    { inst: 'strings', vol: 0.19, room: 0.6, wide: true, attack: 0.7, release: 1.1, play: { I: rise(0.2, pad('E4', 3, 0.7)), '*': pad('A4', 3, 0.54), Z: pad('A4', 4, 0.74), "Z'": pad('C5', 4, 0.8) } },
    { inst: 'choir', vol: 0.18, room: 0.7, attack: 0.8, release: 1.3, play: { N: pad('A3', 3, 0.5), G: rise(0.4, pad('A4', 3, 0.7)), Z: pad('A4', 3, 0.7), "Z'": pad('C5', 3, 0.76) } },
    { inst: 'upright', vol: 0.56, room: 0.15, play: { '*': bass("R . . 5' 8 . 5 .", 'C2', 0.62), I: bass('R . . . . . . .', 'C2', 0.6), H: bass('R . . . . . . .', 'C2', 0.6) } },
    { inst: 'drums', vol: 0.34, room: 0.35, play: {
      I: once('chimes', 0.4), C: beat({ thud: 'x...o...', tamb: '..o...o.' }), P: beat({ thud: 'x..o..o.', rim: '....o...' }), S: beat({ thud: 'x.......', shake: '..o...o.' }), N: beat({ thud: 'x...o...', wood: '..o..o..' }), K: beat({ triangle: 'o.......', shake: '..-...-.' }),
      H: beat({ thud: 'x.....o.' }), M: beat({ rim: 'o.o.o.o.', thud: 'x...x...' }), D: beat({ thud: 'x..ox...', shake: 'o.ooo.oo' }), G: beat({ taiko: 'x..xx.x.', clap: '....x...', shake: 'o.ooo.oo' }, { taiko: 'x.x.xxxx' }),
      Z: both(once('crash', 0.4), beat({ taiko: 'x..ox...', tamb: '..o...o.' })), "Z'": beat({ taiko: 'x..ox.o.', tamb: '..x...x.', shake: 'oooooooo' }) } },
  ],
};
