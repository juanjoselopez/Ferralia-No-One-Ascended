/** Hojas del mapa: qué biomas comparten cada una y cómo se encuadran en la pantalla. */
import { state } from '../../core/state';
import type { RoomDef } from '../../core/types';
import { type BiomeDef, BIOMES, biomeOf } from '../../data/biomes';

/** Dónde se dibuja, en px. Una hoja más grande se encoge hasta caber; una chica no pasa del tamaño de celda máximo. */
const AREA = { x: 28, y: 66, w: 584, h: 160 } as const;
const CELL = { w: 16, h: 30 } as const;
/** Separación entre salas vecinas. */
const SEAM = { w: 2, h: 3 } as const;

export interface Box { x: number; y: number; w: number; h: number }

export interface Sheet {
  id: string | undefined;
  biomes: readonly BiomeDef[];
  boxOf: (room: RoomDef) => Box;
}

/** Las salas sin lugar en el mapa (escenas, versiones alternativas) tienen ancho cero. */
export const isDrawn = ({ map }: RoomDef): boolean => map[2] > 0;

/** Encuadra la hoja entera, visitada o no: así no se mueve al explorar. */
function fit(biomes: readonly BiomeDef[]): Sheet['boxOf'] {
  const drawn = biomes.flatMap(({ rooms }) => rooms).filter(isDrawn).map(({ map }) => map);
  const left = Math.min(...drawn.map(([x]) => x));
  const top = Math.min(...drawn.map(([, y]) => y));
  const wide = Math.max(...drawn.map(([x, , w]) => x + w)) - left;
  const tall = Math.max(...drawn.map(([, y, , h]) => y + h)) - top;
  const [cellW, cellH] = [Math.min(CELL.w, AREA.w / wide), Math.min(CELL.h, AREA.h / tall)];
  const [x0, y0] = [AREA.x + (AREA.w - wide * cellW) / 2, AREA.y + (AREA.h - tall * cellH) / 2];
  return ({ map: [x, y, w, h] }) => ({
    x: Math.round(x0 + (x - left) * cellW), y: Math.round(y0 + (y - top) * cellH),
    w: Math.round(w * cellW) - SEAM.w, h: Math.round(h * cellH) - SEAM.h,
  });
}

/** Hojas donde ya se pisó alguna sala, más la de ahora, en el orden del viaje. */
export function knownSheets(current: string): Sheet[] {
  const here = biomeOf(current)?.sheet;
  return [...new Set(BIOMES.map(({ sheet }) => sheet))].flatMap((id) => {
    const biomes = BIOMES.filter(({ sheet }) => sheet === id);
    const seen = id === here || biomes.some(({ rooms }) => rooms.some((room) => isDrawn(room) && state.data.visited.includes(room.id)));
    return seen ? [{ id, biomes, boxOf: fit(biomes) }] : [];
  });
}

export const sheetIndex = (sheets: readonly Sheet[], current: string): number => Math.max(0, sheets.findIndex(({ id }) => id === biomeOf(current)?.sheet));
