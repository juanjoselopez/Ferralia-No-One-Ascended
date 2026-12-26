/**
 * Nada flota: por cada plataforma o bloque suelto decide qué lo sostiene y con qué dibujo.
 * Es solo decorado: va detrás de las baldosas y no choca con nadie. `tests/afloat.mjs` comprueba que no quede nada en el aire.
 */
import type { RoomDef, Theme, TileStrip } from '../core/types';

/** Orden de las columnas en la hoja: ver tools/art/supports.py. */
const PARTS = ['post', 'head', 'foot', 'hang', 'anchor', 'clasp', 'wallLeftHigh', 'wallLeftLow', 'wallRightHigh', 'wallRightLow', 'pillarLeft', 'pillarRight', 'capLeft', 'capRight', 'baseLeft', 'baseRight', 'tip'] as const;
type Part = (typeof PARTS)[number];
type Solid = (column: number, row: number) => boolean;
type Put = (column: number, row: number, part: Part) => void;

/** Aquí las plataformas son ramas: salen de un tronco que cruza toda la sala. */
const ROOTED: ReadonlySet<Theme> = new Set<Theme>(['woods', 'marsh']);
/** Más alto que esto, un poste solo no convence: va un pilar. */
const TALL = 11;
/** Colgar cansa más la vista que apoyar: entre dos largos parecidos, gana el poste. */
const HANG_BIAS = 1.25;
const WIDE = 10;

interface Block {
  readonly left: number;
  readonly right: number;
  /** Por columna, la primera y la última fila maciza. */
  readonly top: ReadonlyMap<number, number>;
  readonly bottom: ReadonlyMap<number, number>;
}

/** Bloques macizos que no tocan ningún borde de la sala. */
function looseBlocks({ width, height }: RoomDef, solid: Solid): Block[] {
  const seen = new Set<number>();
  const blocks: Block[] = [];
  for (let start = 0; start < width * height; start++) {
    if (seen.has(start) || !solid(start % width, Math.floor(start / width))) continue;
    const cells: number[] = [];
    const queue = [start];
    let held = false;
    seen.add(start);
    while (queue.length) {
      const cell = queue.pop() ?? 0;
      const [column, row] = [cell % width, Math.floor(cell / width)];
      cells.push(cell);
      if (!column || !row || column === width - 1 || row === height - 1) held = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
        const [c, r] = [column + dx, row + dy];
        const next = r * width + c;
        if (c < 0 || r < 0 || c >= width || r >= height || seen.has(next) || !solid(c, r)) continue;
        seen.add(next);
        queue.push(next);
      }
    }
    if (held) continue;
    const top = new Map<number, number>();
    const bottom = new Map<number, number>();
    for (const cell of cells) {
      const [column, row] = [cell % width, Math.floor(cell / width)];
      top.set(column, Math.min(top.get(column) ?? row, row));
      bottom.set(column, Math.max(bottom.get(column) ?? row, row));
    }
    blocks.push({ left: Math.min(...top.keys()), right: Math.max(...top.keys()), top, bottom });
  }
  return blocks;
}

/** Hay algo firme al lado de esa punta: un cable puede atarse ahí. */
export const moored = (solid: Solid, x: number, y: number): boolean => [-1, 0].some((dx) => solid(Math.round(x) + dx, Math.floor(y)));

