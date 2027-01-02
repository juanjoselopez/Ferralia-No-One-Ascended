/** Cumbres Aurelia, capítulo 12.1: el funicular, el vestíbulo y las cuatro alas, que se hacen en cualquier orden. */
import type { PropDef, RoomDef, TileRect } from '../../core/types';

const RIDE = { theme: 'rail12', backdrop: 'funicular', music: 'funicular' } as const;
const HALL = { theme: 'manse', backdrop: 'hall12', music: 'waltz' } as const;
const GARDEN = { theme: 'garden', backdrop: 'garden', music: 'garden' } as const;
const LIBRARY = { theme: 'library', backdrop: 'library', music: 'library', dark: true } as const;
const KITCHEN = { theme: 'kitchen', backdrop: 'kitchen', music: 'kitchen' } as const;
const SALON = { theme: 'salon', backdrop: 'salon', music: 'salon' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
/** Piso, techo y paredes con el hueco de cada salida. */
const shell = (w: number, h: number, floor: number, left = floor, right = floor): TileRect[] => [
  [0, floor, w, h - floor], [0, 0, w, 2], [0, 0, 1, left - 4], ...(left < floor ? [[0, left, 1, floor - left] as TileRect] : []),
  [w - 1, 0, 1, right - 4], ...(right < floor ? [[w - 1, right, 1, floor - right] as TileRect] : []),
];
const west = (floor: number, to: string, spawn = 'right') => ({ rect: [0, floor - 4, 1, 4], to, spawn }) as const;
const east = (w: number, floor: number, to: string, requires?: string, spawn = 'left') => ({ rect: [w - 1, floor - 4, 1, 4], to, spawn, ...(requires && { requires }) }) as const;
const ends = (w: number, left: number, right = left) => ({ left: [3, left], right: [w - 3.6, right] }) as const;

export const RIDE_ROOMS: RoomDef[] = [
  {
    // Una estación que nadie de Cogsend usó nunca.
    ...RIDE, id: 'fu_base', name: 'room.fu_base', width: 64, height: 26, map: [1, 8, 2, 1],
    solids: shell(64, 26, 22),
    props: [...row('flowercrate', 22, 14, 17, 40, 43), ...row('cablecar', 22, 30), ...row('lamppost12', 22, 10, 36, 48), ...row('sign12/0', 22, 20)],
    npcs: [{ id: 'hipolito', x: 24, y: 22, talk: 'C12-hipolito-1', again: 'C12-hipolito-2', after: [{ when: ['C12-04'], talk: 'C12-hipolito-3' }] }],
    exits: [{ rect: [4, 19, 2, 3], to: 'plaza', spawn: 'beacon', door: true }, east(64, 22, 'fu_rise', 'C12-ride')],
    spawns: { left: [5, 22], right: [60, 22] },
  },
  {
    // Se detuvo a mitad de camino. Se sigue por afuera.
    ...RIDE, id: 'fu_rise', name: 'room.fu_rise', width: 60, height: 74, map: [3, 6, 2, 3], gale: -34,
    solids: [[0, 70, 60, 4], [0, 0, 1, 66], [59, 0, 1, 6], [59, 10, 1, 60], [0, 0, 60, 1], [12, 60, 12, 2], [32, 54, 12, 2], [10, 46, 14, 2], [31, 40, 15, 2], [14, 31, 12, 2], [36, 23, 10, 2], [16, 17, 14, 2], [38, 10, 21, 3]],
    platforms: [[26, 64, 4], [26, 50, 5], [26, 36, 5], [30, 28, 4], [31, 14, 4]],
    rings: [[29, 56], [29, 42], [30, 33], [32, 20]],
    props: [...row('cablecar', 70, 10), ...row('lamppost12', 46, 14), ...row('lamppost12', 23, 40), ...row('lamppost12', 10, 52), ...row('flowercrate', 31, 18)],
    enemies: [['scout', 28, 58], ['duster', 38, 54], ['scout', 24, 38], ['duster', 40, 40], ['footman', 18, 31], ['scout', 30, 16], ['footman', 46, 10]],
    pickups: [{ kind: 'gear', id: 'gear.cable', x: 54, y: 70 }],
    exits: [west(70, 'fu_base'), east(60, 10, 've_hall')],
    spawns: { left: [3, 70], right: [56, 10] },
  },
];

export const HALL_ROOMS: RoomDef[] = [
  {
    // Ocho cuadros torcidos. Nadie los ordenó.
    ...HALL, id: 've_hall', name: 'room.ve_hall', width: 104, height: 36, map: [5, 6, 4, 2],
    solids: [...shell(104, 36, 32), [12, 20, 26, 2], [66, 20, 37, 2], [44, 25, 16, 2], [92, 2, 1, 14]],
    platforms: [[8, 24, 4], [4, 28, 4], [96, 28, 4], [92, 24, 4]],
    sockets: [
      { x: 20, y: 32, on: true }, { x: 42, y: 32, steps: [[38, 28, 3], [62, 28, 3]] },
      { x: 76, y: 20, on: true }, { x: 34, y: 20, look: 'door', gates: [[92, 20]] },
    ],
    beacon: { x: 60, y: 32, spawn: 'beacon' },
    props: [...row('manager/0', 17, 15), ...row('manager/1', 17, 21), ...row('manager/2', 17, 27), ...row('manager/3', 17, 33), ...row('manager/4', 17, 70), ...row('manager/5', 17, 76), ...row('manager/6', 17, 82), ...row('manager/7', 17, 88),
      ...row('bigclock12', 25, 52), ...row('ladder12', 25, 57), ...row('door12/0', 32, 11), ...row('door12/1', 32, 29), ...row('door12/2', 32, 73), ...row('door12/3', 32, 93), ...row('armor', 32, 18, 36, 69, 84)],
    npcs: [{ id: 'perpetua', x: 66, y: 32, talk: 'C12-perpetua-1', again: 'C12-perpetua-2', requires: 'C12-share', faceLeft: true, until: 'C12-perpetua-3', after: [{ when: ['wings.two'], talk: 'C12-perpetua-3', once: true }] }],
    pickups: [{ kind: 'gear', id: 'gear.portraits', x: 98, y: 20 }],
    hints: [{ x: 20, range: 5, rows: [22, 32], text: 'hint.share', until: 'C12-door-any' }, { x: 34, range: 4, rows: [10, 20], text: 'hint.nobody', until: 'gear.portraits', needs: 'C12-share' }],
    exits: [
      { rect: [0, 28, 1, 4], to: 'fu_rise', spawn: 'right' },
      { rect: [10, 29, 2, 3], to: 'hu_gate', spawn: 'left', door: true, requires: 'C12-share' }, { rect: [28, 29, 2, 3], to: 'lb_stacks', spawn: 'left', door: true, requires: 'C12-share' },
      { rect: [72, 29, 2, 3], to: 'ck_service', spawn: 'left', door: true, requires: 'C12-share' }, { rect: [92, 29, 2, 3], to: 'sn_carriage', spawn: 'left', door: true, requires: 'C12-share' },
      { rect: [51, 22, 2, 3], to: 'sv_hall', spawn: 'left', door: true, requires: 'C12-open' },
      // En la víspera, una escalera lleva directo a lo último.
      { rect: [56, 22, 2, 3], to: 'ds_office', spawn: 'left', door: true, by: 'up', requires: 'C12-04' },
    ],
    spawns: { left: [3, 32], beacon: [60, 32], hu: [11, 32], lb: [29, 32], ck: [73, 32], sn: [93, 32], center: [52, 25] },
  },
];

export const GARDEN_ROOMS: RoomDef[] = [
  {
    // Aquí hay más agua que en todo Cogsend.
    ...GARDEN, id: 'hu_gate', name: 'room.hu_gate', width: 92, height: 30, map: [1, 1, 3, 1],
    solids: [...shell(92, 30, 26), [58, 2, 2, 20]],
    sockets: [{ x: 28, y: 26, on: true, look: 'fountain', jet: [38, 2, 26] }, { x: 52, y: 26, look: 'door', gates: [[58, 26], [59, 26]] }, { x: 70, y: 26, on: true, look: 'fountain', jet: [80, 2, 26] }],
    props: [...row('topiary/0', 26, 16, 46), ...row('topiary/1', 26, 64, 86), ...row('statue12', 26, 22), ...row('flowerbed', 26, 12, 33, 44, 75)],
    enemies: [['footman', 48, 26], ['swan', 66, 26], ['duster', 74, 12]],
    hints: [{ x: 30, range: 6, text: 'hint.fountain', until: 'hedge.dead' }],
    exits: [west(26, 've_hall', 'hu'), east(92, 26, 'hu_swans')],
    spawns: ends(92, 26),
  },
  {
    // Un estanque para cuatro cisnes.
    ...GARDEN, id: 'hu_swans', name: 'room.hu_swans', width: 104, height: 34, map: [4, 1, 3.4, 1.2],
    solids: [...shell(104, 34, 30), [100, 2, 1, 24], [34, 14, 30, 2], [66, 20, 12, 2]],
    platforms: [[79, 25, 4]],
    carve: [[14, 30, 10, 2], [54, 30, 14, 2]],
    water: [{ x: 14, w: 10, level: 30.4 }, { x: 54, w: 14, level: 30.4 }],
    sockets: [{ x: 9, y: 30, on: true }, { x: 40, y: 30, on: true, look: 'fountain', jet: [48, 16, 30] }, { x: 26, y: 30, look: 'fan', lift: [30, 30, 13] }, { x: 90, y: 30, look: 'door' }],
    locks: [{ id: 'lock.swans', column: 100, floor: 30, needs: [3] }],
    props: [...row('topiary/2', 30, 36, 84), ...row('flowerbed', 30, 12, 72, 96), ...row('topiary/0', 14, 60), ...row('bench12', 30, 76)],
    enemies: [['swan', 18, 30], ['swan', 58, 30], ['swan', 64, 30], ['footman', 44, 14], ['duster', 70, 12], ['footman', 82, 30]],
    pickups: [{ kind: 'gear', id: 'gear.swans', x: 38, y: 14 }],
    exits: [west(30, 'hu_gate'), east(104, 30, 'hu_maze')],
    spawns: ends(104, 30),
  },
  {
    // Tres cargas y cuatro cosas. Alcanza.
    ...GARDEN, id: 'hu_maze', name: 'room.hu_maze', width: 100, height: 42, map: [1, 2.4, 3.2, 1.6],
    solids: [...shell(100, 42, 38), [95, 2, 1, 32], [34, 20, 22, 2], [54, 22, 2, 8], [70, 24, 16, 2]],
    platforms: [[58, 34, 4], [62, 29, 4]],
    sockets: [
      { x: 12, y: 38, on: true }, { x: 26, y: 38, on: true, look: 'fan', lift: [31, 38, 19] }, { x: 60, y: 38, on: true, look: 'fountain', jet: [67, 2, 38] },
      { x: 40, y: 20, look: 'door' }, { x: 48, y: 38, look: 'door' }, { x: 86, y: 38, look: 'door' },
    ],
    locks: [{ id: 'lock.maze', column: 95, floor: 38, needs: [3, 4, 5] }],
    props: [...row('topiary/1', 38, 18, 74), ...row('topiary/2', 38, 42), ...row('topiary/3', 38, 54), ...row('statue12', 20, 50), ...row('flowerbed', 38, 34, 80), ...row('topiary/0', 24, 80)],
    enemies: [['footman', 36, 38], ['footman', 46, 20], ['duster', 50, 26], ['swan', 78, 38], ['footman', 76, 24], ['duster', 88, 16]],
    pickups: [{ kind: 'core', id: 'core.maze', x: 74, y: 24 }, { kind: 'item', id: 'envelope.1', x: 53, y: 20, talk: 'C12-envelope-1' }],
    hints: [{ x: 14, range: 6, text: 'hint.nobody', until: 'lock.maze' }],
    exits: [west(38, 'hu_swans'), east(100, 38, 'hu_dome')],
    spawns: ends(100, 38),
  },
  {
    ...GARDEN, id: 'hu_dome', name: 'room.hu_dome', width: 72, height: 34, map: [4.4, 2.6, 2.4, 1.2],
    solids: [...shell(72, 34, 30), [10, 18, 12, 2], [50, 18, 12, 2], [30, 11, 12, 2]],
    platforms: [[24, 24, 4], [44, 24, 4]],
    sockets: [{ x: 24, y: 30, on: true }, { x: 56, y: 18, look: 'fan', lift: [46, 30, 10] }],
    beacon: { x: 36, y: 30, spawn: 'beacon' },
    props: [...row('topiary/3', 30, 14, 60), ...row('statue12', 30, 28), ...row('bench12', 30, 42), ...row('flowerbed', 30, 20, 50, 66), ...row('topiary/2', 18, 16)],
    enemies: [['duster', 20, 12], ['footman', 54, 18]],
    pickups: [{ kind: 'core', id: 'core.dome', x: 36, y: 11 }, { kind: 'relic', id: 'relic.37', x: 12, y: 18 }],
    exits: [west(30, 'hu_maze'), east(72, 30, 'hu_hedge')],
    spawns: { ...ends(72, 30), beacon: [36, 30] },
  },
  {
    // Lo podan hace cuarenta años.
    ...GARDEN, id: 'hu_hedge', name: 'room.hu_hedge', width: 40, height: 23, map: [7, 2.8, 1.4, 1], autosave: true,
    solids: shell(40, 23, 19),
    sockets: [{ x: 9, y: 19, on: true, look: 'fountain' }, { x: 31, y: 19, on: true, look: 'fountain' }, { x: 16, y: 19 }, { x: 24, y: 19 }],
    exits: [west(19, 'hu_dome'), east(40, 19, 've_hall', 'hedge.dead', 'hu')],
    spawns: ends(40, 19),
  },
];

export const LIBRARY_ROOMS: RoomDef[] = [
  {
    // Todo lo que mandaron las fábricas, encuadernado.
    ...LIBRARY, id: 'lb_stacks', name: 'room.lb_stacks', width: 92, height: 34, map: [1, 4.4, 3, 1.2],
    solids: [...shell(92, 34, 30), [88, 2, 1, 24], [24, 20, 3, 10], [44, 2, 3, 16], [44, 22, 3, 8], [64, 12, 3, 18], [30, 12, 12, 2], [72, 16, 14, 2]],
    platforms: [[18, 25, 6], [28, 24, 6], [36, 18, 6], [48, 24, 6], [56, 18, 7], [67, 25, 4], [67, 20, 4]],
    sockets: [{ x: 10, y: 30, on: true }, { x: 38, y: 30, steps: [[40, 26, 3]] }, { x: 52, y: 30, on: true }, { x: 80, y: 30, look: 'door' }],
    locks: [{ id: 'lock.stacks', column: 88, floor: 30, needs: [3] }],
    props: [...row('bookwall/0', 30, 14, 34, 58, 76), ...row('bookwall/1', 30, 20, 41, 70), ...row('ladder12', 30, 16, 60), ...row('greenlamp', 16, 76)],
    enemies: [['sitter', 22, 30], ['sitter', 33, 12], ['footman', 54, 30], ['sitter', 60, 18], ['footman', 74, 30], ['duster', 80, 8]],
    pickups: [{ kind: 'gear', id: 'gear.shelves', x: 84, y: 16 }],
    hints: [{ x: 22, range: 6, rows: [18, 30], text: 'hint.sitter', until: 'index.dead' }],
    exits: [west(30, 've_hall', 'lb'), east(92, 30, 'lb_quiet')],
    spawns: ends(92, 30),
  },
  {
    // Silencio, por favor.
    ...LIBRARY, id: 'lb_quiet', name: 'room.lb_quiet', width: 88, height: 28, map: [4, 4.4, 2.8, 1], quiet: true,
    solids: [...shell(88, 28, 24), [40, 2, 1, 18], [66, 2, 1, 18], [16, 12, 16, 2]],
    platforms: [[10, 18, 5]],
    hushes: [{ id: 'hush.aurelia', column: 40, floor: 24, x: 35 }],
    loose: [[24, 2, 6], [50, 2, 6]],
    sockets: [{ x: 48, y: 24, on: true }, { x: 60, y: 24, look: 'door', gates: [[66, 24]] }],
    props: [...row('bookwall/1', 24, 8, 46, 74), ...row('bookwall/0', 24, 22, 54, 82), ...row('readtable', 24, 30), ...row('greenlamp', 24, 30.6)],
    enemies: [['sitter', 20, 24], ['listener', 54, 24], ['sitter', 74, 24]],
    pickups: [{ kind: 'core', id: 'core.quiet', x: 28, y: 12 }],
    exits: [west(24, 'lb_stacks'), east(88, 24, 'lb_table')],
    spawns: ends(88, 24),
  },
  {
    // Alguien se sienta del lado de quien contesta.
    ...LIBRARY, id: 'lb_table', name: 'room.lb_table', width: 60, height: 23, map: [6.8, 4.4, 2, 1], dark: 'dim', calm: true, music: 'none',
    solids: shell(60, 23, 19),
    beacon: { x: 10, y: 19, spawn: 'beacon' },
    props: [...row('bookwall/0', 19, 16, 22, 50), ...row('bookwall/1', 19, 28, 44, 56), ...row('readtable', 19, 36), ...row('greenlamp', 16.4, 36)],
    exits: [west(19, 'lb_quiet'), east(60, 19, 'lb_rafters', 'C12-auditor')],
    spawns: { ...ends(60, 19), beacon: [10, 19] },
  },
  {
    ...LIBRARY, id: 'lb_rafters', name: 'room.lb_rafters', width: 64, height: 58, map: [4, 5.4, 2.4, 2],
    solids: [...shell(64, 58, 54, 54, 12), [58, 2, 1, 6], [40, 12, 23, 2], [2, 40, 16, 2], [28, 34, 16, 2], [44, 44, 14, 2], [6, 24, 14, 2], [28, 18, 8, 2]],
    platforms: [[20, 48, 5], [22, 29, 4], [46, 26, 5], [59, 49, 4]],
    sockets: [{ x: 14, y: 54, on: true }, { x: 30, y: 54, look: 'fan', lift: [26.4, 54, 32] }, { x: 50, y: 44, on: true }, { x: 32, y: 34, look: 'fan', lift: [21.5, 44, 17] }, { x: 48, y: 12, look: 'door' }],
    locks: [{ id: 'lock.rafters', column: 58, floor: 12, needs: [4] }],
    rings: [[38, 27], [40, 20]],
    props: [...row('bookwall/0', 54, 22, 44, 58), ...row('bookwall/1', 40, 8), ...row('ladder12', 54, 8), ...row('greenlamp', 34, 40), ...row('bookwall/1', 24, 12)],
    enemies: [['sitter', 10, 40], ['footman', 40, 34], ['duster', 50, 30], ['sitter', 14, 24], ['footman', 50, 12], ['sitter', 52, 44]],
    pickups: [{ kind: 'item', id: 'envelope.2', x: 8, y: 24, talk: 'C12-envelope-2' }, { kind: 'relic', id: 'relic.38', x: 4, y: 40 }],
    exits: [west(54, 'lb_table'), east(64, 12, 'lb_index')],
    spawns: ends(64, 54, 12),
  },
  {
    // Miles de cajones. Uno está abierto.
    ...LIBRARY, id: 'lb_index', name: 'room.lb_index', width: 40, height: 23, map: [6.4, 5.6, 1.4, 1], autosave: true, dark: 'dim', quiet: true,
    solids: shell(40, 23, 19),
    exits: [west(19, 'lb_rafters'), east(40, 19, 've_hall', 'index.dead', 'lb')],
    spawns: ends(40, 19),
  },
];

export const KITCHEN_ROOMS: RoomDef[] = [
  {
    // La puerta de servicio es la tercera.
    ...KITCHEN, id: 'ck_service', name: 'room.ck_service', width: 72, height: 23, map: [9.4, 4.6, 2.4, 1],
    solids: shell(72, 23, 19),
    beacon: { x: 14, y: 19, spawn: 'beacon' },
    props: [...row('coatrack', 19, 8), ...row('platestack', 19, 26, 48), ...row('sideboard', 19, 32, 58), ...row('servebell', 16.4, 32), ...row('mop', 19, 20)],
    npcs: [{ id: 'eusebio', x: 42, y: 19, talk: 'C12-eusebio-1', again: 'C12-eusebio-2', after: [{ when: ['count.euse.4'], talk: 'C12-eusebio-4', once: true }, { when: ['C12-eusebio-4'], talk: 'C12-eusebio-5' }], faceLeft: true }],
    exits: [west(19, 've_hall', 'ck'), east(72, 19, 'ck_ovens', 'C12-lid')],
    spawns: { ...ends(72, 19), beacon: [14, 19] },
  },
  {
    // Doscientos platos y uno solo servido.
    ...KITCHEN, id: 'ck_ovens', name: 'room.ck_ovens', width: 96, height: 32, map: [11.8, 4.6, 3.2, 1.2],
    solids: [...shell(96, 32, 28), [54, 2, 2, 22], [18, 16, 14, 2]],
    carve: [[34, 28, 9, 3], [66, 28, 12, 3]],
    molten: [{ x: 34, w: 9, low: 28.6, hot: true }, { x: 66, w: 12, low: 28.6, hot: true }],
    sockets: [{ x: 14, y: 28, on: true, look: 'stove' }, { x: 28, y: 28, steps: [[34, 25, 3], [40, 25, 3]] }, { x: 48, y: 28, look: 'door', gates: [[54, 28], [55, 28]] }, { x: 60, y: 28, on: true, steps: [[69, 24, 6]] }],
    flares: [[22, 28, 21, 2600, 0], [88, 28, 21, 2600, 0.5]],
    props: [...row('oven12', 28, 8, 51, 84), ...row('platestack', 28, 18, 92), ...row('potrack', 6, 26, 46, 64, 86)],
    enemies: [['cooker', 24, 28], ['footman', 46, 28], ['cooker', 62, 28], ['cooker', 84, 28], ['duster', 74, 14]],
    pickups: [{ kind: 'core', id: 'core.ovens', x: 22, y: 16 }],
    hints: [{ x: 24, range: 5, rows: [18, 28], text: 'hint.cooker', until: 'china.dead' }],
    exits: [west(28, 'ck_service'), east(96, 28, 'ck_pantry')],
    spawns: ends(96, 28),
  },
  {
    ...KITCHEN, id: 'ck_pantry', name: 'room.ck_pantry', width: 88, height: 40, map: [15, 4.6, 2.8, 1.5],
    solids: [...shell(88, 40, 36), [84, 2, 1, 30], [20, 26, 16, 2], [42, 18, 16, 2], [64, 28, 14, 2], [42, 20, 2, 10], [30, 12, 8, 2]],
    platforms: [[14, 31, 5], [58, 24, 4]],
    sockets: [{ x: 10, y: 36, on: true, look: 'stove' }, { x: 30, y: 26, on: true, look: 'stove' }, { x: 38, y: 36, look: 'fan', lift: [40, 36, 17] }, { x: 54, y: 18, look: 'door' }, { x: 80, y: 36, look: 'door' }],
    locks: [{ id: 'lock.pantry', column: 84, floor: 36, needs: [3, 4] }],
    showers: [[70, 36]],
    props: [...row('pantry', 36, 16, 48, 60), ...row('pantry', 26, 26), ...row('platestack', 18, 48), ...row('potrack', 5, 20, 50, 72), ...row('sideboard', 28, 70)],
    enemies: [['cooker', 22, 36], ['footman', 32, 26], ['cooker', 50, 36], ['footman', 50, 18], ['duster', 66, 16], ['cooker', 74, 28]],
    pickups: [{ kind: 'gear', id: 'gear.pantry', x: 34, y: 12 }],
    exits: [west(36, 'ck_ovens'), east(88, 36, 'ck_plates')],
    spawns: ends(88, 36),
  },
  {
    ...KITCHEN, id: 'ck_plates', name: 'room.ck_plates', width: 80, height: 26, map: [17.8, 4.8, 2.6, 1.1],
    solids: [...shell(80, 26, 22), [30, 12, 20, 2]],
    presses: [[22, 22, 10, 2400, 0], [54, 22, 10, 2400, 800], [62, 22, 10, 2400, 1600]],
    belts: [[14, 22, 16, 44], [52, 22, 14, -44]],
    beacon: { x: 72, y: 22, spawn: 'beacon' },
    props: [...row('platestack', 22, 10, 36, 40, 44, 68), ...row('platestack', 12, 34, 38, 42, 46), ...row('potrack', 5, 24, 58)],
    enemies: [['footman', 26, 22], ['cooker', 40, 22], ['footman', 58, 22]],
    pickups: [{ kind: 'item', id: 'envelope.3', x: 40, y: 12, talk: 'C12-envelope-3' }],
    exits: [west(22, 'ck_pantry'), east(80, 22, 'ck_china')],
    spawns: { ...ends(80, 22), beacon: [72, 22] },
  },
  {
    ...KITCHEN, id: 'ck_china', name: 'room.ck_china', width: 40, height: 23, map: [20.4, 5, 1.4, 1], autosave: true,
    solids: shell(40, 23, 19),
    sockets: [{ x: 7, y: 19, look: 'stove' }, { x: 33, y: 19, on: true, look: 'fan' }],
    exits: [west(19, 'ck_plates'), east(40, 19, 've_hall', 'china.dead', 'ck')],
    spawns: ends(40, 19),
  },
];

export const SALON_ROOMS: RoomDef[] = [
  {
    // La de los carruajes.
    ...SALON, id: 'sn_carriage', name: 'room.sn_carriage', width: 84, height: 28, map: [9.4, 7, 2.8, 1.1],
    solids: [...shell(84, 28, 24), [36, 14, 14, 2], [58, 2, 2, 18]],
    platforms: [[30, 19, 5]],
    sockets: [{ x: 16, y: 24, on: true }, { x: 44, y: 14, on: true }, { x: 34, y: 24, look: 'fan', lift: [54, 24, 9] }, { x: 52, y: 24, look: 'door', gates: [[58, 24], [59, 24]] }],
    props: [...row('carriage', 24, 24), ...row('chandelier12', 8, 14, 44, 72), ...row('armor', 24, 10, 40, 66, 78)],
    enemies: [['gilded', 30, 24], ['footman', 40, 14], ['gilded', 68, 24], ['duster', 74, 12]],
    exits: [west(24, 've_hall', 'sn'), east(84, 24, 'sn_mirrors')],
    spawns: ends(84, 24),
  },
  {
    // Un baile para trescientas personas que nadie dio.
    ...SALON, id: 'sn_mirrors', name: 'room.sn_mirrors', width: 104, height: 32, map: [12.2, 7, 3.4, 1.2], pulse: { ms: 3000, on: 0.55 },
    solids: [...shell(104, 32, 28), [99, 2, 1, 22], [74, 14, 16, 2]],
    carve: [[26, 28, 15, 4], [54, 28, 15, 4]],
    spikes: [[26, 31, 15], [54, 31, 15]],
    steps: [[29, 26, 3, 'lit'], [35, 26, 3, 'shade'], [57, 26, 3, 'shade'], [63, 26, 3, 'lit'], [70, 20, 3, 'lit']],
    arcs: [[48, 2, 28, 'lit']],
    sockets: [{ x: 14, y: 28, on: true }, { x: 80, y: 28, look: 'door' }],
    locks: [{ id: 'lock.mirrors', column: 99, floor: 28, needs: [1] }],
    props: [...row('ballmirror', 28, 10, 20, 44, 52, 74, 86, 94), ...row('chandelier12', 9, 32, 60, 90)],
    enemies: [['gilded', 46, 28], ['duster', 50, 12], ['footman', 78, 14], ['gilded', 90, 28]],
    pickups: [{ kind: 'gear', id: 'gear.mirrors', x: 86, y: 14 }],
    exits: [west(28, 'sn_carriage'), east(104, 28, 'sn_cloak')],
    spawns: ends(104, 28),
  },
  {
    // El guardarropa. Hay una mochila con un ala.
    ...SALON, id: 'sn_cloak', name: 'room.sn_cloak', width: 72, height: 42, map: [15.6, 7, 2.4, 1.6], dark: 'dim', calm: true,
    solids: [...shell(72, 42, 38, 38, 14), [48, 14, 23, 2], [26, 26, 12, 2]],
    beacon: { x: 14, y: 38, spawn: 'beacon' },
    props: [...row('coatrack', 38, 24, 30, 42, 60), ...row('ballmirror', 38, 36), ...row('chandelier12', 10, 20), ...row('armor', 14, 56)],
    hints: [{ x: 50, range: 10, rows: [6, 38], text: 'hint.pack', needs: 'can.pack' }],
    exits: [west(38, 'sn_mirrors'), east(72, 14, 'sn_ice')],
    spawns: { ...ends(72, 38, 14), beacon: [14, 38] },
  },
  {
    // Un barco de hielo, para que se vea lindo hasta la medianoche.
    ...SALON, id: 'sn_ice', name: 'room.sn_ice', width: 96, height: 46, map: [18, 7, 3.2, 1.8],
    solids: [[0, 14, 14, 32], [14, 42, 82, 4], [0, 0, 1, 10], [95, 0, 1, 38], [0, 0, 96, 2], [91, 2, 1, 36], [34, 28, 12, 2], [58, 18, 14, 2], [78, 30, 10, 2]],
    platforms: [[19, 28, 4]],
    swings: [{ x: 24, y: 6, length: 14, degrees: 24, ms: 3600, size: [6, 2] }, { x: 52, y: 8, length: 12, degrees: 26, ms: 3400, offset: 0.4, size: [6, 2] }],
    sockets: [{ x: 8, y: 14, on: true }, { x: 38, y: 28, on: true }, { x: 64, y: 18, look: 'door' }, { x: 84, y: 42, look: 'door' }],
    locks: [{ id: 'lock.ice', column: 91, floor: 42, needs: [2, 3] }],
    props: [...row('iceship', 42, 56), ...row('chandelier12', 9, 40, 80), ...row('ballmirror', 42, 26, 74)],
    enemies: [['gilded', 30, 42], ['footman', 42, 28], ['duster', 50, 24], ['footman', 66, 18], ['gilded', 74, 42], ['duster', 84, 18]],
    pickups: [{ kind: 'core', id: 'core.ice', x: 70, y: 18 }, { kind: 'gear', id: 'gear.ice', x: 17, y: 42 }, { kind: 'item', id: 'envelope.4', x: 82, y: 30, talk: 'C12-envelope-4' }],
    exits: [west(14, 'sn_cloak'), east(96, 42, 'sn_board')],
    spawns: { left: [3, 14], right: [92.4, 42] },
  },
  {
    // Ocho sillas en ronda, y cinco cargas.
    ...SALON, id: 'sn_board', name: 'room.sn_board', width: 40, height: 23, map: [21.2, 7.6, 1.4, 1], autosave: true,
    solids: shell(40, 23, 19),
    sockets: [4, 8.5, 13, 17.5, 22.5, 27, 31.5, 36].map((x, i) => ({ x, y: 19, look: 'door' as const, on: i % 2 === 0 || i === 3 })),
    exits: [west(19, 'sn_ice'), east(40, 19, 've_hall', 'board.dead', 'sn')],
    spawns: ends(40, 19),
  },
];
