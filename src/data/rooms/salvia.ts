/** Puerto Salvia, capítulo 3.1: una ciudad en terrazas que se quedó a oscuras. */
import type { NpcDef, PropDef, RoomDef } from '../../core/types';

const HARBOR = { theme: 'harbor', backdrop: 'harbor', music: 'harbor' } as const;
const CELL = 4;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

/** Casas de la segunda línea, apagadas contra el cielo. */
const far = (frame: string, y: number, ...columns: number[]): PropDef[] => row(frame, y, ...columns).map((prop) => ({ ...prop, alpha: 0.38 }));

const SQUARE: NpcDef[] = [
  { id: 'celia', x: 44, y: 22, talk: 'C3-celia-1', again: 'C3-celia-2', after: [{ when: ['buckets.all'], talk: 'C3-celia-3', once: true }, { when: ['C3-celia-3'], talk: 'C3-celia-5' }, { when: ['C3-13'], talk: 'C3-celia-4' }, { when: ['C4-01'], talk: 'C4-celia-1', once: true }, { when: ['C4-celia-1'], talk: 'C4-celia-2' }, { when: ['C4-celia-1', 'count.plank.3'], talk: 'C4-celia-3', once: true }, { when: ['C4-celia-3'], talk: 'C4-celia-4' },
    { when: ['C6-04'], talk: 'C6-celia-1', once: true, unless: 'C6-12' }, { when: ['C6-celia-1'], talk: 'C6-celia-2', unless: 'C6-12' }, { when: ['C6-celia-1', 'count.hinge.3'], talk: 'C6-celia-3', once: true, unless: 'C6-12' }, { when: ['C6-12'], talk: 'C6-celia-5' }, { when: ['C6-12', 'C6-celia-3'], talk: 'C6-celia-4' }, { when: ['C9-18'], talk: 'C9-celia-1', once: true }] },
  { id: 'ramona', x: 62, y: 22, talk: 'C3-ramona-1', again: 'C3-ramona-2', after: [
    { when: ['C3-ramona-1', 'C3-pip-1'], talk: 'C3-ramona-nela', once: true }, { when: ['C3-ramona-1', 'kill.eel.8'], talk: 'C3-ramona-3', once: true }, { when: ['C3-ramona-3'], talk: 'C3-ramona-4' },
  ], faceLeft: true },
  { id: 'miri', x: 67, y: 22, talk: 'C3-miri-1', after: [
    { when: ['item.ledger'], talk: 'C3-account-1', once: true }, { when: ['C3-marks'], talk: 'C3-letter-1' }, { when: ['C3-marks', 'count.mark.6'], talk: 'C3-letter', once: true },
  ], requires: 'C3-05', until: 'C4-01', faceLeft: true },
  { id: 'beto', x: 19.5, y: 22, talk: 'C3-beto-1', after: [{ when: ['C3-mateo-3'], talk: 'C3-beto-2' }, { when: ['C3-13'], talk: 'C3-beto-3' }] },
  { id: 'neighbor', x: 72, y: 22, talk: 'C3-candle-1', after: [{ when: ['C3-mateo-3'], talk: 'C3-candle-2' }], faceLeft: true },
  { id: 'gully', x: 80, y: 22, talk: 'C3-gully-4', requires: 'C3-13', faceLeft: true },
  // La gente de Susurro, desde el final del capítulo 6.
  { id: 'rocco', x: 26.6, y: 22, talk: 'C6-rocco-4', after: [{ when: ['kill.echobat.8', 'C6-rocco-1'], talk: 'C6-rocco-3', once: true }], requires: 'C6-12' },
  { id: 'timo', x: 53, y: 22, talk: 'C6-timo-4', after: [{ when: ['count.sign.4', 'C6-timo-1'], talk: 'C6-timo-3', once: true }, { when: ['C7-08'], talk: 'C7-timo', once: true }], requires: 'C6-12' },
  { id: 'vera', x: 56.4, y: 22, talk: 'C6-vera-5', after: [{ when: ['C6-wheels'], talk: 'C6-vera-nela', once: true }, { when: ['C6-timo-3'], talk: 'C6-vera-4' }], requires: 'C6-12', faceLeft: true },
  { id: 'basalto', x: 87.4, y: 22, talk: 'C6-basalto-1', requires: 'C6-12', faceLeft: true },
];