/** Una casilla por baldosa, con la parte que le toca o -1. */
export function supportGrid(def: RoomDef, solid: Solid): number[][] {
  const { width, height, theme, platforms = [], brittle = [], lanterns = [] } = def;
  const grid = Array.from({ length: height }, () => Array<number>(width).fill(-1));
  const strips: readonly TileStrip[] = [...platforms, ...brittle];
  const ledges = new Set(strips.flatMap(([x, y, w]) => Array.from({ length: w }, (_, i) => `${x + i},${y}`)));
  const rests: Solid = (column, row) => solid(column, row) || ledges.has(`${column},${row}`);
  const put: Put = (column, row, part) => {
    const line = grid[row];
    if (line && column >= 0 && column < width && line[column] === -1 && !solid(column, row)) line[column] = PARTS.indexOf(part);
  };
  /** Primera fila firme hacia abajo; el borde de la sala también sostiene: lo que sigue no se ve. */
  const below = (column: number, row: number): number => {
    let r = row + 1;
    while (r < height && !rests(column, r)) r++;
    return r;
  };
  /** Primera fila firme hacia arriba, o nada si arriba hay cielo. */
  const above = (column: number, row: number): number | undefined => {
    let r = row - 1;
    while (r >= 0 && !rests(column, r)) r--;
    return r < 0 ? undefined : r;
  };
  const post = (column: number, from: number, head: Part): void => {
    const floor = below(column, from);
    put(column, from, head);
    for (let r = from + 1; r < floor; r++) put(column, r, r === floor - 1 && floor < height ? 'foot' : 'post');
  };
  /** `from` es la primera fila del pilar: la de la plataforma misma, o la que sigue a un bloque. */
  const pillar = (column: number, from: number): void => {
    const floor = Math.max(below(column, from), below(column + 1, from));
    for (let r = from; r < floor; r++) {
      const [left, right]: [Part, Part] = r === from ? ['capLeft', 'capRight'] : r === floor - 1 && floor < height ? ['baseLeft', 'baseRight'] : ['pillarLeft', 'pillarRight'];
      put(column, r, left);
      put(column + 1, r, right);
    }
  };
  const chain = (column: number, ceiling: number, row: number): void => {
    for (let r = ceiling + 1; r < row; r++) put(column, r, r === row - 1 ? 'clasp' : r === ceiling + 1 ? 'anchor' : 'hang');
  };
  const trunk = (column: number, row: number): void => {
    for (const [side, part] of [[0, 'pillarLeft'], [1, 'pillarRight']] as const) {
      for (let r = row; r < height && !solid(column + side, r); r++) put(column + side, r, solid(column + side, r + 1) ? (side ? 'baseRight' : 'baseLeft') : part);
      for (let r = row - 1; r >= 0 && !solid(column + side, r); r--) put(column + side, r, part);
    }
  };

  /** Colgada o apoyada, lo que quede más corto. */
  const carry = (columns: readonly number[], row: number): void => {
    const stand = Math.max(...columns.map((column) => below(column, row) - row));
    const roofs = columns.map((column) => above(column, row));
    const hang = roofs.some((roof) => roof === undefined) ? Infinity : Math.max(...roofs.map((roof) => row - (roof ?? 0)));
    if (hang * HANG_BIAS < stand) return columns.forEach((column, i) => chain(column, roofs[i] ?? 0, row));
    if (stand > TALL && columns.length > 1) {
      const middle = Math.floor(((columns[0] ?? 0) + (columns[columns.length - 1] ?? 0)) / 2);
      return pillar(middle, row);
    }
    columns.forEach((column) => post(column, row, 'head'));
  };

  for (const [x, y, w] of strips) {
    const [left, right] = [solid(x - 1, y), solid(x + w, y)];
    // Si lo de al lado es un bloque del mismo grosor, la plataforma lo continúa: no hay pared donde clavar una escuadra.
    if (left && solid(x - 1, y + 1)) {
      put(x, y, 'wallLeftHigh');
      put(x, y + 1, 'wallLeftLow');
    }
    if (right && solid(x + w, y + 1)) {
      put(x + w - 1, y, 'wallRightHigh');
      put(x + w - 1, y + 1, 'wallRightLow');
    }
    if (left && right) continue;
    if (left || right) {
      if (w > WIDE) carry([left ? x + w - 2 : x + 1], y);
    } else if (ROOTED.has(theme)) trunk(x + Math.floor(w / 2) - 1, y);
    else carry(w < 4 ? [x + Math.floor((w - 1) / 2)] : w < 6 ? [x, x + w - 1] : [x + 1, x + w - 2], y);
  }

  for (const { left, right, top, bottom } of looseBlocks(def, solid)) {
    const w = right - left + 1;
    const columns = w >= WIDE ? [left + 1, right - 2] : [left + Math.max(0, Math.floor(w / 2) - 1)];
    const stand = Math.max(...columns.map((column) => below(column, bottom.get(column) ?? 0) - (bottom.get(column) ?? 0)));
    const ends = [left, right];
    const roofs = ends.map((column) => above(column, top.get(column) ?? 0));
    const hang = roofs.some((roof) => roof === undefined) ? Infinity : Math.max(...ends.map((column, i) => (top.get(column) ?? 0) - (roofs[i] ?? 0)));
    if (hang * HANG_BIAS < stand) ends.forEach((column, i) => chain(column, roofs[i] ?? 0, top.get(column) ?? 0));
    else columns.forEach((column) => (w > 1 ? pillar(column, (bottom.get(column) ?? 0) + 1) : post(column, bottom.get(column) ?? 0, 'post')));
  }

  // Una guirnalda se ata a la pared; si no hay pared, a un poste.
  for (const [x1, x2, y] of lanterns) for (const x of [x1, x2]) if (!moored(solid, x, y)) post(Math.floor(x), Math.floor(y), 'tip');
  return grid;
}
