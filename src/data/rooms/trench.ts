/**
 * La Zanja, bajo la cisterna del Parador, y el Pozo Guardado, al otro lado del vidrio grueso.
 * La Zanja va de este a oeste y sale por una escotilla al Muro de las huellas.
 */
import type { PropDef, RoomDef } from '../../core/types';

const BASE = { theme: 'trench', backdrop: 'trench', music: 'trench', dark: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

const TUNNELS: RoomDef[] = [
  {
    // Un pozo de ventilación: sin Manto no hay caída posible.
    ...BASE, id: 'g_mouth', name: 'room.g_mouth', width: 44, height: 52, map: [30, 5, 1.5, 2],
    solids: [[0, 48, 44, 4], [0, 0, 44, 3], [0, 0, 1, 44], [43, 0, 1, 52], [32, 9, 12, 2], [31, 30, 12, 2], [35, 24, 8, 2]],
    carve: [[15, 48, 20, 4]],
    spikes: [[15, 51, 20]],
    marks: [{ id: 'mark.mouth', column: 35, floor: 30 }],
    pickups: [{ kind: 'core', id: 'core.mouth', x: 40, y: 30 }],
    brittle: [[25, 32, 3], [16, 26, 3]],
    props: [...row('ladder', 9, 40), ...row('ladder', 7, 40), ...row('ladder', 48, 11), ...row('ladder', 46, 11), ...row('ladder', 44, 11), ...row('ladder', 42, 11), ...row('drain', 41, 11), ...row('sacks', 48, 4)],
    enemies: [['bat', 22, 20], ['bat', 14, 36]],
    exits: [{ rect: [39, 6, 2, 3], to: 'g_cellar', spawn: 'hatch', door: true, by: 'up' }, { rect: [10, 45, 2, 3], to: 'g_cellar', spawn: 'hatch', door: true, by: 'up' }, { rect: [0, 44, 1, 4], to: 'g_bunks', spawn: 'right' }],
    spawns: { top: [40, 9], left: [3, 48] },
  },
  {
    ...BASE, id: 'g_bunks', name: 'room.g_bunks', width: 92, height: 23, map: [26.5, 6, 3.5, 1],
    solids: [[0, 19, 92, 4], [0, 0, 92, 4], [0, 4, 1, 11], [91, 4, 1, 11], [44, 17, 2, 2], [4, 10, 9, 2]],
    carve: [[52, 19, 15, 4]],
    spikes: [[52, 22, 15]],
    brittle: [[52, 19, 15]],
    echoes: [[21, 15, 3], [14, 13, 3]],
    recalls: [{ x: 28, y: 19, talk: 'C3-recall-trench', needs: 'sound.got' }],
    props: [...row('bunk', 19, 84, 78, 72, 33, 28, 23), ...row('sacks', 19, 48.5, 14), ...row('bedroll', 19, 69), ...row('crate', 19, 88)],
    enemies: [['sentry', 40, 19], ['sapper', 74, 19], ['sentry', 9, 19]],
    pickups: [{ kind: 'gear', id: 'gear.bunks', x: 6, y: 10 }],
    hints: [{ x: 68, range: 3, text: 'hint.brittle' }],
    exits: [{ rect: [91, 15, 1, 4], to: 'g_mouth', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'g_sap', spawn: 'right' }],
    spawns: { right: [88.5, 19], left: [3, 19] },
  },
  {
    ...BASE, id: 'g_sap', name: 'room.g_sap', width: 98, height: 23, map: [23, 6, 3.5, 1],
    solids: [[0, 19, 98, 4], [0, 0, 98, 4], [0, 4, 1, 11], [97, 4, 1, 11], [46, 16, 6, 3], [52, 17, 2, 2], [82, 11, 15, 1], [82, 4, 1, 3], [94, 4, 1, 3]],
    seals: [{ id: 'sap.root', column: 82, floor: 11 }],
    blastdoors: [{ id: 'blast.sap', column: 94, floor: 11 }],
    carve: [[64, 19, 12, 4], [22, 19, 9, 4]],
    spikes: [[64, 22, 12], [22, 22, 9]],
    brittle: [[64, 19, 12], [22, 19, 9]],
    platforms: [[45, 12, 5], [77, 14, 4]],
    props: [...row('sacks', 19, 92, 58, 18, 6), ...row('table', 16, 49), ...row('innerdoor', 19, 85, 38)],
    enemies: [['sapper', 84, 19], ['sapper', 59, 19], ['sentry', 42, 19], ['sapper', 14, 19]],
    pickups: [{ kind: 'item', id: 'badge.2', x: 47.5, y: 12 }, { kind: 'core', id: 'core.sap', x: 90, y: 11 }, { kind: 'core', id: 'core.sapper', x: 96, y: 11 }],
    exits: [{ rect: [97, 15, 1, 4], to: 'g_bunks', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'g_signal', spawn: 'right' }],
    spawns: { right: [94.5, 19], left: [3, 19] },
  },
  {
    // Aquí Eco aprende a recordar. El foso solo se cruza con lo que hubo.
    ...BASE, id: 'g_signal', name: 'room.g_signal', music: 'chamber', width: 74, height: 23, map: [20.5, 6, 2.5, 1],
    solids: [[0, 19, 74, 4], [0, 0, 74, 4], [0, 4, 1, 11], [73, 4, 1, 11], [40, 11, 14, 1], [40, 4, 1, 7], [46, 4, 1, 3]],
    carve: [[8, 19, 24, 4]],
    spikes: [[8, 22, 24]],
    echoes: [[8, 19, 24]],
    runners: [[58, 19, -1, 8]],
    cracks: [{ id: 'crack.signal', column: 46, floor: 11 }],
    platforms: [[52, 15, 4]],
    pickups: [{ kind: 'gear', id: 'gear.signal', x: 43, y: 11 }],
    props: [...row('console', 19, 47), ...row('sacks', 19, 36, 69), ...row('table', 19, 60)],
    beacon: { x: 65, y: 19, spawn: 'beacon' },
    hints: [{ x: 35, range: 4, text: 'hint.recall' }],
    exits: [{ rect: [73, 15, 1, 4], to: 'g_sap', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'g_gallery', spawn: 'right' }],
    spawns: { right: [70.5, 19], left: [3, 19], beacon: [65, 19] },
  },
  {
    // Puentes y escaleras del Recuerdo, con un Eco Roto en cada tramo.
    ...BASE, id: 'g_gallery', name: 'room.g_gallery', width: 102, height: 28, map: [16.5, 6, 4, 1],
    solids: [[0, 24, 102, 4], [0, 0, 102, 3], [0, 12, 13, 2], [101, 3, 1, 17], [0, 12, 1, 16], [13, 12, 1, 8]],
    carve: [[64, 24, 24, 4]],
    spikes: [[64, 27, 24]],
    echoes: [[64, 24, 24], [30, 21, 6], [22, 18, 6], [15, 15, 6]],
    runners: [[92, 24, -1, 6], [48, 24, -1, 6]],
    panes: [{ id: 'gallery.pane', column: 13, floor: 24 }],
    props: [...row('sacks', 24, 96, 60, 40), ...row('bunk', 24, 46), ...row('innerdoor', 24, 19), ...row('sacks', 12, 8)],
    enemies: [['broken', 75, 17], ['sentry', 51, 24], ['sapper', 40, 24], ['broken', 26, 11]],
    pickups: [{ kind: 'gear', id: 'gear.gallery', x: 5, y: 24 }],
    exits: [{ rect: [101, 20, 1, 4], to: 'g_signal', spawn: 'left' }, { rect: [0, 8, 1, 4], to: 'g_doors', spawn: 'right' }],
    spawns: { right: [98.5, 24], left: [3, 12] },
  },
  {
    ...BASE, id: 'g_doors', name: 'room.g_doors', width: 76, height: 23, map: [13.5, 6, 3, 1],
    solids: [[0, 19, 76, 4], [0, 0, 76, 4], [0, 4, 1, 11], [75, 4, 1, 11], [42, 4, 1, 11]],
    sparkDoors: [{ id: 'doors.in', column: 42, floor: 19, node: [38, 16.5] }],
    props: [...row('innerdoor', 19, 66, 58, 50, 30, 22), ...row('sacks', 19, 10), ...row('bedroll', 19, 34)],
    enemies: [['sapper', 60, 19], ['sentry', 26, 19], ['sapper', 14, 19]],
    pickups: [{ kind: 'relic', id: 'relic.6', x: 34.5, y: 19 }],
    exits: [{ rect: [75, 15, 1, 4], to: 'g_gallery', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'g_command', spawn: 'right' }],
    spawns: { right: [72.5, 19], left: [3, 19] },
  },
  {
    theme: 'trench', backdrop: 'trench', music: 'trench', id: 'g_command', name: 'room.g_command', width: 40, height: 23, autosave: true, map: [11.5, 6, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19], [0, 0, 40, 3]],
    carve: [[39, 15, 1, 4]],
    props: [...row('innerdoor', 19, 3), ...row('ladder', 19, 33), ...row('ladder', 17, 33), ...row('ladder', 15, 33), ...row('ladder', 13, 33), ...row('drain', 12, 33)],
    exits: [{ rect: [39, 15, 1, 4], to: 'g_doors', spawn: 'left' }, { rect: [32, 16, 2, 3], to: 'g_wall', spawn: 'hatch', door: true, by: 'up', requires: 'order.dead' }],
    spawns: { right: [36.5, 19], hatch: [33, 19] },
  },
];

