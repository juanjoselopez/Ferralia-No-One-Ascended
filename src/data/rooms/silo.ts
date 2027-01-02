/** El Silo, el Archivo y la subida, capítulo 11.2: el arma que hizo el Yermo, quien avisó, y la carrera para contarlo. */
import type { PropDef, RoomDef } from '../../core/types';

const SILO = { theme: 'silo11', backdrop: 'silo11', music: 'argus', dark: true, sea: 0 } as const;
const ARCHIVE = { theme: 'archive', backdrop: 'archive', music: 'archive' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const SILO_ROOMS: RoomDef[] = [
  {
    // Personal autorizado. Las redes de arriba las cierra el mar; las rompe el Salto espiral.
    ...SILO, id: 'si_shaft', name: 'room.si_shaft', width: 56, height: 84, map: [22.8, 3.8, 1.8, 2.6],
    solids: [[0, 0, 1, 74], [55, 0, 1, 11], [55, 15, 1, 69], [0, 78, 56, 6], [0, 0, 56, 2], [1, 60, 22, 2], [33, 60, 22, 2], [1, 42, 14, 2], [25, 42, 30, 2], [1, 24, 30, 2], [41, 24, 14, 2], [44, 15, 11, 2]],
    globes: [{ x: 8, y: 72, r: 6, on: true, mode: 'fixed' }, { x: 28, y: 68, r: 5.5 }, { x: 44, y: 53, r: 6, mode: 'timer', ms: 7000 }, { x: 12, y: 34, r: 6, mode: 'timer', ms: 7000 }, { id: 'lit.shaft', x: 40, y: 10, r: 6 }],
    nets: [{ id: 'net.shaft.1', strip: [23, 60, 10] }, { id: 'net.shaft.2', strip: [15, 42, 10] }, { id: 'net.shaft.3', strip: [31, 24, 10] }],
    irises: [{ id: 'iris.shaft', column: 52, floor: 15, lamps: ['lit.shaft'] }],
    props: [...row('warhead', 78, 37), ...row('gauge', 60, 8), ...row('warnsign', 42, 6), ...row('warnsign', 24, 14)],
    enemies: [['porter', 14, 62], ['wire', 40, 70], ['porter', 40, 44], ['diver', 46, 60], ['porter', 14, 26], ['signal', 30, 14]],
    antennas: [{ id: 'night.10', x: 47, y: 15 }],
    pickups: [{ kind: 'gear', id: 'gear.warhead', x: 5, y: 42 }, { kind: 'item', id: 'tag11.23', x: 50, y: 60 }, { kind: 'item', id: 'tag11.24', x: 4, y: 24 }],
    hints: [{ x: 28, range: 9, rows: [56, 78], text: 'hint.spiral', until: 'net.shaft.1' }],
    exits: [{ rect: [0, 74, 1, 4], to: 're_cerberus', spawn: 'right' }, { rect: [55, 11, 1, 4], to: 'si_inventory', spawn: 'left' }],
    spawns: { top: [3, 78], left: [3, 78], right: [52.8, 15] },
  },
  {
    // Inventario. Todo en su lugar, y nadie que lo pida.
    ...SILO, id: 'si_inventory', name: 'room.si_inventory', width: 104, height: 40, map: [24.6, 4, 3.4, 1.4],
    solids: [[0, 19, 14, 21], [14, 36, 90, 4], [0, 0, 1, 15], [103, 0, 1, 15], [103, 19, 1, 17], [0, 0, 104, 2], [30, 12, 3, 24], [52, 2, 3, 22], [74, 2, 3, 30], [88, 19, 15, 2]],
    globes: [{ x: 7, y: 13, r: 5, on: true, mode: 'fixed' }, { x: 22, y: 29, r: 5.5, mode: 'timer', ms: 8000 }, { x: 42, y: 29, r: 6, turns: 1, on: true }, { x: 64, y: 12, r: 6, turns: 1 }, { id: 'lit.inventory', x: 82, y: 29, r: 6 }, { x: 93, y: 13, r: 5.5, on: true, mode: 'fixed' }],
    casks: [{ x: 42, y: 8 }, { x: 64, y: 8 }],
    pads: [{ id: 'pad.inventory', x: 64, y: 36, gate: [75, 36] }],
    nets: [{ id: 'net.inventory', strip: [77, 19, 11] }],
    irises: [{ id: 'iris.inventory', column: 100, floor: 19, lamps: ['lit.inventory'] }],
    props: [...row('shellrack', 36, 26, 48, 58, 70, 92), ...row('warnsign', 19, 10), ...row('gauge', 36, 38)],
    enemies: [['porter', 24, 4], ['warder', 44, 36], ['porter', 46, 4], ['wire', 64, 24], ['porter', 82, 4], ['warder', 90, 36]],
    antennas: [{ id: 'night.13', x: 90, y: 19 }],
    pickups: [{ kind: 'item', id: 'tomas.5', x: 98, y: 36, talk: 'C11-tomas-5' }, { kind: 'item', id: 'tag11.25', x: 18, y: 36 }, { kind: 'item', id: 'tag11.26', x: 56, y: 36 }],
    beacon: { x: 97, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'si_shaft', spawn: 'right' }, { rect: [103, 15, 1, 4], to: 'si_last', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [97, 19], right: [100.8, 19] },
  },
  {
    // Dos llaves, una en cada punta. Hacían falta dos para encenderlo.
    ...SILO, id: 'si_last', name: 'room.si_last', width: 40, height: 23, map: [28, 4, 1.4, 1], autosave: true, dark: false,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    globes: [{ x: 20, y: 9, r: 30, on: true, mode: 'fixed', hidden: true }, ...[6, 15, 25, 34].map((x) => ({ x, y: 13, r: 8.5, on: true }))],
    exits: [{ rect: [0, 15, 1, 4], to: 'si_inventory', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'ar_hall', spawn: 'left', requires: 'C11-argument-end' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];

export const ARCHIVE_ROOMS: RoomDef[] = [
  {
    // Un pasillo con nombres. Son muchos.
    ...ARCHIVE, id: 'ar_hall', name: 'room.ar_hall', width: 76, height: 23, map: [29.4, 4, 2.4, 1], autosave: true, music: 'none', dark: 'dim',
    solids: [[0, 19, 76, 4], [0, 0, 1, 15], [75, 0, 1, 15], [0, 0, 76, 4]],
    lamps: [{ x: 6, y: 11, on: true }, { x: 38, y: 11, on: true }, { x: 70, y: 11, on: true }],
    props: [...row('namewall/0', 17, 14, 46), ...row('namewall/1', 17, 26, 58)],
    pickups: [{ kind: 'item', id: 'tag11.27', x: 50, y: 19 }],
    examine: [{ x: 26, y: 19, talk: 'C11-names' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'si_last', spawn: 'right' }, { rect: [75, 15, 1, 4], to: 'ar_sibyl', spawn: 'left' }],
    spawns: { left: [3, 19], right: [72.5, 19] },
  },
  {
    // Una sala redonda. Miles de luces apagadas y una encendida.
    ...ARCHIVE, id: 'ar_sibyl', name: 'room.ar_sibyl', width: 52, height: 30, map: [31.8, 3.8, 1.8, 1.2], autosave: true, music: 'none', dark: 'dim', backdrop: 'sibyl',
    solids: [[0, 26, 52, 4], [0, 0, 1, 22], [51, 0, 1, 22], [0, 0, 52, 1]],
    props: [...row('console11', 26, 26), ...row('radio11', 26, 38)],
    beacon: { x: 8, y: 26, spawn: 'beacon' },
    pickups: [{ kind: 'item', id: 'tag11.28', x: 14, y: 26 }],
    exits: [{ rect: [0, 22, 1, 4], to: 'ar_hall', spawn: 'right' }, { rect: [51, 22, 1, 4], to: 'up_run', spawn: 'start', requires: 'C11-call' }],
    spawns: { left: [3, 26], beacon: [8, 26], right: [48.5, 26] },
  },
  {
    // Cuatro minutos. La ciudad se enciende por delante.
    theme: 'archive', backdrop: 'citylit', music: 'uprun', id: 'up_run', name: 'room.up_run', width: 44, height: 176, map: [33.6, 0.6, 1.4, 4.4],
    solids: [
      [0, 172, 44, 4], [0, 0, 1, 172], [43, 0, 1, 172], [1, 160, 14, 2], [22, 152, 21, 2], [1, 144, 15, 2], [27, 136, 16, 2], [1, 128, 26, 2], [34, 120, 9, 2], [14, 112, 20, 2], [1, 104, 10, 2],
      [18, 96, 25, 2], [1, 86, 20, 2], [28, 78, 15, 2], [10, 70, 14, 2], [30, 62, 13, 2], [1, 54, 24, 2], [30, 46, 13, 2], [8, 38, 16, 2], [28, 30, 15, 2], [1, 22, 22, 2], [30, 14, 13, 2],
    ],
    platforms: [[17, 168, 5], [16, 164, 5], [30, 132, 5], [36, 116, 5], [16, 156, 5], [18, 148, 4], [17, 140, 5], [28, 124, 5], [12, 108, 5], [12, 100, 5], [22, 91, 5], [22, 82, 5], [24, 74, 4], [25, 66, 4], [25, 58, 4], [25, 50, 4], [24, 42, 4], [24, 34, 4], [23, 26, 5], [23, 18, 5]],
    pickups: [{ kind: 'item', id: 'tag11.29', x: 6, y: 104 }, { kind: 'item', id: 'tag11.30', x: 39, y: 46 }],
    exits: [{ rect: [30, 0, 13, 1], to: 'la_ruin', spawn: 'start', by: 'up' }],
    spawns: { start: [5, 172] },
  },
];

/** La Linterna, la noche que rompieron la puerta. Es la misma sala de siempre, y por eso duele: solo existe para una escena. */
export const LAST_ROOMS: RoomDef[] = [
  {
    theme: 'maker', backdrop: 'dome', music: 'none', id: 'la_ruin', name: 'room.la_ruin', width: 72, height: 23, map: [0, 0, 0, 0], cutscene: true, ambient: 0xa8a8c8, dark: 'dim',
    solids: [[0, 19, 72, 4], [0, 0, 1, 19], [71, 0, 1, 19], [24, 17, 16, 2]],
    carve: [[71, 15, 1, 4]],
    props: [
      { frame: 'prop/pillar', x: 66, y: 19, alpha: 0.6 }, { frame: 'prop/telescope', x: 32, y: 17 }, { frame: 'prop/radio', x: 45, y: 19 }, { frame: 'prop/pillar', x: 5, y: 19, alpha: 0.6 },
      { frame: 'prop/bunk', x: 17, y: 19 }, { frame: 'prop/bunk', x: 12, y: 19, flip: true }, { frame: 'prop/ladder', x: 63.4, y: 19 }, { frame: 'prop/ladder', x: 63.4, y: 17 },
    ],
    exits: [],
    spawns: { start: [68.5, 19] },
  },
];
