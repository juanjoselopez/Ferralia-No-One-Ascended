/** Una sala en miniatura: su suelo, sus techos y sus plataformas salen de los mismos datos con los que se construye. */
import * as Phaser from 'phaser';
import { COLOR } from '../../config/display';
import { state } from '../../core/state';
import type { ExitDef, RoomDef } from '../../core/types';
import { ROOMS } from '../../data/rooms';
import type { Box } from './sheet';
import { isDrawn } from './sheet';

/** Cuánto se oscurece el color del bioma para el aire, y cuánto se aclara para el borde. */
const TONE = { air: 0.36, here: 0.62, edge: 1.35 } as const;
/** Largo de la abertura que une dos salas, en px. */
const GAP = { side: 7, flat: 8 } as const;

export type Side = 'left' | 'right' | 'up' | 'down';

const shade = (color: number, by: number): number => {
  const { r, g, b } = Phaser.Display.Color.IntegerToRGB(color);
  const fix = (channel: number) => Math.min(255, Math.round(channel * by));
  return Phaser.Display.Color.GetColor(fix(r), fix(g), fix(b));
};

/** Por qué lado se sale. Una puerta en medio de la sala que no sube ni baja no abre ningún borde. */
function sideOf({ width }: RoomDef, { rect: [x, , w], by }: ExitDef): Side | undefined {
  if (by === 'up' || by === 'down') return by;
  if (x <= 0) return 'left';
  return x + w >= width ? 'right' : undefined;
}

/** Punto del borde donde está la salida, dentro de la caja. */
function spotOf(room: RoomDef, { rect: [x, y, w, h] }: ExitDef, side: Side | undefined, box: Box): { x: number; y: number } {
  const clamp = (value: number, most: number, half: number) => Math.round(Phaser.Math.Clamp(value, half, most - half));
  const across = clamp(((x + w / 2) / room.width) * box.w, box.w, GAP.flat / 2 + 1);
  // Se sale por el suelo de la abertura, no por su mitad: casi todas llegan hasta el techo.
  const along = clamp(((y + h - 2) / room.height) * box.h, box.h, GAP.side / 2 + 1);
  if (side === 'left' || side === 'right') return { x: box.x + (side === 'left' ? 0 : box.w), y: box.y + along };
  return { x: box.x + across, y: side === 'up' ? box.y : side === 'down' ? box.y + box.h : box.y + along };
}

/** Mitad de la separación entre salas, que pinta cada una desde su lado. */
const SEAM_PX = 2;

/** La otra sala está al lado, justo por donde se sale. Algunas salidas llevan lejos. */
function touches(a: Box, b: Box, side: Side): boolean {
  const gap = { left: a.x - (b.x + b.w), right: b.x - (a.x + a.w), up: a.y - (b.y + b.h), down: b.y - (a.y + a.h) }[side];
  const beside = side === 'left' || side === 'right' ? a.y < b.y + b.h && b.y < a.y + a.h : a.x < b.x + b.w && b.x < a.x + a.w;
  return beside && Math.abs(gap) <= SEAM_PX * 2;
}

export interface Way { x: number; y: number; side: Side | undefined }

/** Dibuja la sala y devuelve las salidas que todavía no se exploraron. */
export function drawRoom(g: Phaser.GameObjects.Graphics, room: RoomDef, color: number, boxOf: (room: RoomDef) => Box, here: boolean): Way[] {
  const box = boxOf(room);
  const air = shade(color, here ? TONE.here : TONE.air);
  const [sx, sy] = [box.w / room.width, box.h / room.height];
  const block = (x: number, y: number, w: number, h: number): void => {
    const [x1, y1] = [Math.max(0, Math.round(x * sx)), Math.max(0, Math.round(y * sy))];
    const [x2, y2] = [Math.min(box.w, Math.round((x + w) * sx)), Math.min(box.h, Math.round((y + h) * sy))];
    if (x2 > x1 && y2 > y1) g.fillRect(box.x + x1, box.y + y1, x2 - x1, y2 - y1);
  };
  g.fillStyle(air).fillRect(box.x, box.y, box.w, box.h);
  g.fillStyle(color);
  for (const rect of room.solids) block(...rect);
  g.fillStyle(air);
  for (const rect of room.carve ?? []) block(...rect);
  g.fillStyle(color);
  for (const [x, y, w] of room.platforms ?? []) g.fillRect(box.x + Math.round(x * sx), box.y + Math.round(y * sy), Math.max(2, Math.round(w * sx)), 1);
  g.lineStyle(1, here ? COLOR.cream : shade(color, TONE.edge)).strokeRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1);

  return room.exits.flatMap((exit): Way[] => {
    const target = ROOMS.get(exit.to);
    if (!target || !isDrawn(target)) return [];
    const side = sideOf(room, exit);
    const spot = spotOf(room, exit, side, box);
    if (!state.data.visited.includes(exit.to)) return [{ ...spot, side }];
    // Lo ya recorrido abre el borde; si la otra sala está pegada, la abertura cruza la separación.
    const out = side && touches(box, boxOf(target), side) ? SEAM_PX : 0;
    g.fillStyle(air);
    if (side === 'left') g.fillRect(box.x - out, spot.y - Math.floor(GAP.side / 2), 1 + out, GAP.side);
    else if (side === 'right') g.fillRect(box.x + box.w - 1, spot.y - Math.floor(GAP.side / 2), 1 + out, GAP.side);
    else if (side === 'up') g.fillRect(spot.x - GAP.flat / 2, box.y - out, GAP.flat, 1 + out);
    else if (side === 'down') g.fillRect(spot.x - GAP.flat / 2, box.y + box.h - 1, GAP.flat, 1 + out);
    return [];
  });
}