const WELL: RoomDef[] = [
  {
    // Las tres habilidades del Yermo, una después de otra.
    theme: 'glass', backdrop: 'trench', music: 'trench', id: 'g_sunken', name: 'room.g_sunken', width: 108, height: 28, map: [34, 4, 3, 1],
    solids: [[0, 24, 108, 4], [0, 0, 108, 3], [61, 9, 4, 15], [90, 3, 1, 17], [75, 14, 6, 2]],
    carve: [[18, 24, 24, 4]],
    spikes: [[18, 27, 24]],
    echoes: [[18, 24, 24]],
    drafts: [[55, 24, 6]],
    panes: [{ id: 'sunken.pane', column: 90, floor: 24 }],
    props: [...row('pipe/h', 22, 8, 14, 48), ...row('shards', 24, 46, 70, 86), ...row('gauge', 24, 100)],
    enemies: [['scorpion', 46, 24], ['helio', 84, 24], ['mirrorer', 74, 24]],
    pickups: [{ kind: 'gear', id: 'gear.sunken', x: 78, y: 14 }],
    hints: [{ x: 87, range: 3, text: 'hint.pane' }],
    beacon: { x: 100, y: 24, spawn: 'beacon' },
    exits: [{ rect: [0, 0, 1, 24], to: 'g_cellar', spawn: 'right' }, { rect: [107, 0, 1, 24], to: 'g_well', spawn: 'left' }],
    spawns: { left: [3, 24], right: [105, 24], beacon: [100, 24] },
  },
  {
    theme: 'glass', backdrop: 'glass', music: 'glass', id: 'g_well', name: 'room.g_well', width: 40, height: 23, autosave: true, map: [37, 4, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19]],
    carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    platforms: [[11, 15, 6], [23, 15, 6]],
    echoes: [[6, 19, 27]],
    exits: [{ rect: [0, 15, 1, 4], to: 'g_sunken', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'g_gate', spawn: 'left', requires: 'breaker.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    // El agua, la tubería que la máquina dejó en paz y la puerta de la fábrica.
    theme: 'glass', backdrop: 'glass', music: 'glass', id: 'g_gate', name: 'room.g_gate', width: 92, height: 23, map: [39, 4, 2.5, 1],
    solids: [[0, 19, 92, 4], [72, 0, 20, 15], [68, 11, 4, 1]], platforms: [[62, 15, 4]],
    // El nodo está al fondo de su propia bóveda: solo lo alcanza una Chispa con la Celda mayor.
    carve: [[72, 7, 16, 4]], sparkDoors: [{ id: 'gate.vault', column: 72, floor: 11, node: [86, 7.8] }],
    panes: [{ id: 'crisol.gate', column: 73, floor: 19 }],
    props: [...row('pump', 19, 15), ...row('pipe', 18, 22, 28, 34), ...row('shards', 19, 6, 52, 64), ...row('ladder', 19, 47), ...row('hatch', 19, 47), ...row('cairn', 19, 56)],
    beacon: { x: 41, y: 19, spawn: 'beacon' },
    pickups: [{ kind: 'relic', id: 'relic.7', x: 10, y: 19 }, { kind: 'core', id: 'core.gate', x: 84, y: 11 }],
    exits: [
      { rect: [0, 0, 1, 19], to: 'g_well', spawn: 'right' }, { rect: [46, 16, 2, 3], to: 'g_door', spawn: 'hatch', door: true, by: 'up' },
      { rect: [91, 15, 1, 4], to: 'f_gate', spawn: 'left' },
    ],
    spawns: { left: [3, 19], beacon: [41, 19], hatch: [47, 19], right: [88.5, 19] },
  },
];

export const TRENCH_ROOMS: RoomDef[] = [...TUNNELS, ...WELL];
