/**
 * Carteles: adónde lleva cada lado. Hay dos formas de tener uno:
 * 1. Solo: toda salida a pie que cruza a otra zona recibe el suyo, con el nombre de esa zona (`borderSigns`). Una sala nueva no necesita nada.
 * 2. A mano, en `SIGNS`: para los cruces dentro de una zona, o donde conviene decir algo más preciso que el nombre de la zona.
 * El dibujo sale de las direcciones que tenga, así que la flecha nunca contradice al texto.
 */
import type { ExitDef, RoomDef } from '../core/types';
import type { TextKey } from '../i18n';
import { biomeOf } from './biomes';

export type Way = 'up' | 'left' | 'right' | 'down';

/** El centro y la base en baldosas, y qué hay en cada dirección. */
export type SignDef = { x: number; y: number } & Partial<Record<Way, TextKey>>;

const PLAZA: SignDef = { x: 92.6, y: 17, left: 'room.well', right: 'room.roofs' };

export const SIGNS: Readonly<Record<string, readonly SignDef[]>> = {
  plaza: [PLAZA],
  // Las plazas falsas copian hasta los carteles.
  fa_plaza: [PLAZA],
  fb_plaza: [PLAZA],
  u_climb: [{ x: 10.5, y: 40, up: 'biome.cogsend', left: 'room.lantern' }],
  g_door: [{ x: 47, y: 19, left: 'room.g_flats', right: 'room.lantern' }],
  g_flats: [{ x: 83, y: 19, left: 'room.g_inn', right: 'room.g_door' }],
  g_inn: [{ x: 21, y: 22, up: 'biome.mirrors', left: 'room.g_dunes', right: 'room.g_flats' }],
  g_dunes: [{ x: 112, y: 24, left: 'room.g_tracks', right: 'room.g_inn' }],
  g_shrine: [{ x: 50, y: 15, right: 'room.g_inn' }],
  g_rim: [{ x: 9, y: 19, left: 'room.g_inn', right: 'room.g_field' }],
  f_gate: [{ x: 8, y: 19, left: 'room.g_gate', right: 'room.f_yard' }],
  r_lock: [{ x: 34, y: 10, right: 'room.r_shoal', down: 'biome.undercity' }],
  r_shoal: [{ x: 9, y: 15, left: 'room.r_lock', right: 'room.r_boats' }],
  s_quay: [{ x: 6, y: 22, left: 'biome.river', right: 'room.s_square' }],
  w_glass: [{ x: 46.6, y: 22, left: 'room.w_intake', right: 'room.w_levels' }],
  d_gate: [{ x: 26, y: 22, left: 'biome.gallery', right: 'room.d_street' }],
  l_landing: [{ x: 18, y: 19, left: 'biome.salvia', right: 'room.l_stumps' }],
  n_homes: [{ x: 36, y: 12, right: 'biome.woods', down: 'room.n_square' }],
  m_gate: [{ x: 6, y: 19, left: 'biome.knot', right: 'room.m_belts' }],
  p_halt: [{ x: 25, y: 19, left: 'biome.cogsend', right: 'room.p_shore' }],
  po_first: [{ x: 9, y: 19, left: 'room.lantern', right: 'room.po_slope' }],
};

/** Zonas al aire libre o de pueblo: cartel de madera. En el resto, placa de metal. */
const WOODEN: ReadonlySet<string> = new Set([
  'cogsend', 'glass', 'mirrors', 'river', 'salvia', 'drowned', 'stumps', 'knot', 'woods', 'kilns', 'spill', 'candle', 'quarry', 'hush', 'marsh', 'mean', 'line', 'noon', 'strand', 'stand', 'posts', 'garden',
]);

export const woodenSigns = (room: RoomDef): boolean => WOODEN.has(biomeOf(room.id)?.id ?? 'glass');

/** Nombre de la zona a la que pasa una salida, si es otra que la de esta sala. */
export function zoneBeyond(room: RoomDef, { to }: Pick<ExitDef, 'to'>): TextKey | undefined {
  const [here, there] = [biomeOf(room.id), biomeOf(to)];
  return here && there && here !== there ? there.name : undefined;
}

/** Arenas de jefe: ahí un cartel estorba la pelea. */
const isArena = ({ width, height }: RoomDef): boolean => width <= 40 && height <= 23;
/** Distancias a la salida donde se prueba poner el cartel, en baldosas, de la mejor a la peor. */
const TRIES = [6, 7.5, 9, 4.5, 10.5, 12] as const;
/** Lo que tiene que quedar libre a cada lado. */
const ELBOW = 2.4;

/** Los que pone el juego solo, en las salidas a pie hacia otra zona que nadie señaló a mano. `firm` dice si hay suelo en una baldosa. */
export function borderSigns(room: RoomDef, firm: (column: number, row: number) => boolean): SignDef[] {
  if (isArena(room) || room.cutscene) return [];
  return room.exits.flatMap((exit): SignDef[] => {
    const name = zoneBeyond(room, exit);
    if (!name || exit.door || exit.by) return [];
    const [x, top, , h] = exit.rect;
    const y = top + h;
    const left = x < room.width / 2;
    if (SIGNS[room.id]?.some((sign) => sign.y === y && Math.abs(sign.x - x) < 20)) return [];
    const taken = [...(room.props ?? []).filter((prop) => (prop.alpha ?? 1) === 1), ...(room.npcs ?? []), ...(room.examine ?? []), ...(room.beacon ? [room.beacon] : []), ...(room.recalls ?? [])];
    const at = TRIES.map((far) => (left ? x + far : x + 1 - far)).find((spot) =>
      !taken.some((thing) => Math.abs(thing.x - spot) < ELBOW && Math.abs(thing.y - y) < 5)
      && [-1, 0, 1].every((side) => firm(Math.floor(spot + side), y) && !firm(Math.floor(spot + side), y - 1) && !firm(Math.floor(spot + side), y - 3)));
    return at === undefined ? [] : [{ x: at, y, [left ? 'left' : 'right']: name }];
  });
}
