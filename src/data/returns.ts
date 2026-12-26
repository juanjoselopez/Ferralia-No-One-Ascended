/** Seis cosas con etiqueta de El Saldo, y a qué lugar vuelve cada una cuando se cierra la cuenta. */
export interface ReturnDef {
  n: 1 | 2 | 3 | 4 | 5 | 6;
  room: string;
  x: number;
  y: number;
  frame: string;
}

export const RETURNS: readonly ReturnDef[] = [
  { n: 1, room: 'plaza', x: 36.6, y: 19, frame: 'prop/back/rocker' },
  { n: 2, room: 's_stairs', x: 11.9, y: 14, frame: 'prop/back/door' },
  { n: 3, room: 'g_inn', x: 43.4, y: 22, frame: 'prop/back/sign' },
  { n: 4, room: 'n_square', x: 38.4, y: 22, frame: 'prop/back/wheel' },
  { n: 5, room: 'e_pier', x: 26.4, y: 19, frame: 'prop/back/music' },
  { n: 6, room: 's_square', x: 50.6, y: 22, frame: 'prop/back/drum' },
];
