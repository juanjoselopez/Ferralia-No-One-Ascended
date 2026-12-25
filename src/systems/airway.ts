/**
 * Camino por el aire entre dos puntos de una sala, rodeando muros, techos y compuertas.
 * Lo usa Miri cuando no puede llegar caminando: antes volaba en línea recta y se quedaba pegada bajo las repisas.
 */
import type * as Phaser from 'phaser';
import { TILE } from '../config/display';
import type { GameScene } from '../scenes/game';

export interface Point {
  x: number;
  y: number;
}

/** Filas libres que necesita: Miri mide algo más de dos baldosas. */
const TALL = 3;
/** Margen sobre el techo de la sala, para poder salir por arriba de un muro. */
const SKY = 4;
const STEPS = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]] as const;
const FAR = 0x7fffffff;

/** Baldosas donde cabe de pie, contando compuertas cerradas. */
function openCells(game: GameScene): { free: (column: number, row: number) => boolean; columns: number; rows: number } {
  const { room, barriers } = game;
  const { width: columns, height } = room.def;
  const rows = height + SKY;
  const walls = barriers.filter((barrier) => barrier.active && barrier.body?.enable).map(({ body }) => body as Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody);
  const shut = new Uint8Array(columns * rows);
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const [x, y] = [(column + 0.5) * TILE, (row - SKY + 0.5) * TILE];
      const hard = row >= SKY && (room.isSolid(x, y) || walls.some((body) => x > body.left - 2 && x < body.right + 2 && y > body.top && y < body.bottom));
      if (hard) shut[row * columns + column] = 1;
    }
  }
  return {
    columns, rows,
    free: (column, row) => {
      if (column < 0 || row < 0 || column >= columns || row >= rows) return false;
      for (let i = 0; i < TALL; i++) if (row - i >= 0 && shut[(row - i) * columns + column]) return false;
      return true;
    },
  };
}

/** Puntos por donde pasar, del más cercano al último. Vacío si no hay camino. `x` e `y` son los pies. */
export function airway(game: GameScene, from: Point, to: Point): Point[] {
  const { free, columns, rows } = openCells(game);
  const cell = ({ x, y }: Point): [number, number] => [Math.floor(x / TILE), Math.floor((y - 1) / TILE) + SKY];
  /** La libre más próxima: los pies pueden estar apenas dentro del borde de una repisa. */
  const settle = ([column, row]: [number, number]): [number, number] | undefined => {
    for (const [dx, dy] of [[0, 0], [0, -1], [0, -2], [1, 0], [-1, 0], [1, -1], [-1, -1], [0, 1], [1, -2], [-1, -2]] as const) if (free(column + dx, row + dy)) return [column + dx, row + dy];
    return undefined;
  };
  const start = settle(cell(from));
  const goal = settle(cell(to));
  if (!start || !goal) return [];
  const at = (column: number, row: number) => row * columns + column;
  const cost = new Int32Array(columns * rows).fill(FAR);
  const back = new Int32Array(columns * rows).fill(-1);
  const target = at(...goal);
  // Cubetas por costo: los pasos valen 10 o 14, así que basta con una cola por valor.
  const buckets: number[][] = [];
  const push = (index: number, price: number) => (buckets[price] ??= []).push(index);
  cost[at(...start)] = 0;
  push(at(...start), 0);
  for (let price = 0; price < buckets.length && cost[target] === FAR; price++) {
    for (const index of buckets[price] ?? []) {
      if (cost[index] !== price) continue;
      const [column, row] = [index % columns, Math.floor(index / columns)];
      for (const [dx, dy, step] of STEPS) {
        const [c, r] = [column + dx, row + dy];
        // En diagonal no se corta por las esquinas.
        if (!free(c, r) || (dx && dy && !(free(column + dx, row) && free(column, row + dy)))) continue;
        const next = at(c, r);
        if (price + step >= (cost[next] ?? 0)) continue;
        cost[next] = price + step;
        back[next] = index;
        push(next, price + step);
      }
    }
  }
  if (cost[target] === FAR) return [];
  const trail: [number, number][] = [];
  for (let index = target; index >= 0; index = back[index] ?? -1) trail.unshift([index % columns, Math.floor(index / columns)]);
  return straighten(trail, free).map(([column, row]) => ({ x: (column + 0.5) * TILE, y: (row - SKY + 1) * TILE }));
}

/** Quita los puntos que se pueden saltar yendo derecho. */
function straighten(trail: readonly [number, number][], free: (column: number, row: number) => boolean): [number, number][] {
  const clear = ([ax, ay]: [number, number], [bx, by]: [number, number]) => {
    const steps = Math.max(Math.abs(bx - ax), Math.abs(by - ay)) * 2;
    for (let i = 0; i <= steps; i++) {
      const [x, y] = [ax + ((bx - ax) * i) / steps, ay + ((by - ay) * i) / steps];
      if (!free(Math.floor(x + 0.25), Math.round(y)) || !free(Math.floor(x + 0.75), Math.round(y))) return false;
    }
    return true;
  };
  const out: [number, number][] = [];
  let anchor = trail[0];
  for (let i = 1; anchor && i < trail.length; i++) {
    const next = trail[i + 1];
    const here = trail[i];
    if (!here || (next && clear(anchor, next))) continue;
    out.push(here);
    anchor = here;
  }
  return out;
}
