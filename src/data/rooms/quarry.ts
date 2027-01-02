/** El Tajo y Susurro, capítulo 6.1: una montaña al revés y un pueblo que aprendió a vivir sin ruido. */
import type { NpcDef, PropDef, RoomDef } from '../../core/types';
import { MIRI_LETTERS } from './woods';

const PIT = { theme: 'quarry', backdrop: 'quarry', music: 'quarry', quiet: true } as const;
const TOWN = { theme: 'felt', backdrop: 'felt', music: 'felt', quiet: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const PIT_EDGE_ROOMS: RoomDef[] = [
  {
    // El túnel que se destapó. Un cartel, otro cartel, y un techo que oye.
    ...PIT, id: 'j_crack', name: 'room.j_crack', theme: 'shaft', backdrop: 'shaft', width: 78, height: 23, map: [1, 1, 3, 1],
    solids: [[0, 19, 78, 4], [0, 0, 78, 6], [0, 6, 1, 13], [77, 0, 1, 15]],
    loose: [[31, 6, 6], [54, 6, 10]],
    props: [...row('wallhole', 19, 5), ...row('timberframe', 19, 22, 45, 70), ...row('sign/silence', 19, 13, 25), ...row('oreheap', 19, 50)],
    enemies: [['rat', 34, 19], ['rat', 57, 19], ['rat', 61, 19]],
    hints: [{ x: 27, range: 6, text: 'hint.loose' }],
    exits: [{ rect: [4, 16, 2, 3], to: 'u_camp', spawn: 'hole', door: true }, { rect: [77, 15, 1, 4], to: 'j_rim', spawn: 'left' }],
    spawns: { door: [5, 19], right: [74.5, 19] },
  },
  {
    // Primera vista del Tajo, y el primer animal que solo oye.
    ...PIT, id: 'j_rim', name: 'room.j_rim', width: 108, height: 44, map: [4, 1, 4, 2],
    solids: [[0, 14, 20, 30], [20, 20, 18, 24], [38, 26, 22, 18], [60, 32, 48, 12], [0, 0, 1, 10], [107, 0, 1, 28], [44, 15, 16, 2]],
    platforms: [[21, 17, 4], [39, 23, 4], [61, 29, 4]],
    loose: [[46, 17, 12]],
    props: [...row('sign/silence', 14, 11), ...row('oreheap', 20, 33), ...row('quarrycrane', 32, 90), ...row('oreheap', 32, 74, 101), ...row('timberframe', 26, 50)],
    enemies: [['mole', 53, 26], ['mole', 74, 32], ['prospector', 95, 32]],
    pickups: [{ kind: 'gear', id: 'gear.rim', x: 57, y: 15 }],
    hints: [{ x: 41, range: 5, rows: [14, 26], text: 'hint.mole' }],
    exits: [{ rect: [0, 10, 1, 4], to: 'j_crack', spawn: 'right' }, { rect: [107, 28, 1, 4], to: 'j_carts', spawn: 'left' }],
    spawns: { left: [3, 14], right: [104.5, 32] },
  },
  {
    // Vagonetas: arrancan con el peso. En la segunda, el chirrido va soltando el techo por detrás.
    ...PIT, id: 'j_carts', name: 'room.j_carts', width: 124, height: 32, map: [8, 2, 4.5, 1],
    solids: [[0, 22, 20, 10], [54, 22, 14, 10], [104, 22, 20, 10], [20, 30, 34, 2], [68, 30, 36, 2], [0, 0, 1, 18], [123, 0, 1, 18], [70, 10, 34, 2]],
    spikes: [[20, 29, 34], [68, 29, 36]],
    platforms: [[36, 15, 4]],
    loose: [[72, 12, 30]],
    carts: [{ from: 23.4, to: 50.6, y: 23 }, { from: 71.4, to: 100.6, y: 23 }],
    props: [...row('cart', 22, 9), ...row('sign/silence', 22, 14), ...row('oreheap', 22, 58, 112), ...row('timberframe', 22, 118)],
    enemies: [['bat', 42, 13], ['prospector', 63, 22]],
    pickups: [{ kind: 'gear', id: 'gear.carts', x: 38, y: 15 }],
    hints: [{ x: 18, range: 4, text: 'hint.cart' }],
    examine: [{ x: 9, y: 22, talk: 'C6-wheels' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'j_rim', spawn: 'right' }, { rect: [123, 18, 1, 4], to: 'j_terrace', spawn: 'top' }],
    spawns: { left: [3, 22], right: [120.5, 22] },
  },
  {
    // Bajada en escalones: caer de golpe suena, y encima de cada descanso hay techo suelto.
    ...PIT, id: 'j_terrace', name: 'room.j_terrace', width: 60, height: 66, map: [12.5, 2, 2, 3],
    solids: [[0, 12, 22, 3], [32, 22, 28, 3], [0, 33, 24, 3], [32, 44, 28, 3], [0, 54, 22, 3], [0, 62, 60, 4], [0, 0, 1, 8], [0, 12, 1, 54], [59, 0, 1, 58], [36, 15, 10, 2], [8, 26, 10, 2], [44, 37, 10, 2]],
    platforms: [[24, 15, 4], [28, 18, 4], [26, 25, 4], [24, 29, 4], [26, 36, 4], [28, 40, 4], [26, 47, 4], [23, 50, 4], [24, 58, 5]],
    loose: [[36, 17, 10], [8, 28, 10], [44, 39, 10]],
    props: [...row('sign/silence', 12, 16), ...row('oreheap', 22, 55), ...row('timberframe', 33, 5), ...row('oreheap', 44, 36), ...row('timberframe', 62, 46), ...row('cart', 54, 14)],
    enemies: [['prospector', 50, 22], ['mole', 13, 33], ['mole', 49, 44], ['bat', 30, 52]],
    pickups: [{ kind: 'item', id: 'hinge.1', x: 4, y: 54 }, { kind: 'gear', id: 'gear.terrace', x: 13, y: 26 }],
    hints: [{ x: 19, range: 4, rows: [8, 26], text: 'hint.soft' }],
    exits: [{ rect: [0, 8, 1, 4], to: 'j_carts', spawn: 'right' }, { rect: [59, 58, 1, 4], to: 'j_crane', spawn: 'left' }],
    spawns: { top: [3, 12], bottom: [56.5, 62] },
  },
  {
    // De grúa en grúa con el Garfio. Hay un hueco tapado con roca marcada.
    ...PIT, id: 'j_crane', name: 'room.j_crane', width: 106, height: 32, map: [14.5, 4, 3.5, 1],
    solids: [[0, 22, 18, 10], [40, 22, 10, 10], [78, 22, 28, 10], [18, 30, 22, 2], [50, 30, 28, 2], [0, 0, 1, 18], [105, 0, 1, 18], [84, 11, 13, 1], [96, 12, 1, 5], [84, 16, 13, 1]],
    spikes: [[18, 29, 22], [50, 29, 28]],
    platforms: [[62, 20, 5], [78, 17, 5]],
    rings: [[23, 13], [33, 13], [56, 13], [71, 13]],
    marks: [{ id: 'mark.crane', column: 84, floor: 16 }],
    props: [...row('quarrycrane', 22, 11), ...row('oreheap', 22, 45), ...row('sign/silence', 22, 5)],
    enemies: [['mole', 45, 22], ['bat', 28, 18], ['bat', 66, 14], ['prospector', 92, 22]],
    pickups: [{ kind: 'gear', id: 'gear.crane', x: 92, y: 16 }],
    hints: [{ x: 82, range: 4, rows: [8, 17], text: 'hint.seismic', until: 'mark.crane' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'j_terrace', spawn: 'bottom' }, { rect: [105, 18, 1, 4], to: 'j_gate', spawn: 'left' }],
    spawns: { left: [3, 22], right: [102.5, 22] },
  },
  {
    ...PIT, id: 'j_gate', name: 'room.j_gate', width: 64, height: 23, map: [18, 4, 2.5, 1],
    solids: [[0, 19, 64, 4], [0, 0, 1, 15], [63, 0, 1, 15], [44, 0, 20, 9]],
    carve: [[56, 3, 4, 6], [51, 3, 5, 4]],
    nets: [{ id: 'net.quarry', strip: [56, 8, 4] }],
    pickups: [{ kind: 'core', id: 'core.quarrygate', x: 53, y: 7 }],
    props: [...row('sign/silence', 19, 9), ...row('cart', 19, 25), ...row('feltlamp', 19, 32, 49), ...row('washline', 13, 53), ...row('feltdoor', 19, 58)],
    npcs: [{ id: 'rocco', x: 40, y: 19, talk: 'C6-rocco-1', again: 'C6-rocco-2', after: [{ when: ['kill.echobat.8', 'C6-rocco-1'], talk: 'C6-rocco-3', once: true }, { when: ['C6-rocco-3'], talk: 'C6-rocco-5' }], requires: 'C6-gate', until: 'C6-bell-end', faceLeft: true }],
    beacon: { x: 16, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'j_crane', spawn: 'right' }, { rect: [63, 15, 1, 4], to: 'y_square', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [16, 19], right: [60.5, 19] },
  },
];

const PEOPLE: NpcDef[] = [
  { id: 'timo', x: 53, y: 19, talk: 'C6-timo-1', again: 'C6-timo-2', after: [{ when: ['count.sign.4', 'C6-timo-1'], talk: 'C6-timo-3', once: true }, { when: ['C6-timo-3'], talk: 'C6-timo-5' }], requires: 'C6-04', until: 'C6-bell-end' },
  { id: 'vera', x: 58, y: 19, talk: 'C6-vera-1', after: [{ when: ['C6-wheels'], talk: 'C6-vera-nela', once: true }, { when: ['C6-timo-3'], talk: 'C6-vera-2' }], requires: 'C6-04', until: 'C6-bell-end', faceLeft: true },
  { id: 'miri', x: 74, y: 19, talk: 'C6-miri-1', after: [...MIRI_LETTERS, { when: ['C6-grit-end'], talk: 'C6-miri-2' }, { when: ['awoken.dead'], talk: 'C6-miri-3' }], requires: 'C6-04', until: 'C6-beam', faceLeft: true },
];

export const HUSH_ROOMS: RoomDef[] = [
  {
    // Un pueblo entero forrado en tela. Nadie pisa fuerte.
    ...TOWN, id: 'y_square', name: 'room.y_square', width: 106, height: 23, map: [20.5, 4, 3.5, 1],
    solids: [[0, 19, 106, 4], [0, 0, 106, 3], [0, 3, 1, 12], [105, 3, 1, 12]],
    props: [...row('hushhouse/0', 19, 15), ...row('hushhouse/1', 19, 37), ...row('hushhouse/2', 19, 95), ...row('washline', 13.4, 26, 66), ...row('washline', 12.4, 48), ...row('feltlamp', 19, 26, 50, 70, 87), ...row('soup', 19, 63), ...row('sockchair', 19, 66.4), ...row('feltdoor', 19, 80)],
    lanterns: [[24, 70, 7, 6]],
    npcs: PEOPLE,
    beacon: { x: 45, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'j_gate', spawn: 'right' }, { rect: [105, 15, 1, 4], to: 'x_mouth', spawn: 'left' }, { rect: [36, 16, 2, 3], to: 'y_homes', spawn: 'bottom', door: true }, { rect: [79, 16, 2, 3], to: 'y_bell', spawn: 'door', door: true }],
    spawns: { left: [3, 19], beacon: [45, 19], right: [102.5, 19], homes: [37, 19], bell: [80, 19] },
  },
  {
    // Las casas por dentro: todo lo que podría golpear algo tiene una media.
    ...TOWN, id: 'y_homes', name: 'room.y_homes', width: 48, height: 40, map: [21, 3, 1.5, 1],
    solids: [[0, 36, 48, 4], [0, 0, 1, 40], [47, 0, 1, 40], [0, 0, 48, 2], [1, 28, 16, 1], [26, 21, 21, 1], [1, 13, 18, 1], [34, 8, 13, 1]],
    platforms: [[19, 32, 5], [20, 24, 5], [32, 28, 5], [20, 17, 5], [24, 11, 6]],
    props: [...row('feltdoor', 36, 9), ...row('socktable', 36, 38), ...row('sockchair', 36, 34, 42), ...row('soup', 28, 5), ...row('feltlamp', 28, 12), ...row('bunk', 21, 41), ...row('washline', 17, 36), ...row('socktable', 13, 9), ...row('bundle', 13, 15), ...row('feltlamp', 36, 25), ...row('bundle', 8, 37)],
    lanterns: [[2, 20, 17, 4], [26, 46, 11, 5]],
    pickups: [{ kind: 'gear', id: 'gear.hush', x: 43, y: 8 }, { kind: 'item', id: 'sign.1', x: 4, y: 13 }],
    examine: [{ x: 38, y: 36, talk: 'C6-homes' }],
    exits: [{ rect: [8, 33, 2, 3], to: 'y_square', spawn: 'homes', door: true }],
    spawns: { bottom: [9, 36] },
  },
  {
    // La campana que nadie toca.
    ...TOWN, id: 'y_bell', name: 'room.y_bell', width: 44, height: 34, map: [22.5, 2, 1.5, 2],
    solids: [[0, 30, 44, 4], [0, 0, 1, 34], [43, 0, 1, 34], [0, 0, 44, 2], [15, 28, 16, 2], [1, 13, 8, 1]],
    platforms: [[36, 25, 5], [35, 20, 5], [31, 16, 4], [12, 16, 5]],
    props: [...row('feltdoor', 30, 5), ...row('bell', 28, 23), ...row('feltlamp', 30, 12, 34), ...row('washline', 10, 34), ...row('bundle', 30, 39)],
    lanterns: [[2, 42, 6, 6]],
    pickups: [{ kind: 'relic', id: 'relic.20', x: 4, y: 13 }],
    examine: [{ x: 23, y: 28, talk: 'C6-bell-look' }],
    exits: [{ rect: [4, 27, 2, 3], to: 'y_square', spawn: 'bell', door: true }],
    spawns: { door: [5, 30], stage: [17, 28] },
  },
];
