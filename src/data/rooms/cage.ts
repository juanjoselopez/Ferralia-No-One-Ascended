/** La Jaula y la Corona, capítulo 8.2: oscuridad entre relámpagos, y después ni una sola sombra. */
import type { PropDef, RoomDef } from '../../core/types';

const CAGE = { theme: 'cage', backdrop: 'cage', music: 'cage', dark: 'deep' } as const;
const CROWN = { theme: 'crown', backdrop: 'crown', music: 'crown' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const near = (frame: string, y: number, ...columns: number[]): PropDef[] => row(frame, y, ...columns).map((prop) => ({ ...prop, front: true }));

export const CAGE_ROOMS: RoomDef[] = [
  {
    // Se ve cuando cae un rayo. El resto del tiempo, hay que acordarse.
    ...CAGE, id: 'ja_ring', name: 'room.ja_ring', width: 90, height: 30, map: [1, 6, 3.5, 1],
    solids: [[0, 24, 28, 6], [34, 24, 14, 6], [56, 24, 34, 6], [0, 0, 1, 24], [89, 0, 1, 20], [0, 0, 90, 2]],
    platforms: [[70, 19, 5], [76, 15, 6]],
    spikes: [[28, 29, 6], [48, 29, 8]],
    storm: { ms: 3600 },
    props: [...row('door', 24, 5), ...row('cagebars', 24, 20, 66), ...near('cagebars', 25, 41)],
    beacon: { x: 10, y: 24, spawn: 'beacon' },
    enemies: [['rodman', 62, 24]],
    examine: [{ x: 79, y: 15, talk: 'C8-perch' }],
    hints: [{ x: 23, range: 4, text: 'hint.flash' }],
    exits: [{ rect: [4, 21, 2, 3], to: 'mi_yard', spawn: 'cage', door: true }, { rect: [89, 20, 1, 4], to: 'ja_walk', spawn: 'left' }],
    spawns: { door: [5, 24], beacon: [10, 24], right: [86.5, 24] },
  },
  {
    ...CAGE, id: 'ja_walk', name: 'room.ja_walk', width: 120, height: 34, map: [4.5, 6, 4.5, 1],
    solids: [[0, 26, 14, 8], [106, 26, 14, 8], [48, 24, 14, 10], [84, 27, 9, 7], [0, 0, 1, 22], [119, 0, 1, 22], [0, 0, 120, 2]],
    platforms: [[17, 25, 4], [25, 23, 4], [33, 25, 4], [41, 23, 4], [46, 19, 3], [51, 14, 5], [95, 25, 4], [101, 24, 3]],
    cables: [[58, 19.4, 86, 22]],
    spikes: [[14, 33, 34], [62, 33, 22], [93, 33, 13]],
    storm: { ms: 3200 },
    props: [...row('cagebars', 24, 55), ...row('cablepost', 24, 58.6), ...near('cagebars', 28, 110)],
    enemies: [['bat', 30, 14], ['bat', 74, 13], ['rodman', 88, 27]],
    pickups: [{ kind: 'gear', id: 'gear.cage', x: 53.5, y: 14 }],
    exits: [{ rect: [0, 22, 1, 4], to: 'ja_ring', spawn: 'right' }, { rect: [119, 22, 1, 4], to: 'ja_sockets', spawn: 'left' }],
    spawns: { left: [3, 26], right: [116.5, 26] },
  },
  {
    // Tres antenas y tres puertas, casi a tientas.
    ...CAGE, id: 'ja_sockets', name: 'room.ja_sockets', width: 100, height: 32, map: [9, 6, 3.5, 1],
    solids: [[0, 26, 100, 6], [0, 0, 1, 22], [99, 0, 1, 22], [28, 0, 2, 22], [58, 0, 2, 22], [86, 0, 2, 22], [40, 21, 8, 5], [0, 0, 100, 2]],
    platforms: [[33, 17, 5], [40, 12, 6]],
    storm: { ms: 3000 },
    rods: [
      { x: 20, floor: 26, gate: { id: 'rod.3', column: 28, floor: 26 } },
      { x: 44, floor: 21, gate: { id: 'rod.4', column: 58, floor: 26 } }, { x: 53, floor: 26, up: true },
      { x: 80, floor: 26, gate: { id: 'rod.5', column: 86, floor: 26 } }, { x: 66, floor: 26, up: true }, { x: 73, floor: 26, up: true },
    ],
    props: [...row('cagebars', 26, 12, 70)],
    enemies: [['jumper', 36, 26], ['rodman', 76, 26]],
    pickups: [{ kind: 'core', id: 'core.sockets', x: 43, y: 12 }],
    exits: [{ rect: [0, 22, 1, 4], to: 'ja_walk', spawn: 'right' }, { rect: [99, 22, 1, 4], to: 'ja_dark', spawn: 'left' }],
    spawns: { left: [3, 26], right: [96.5, 26] },
  },
  {
    // Aquí no llega ni la tormenta.
    ...CAGE, id: 'ja_dark', name: 'room.ja_dark', width: 100, height: 32, map: [12.5, 6, 3.5, 1],
    solids: [[0, 24, 30, 8], [40, 26, 18, 6], [70, 24, 30, 8], [0, 0, 1, 20], [99, 0, 1, 20], [0, 0, 100, 2]],
    platforms: [[32, 23, 4], [60, 25, 4], [66, 23, 3], [46, 21, 5], [40, 16, 5]],
    spikes: [[30, 31, 10], [58, 31, 12]],
    props: [...row('cagebars', 24, 14, 82)],
    beacon: { x: 90, y: 24, spawn: 'beacon' },
    enemies: [['jumper', 50, 26]],
    pickups: [{ kind: 'item', id: 'stray.6', x: 42.5, y: 16, talk: 'C8-stray' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'ja_sockets', spawn: 'right' }, { rect: [99, 20, 1, 4], to: 'ja_thunder', spawn: 'left' }],
    spawns: { left: [3, 24], beacon: [90, 24], right: [96.5, 24] },
  },
  {
    ...CAGE, id: 'ja_thunder', name: 'room.ja_thunder', music: 'none', width: 40, height: 23, autosave: true, map: [16, 6, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    storm: { ms: 3300 },
    props: [...row('cagebars', 19, 5, 35)],
    exits: [{ rect: [0, 15, 1, 4], to: 'ja_dark', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'co_lobby', spawn: 'left', requires: 'C8-wake' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];

export const CROWN_ROOMS: RoomDef[] = [
  {
    // Ni una sola sombra: hay lámparas hasta debajo de las lámparas.
    ...CROWN, id: 'co_lobby', name: 'room.co_lobby', width: 94, height: 26, map: [16, 4, 3.5, 1],
    solids: [[0, 22, 94, 4], [0, 0, 1, 18], [93, 0, 1, 18], [0, 0, 94, 2], [38, 18, 12, 4]],
    platforms: [[28, 17, 5], [54, 14, 6]],
    pulse: { ms: 3000 },
    arcs: [[34, 2, 22, 'lit'], [74, 2, 22, 'lit'], [79, 2, 22, 'shade']],
    props: [...row('goldcolumn', 22, 5, 26, 60, 90), ...row('wallmirror', 20, 16, 66), ...row('chandelier/1', 6, 16, 44, 66, 84), ...row('goldcolumn', 18, 44)],
    beacon: { x: 11, y: 22, spawn: 'beacon' },
    enemies: [['shifter', 44, 18], ['toll', 58, 10], ['shifter', 66, 22]],
    exits: [{ rect: [0, 18, 1, 4], to: 'ja_thunder', spawn: 'right' }, { rect: [93, 18, 1, 4], to: 'co_hall', spawn: 'left' }],
    spawns: { left: [3, 22], beacon: [11, 22], right: [90.5, 22] },
  },
  {
    // Todo lo aprendido, con alfombra.
    ...CROWN, id: 'co_hall', name: 'room.co_hall', width: 126, height: 36, map: [19.5, 4, 4.5, 1],
    solids: [[0, 30, 26, 6], [46, 30, 40, 6], [104, 30, 22, 6], [0, 0, 1, 26], [125, 0, 1, 26], [0, 0, 126, 2], [18, 2, 2, 24], [68, 2, 2, 24], [92, 26, 6, 10], [46, 14, 22, 1], [104, 14, 21, 1], [104, 2, 1, 8], [96, 2, 2, 20]],
    platforms: [[58, 24, 5], [49, 19, 7], [43, 18, 3], [108, 25, 4], [114, 20, 4], [99, 17, 4]],
    spikes: [[26, 35, 20], [86, 35, 18]],
    pulse: { ms: 3000, on: 0.5 },
    fences: [[18, 30], [97, 26]],
    steps: [[28, 28, 3, 'lit'], [34, 26, 3, 'shade'], [40, 28, 3, 'lit'], [87, 28, 3, 'shade']],
    circuits: [{ id: 'crown.circuit', column: 68, floor: 30, nodes: [[60, 28], [64, 23], [66.4, 27]] }],
    bridges: [{ id: 'crown.bridge', column: 104, floor: 14, nodes: [[99.4, 12], [102.4, 6]] }],
    props: [...row('goldcolumn', 30, 10, 54, 80, 112), ...row('wallmirror', 28, 48.6, 75), ...row('chandelier/1', 6, 10, 32, 57, 78, 96), ...row('door', 14, 120)],
    enemies: [['shifter', 54, 30], ['toll', 62, 18], ['shifter', 78, 30], ['jumper', 112, 30]],
    pickups: [{ kind: 'gear', id: 'gear.crown', x: 48.5, y: 14 }],
    hints: [{ x: 57, range: 4, rows: [20, 30], text: 'hint.circuit', until: 'crown.circuit', needs: 'can.storm' }, { x: 100.5, range: 2, rows: [6, 17], text: 'hint.bridge', until: 'crown.bridge', needs: 'can.arc' }],
    exits: [{ rect: [0, 26, 1, 4], to: 'co_lobby', spawn: 'right' }, { rect: [125, 26, 1, 4], to: 'co_office', spawn: 'left' }, { rect: [119, 11, 2, 3], to: 'co_attic', spawn: 'door', door: true, needs: 'can.arc' }],
    spawns: { left: [3, 30], right: [122.5, 30], attic: [120, 14] },
  },
  {
    // Las cuentas. Un cuarenta por ciento va a un lugar que no está en ningún mapa.
    ...CROWN, id: 'co_office', name: 'room.co_office', music: 'none', width: 56, height: 23, map: [24, 4, 2.5, 1],
    solids: [[0, 19, 56, 4], [0, 0, 1, 15], [55, 0, 1, 15], [0, 0, 56, 3]],
    props: [...row('goldcolumn', 19, 6, 50), ...row('kadeledger', 19, 30), ...row('throne', 19, 36.4), ...row('wallmirror', 17, 18, 44), ...row('files', 19, 23), ...row('chandelier/1', 7, 14, 30, 44)],
    beacon: { x: 10, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'co_hall', spawn: 'right' }, { rect: [55, 15, 1, 4], to: 'co_kade', spawn: 'left', requires: 'C8-10' }],
    spawns: { left: [3, 19], beacon: [10, 19], right: [52.5, 19] },
  },
  {
    ...CROWN, id: 'co_kade', name: 'room.co_kade', music: 'none', width: 40, height: 23, autosave: true, map: [26.5, 4, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 19], [0, 0, 40, 3]],
    platforms: [[8, 14, 5], [27, 14, 5]],
    props: [...row('goldcolumn', 19, 4, 36), ...row('wallmirror', 17, 13, 27)],
    exits: [{ rect: [0, 15, 1, 4], to: 'co_office', spawn: 'right' }],
    spawns: { left: [3, 19] },
  },
  {
    // Donde Kade guarda lo que le daba miedo tirar.
    ...CROWN, id: 'co_attic', name: 'room.co_attic', music: 'crown', width: 60, height: 26, dark: 'dim', map: [21, 3, 2, 1],
    solids: [[0, 22, 60, 4], [0, 0, 1, 22], [59, 0, 1, 22], [0, 0, 60, 3], [40, 14, 19, 1]],
    platforms: [[26, 18, 5], [33, 15, 5]],
    props: [...row('door', 22, 6), ...row('throne', 22, 18), ...row('chandelier/0', 22, 30), ...row('wallmirror', 22, 46), ...row('files', 22, 52)],
    enemies: [['rodman', 36, 22]],
    pickups: [{ kind: 'relic', id: 'relic.27', x: 54, y: 14 }, { kind: 'core', id: 'core.attic', x: 55, y: 22 }],
    exits: [{ rect: [5, 19, 2, 3], to: 'co_hall', spawn: 'attic', door: true }],
    spawns: { door: [6, 22] },
  },
];
