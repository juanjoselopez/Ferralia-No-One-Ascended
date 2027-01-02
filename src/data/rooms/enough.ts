/** Alcanza, capítulo 12.2: el tramo de Miri, el Ala del Senescal, el Núcleo, el pasillo a oscuras y el Despacho. Y después, los finales. */
import type { PropDef, RoomDef, TileRect } from '../../core/types';
import { GLASS_ROOMS } from './glass';
import { AVERAGE_ROOMS } from './marsh';
import { HUSH_ROOMS } from './quarry';
import { SALVIA_ROOMS } from './salvia';
import { STAND_ROOMS } from './strand';
import { KNOT_ROOMS } from './stumps';
import { TAR_ROOMS } from './tar';
import { NOON_ROOMS } from './tendido';
import { ARCHIVE_ROOMS } from './silo';
import { UNDERCITY_ROOMS } from './undercity';
import { TOWN_ROOMS } from './town';

const NURSERY = { theme: 'nursery', backdrop: 'nursery', music: 'nursery', dark: 'deep', handed: true } as const;
const SENATE = { theme: 'manse', backdrop: 'senate', music: 'senate' } as const;
const CORE = { theme: 'core12', backdrop: 'core12', music: 'none' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const shell = (w: number, h: number, floor: number, left = floor, right = floor): TileRect[] => [
  [0, floor, w, h - floor], [0, 0, w, 2], [0, 0, 1, left - 4], ...(left < floor ? [[0, left, 1, floor - left] as TileRect] : []),
  [w - 1, 0, 1, right - 4], ...(right < floor ? [[w - 1, right, 1, floor - right] as TileRect] : []),
];

const BEDROOM = {
  theme: 'nursery', backdrop: 'nursery', width: 40, height: 23,
  solids: shell(40, 23, 19),
  props: [...row('smallbed', 19, 9), ...row('dollhouse', 19, 16), ...row('smallchair', 19, 21), ...row('wingdraw', 14, 22), ...row('chute12', 19, 33), ...row('nightlamp', 19, 12.6)],
} as const;

/** Se juegan con Miri: no pelea, no trepa y salta lo justo. */
export const NURSERY_ROOMS: RoomDef[] = [
  {
    ...NURSERY, ...BEDROOM, id: 'mr_room', name: 'room.mr_room', map: [0, 0, 0, 0],
    sockets: [{ x: 28, y: 19, look: 'door', gates: [[31, 19]] }],
    solids: [...shell(40, 23, 19), [31, 2, 1, 13]],
    hints: [{ x: 20, range: 8, text: 'hint.onecharge', until: 'C12-mr-1' }],
    exits: [{ rect: [39, 15, 1, 4], to: 'mr_chute', spawn: 'left' }],
    spawns: { bed: [12, 19], left: [3, 19] },
  },
  {
    // El conducto de la ropa.
    ...NURSERY, id: 'mr_chute', name: 'room.mr_chute', width: 56, height: 40, map: [0, 0, 0, 0],
    solids: [...shell(56, 40, 36, 10, 36), [1, 10, 12, 2], [18, 13, 9, 2], [30, 16, 10, 2], [44, 20, 11, 2], [30, 24, 14, 2], [16, 28, 10, 2], [1, 32, 11, 4], [36, 26, 1, 6]],
    sockets: [{ x: 28, y: 36, look: 'door', gates: [[36, 36]] }],
    props: [...row('laundry', 36, 22, 44), ...row('laundry', 10, 8), ...row('pipe12', 28, 20)],
    exits: [{ rect: [55, 32, 1, 4], to: 'mr_walls', spawn: 'left' }],
    spawns: { left: [3, 10] },
  },
  {
    // Entre las paredes se oye la casa.
    ...NURSERY, id: 'mr_walls', name: 'room.mr_walls', width: 84, height: 26, map: [0, 0, 0, 0],
    solids: [...shell(84, 26, 22), [24, 2, 1, 16], [54, 2, 1, 16], [32, 19, 8, 3], [40, 16, 6, 6], [46, 19, 2, 3], [62, 19, 7, 3], [69, 16, 6, 6]],
    sockets: [{ x: 19, y: 22, look: 'door', gates: [[24, 22]], lingerMs: 3200 }, { x: 49, y: 22, look: 'door', gates: [[54, 22]], lingerMs: 3200 }],
    hints: [{ x: 18, range: 6, text: 'hint.slowdoor', until: 'C12-mr-4' }],
    props: [...row('pipe12', 22, 10, 36, 78), ...row('laundry', 22, 50)],
    exits: [{ rect: [83, 18, 1, 4], to: 'mr_post', spawn: 'left' }],
    spawns: { left: [3, 22] },
  },
  {
    // El correo de la casa.
    ...NURSERY, id: 'mr_post', name: 'room.mr_post', width: 60, height: 23, map: [0, 0, 0, 0],
    solids: [...shell(60, 23, 19), [22, 2, 1, 13]],
    sockets: [{ x: 17, y: 19, look: 'door', gates: [[22, 19]] }],
    props: [...row('mailwall', 19, 44), ...row('sideboard', 19, 34), ...row('pipe12', 19, 10)],
    exits: [],
    spawns: { left: [3, 19] },
  },
];

export const SENATE_ROOMS: RoomDef[] = [
  {
    ...SENATE, id: 'sv_hall', name: 'room.sv_hall', width: 92, height: 30, map: [4.4, 0.4, 3, 1.1],
    solids: [...shell(92, 30, 26), [30, 16, 14, 2], [56, 2, 2, 20], [66, 15, 14, 2]],
    platforms: [[24, 21, 5], [60, 21, 5]],
    sockets: [{ x: 14, y: 26, on: true }, { x: 36, y: 16, on: true }, { x: 46, y: 26, look: 'door', gates: [[56, 26]] }, { x: 52, y: 26, look: 'door', gates: [[57, 26]] }],
    props: [...row('armor', 26, 10, 26, 40, 74), ...row('manager/2', 22, 20), ...row('manager/5', 22, 70), ...row('chandelier12', 8, 18, 48, 74)],
    enemies: [['sitter', 24, 26], ['gilded', 34, 26], ['sitter', 40, 16], ['gilded', 70, 26], ['sitter', 78, 15], ['duster', 64, 10]],
    pickups: [{ kind: 'relic', id: 'relic.39', x: 72, y: 15 }],
    exits: [{ rect: [0, 22, 1, 4], to: 've_hall', spawn: 'center' }, { rect: [91, 22, 1, 4], to: 'sv_maps', spawn: 'left' }],
    spawns: { left: [3, 26], right: [88, 26] },
  },
  {
    // En los cuatro mapas, el mismo plan de ataque.
    ...SENATE, id: 'sv_maps', name: 'room.sv_maps', width: 80, height: 34, map: [7.4, 0.4, 2.6, 1.2],
    solids: [...shell(80, 34, 30), [75, 2, 1, 24], [14, 18, 14, 2], [36, 22, 12, 2], [54, 14, 14, 2]],
    sockets: [{ x: 10, y: 30, on: true }, { x: 22, y: 18, on: true }, { x: 60, y: 14, look: 'door' }, { x: 34, y: 30, look: 'fan', lift: [50, 30, 13] }, { x: 66, y: 30, on: true }, { x: 70, y: 30, look: 'door' }],
    locks: [{ id: 'lock.maps', column: 75, floor: 30, needs: [2, 5] }],
    beacon: { x: 6, y: 30, spawn: 'beacon' },
    props: [...row('warmap/0', 26, 18), ...row('warmap/1', 26, 30), ...row('warmap/2', 26, 44), ...row('warmap/3', 26, 58), ...row('armor', 30, 26, 52)],
    enemies: [['gilded', 28, 30], ['sitter', 40, 22], ['gilded', 56, 30], ['footman', 64, 14], ['duster', 46, 10]],
    pickups: [{ kind: 'core', id: 'core.maps', x: 56, y: 14 }],
    exits: [{ rect: [0, 26, 1, 4], to: 'sv_hall', spawn: 'right' }, { rect: [79, 26, 1, 4], to: 'sv_office', spawn: 'left' }],
    spawns: { left: [3, 30], beacon: [6, 30], right: [76.8, 30] },
  },
  {
    // El que lleva la cuenta.
    ...SENATE, id: 'sv_office', name: 'room.sv_office', width: 40, height: 23, map: [10, 0.8, 1.4, 1], autosave: true, music: 'none',
    solids: shell(40, 23, 19),
    props: [...row('pinmap', 15, 20), ...row('drawerdesk', 19, 30)],
    exits: [{ rect: [0, 15, 1, 4], to: 'sv_maps', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'nu_shaft', spawn: 'left', requires: 'C12-02-end' }],
    spawns: { left: [3, 19], right: [36.4, 19] },
  },
];

export const CORE_ROOMS: RoomDef[] = [
  {
    // No hay escalera: nadie sube nunca.
    ...CORE, id: 'nu_shaft', name: 'room.nu_shaft', width: 48, height: 84, map: [11.4, -2, 1.6, 2.8], music: 'senate',
    solids: [...shell(48, 84, 80, 80, 12), [2, 68, 10, 2], [30, 60, 12, 2], [8, 50, 10, 2], [32, 41, 12, 2], [6, 31, 12, 2], [30, 22, 10, 2], [34, 12, 13, 2]],
    sockets: [{ x: 6, y: 68, on: true }, { x: 36, y: 60, steps: [[20, 55, 6]] }, { x: 12, y: 50, on: true }, { x: 38, y: 41, steps: [[20, 36, 6]] }],
    props: [...row('coil12', 80, 14, 30), ...row('coil12', 41, 41), ...row('coil12', 31, 9)],
    enemies: [['scout', 24, 62], ['gilded', 34, 41], ['scout', 24, 44], ['scout', 26, 28], ['duster', 34, 20]],
    pickups: [{ kind: 'gear', id: 'gear.core', x: 8, y: 31 }],
    hints: [{ x: 10, range: 8, rows: [64, 82], text: 'hint.pack' }],
    exits: [{ rect: [0, 76, 1, 4], to: 'sv_office', spawn: 'right' }, { rect: [47, 8, 1, 4], to: 'nu_core', spawn: 'left' }],
    spawns: { left: [3, 80], right: [44.4, 12] },
  },
  {
    ...CORE, id: 'nu_core', name: 'room.nu_core', width: 40, height: 23, map: [13, -2, 1.4, 1], autosave: true,
    solids: shell(40, 23, 19),
    exits: [{ rect: [0, 15, 1, 4], to: 'nu_shaft', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'os_hall', spawn: 'left', requires: 'C12-03-end' }],
    spawns: { left: [3, 19], right: [36.4, 19] },
  },
];

export const UNLIT_ROOMS: RoomDef[] = [
  {
    // Treinta habitaciones, y ni una luz.
    theme: 'manse', backdrop: 'unlit', music: 'none', dark: 'deep', calm: true, quiet: true,
    id: 'os_hall', name: 'room.os_hall', width: 150, height: 23, map: [14.4, -2, 4, 1], autosave: true,
    solids: shell(150, 23, 19),
    props: [...row('chandelier12', 8, 20, 60, 100, 140)],
    exits: [{ rect: [148, 16, 2, 3], to: 'os_room', spawn: 'left', door: true, requires: 'C12-dark-end' }],
    spawns: { left: [3, 19], right: [144, 19] },
  },
  { ...BEDROOM, id: 'os_room', name: 'room.mr_room', music: 'none', dark: 'dim', calm: true, map: [0, 0, 0, 0], exits: [], spawns: { left: [4, 19] } },
  {
    theme: 'manse', backdrop: 'office12', music: 'none', id: 'ds_office', name: 'room.ds_office', width: 40, height: 23, map: [18.4, -2, 1.4, 1],
    solids: shell(40, 23, 19),
    props: [...row('bigdesk12', 19, 27), ...row('fallenlid', 19, 21), ...row('armchair12', 19, 35)],
    exits: [], spawns: { left: [4, 19] },
  },
];

const like = (rooms: readonly RoomDef[], id: string): RoomDef => {
  const room = rooms.find((item) => item.id === id);
  if (!room) throw new Error(`Falta la sala «${id}» para los finales`);
  return room;
};

/** Un lugar conocido, un año después: el mismo suelo, sin la gente ni los peligros de entonces. */
function later(room: RoomDef, id: string, changes: Partial<RoomDef>): RoomDef {
  const { npcs: _npcs, enemies: _enemies, pickups: _pickups, beacon: _beacon, examine: _examine, hints: _hints, switches: _switches, floors: _floors, ...bare } = room;
  return { ...bare, id, map: [0, 0, 0, 0], exits: [], ...changes };
}

export const AFTER_ROOMS: RoomDef[] = [
  later(like(UNDERCITY_ROOMS, 'lantern'), 'fa_lantern', { music: 'rust', exits: [{ rect: [71, 15, 1, 4], to: 'fa_plaza', spawn: 'left', requires: 'C12-rust-lamp' }], spawns: { left: [30, 17], back: [66, 19] } }),
  later(like(TOWN_ROOMS, 'plaza'), 'fa_plaza', { music: 'rust', ambient: 0x8088a8, exits: [{ rect: [99, 0, 1, 17], to: 'fa_radio', spawn: 'back' }], spawns: { left: [3, 19] }, carve: [] }),
  later(like(UNDERCITY_ROOMS, 'lantern'), 'fa_radio', { music: 'none', ambient: 0x6870a0, spawns: { back: [66, 19] } }),
  later(like(TOWN_ROOMS, 'plaza'), 'fb_plaza', { backdrop: 'townnoon', music: 'hope', spawns: { left: [3, 19] }, carve: [] }),
  later(like(STAND_ROOMS, 'gr_stand'), 'fb_yard', { backdrop: 'dawnyard', music: 'dawn', spawns: { left: [3, 21] } }),
  later(like(UNDERCITY_ROOMS, 'lantern'), 'fb_lantern', { music: 'vow', spawns: { back: [66, 19] } }),
  later(like(ARCHIVE_ROOMS, 'ar_sibyl'), 'fz_archive', { music: 'none', cutscene: true, spawns: { left: [4, 26] } }),
];

/** Los créditos: un cuadro en cada pueblo, con su gente. Lo que pasa en cada uno está en story/credits.ts. */
const scene = (rooms: readonly RoomDef[], id: string, n: number, changes: Partial<RoomDef> = {}): RoomDef => later(like(rooms, id), `fe_${n}`, { music: 'journey', cutscene: true, ...changes });
/** Los mismos objetos de la sala, menos los que estorban en el cuadro. */
const without = (rooms: readonly RoomDef[], id: string, ...frames: string[]): PropDef[] => (like(rooms, id).props ?? []).filter(({ frame }) => !frames.includes(frame));

export const CREDIT_ROOMS: RoomDef[] = [
  scene(TOWN_ROOMS, 'plaza', 1, { backdrop: 'townnoon', carve: [], props: without(TOWN_ROOMS, 'plaza', 'prop/fountain') }),
  scene(GLASS_ROOMS, 'g_inn', 2),
  scene(SALVIA_ROOMS, 's_square', 3),
  scene(KNOT_ROOMS, 'n_square', 4),
  scene(TAR_ROOMS, 'e_homes', 5),
  scene(HUSH_ROOMS, 'y_bell', 6, { props: without(HUSH_ROOMS, 'y_bell', 'prop/bell') }),
  scene(AVERAGE_ROOMS, 'pr_ward', 7),
  scene(NOON_ROOMS, 'mi_square', 8),
  scene(STAND_ROOMS, 'gr_stand', 9, { backdrop: 'dawnyard', props: without(STAND_ROOMS, 'gr_stand', 'prop/fishstall', 'prop/longtable/0') }),
];
