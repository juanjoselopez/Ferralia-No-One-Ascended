/** El Tendido y Mediodía, capítulo 8.1: torres en plena tormenta y un pueblo donde nunca se apaga la luz. */
import type { NpcDef, PropDef, RoomDef } from '../../core/types';

const LINE = { theme: 'line', backdrop: 'line', music: 'line' } as const;
const NOON = { theme: 'noon', backdrop: 'noon', music: 'noon' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const LINE_ROOMS: RoomDef[] = [
  {
    // La cabina llega hasta donde llega. El resto se hace colgando.
    ...LINE, id: 'te_dock', name: 'room.te_dock', width: 72, height: 30, map: [1, 3, 3, 1],
    solids: [[0, 22, 24, 8], [48, 22, 24, 8], [0, 0, 1, 22], [71, 0, 1, 18]],
    cables: [[20, 17.6, 50, 18.4]],
    props: [...row('pylon', 22, 15, 57), ...row('cablepost', 22, 20.6, 49.6), ...row('crate', 22, 18), ...row('mailbags', 22, 11)],
    beacon: { x: 13, y: 22, spawn: 'beacon' },
    enemies: [['bat', 34, 12]],
    hints: [{ x: 19.5, range: 3, text: 'hint.cable' }],
    exits: [{ rect: [5, 19, 3, 3], to: 'roofs', spawn: 'cabin', door: true, by: 'down', requires: 'C8-02' }, { rect: [71, 18, 1, 4], to: 'te_lines', spawn: 'left' }],
    spawns: { cabin: [7, 22], beacon: [13, 22], right: [68.5, 22] },
  },
  {
    // De torre en torre. Soltarse a mitad de camino también lleva a algún lado.
    ...LINE, id: 'te_lines', name: 'room.te_lines', width: 124, height: 36, map: [4, 3, 4.5, 1],
    solids: [[0, 24, 16, 12], [40, 20, 9, 16], [74, 26, 8, 10], [106, 24, 18, 12], [54, 31, 8, 5], [0, 0, 1, 20], [123, 0, 1, 20]],
    platforms: [[7, 19, 6], [42, 14, 4], [76, 21, 5]],
    cables: [[11, 14.6, 42, 16.6], [46.5, 15.6, 76, 22.6], [79.5, 16.8, 108, 20.4]],
    rings: [[67, 23], [71, 19]],
    storm: { ms: 5400 },
    props: [...row('pylon', 24, 5, 116), ...row('pylon', 20, 44.5), ...row('pylon', 26, 78)],
    enemies: [['bat', 26, 11], ['bat', 62, 13], ['spool', 116, 24]],
    pickups: [{ kind: 'gear', id: 'gear.line', x: 58, y: 31 }, { kind: 'item', id: 'stray.1', x: 44, y: 14, talk: 'C8-stray' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'te_dock', spawn: 'right' }, { rect: [123, 20, 1, 4], to: 'te_storm', spawn: 'left' }],
    spawns: { left: [3, 24], right: [120.5, 24] },
  },
  {
    // El rayo prefiere lo más alto que tenga cerca. Se le puede sugerir qué.
    ...LINE, id: 'te_storm', name: 'room.te_storm', width: 104, height: 28, map: [8.5, 3, 4, 1],
    solids: [[0, 22, 104, 6], [0, 0, 1, 18], [103, 0, 1, 18], [34, 0, 2, 18], [52, 18, 8, 4], [70, 0, 2, 18]],
    platforms: [[78, 17, 4], [85, 12, 6]],
    storm: { ms: 3800 },
    rods: [{ x: 27, floor: 22, gate: { id: 'rod.1', column: 34, floor: 22 } }, { x: 55, floor: 18, gate: { id: 'rod.2', column: 70, floor: 22 } }, { x: 64, floor: 22, up: true }],
    props: [...row('cablepost', 22, 12, 44, 92), ...row('coal', 22, 19)],
    enemies: [['rodman', 45, 22], ['rodman', 84, 22]],
    pickups: [{ kind: 'core', id: 'core.storm', x: 88, y: 12 }],
    hints: [{ x: 24, range: 5, text: 'hint.rod', until: 'rod.1' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'te_lines', spawn: 'right' }, { rect: [103, 18, 1, 4], to: 'te_climb', spawn: 'left' }],
    spawns: { left: [3, 22], right: [100.5, 22] },
  },
  {
    // Por dentro de la torre más alta.
    ...LINE, id: 'te_climb', name: 'room.te_climb', width: 52, height: 62, map: [12.5, 1, 2, 3],
    solids: [[0, 58, 52, 4], [0, 0, 1, 54], [51, 0, 1, 6], [51, 10, 1, 48], [36, 10, 15, 2], [3, 41, 8, 1], [1, 13, 5, 1], [42, 24, 9, 1]],
    platforms: [[10, 54, 5], [18, 50, 5], [27, 46, 5], [37, 42, 9], [12, 37, 5], [20, 33, 5], [12, 29, 5], [4, 25, 5], [12, 21, 5], [7, 17, 3], [20, 17, 5], [28, 13, 5]],
    cables: [[42, 37.6, 9, 38.2], [22, 13.4, 45, 20.4]],
    storm: { ms: 6200 },
    props: [...row('cablepost', 42, 43.6), ...row('crate', 58, 44, 46.4)],
    enemies: [['bat', 30, 38], ['bat', 26, 24], ['rodman', 34, 58]],
    pickups: [{ kind: 'gear', id: 'gear.pylon', x: 48, y: 24 }, { kind: 'relic', id: 'relic.25', x: 3, y: 13 }, { kind: 'item', id: 'stray.2', x: 6, y: 25, talk: 'C8-stray' }],
    exits: [{ rect: [0, 54, 1, 4], to: 'te_storm', spawn: 'right' }, { rect: [51, 6, 1, 4], to: 'te_gate', spawn: 'left' }],
    spawns: { left: [3, 58], right: [48.5, 10] },
  },
  {
    // Del otro lado de esta loma siempre es de día.
    ...LINE, id: 'te_gate', name: 'room.te_gate', width: 80, height: 26, map: [14.5, 1, 3, 1],
    solids: [[0, 22, 24, 4], [46, 22, 34, 4], [0, 0, 1, 18], [79, 0, 1, 18]],
    cables: [[20, 17.6, 48, 18.4]],
    spikes: [[24, 25, 22]],
    storm: { ms: 5200 },
    props: [...row('pylon', 22, 12), ...row('cablepost', 22, 20.6, 47.6), ...row('noonlamp/1', 22, 66, 75), ...row('linesign', 22, 70.6)],
    enemies: [['rodman', 56, 22], ['spool', 63, 22]],
    examine: [{ x: 70.6, y: 22, talk: 'C8-sign' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'te_climb', spawn: 'right' }, { rect: [79, 18, 1, 4], to: 'mi_square', spawn: 'left' }],
    spawns: { left: [3, 22], right: [76.5, 22] },
  },
];

/** Vecinos de Mediodía. Antes no duermen; después, cuesta despertarlos. */
const NEIGHBORS: NpcDef[] = [
  { id: 'casimiro', x: 25, y: 19, talk: 'C8-casimiro-1', again: 'C8-casimiro-2', after: [{ when: ['count.blind.3', 'C8-casimiro-1'], talk: 'C8-casimiro-3', once: true }, { when: ['C8-casimiro-3'], talk: 'C8-casimiro-4' }, { when: ['C8-13'], talk: 'C8-casimiro-5' }], requires: 'C8-03' },
  { id: 'dominga', x: 38, y: 19, talk: 'C8-dominga-1', again: 'C8-dominga-2', after: [{ when: ['kill.toll.8', 'C8-dominga-1'], talk: 'C8-dominga-3', once: true }, { when: ['C8-dominga-3'], talk: 'C8-dominga-4' }, { when: ['C8-13'], talk: 'C8-dominga-5' }], requires: 'C8-03', faceLeft: true },
  { id: 'abel', x: 85, y: 19, talk: 'C8-abel-1', again: 'C8-abel-2', after: [{ when: ['C8-perch', 'C8-abel-1'], talk: 'C8-abel-3', once: true }, { when: ['C8-abel-3'], talk: 'C8-abel-4' }, { when: ['C8-13'], talk: 'C8-abel-5' }], requires: 'C8-03', faceLeft: true },
];

export const NOON_ROOMS: RoomDef[] = [
  {
    ...NOON, id: 'mi_square', name: 'room.mi_square', width: 104, height: 23, map: [17.5, 1, 4, 1],
    solids: [[0, 19, 104, 4], [0, 0, 1, 15], [103, 0, 1, 15]],
    props: [...row('noonhouse/0', 19, 18, 45, 92), ...row('noonhouse/1', 19, 31, 70), ...row('noonclock/0', 19, 56), ...row('noonlamp/1', 19, 11, 38.6, 62, 81, 98), ...row('linesign', 19, 76), ...row('bench', 19, 50, 64)],
    npcs: NEIGHBORS,
    beacon: { x: 7, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'te_gate', spawn: 'right' }, { rect: [69, 16, 2, 3], to: 'mi_ward', spawn: 'door', door: true, requires: 'C8-03' }, { rect: [103, 15, 1, 4], to: 'mi_yard', spawn: 'left', requires: 'C8-05' }],
    spawns: { left: [3, 19], beacon: [7, 19], ward: [70, 19], right: [100.5, 19] },
  },
  {
    // Cuarenta y una camas. Se ven seis; las otras treinta y cinco también cuentan.
    ...NOON, id: 'mi_ward', name: 'room.mi_ward', music: 'noon', width: 56, height: 23, map: [19.5, 2, 1.5, 1],
    solids: [[0, 19, 56, 4], [0, 0, 56, 7], [0, 7, 1, 12], [55, 7, 1, 12]],
    props: [...row('door', 19, 6, 50), ...row('wardbed', 19, 18, 24, 30, 36, 42), ...row('lineboard/1', 15, 12), ...row('ledgerdesk', 19, 10.6)],
    npcs: [{ id: 'salas', x: 14.4, y: 19, talk: 'C8-salas-1', again: 'C8-salas-2', after: [{ when: ['count.hand.2', 'C8-salas-1'], talk: 'C8-salas-3', once: true }, { when: ['C8-salas-3'], talk: 'C8-salas-4' }, { when: ['C8-13'], talk: 'C8-salas-5' }], requires: 'C8-04', faceLeft: true }],
    exits: [{ rect: [5, 16, 2, 3], to: 'mi_square', spawn: 'ward', door: true }, { rect: [49, 16, 2, 3], to: 'mi_boiler', spawn: 'door', door: true, by: 'down', requires: 'C8-04' }],
    spawns: { door: [6, 19], stairs: [50, 19] },
  },
  {
    // El sótano: una caldera, un catre tendido y una lista de turnos con un solo nombre.
    ...NOON, id: 'mi_boiler', name: 'room.mi_boiler', music: 'shift', width: 40, height: 23, map: [21, 2, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 40, 8], [0, 8, 1, 11], [39, 8, 1, 11]],
    props: [...row('door', 19, 5), ...row('coal', 19, 17), ...row('cot', 19, 33.4), ...row('turnboard/0', 15, 12), ...row('lineboard/1', 15, 31)],
    npcs: [
      { id: 'nela', x: 21, y: 19, talk: 'C8-nela-1', again: 'C8-nela-2', after: [{ when: ['switcher.dead'], talk: 'C8-nela-3' }, { when: ['C8-lend'], talk: 'C8-nela-4' }, { when: ['thunder.dead'], talk: 'C8-nela-5' }], requires: 'C8-05', until: 'C8-13' },
      { id: 'pip', x: 24.4, y: 19, talk: 'C8-pip-1', again: 'C8-pip-2', after: [{ when: ['count.stray.6', 'C8-pip-1'], talk: 'C8-pip-3', once: true }, { when: ['C8-pip-3'], talk: 'C8-pip-4' }], requires: 'C8-05', until: 'C8-13', faceLeft: true },
      { id: 'miri', x: 9, y: 19, talk: 'C8-miri-1', requires: 'C8-05', until: 'C8-lend' },
      { id: 'nela', x: 30, y: 19, talk: 'C8-turn-1', again: 'C8-turn-2', after: [{ when: ['C8-turn-remedios'], talk: 'C8-turn-3', once: true }, { when: ['C8-turn-3'], talk: 'C8-turn-4' }], requires: 'C8-13', faceLeft: true },
    ],
    exits: [{ rect: [4, 16, 2, 3], to: 'mi_ward', spawn: 'stairs', door: true, by: 'up' }],
    spawns: { door: [5, 19] },
  },
  {
    // Patios de atrás. Arriba, una reja que zumba: por ahora, solo se mira.
    ...NOON, id: 'mi_yard', name: 'room.mi_yard', width: 100, height: 28, map: [21.5, 1, 3.5, 1],
    solids: [[0, 24, 100, 4], [0, 0, 1, 20], [99, 0, 1, 20], [42, 12, 22, 1], [46, 7, 18, 1], [63, 8, 1, 4], [22, 20, 8, 4]],
    platforms: [[31, 17, 4], [37, 15, 4], [13, 15, 5]],
    fences: [[47, 12]],
    props: [...row('noonhouse/0', 24, 10, 74), ...row('noonlamp/1', 24, 18, 60, 92), ...row('noonlamp/1', 20, 26), ...row('door', 12, 58), ...row('cagebars', 12, 53), ...row('door', 24, 84), ...row('cablepost', 24, 40)],
    enemies: [['toll', 30, 14], ['toll', 66, 18], ['toll', 78, 15]],
    pickups: [{ kind: 'item', id: 'stray.3', x: 15, y: 15, talk: 'C8-stray' }, { kind: 'item', id: 'blind.1', x: 25, y: 20 }, { kind: 'core', id: 'core.yard', x: 61.5, y: 12 }],
    hints: [{ x: 42, range: 3, text: 'hint.fence', until: 'C8-lend' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'mi_square', spawn: 'right' }, { rect: [99, 20, 1, 4], to: 'su_hall', spawn: 'left' }, { rect: [57, 9, 2, 3], to: 'ja_ring', spawn: 'door', door: true, needs: 'can.phase' }, { rect: [83, 21, 2, 3], to: 'bo_volta', spawn: 'lift', door: true, by: 'down', requires: 'volta.dead' }],
    spawns: { left: [3, 24], right: [96.5, 24], cage: [58, 12], lift: [84, 24] },
  },
];
