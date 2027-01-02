/** Las Galerías mudas, capítulo 6.1: madera que cruje, topos que escuchan y losas que esperan. */
import type { PropDef, RoomDef } from '../../core/types';

const MINE = { theme: 'shaft', backdrop: 'shaft', music: 'shaft', quiet: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const SHAFT_ROOMS: RoomDef[] = [
  {
    ...MINE, id: 'x_mouth', name: 'room.x_mouth', width: 90, height: 23, map: [24, 4, 3, 1],
    solids: [[0, 19, 90, 4], [0, 0, 90, 6], [0, 6, 1, 9], [89, 6, 1, 9]],
    loose: [[36, 6, 8], [62, 6, 14]],
    props: [...row('pipe/v', 15, 20), ...row('timberframe', 19, 10, 30, 52, 82), ...row('feltlamp', 19, 5), ...row('sign/silence', 19, 26), ...row('oreheap', 19, 58)],
    enemies: [['mole', 42, 19], ['golem', 66, 19], ['mole', 74, 19]],
    hints: [{ x: 60, range: 6, text: 'hint.golem' }],
    beacon: { x: 14, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'y_square', spawn: 'right' }, { rect: [89, 15, 1, 4], to: 'x_props', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [14, 19], right: [86.5, 19] },
  },
  {
    // El primer puntal: la losa tapa el agujero por donde se sube.
    ...MINE, id: 'x_props', name: 'room.x_props', width: 98, height: 32, map: [27, 4, 3.5, 1],
    solids: [[0, 26, 98, 6], [0, 0, 98, 5], [0, 16, 98, 5], [0, 5, 1, 11], [0, 16, 1, 6], [97, 16, 1, 16], [97, 5, 1, 7]],
    carve: [[46, 16, 6, 5], [76, 16, 6, 5]],
    struts: [{ id: 'strut.props', x: 49, floor: 26, slab: [46, 20, 6], drop: 25 }, { x: 79, floor: 26, slab: [76, 20, 6], drop: 25 }],
    loose: [[14, 21, 8], [18, 5, 10], [60, 5, 8]],
    props: [...row('timberframe', 26, 8, 34, 90), ...row('timberframe', 16, 12, 66, 90), ...row('oreheap', 26, 60), ...row('hand/1', 24, 94)],
    enemies: [['mole', 24, 26], ['golem', 66, 26], ['dangler', 34, 7.8], ['mole', 68, 16]],
    pickups: [{ kind: 'item', id: 'sign.2', x: 93, y: 26 }, { kind: 'gear', id: 'gear.props', x: 5, y: 16 }, { kind: 'item', id: 'telltale.1', x: 26, y: 16, needs: 'C6-grit-1' }],
    hints: [{ x: 43, range: 5, rows: [16, 26], text: 'hint.strut', until: 'strut.props' }],
    exits: [{ rect: [0, 22, 1, 4], to: 'x_mouth', spawn: 'right' }, { rect: [97, 12, 1, 4], to: 'x_ribs', spawn: 'bottom' }],
    spawns: { left: [3, 26], right: [94.5, 16] },
  },
  {
    // Tres pisos, y cada losa que cae abre el siguiente. Hay puntales que solo sirven para aplastar a alguien.
    ...MINE, id: 'x_ribs', name: 'room.x_ribs', width: 48, height: 60, map: [30.5, 2, 2, 3],
    solids: [[0, 56, 48, 4], [0, 0, 48, 6], [0, 6, 1, 46], [47, 6, 1, 8], [47, 18, 1, 42], [0, 43, 48, 2], [0, 30, 48, 2], [0, 18, 48, 2], [28, 50, 10, 1], [8, 37, 10, 1], [28, 25, 10, 1]],
    carve: [[30, 43, 6, 2], [10, 30, 6, 2], [30, 18, 6, 2]],
    struts: [{ id: 'strut.ribs1', x: 33, floor: 50, slab: [30, 44, 6], drop: 49 }, { id: 'strut.ribs2', x: 13, floor: 37, slab: [10, 31, 6], drop: 36 }, { id: 'strut.ribs3', x: 33, floor: 25, slab: [30, 19, 6], drop: 24 }, { x: 14, floor: 56, slab: [10, 50, 9], drop: 55 }],
    loose: [[18, 45, 8], [24, 32, 10], [6, 20, 10]],
    props: [...row('timberframe', 56, 24), ...row('timberframe', 43, 42), ...row('oreheap', 30, 44), ...row('timberframe', 18, 41), ...row('oreheap', 56, 43)],
    enemies: [['golem', 17, 56], ['mole', 22, 43], ['prospector', 40, 30], ['mole', 18, 30], ['dangler', 20, 8.8]],
    pickups: [{ kind: 'item', id: 'hinge.2', x: 4, y: 18 }, { kind: 'item', id: 'telltale.2', x: 44, y: 43, needs: 'C6-grit-1' }],
    hints: [{ x: 26, range: 5, rows: [43, 56], text: 'hint.strut2', until: 'strut.ribs1' }],
    exits: [{ rect: [0, 52, 1, 4], to: 'x_props', spawn: 'right' }, { rect: [47, 14, 1, 4], to: 'x_drop', spawn: 'left' }],
    spawns: { bottom: [3, 56], top: [44.5, 18] },
  },
  {
    // Los puentes hay que tirarlos abajo.
    ...MINE, id: 'x_drop', name: 'room.x_drop', width: 112, height: 30, map: [32.5, 2, 4, 1],
    solids: [[0, 22, 26, 8], [38, 22, 20, 8], [76, 22, 36, 8], [26, 28, 12, 2], [58, 28, 18, 2], [0, 0, 112, 6], [0, 6, 1, 12], [111, 6, 1, 12], [96, 13, 15, 1]],
    spikes: [[26, 27, 12], [58, 27, 18]],
    struts: [{ x: 24, floor: 22, slab: [23, 12, 15], drop: 22 }, { x: 56, floor: 22, slab: [55, 13, 9], drop: 22 }, { x: 78, floor: 22, slab: [70, 13, 9], drop: 22 }],
    loose: [[8, 6, 8], [42, 6, 10], [84, 6, 10]],
    platforms: [[91, 17, 4]],
    props: [...row('timberframe', 22, 6, 46, 104), ...row('oreheap', 22, 14, 98)],
    enemies: [['mole', 18, 22], ['golem', 46, 22], ['golem', 88, 22], ['prospector', 102, 22], ['bat', 67, 14]],
    pickups: [{ kind: 'gear', id: 'gear.drop', x: 108, y: 13 }, { kind: 'item', id: 'telltale.3', x: 52, y: 22, needs: 'C6-grit-1' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'x_ribs', spawn: 'top' }, { rect: [111, 18, 1, 4], to: 'x_low', spawn: 'left' }],
    spawns: { left: [3, 22], right: [108.5, 22] },
  },
  {
    // Techo bajo y colgantes: quien pasa callado, pasa.
    ...MINE, id: 'x_low', name: 'room.x_low', width: 96, height: 23, map: [36.5, 2, 3.5, 1],
    solids: [[0, 19, 96, 4], [0, 0, 96, 11], [0, 11, 1, 4], [95, 11, 1, 4]],
    carve: [[30, 4, 4, 7], [34, 4, 5, 4]],
    nets: [{ id: 'net.low', strip: [30, 10, 4] }],
    props: [...row('timberframe', 19, 8, 36, 66, 88), ...row('wallhole', 19, 54), ...row('sign/silence', 19, 14)],
    enemies: [['dangler', 20, 13.8], ['dangler', 28, 13.8], ['mole', 41, 19], ['dangler', 46, 13.8], ['dangler', 62, 13.8], ['mole', 72, 19], ['dangler', 78, 13.8]],
    pickups: [{ kind: 'item', id: 'telltale.4', x: 58, y: 19, needs: 'C6-grit-1' }, { kind: 'core', id: 'core.low', x: 37, y: 8 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'x_drop', spawn: 'right' }, { rect: [95, 15, 1, 4], to: 'x_heap', spawn: 'left' }, { rect: [53, 16, 2, 3], to: 'x_old', spawn: 'door', door: true }],
    spawns: { left: [3, 19], right: [92.5, 19], old: [54, 19] },
  },
  {
    // Donde estaba el Pozo Viejo. Alguien chico pintó una mano muy abajo.
    ...MINE, id: 'x_old', name: 'room.x_old', music: 'chamber', width: 70, height: 32, map: [37.5, 3, 2.5, 1],
    solids: [[0, 28, 70, 4], [0, 0, 70, 5], [0, 5, 1, 23], [56, 5, 14, 23], [18, 22, 10, 6], [30, 16, 8, 2], [44, 21, 12, 1]],
    carve: [[56, 24, 10, 4]],
    marks: [{ id: 'mark.old', column: 56, floor: 28 }],
    platforms: [[12, 24, 4], [24, 18, 4], [40, 12, 6]],
    loose: [[8, 5, 8], [30, 18, 8]],
    props: [...row('wallhole', 28, 5), ...row('oreheap', 28, 33, 40, 50), ...row('timberframe', 28, 12), ...row('hand/2', 27.4, 53)],
    enemies: [['golem', 40, 28], ['dangler', 48, 7.8]],
    pickups: [{ kind: 'item', id: 'sign.3', x: 53, y: 28 }, { kind: 'relic', id: 'relic.19', x: 43, y: 12 }, { kind: 'gear', id: 'gear.old', x: 63, y: 28 }, { kind: 'item', id: 'telltale.5', x: 23, y: 22, needs: 'C6-grit-1' }],
    exits: [{ rect: [4, 25, 2, 3], to: 'x_low', spawn: 'old', door: true }],
    spawns: { door: [5, 28] },
  },
  {
    // Nido del Montón: a los lados el techo está suelto; en el centro, limpio.
    ...MINE, id: 'x_heap', name: 'room.x_heap', width: 40, height: 23, map: [40, 2, 1.5, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 40, 5], [0, 5, 1, 10], [39, 5, 1, 10]],
    loose: [[3, 5, 10], [27, 5, 10]],
    props: [...row('oreheap', 19, 5, 35), ...row('timberframe', 19, 20)],
    exits: [{ rect: [0, 15, 1, 4], to: 'x_low', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'i_crack', spawn: 'left', requires: 'heap.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