export const SALVIA_ROOMS: RoomDef[] = [
  {
    // El muelle quedó sin agua. Con el río de vuelta, la dársena se llena.
    ...HARBOR, id: 's_quay', name: 'room.s_quay', width: 92, height: 28, map: [24, 4, 3.5, 1],
    solids: [[0, 22, 92, 6], [0, 0, 1, 18], [91, 0, 1, 18], [66, 11, 9, 1]], carve: [[24, 22, 20, 4]],
    water: [{ x: 24, w: 20, level: 23, needs: 'river.free' }],
    platforms: [[29, 22, 10], [56, 17, 6], [62, 13, 4]],
    props: [
      ...row('boat/0', 25.8, 34), ...row('salvia/1', 22, 60), ...row('salvia/0', 22, 80), ...row('tap', 22, 51), ...row('lamp/off', 22, 10, 47, 72), ...row('crate', 22, 17, 19.6), ...row('barrel', 22, 87), ...row('chalkmark', 21.2, 81.3),
    ],
    npcs: [{ id: 'soldier', x: 53.5, y: 22, talk: 'C3-soldier-1', after: [{ when: ['C3-13'], talk: 'C3-soldier-2' }], faceLeft: true }, { id: 'corwen', x: 20, y: 22, talk: 'C3-corwen-1', requires: 'C3-13' }],
    enemies: [['soldier', 78, 22]],
    pickups: [{ kind: 'gear', id: 'gear.quay', x: 71, y: 11 }, { kind: 'item', id: 'mark.2', x: 63.5, y: 13 }],
    hints: [{ x: 70, range: 5, text: 'hint.lamp' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'r_dredge', spawn: 'right' }, { rect: [91, 18, 1, 4], to: 's_square', spawn: 'left' }, { rect: [33, 19, 2, 3], to: 'l_landing', spawn: 'pier', door: true, requires: 'C4-01' }, { rect: [12, 19, 2, 3], to: 'li_road', spawn: 'cart', door: true, requires: 'C7-01' }, { rect: [36.4, 19, 2, 3], to: 'va_shore', spawn: 'draga', door: true, requires: 'C9-02' }],
    spawns: { left: [3, 22], right: [88.5, 22], pier: [34, 22], cart: [13, 22], draga: [37.4, 22] },
  },
  {
    // El centro del capítulo: el Faro, la cocina de Ramona, la bomba, las escaleras y el camino a la represa.
    ...HARBOR, id: 's_square', name: 'room.s_square', width: 108, height: 26, map: [27.5, 4, 4.5, 1],
    solids: [[0, 22, 108, 4], [0, 0, 1, 18], [107, 0, 1, 18], [90, 20, 10, 2]],
    props: [
      ...far('salvia/1', 22, 18.8, 56.4), ...far('salvia/2', 22, 30.6, 71.4), ...far('salvia/0', 22, 44.4, 78),
      ...row('salvia/2', 22, 14), ...row('salvia/0', 22, 50), ...row('stall', 22, 63), ...row('fountain', 22, 38), ...row('salvia/1', 22, 84), ...row('door', 22, 23), ...row('salvia/0', 22, 23.2), ...row('ladder', 22, 96), ...row('ladder', 20, 96), ...row('ladder', 18, 96),
      ...row('lamp/off', 22, 8, 57, 75, 103), ...row('bench', 22, 69.5), ...row('barrel', 22, 46.5, 59), ...row('bucket', 22, 45.4, 42.4), ...row('crate', 20, 92), ...row('chalkmark', 21.2, 51.3),
    ],
    npcs: SQUARE,
    beacon: { x: 32, y: 22, spawn: 'beacon' },
    exits: [
      { rect: [0, 18, 1, 4], to: 's_quay', spawn: 'right' }, { rect: [107, 18, 1, 4], to: 'w_intake', spawn: 'left', requires: 'C3-05' },
      { rect: [22, 19, 2, 3], to: 's_pump', spawn: 'door', door: true }, { rect: [95, 17, 2, 3], to: 's_stairs', spawn: 'bottom', door: true, by: 'up' },
    ],
    spawns: { left: [3, 22], right: [104.5, 22], beacon: [32, 22], pump: [23, 22], stairs: [96, 20] },
  },
  {
    ...HARBOR, id: 's_pump', name: 'room.s_pump', theme: 'dock', backdrop: 'sewer', width: 50, height: 23, map: [28, 5, 1.5, 1],
    solids: [[15, 12, 9, 1], [15, 7, 9, 1], [23, 8, 1, 4], [0, 19, 50, 4], [0, 0, 50, 4], [0, 0, 2, 23], [48, 0, 2, 23], [36, 10, 12, 1], [30, 4, 2, 7]], carve: [[42, 10, 3, 1]],
    lids: [{ id: 'lid.pump', strip: [42, 10, 3] }],
    // Capítulo 10: la argolla está del otro lado de los barrotes.
    grates: [{ id: 'grate.pumproom', column: 15, floor: 12, tug: [20, 9] }],
    platforms: [[11, 12, 4], [7, 16, 3], [38, 15, 5]],
    props: [...row('door', 19, 7), ...row('files', 19, 13), ...row('desk', 19, 19.5), ...row('barrel', 19, 45), ...row('crate', 19, 34.6)],
    npcs: [{ id: 'mateo', x: 22.5, y: 19, talk: 'C3-mateo-1', again: 'C3-mateo-2', after: [{ when: ['C3-mateo-1', 'count.part.3'], talk: 'C3-mateo-3', once: true }, { when: ['C3-mateo-3'], talk: 'C3-mateo-4' }] }],
    pickups: [{ kind: 'core', id: 'core.pumproom', x: 21.6, y: 12 }, { kind: 'gear', id: 'gear.pump', x: 35, y: 10 }],
    hints: [{ x: 43.5, range: 3, text: 'hint.rise', until: 'lid.pump' }],
    exits: [{ rect: [6, 16, 2, 3], to: 's_square', spawn: 'pump', door: true }],
    spawns: { door: [7, 19] },
  },
  {
    // Terrazas cada ocho filas: con el balde se sube a saltos cortos, sin Impulso.
    ...HARBOR, id: 's_stairs', name: 'room.s_stairs', width: 48, height: 60, map: [32, 1, 2, 3],
    solids: [
      [0, 54, 48, 6], [0, 0, 1, 60], [47, 14, 1, 46], [47, 0, 1, 6],
      [0, 46, 34, 2], [14, 38, 33, 2], [0, 30, 34, 2], [14, 22, 33, 2], [0, 14, 34, 2], [40, 10, 8, 5],
    ],
    platforms: [[37, 50, 6], [5, 42, 6], [37, 34, 6], [5, 26, 6], [37, 18, 5], [34, 12, 5]],
    props: [
      ...row('ladder', 54, 9), ...row('lamp/off', 46, 4), ...row('salvia/0', 46, 14), ...row('salvia/2', 38, 34), ...row('salvia/1', 30, 14), ...row('salvia/2', 22, 36), ...row('salvia/0', 14, 13), ...row('bench', 38, 24), ...row('crate', 22, 20), ...row('barrel', 14, 26), ...row('chalkmark', 13.2, 14.3),
    ],
    enemies: [['soldier', 26, 38], ['net', 20, 33], ['soldier', 30, 22]],
    hints: [{ x: 20, range: 9, rows: [38, 54], text: 'hint.bucket', carrying: true, until: 'buckets.all' }],
    exits: [{ rect: [8, 51, 2, 3], to: 's_square', spawn: 'stairs', door: true, by: 'down' }, { rect: [47, 6, 1, 4], to: 's_roofs', spawn: 'left' }],
    spawns: { bottom: [9, 54], top: [44.5, 10] },
  },
  {
    // Techos con huecos entre casa y casa. Las patrullas alumbran; el resto es noche.
    ...HARBOR, id: 's_roofs', name: 'room.s_roofs', width: 126, height: 32, map: [34, 1, 4.5, 1],
    solids: [
      [0, 18, 16, 14], [22, 20, 14, 12], [41, 16, 12, 16], [59, 21, 16, 11], [81, 17, 13, 15], [100, 20, 8, 12], [112, 16, 14, 16], [0, 0, 1, 14], [125, 0, 1, 12],
      [63, 9, 9, 1], [63, 9, 1, 5], [71, 9, 1, 5], [63, 14, 3, 1], [69, 14, 3, 1],
    ],
    rings: [[81, 7]],
    lids: [{ id: 'lid.roofs', strip: [66, 14, 3] }],
    platforms: [[86, 3, 4], [36, 13, 4], [54, 14, 4], [76, 13, 4], [94, 12, 5]],
    props: [...row('lamp/off', 18, 12), ...row('crate', 20, 25), ...row('barrel', 16, 50), ...row('stack', 16, 47), ...row('chalkmark', 14.4, 47), ...row('crate', 21, 72), ...row('pole', 17, 92), ...row('lamp/off', 16, 115)],
    enemies: [['net', 30, 10], ['soldier', 68, 21], ['scout', 78, 9], ['soldier', 88, 17], ['net', 104, 9], ['soldier', 118, 16]],
    pickups: [{ kind: 'gear', id: 'gear.tiles', x: 96.5, y: 12 }, { kind: 'core', id: 'core.roofs', x: 70, y: 14 }, { kind: 'gear', id: 'gear.gutter', x: 88, y: 3 }],
    hints: [{ x: 67.5, range: 2, rows: [14, 21], text: 'hint.rise', until: 'lid.roofs' }],
    exits: [{ rect: [0, 14, 1, 4], to: 's_stairs', spawn: 'top' }, { rect: [125, 12, 1, 4], to: 's_tower', spawn: 'left' }],
    spawns: { left: [3, 18], right: [122.5, 16] },
  },
  {
    ...HARBOR, id: 's_tower', name: 'room.s_tower', width: 40, height: 23, autosave: true, map: [38.5, 1, 1.5, 1],
    solids: [[0, 19, 40, CELL], [0, 0, 1, 19], [39, 0, 1, 19]], carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    platforms: [[6, 15, 6], [17, 12, 6], [28, 15, 6]],
    props: [...row('lamp/off', 19, 5, 35)],
    exits: [{ rect: [0, 15, 1, 4], to: 's_roofs', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 's_square', spawn: 'beacon', requires: 'ines.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
