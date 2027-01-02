/** La Linde y Promedio, capítulo 7.1: un prado precioso donde no conviene tocar nada, y un pueblo que contesta «cinco». */
import type { NpcDef, PropDef, RoomDef } from '../../core/types';

const VERGE = { theme: 'marsh', backdrop: 'marsh', music: 'marsh' } as const;
const TOWN = { theme: 'mean', backdrop: 'mean', music: 'mean' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const near = (frame: string, y: number, ...columns: number[]): PropDef[] => row(frame, y, ...columns).map((prop) => ({ ...prop, front: true }));

export const VERGE_ROOMS: RoomDef[] = [
  {
    // El carro deja a Rook donde termina el camino. Charcos de a uno, de a dos, y una ducha.
    ...VERGE, id: 'li_road', name: 'room.li_road', width: 104, height: 28, map: [1, 2, 4, 1],
    solids: [[0, 22, 104, 6], [30, 20, 7, 2], [56, 18, 9, 4], [0, 0, 1, 22], [103, 0, 1, 18]],
    platforms: [[44, 18, 5]],
    puddles: [[23, 22, 5], [39, 22, 4], [46, 22, 6], [68, 22, 6]],
    showers: [[80, 22]],
    props: [...row('vialcart', 22, 8), ...row('eyeflower/s', 22, 18, 53), ...row('eyeflower/0', 22, 28, 77), ...row('eyeflower/s', 20, 33.5), ...row('eyeflower/s', 18, 60), ...row('vialcrate', 22, 13), ...near('eyeflower/s', 22.4, 66, 97)],
    enemies: [['vial', 60, 18], ['vine', 42.5, 22], ['vial', 87, 22]],
    hints: [{ x: 19, range: 5, text: 'hint.puddle' }, { x: 76, range: 4, text: 'hint.shower' }],
    exits: [{ rect: [7, 19, 2, 3], to: 's_quay', spawn: 'cart', door: true }, { rect: [103, 18, 1, 4], to: 'li_lake', spawn: 'left' }],
    spawns: { cart: [8, 22], right: [100.5, 22] },
  },
  {
    // El lago rosado se cruza por los nenúfares, que se hunden. Con el Sello, también por el fondo.
    ...VERGE, id: 'li_lake', name: 'room.li_lake', width: 118, height: 36, map: [5, 2, 4.5, 1],
    solids: [[0, 22, 20, 14], [98, 22, 20, 14], [20, 33, 78, 3], [0, 0, 1, 18], [117, 0, 1, 18], [44, 29, 10, 4], [66, 28, 8, 5]],
    liquids: [[20, 23, 78, 10]],
    brittle: [[24, 22, 3], [31, 21, 3], [38, 21, 3], [46, 20, 3], [54, 21, 3], [62, 20, 3], [70, 21, 3], [78, 20, 3], [86, 21, 3], [92, 22, 3]],
    platforms: [[58, 14, 6]],
    props: [...row('noswim', 22, 12), ...row('eyeflower/0', 22, 6, 111), ...row('eyeflower/s', 22, 16, 102), ...row('eyeflower/s', 29, 50), ...row('glassrib', 33, 84)],
    enemies: [['bat', 42, 13], ['bat', 74, 12], ['vial', 108, 22]],
    pickups: [{ kind: 'gear', id: 'gear.lake', x: 61, y: 14 }, { kind: 'core', id: 'core.lake', x: 70, y: 28 }],
    examine: [{ x: 12, y: 22, talk: 'C7-sign-lake' }],
    hints: [{ x: 18, range: 4, text: 'hint.seal' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'li_road', spawn: 'right' }, { rect: [117, 18, 1, 4], to: 'li_field', spawn: 'left' }, { rect: [83, 30, 2, 3], to: 'li_hut', spawn: 'door', door: true, needs: 'can.seal' }],
    spawns: { left: [3, 22], right: [114.5, 22], hut: [84, 33] },
  },
  {
    // Pasto celeste: la maleza agarra desde abajo y un Fumigador trabaja en la loma.
    ...VERGE, id: 'li_field', name: 'room.li_field', width: 112, height: 32, map: [9.5, 2, 4, 1],
    solids: [[0, 24, 112, 8], [24, 21, 12, 3], [54, 18, 20, 6], [90, 21, 10, 3], [0, 0, 1, 20], [111, 0, 1, 20]],
    platforms: [[40, 19, 5], [47, 15, 5], [76, 14, 5], [84, 11, 7]],
    puddles: [[38, 24, 8], [78, 24, 7]],
    showers: [[104, 24]],
    props: [...row('eyeflower/0', 24, 9, 50), ...row('eyeflower/s', 21, 33, 97), ...row('eyeflower/s', 18, 57), ...row('compost', 24, 85), ...near('eyeflower/s', 24.4, 19, 74)],
    enemies: [['vine', 15, 24], ['vine', 29, 21], ['sprayer', 66, 18], ['vial', 51, 24], ['vine', 94, 21]],
    pickups: [{ kind: 'item', id: 'sleeve.1', x: 88, y: 11, talk: 'C7-gown' }],
    hints: [{ x: 11, range: 4, text: 'hint.vine' }, { x: 56, range: 4, rows: [14, 24], text: 'hint.sprayer' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'li_lake', spawn: 'right' }, { rect: [111, 20, 1, 4], to: 'li_gate', spawn: 'left' }],
    spawns: { left: [3, 24], right: [108.5, 24] },
  },
  {
    // El alambrado de Verdín, con un hueco del tamaño de quien no se queja.
    ...VERGE, id: 'li_gate', name: 'room.li_gate', width: 70, height: 26, map: [13.5, 2, 2.5, 1],
    solids: [[0, 22, 70, 4], [0, 0, 1, 18], [69, 0, 1, 18], [34, 6, 3, 13], [48, 18, 8, 4]],
    platforms: [[25, 17, 5], [28, 12, 5]],
    puddles: [[40, 22, 6]],
    rings: [[43, 9]],
    props: [...row('eyeflower/s', 22, 10, 62), ...row('vialcrate', 22, 20), ...row('sign/gas', 22, 29), ...row('bellpost', 22, 66)],
    enemies: [['vial', 24, 22], ['vine', 52, 18], ['vial', 58, 22]],
    pickups: [{ kind: 'core', id: 'core.fence', x: 35.5, y: 6 }],
    exits: [{ rect: [0, 18, 1, 4], to: 'li_field', spawn: 'right' }, { rect: [69, 18, 1, 4], to: 'pr_square', spawn: 'left' }],
    spawns: { left: [3, 22], right: [66.5, 22] },
  },
  {
    // Debajo del lago: una caseta de quien midió el agua hasta que nadie le pidió los números.
    ...VERGE, id: 'li_hut', name: 'room.li_hut', theme: 'lab', backdrop: 'lab', music: 'lab', width: 42, height: 23, map: [7, 3, 1.5, 1],
    solids: [[0, 19, 42, 4], [0, 0, 42, 5], [0, 5, 1, 14], [41, 5, 1, 14], [26, 12, 15, 1]],
    platforms: [[20, 15, 5]],
    props: [...row('door', 19, 6), ...row('ledgerdesk', 19, 14), ...row('files', 19, 20), ...row('jars', 19, 32)],
    enemies: [['reagent', 30, 19]],
    pickups: [{ kind: 'relic', id: 'relic.22', x: 37, y: 12 }],
    exits: [{ rect: [5, 16, 2, 3], to: 'li_lake', spawn: 'hut', door: true, by: 'up' }],
    spawns: { door: [6, 19] },
  },
];

/** Quienes viven en Promedio. Antes contestan «cinco»; después, lo que les pasa. */
const AVERAGE: NpcDef[] = [
  { id: 'volunteer', x: 55, y: 19, talk: 'C7-volunteer-1', after: [{ when: ['C7-11'], talk: 'C7-volunteer-2' }], requires: 'C7-03' },
  { id: 'sloth', x: 68, y: 19, talk: 'C7-sloth-1', again: 'C7-sloth-2', after: [{ when: ['kill.vial.10', 'C7-sloth-1'], talk: 'C7-sloth-3', once: true }], requires: 'C7-03', faceLeft: true },
  { id: 'nico', x: 29, y: 19, talk: 'C7-nico-1', again: 'C7-nico-2', after: [{ when: ['C7-table', 'C7-nico-1'], talk: 'C7-nico-3', once: true }, { when: ['C7-nico-3', 'C7-11'], talk: 'C7-nico-4' }], requires: 'C7-03' },
  { id: 'remedios', x: 46, y: 19, talk: 'C7-remedios-4', after: [{ when: ['C8-turn-candida'], talk: 'C8-turn-remedios', once: true }], requires: 'C7-11', faceLeft: true },
  { id: 'nine', x: 80, y: 19, talk: 'C7-nine-1', again: 'C7-nine-2', requires: 'C7-11', faceLeft: true },
];

export const AVERAGE_ROOMS: RoomDef[] = [
  {
    ...TOWN, id: 'pr_square', name: 'room.pr_square', width: 98, height: 23, map: [16, 2, 4, 1],
    solids: [[0, 19, 98, 4], [0, 0, 1, 15], [97, 0, 1, 15]],
    props: [...row('meanhouse/0', 19, 14, 38, 62), ...row('meanhouse/1', 19, 26, 50, 74), ...row('gownline', 19, 84), ...row('bellpost', 19, 44), ...row('bench', 19, 32, 57, 69.5), ...row('fakeplant', 19, 20.5, 80.5)],
    npcs: AVERAGE,
    beacon: { x: 7, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'li_gate', spawn: 'right' }, { rect: [63, 16, 2, 3], to: 'pr_ward', spawn: 'door', door: true, requires: 'C7-03' }, { rect: [97, 15, 1, 4], to: 'pr_yard', spawn: 'left', requires: 'C7-04' }],
    spawns: { left: [3, 19], beacon: [7, 19], ward: [64, 19], right: [94.5, 19] },
  },
  {
    ...TOWN, id: 'pr_ward', name: 'room.pr_ward', width: 40, height: 23, map: [18, 3, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 40, 7], [0, 7, 1, 12], [39, 7, 1, 12]],
    props: [...row('door', 19, 6), ...row('wardbed', 19, 24, 30, 36), ...row('files', 19, 11.4), ...row('ledgerdesk', 19, 17.6), ...row('jars', 19, 20.6)],
    npcs: [
      { id: 'remedios', x: 15, y: 19, talk: 'C7-remedios-1', again: 'C7-remedios-2', after: [{ when: ['count.sleeve.6', 'C7-remedios-1'], talk: 'C7-remedios-3', once: true }, { when: ['C7-remedios-3'], talk: 'C7-remedios-4' }], requires: 'C7-04' },
      { id: 'fango', x: 27, y: 19, talk: 'C7-fango-1', again: 'C7-fango-2', requires: 'C7-11', faceLeft: true },
    ],
    exits: [{ rect: [5, 16, 2, 3], to: 'pr_square', spawn: 'ward', door: true }],
    spawns: { door: [6, 19] },
  },
  {
    // Entre los tendederos se ve la espalda de la fábrica.
    ...TOWN, id: 'pr_yard', name: 'room.pr_yard', width: 88, height: 26, map: [20, 2, 3.5, 1],
    solids: [[0, 22, 88, 4], [0, 0, 1, 18], [87, 0, 1, 18], [38, 19, 12, 3], [62, 9, 14, 1]],
    platforms: [[24, 18, 5], [52, 16, 5], [58, 12, 4]],
    puddles: [[28, 22, 6], [54, 22, 7]],
    props: [...row('gownline', 22, 12, 22), ...row('gownline', 19, 44), ...row('compost', 22, 70), ...row('gownline', 22, 80)],
    enemies: [['vine', 34, 22], ['sprayer', 68, 22], ['vial', 48, 19]],
    pickups: [{ kind: 'item', id: 'sleeve.2', x: 73, y: 9, talk: 'C7-gown' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'pr_square', spawn: 'right' }, { rect: [87, 18, 1, 4], to: 'in_door', spawn: 'left' }],
    spawns: { left: [3, 22], right: [84.5, 22] },
  },
];
