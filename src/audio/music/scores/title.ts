/**
 * La portada. Un piano solo en un lugar enorme: primero notas sueltas, después una melodía, y recién al final alguien más.
 * No tiene percusión que marque el paso ni un estribillo: crece y se vuelve a apagar.
 */
import { arp, at, both, once, pad, rise, tune, when, type Score } from '../arrange';

/** Notas sueltas, con mucho aire. Es la melodía antes de acordarse de cómo seguía. */
const ALONE = 'A4 . . . . . . . | D5 . . . E5 . . . | A4 . . . . . . . | . . . . F4 . . . | A#4 . . . . . . . | D5 . . . C5 . . . | A4 . . . . . . . | . . . . . . . .';
const LOW = 'D2 . . . . . . . | . . . . . . . . | A#1 . . . . . . . | . . . . . . . . | G1 . . . . . . . | . . . . . . . . | D2 . . . . . . . | . . . . . . . .';
const THEME = 'A4 . . D5 . . E5 . | . . F5 . E5 . D5 . | A4 . . . A#4 . D5 . | C#5 . . . A4 . . . | A4 . . D5 . . E5 . | . . G5 . F5 . C5 . | D5 . . . A#4 . G4 . | A4 . . . . . . .';
const LIFT = 'D5 . . . F5 . . . | E5 . . . G5 . . . | E5 . . . C5 . A4 . | D5 . . . . . . . | A#4 . . . D5 . F5 . | G5 . . . F5 . D5 . | E5 . . . . . C5 . | C#5 . . . E5 . . .';
const FULL = 'A4 . . D5 . . E5 . | . . F5 . E5 . D5 . | A4 . . . A#4 . D5 . | C#5 . . . A4 . . . | A4 . . D5 . . E5 . | . . F5 . A5 . F5 . | G5 . . . F5 . D5 . | C#5 . . . . . . .';

export const title: Score = {
  stepS: 0.34, bar: 8, room: { size: 4.6, bright: 0.32 }, echoSteps: 6, level: 1,
  sections: {
    I: 'Dm Dm Bbmaj7 Bbmaj7 Gm9 Gm9 Dm Dm', A: 'Dm Bbmaj7 Gm9 Asus4,A Dm Fmaj7 Gm7 Asus4', B: 'Bb C6 Am7 Dm Gm9 C7sus4 F A7',
    C: 'Dm Bb Gm9 A Dm Bb Eb A7', Z: 'Dm Dm Bbmaj7 Bbmaj7 Gm9 Gm9 Dm Dm',
  },
  // Al terminar no vuelve al silencio del principio, sino a la primera vez que se oye la melodía.
  form: "I A A' B C Z", loop: 1,
  parts: [
    { inst: 'piano', vol: 0.62, room: 0.6, echo: 0.16, bright: 3800, play: {
      I: both(tune(ALONE, { hold: 12, vel: 0.64 }), tune(LOW, { hold: 14, vel: 0.54 })),
      A: both(tune(THEME, { hold: 8, vel: 0.58 }), arp('0 . 2 . 4 . . .', 'D2', 0.36, 8)),
      "A'": both(tune(THEME, { hold: 8, vel: 0.64 }), arp('0 . 2 . 4 . 3 .', 'D2', 0.42, 8)),
      B: both(rise(0.8, tune(LIFT, { hold: 8, vel: 0.72 })), rise(0.75, arp('0 . 2 . 4 . 5 .', 'A1', 0.5, 8))),
      C: both(tune(FULL, { hold: 8, vel: 0.78 }), at(0.6, tune(FULL, { up: 12, hold: 8, vel: 0.7 })), arp('0 . 2 3 4 . 5 .', 'D2', 0.52, 8)),
      Z: both(tune(ALONE, { hold: 12, vel: 0.58 }), tune(LOW, { hold: 14, vel: 0.48 })) } },
    { inst: 'warm', vol: 0.15, room: 0.6, attack: 2.4, release: 2.6, bright: 1400, play: { A: rise(0.3, pad('D3', 2, 0.55)), "A'": pad('D3', 2, 0.6), B: pad('F3', 3, 0.66), C: pad('D3', 3, 0.7), Z: at(0.7, pad('D3', 2, 0.55)) } },
    { inst: 'cello', vol: 0.42, pan: -0.22, room: 0.6, attack: 0.35, release: 0.7, vibrato: 7, play: {
      "A'": tune('D3 . . . . . . . | A#2 . . . . . D3 . | G2 . . . . . . . | A2 . . . . . . . | D3 . . . . . . . | F3 . . . . . E3 . | D3 . . . . . A#2 . | A2 . . . . . . .', { hold: 8, vel: 0.56 }),
      B: rise(0.7, tune('A#2 . . . . . D3 . | C3 . . . . . E3 . | A3 . . . G3 . E3 . | F3 . . . D3 . . . | G3 . . . . . A#3 . | G3 . . . . . . . | A3 . . . . . F3 . | E3 . . . C#3 . . .', { hold: 8, vel: 0.72 })),
      C: tune('F3 . . . . . E3 . | D3 . . . . . F3 . | D3 . . . G3 . . . | E3 . . . C#3 . . . | F3 . . . . . A3 . | A#3 . . . . . . . | G3 . . . A#3 . . . | A3 . . . G3 . E3 .', { hold: 8, vel: 0.72 }) } },
    { inst: 'strings', vol: 0.17, room: 0.65, wide: true, attack: 1.4, release: 1.8, bright: 2800, play: { B: rise(0.35, pad('A4', 3, 0.72)), C: pad('D5', 4, 0.76) } },
    { inst: 'choir', vol: 0.13, room: 0.75, attack: 1.2, release: 1.8, bright: 2200, play: { B: when('....xxxx', rise(0.5, pad('D4', 2, 0.6))), C: pad('A4', 3, 0.68) } },
    { inst: 'celesta', vol: 0.4, pan: 0.38, room: 0.7, echo: 0.3, play: { "A'": when('.x.x.x.x', tune('. . . . . . A5 . | . . . . . . F5 . | . . . . D5 . . . | . . . . . . E5 . | . . . . . . A5 . | . . . . . . C6 . | . . . . D5 . . . | . . . . . . E5 .', { hold: 4, vel: 0.42 })), Z: tune('. . . . . . . . | . . . . . . A5 . | . . . . . . . . | D5 . . . . . . . | . . . . . . . . | . . . . . . F5 . | . . . . . . . . | E5 . . . . . . .', { hold: 4, vel: 0.4 }) } },
    { inst: 'contra', vol: 0.36, room: 0.4, attack: 0.5, release: 0.9, play: { B: rise(0.6, arp('0 . . . . . . .', 'A1', 0.6, 8)), C: arp('0 . . . . . . .', 'A1', 0.68, 8) } },
    { inst: 'drums', vol: 0.5, room: 0.8, play: { A: once('bowed', 0.3), B: once('bowed', 0.36), C: both(once('taiko', 0.42), once('taiko', 0.34, 32)), Z: once('chimes', 0.18) } },
  ],
};
