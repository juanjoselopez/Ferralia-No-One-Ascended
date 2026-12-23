/** Resolución interna y capas de dibujo. */
export const VIEW_W = 640;
export const VIEW_H = 360;
export const TILE = 16;

/** Orden de profundidad: a mayor número, más cerca de la cámara. */
export const DEPTH = {
  backdrop: -100,
  prop: -20,
  tiles: 0,
  item: 5,
  npc: 10,
  enemy: 20,
  miri: 28,
  player: 30,
  front: 40,
  fx: 50,
  light: 60,
} as const;

export const COLOR = {
  ink: 0x1a1228,
  panel: 0x1e1630,
  cream: 0xf2d7b0,
  gold: 0xd8a03c,
  teal: 0x4fc7b4,
  rust: 0xc4622d,
  red: 0xe8505a,
  grey: 0x8a8098,
  white: 0xffffff,
} as const;
