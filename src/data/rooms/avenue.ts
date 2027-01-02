/** La Avenida y la Plaza de las sirenas, capítulo 11.1: una ciudad bajo el mar. Donde se enciende una farola, no hay agua. */
import type { PropDef, RoomDef } from '../../core/types';

const AVENUE = { theme: 'avenue', backdrop: 'avenue', music: 'avenue', dark: true, sea: 0 } as const;
const PLAZA = { theme: 'avenue', backdrop: 'plaza', music: 'plaza', dark: true, sea: 0 } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const AVENUE_ROOMS: RoomDef[] = [
  {
    // La primera calle. Enseña a nadar, a encender y a caerse.
    ...AVENUE, id: 'av_street', name: 'room.av_street', width: 112, height: 42, map: [1, 5, 3.4, 1.4],
    solids: [[0, 36, 112, 6], [0, 0, 1, 32], [111, 0, 1, 32], [22, 26, 14, 10], [44, 18, 12, 18], [70, 24, 12, 12], [92, 12, 8, 24], [0, 0, 74, 2], [80, 0, 32, 2]],
    globes: [{ x: 6, y: 31, r: 6, on: true, mode: 'fixed' }, { id: 'lit.street.1', x: 29, y: 21, r: 6 }, { id: 'lit.street.2', x: 62, y: 31, r: 5 }, { id: 'lit.street.3', x: 86, y: 30, r: 4.2 }],
    irises: [{ id: 'iris.street', column: 104, floor: 36, lamps: ['lit.street.1', 'lit.street.2', 'lit.street.3'] }],
    props: [...row('car/0', 36, 16, 40), ...row('car/1', 36, 86), ...row('trafficlight', 36, 58), ...row('shopfront/0', 36, 73), ...row('shopfront/1', 36, 49), ...row('bench11', 36, 11), ...row('kelp', 36, 20, 38, 64, 101)],
    enemies: [['wire', 40, 24], ['wire', 62, 14], ['angler', 74, 14], ['diver', 60, 36]],
    antennas: [{ id: 'night.2', x: 50, y: 18 }],
    pickups: [{ kind: 'item', id: 'tag11.4', x: 88, y: 36 }],
    hints: [{ x: 12, range: 6, text: 'hint.swim11', until: 'lit.street.1' }, { x: 29, range: 8, rows: [12, 36], text: 'hint.globe', until: 'lit.street.1' }],
    exits: [{ rect: [0, 32, 1, 4], to: 'sc_exit', spawn: 'right' }, { rect: [111, 32, 1, 4], to: 'av_shops', spawn: 'left' }, { rect: [74, 0, 6, 1], to: 'av_tower', spawn: 'bottom', by: 'up' }],
    spawns: { left: [3, 36], right: [108, 36], top: [77, 5] },
  },
  {
    // Galerías. Los tambores flotan contra el techo hasta que alguien prende la luz.
    ...AVENUE, id: 'av_shops', name: 'room.av_shops', width: 100, height: 46, map: [4.4, 5, 3, 1.5],
    solids: [[0, 36, 30, 10], [36, 36, 64, 10], [30, 44, 6, 2], [0, 0, 1, 32], [99, 0, 1, 14], [99, 18, 1, 18], [0, 0, 100, 2], [14, 24, 30, 2], [14, 12, 2, 12], [42, 12, 2, 7], [14, 10, 30, 2], [58, 22, 22, 14], [80, 18, 20, 18]],
    globes: [{ x: 7, y: 31, r: 5, on: true, mode: 'fixed' }, { id: 'lit.shops', x: 33, y: 31, r: 5.5 }, { x: 28, y: 18, r: 5, mode: 'timer', ms: 7000 }, { x: 50, y: 28, r: 5, mode: 'timer', ms: 6500 }, { x: 69, y: 17, r: 5 }],
    casks: [{ x: 33, y: 28 }],
    grounds: [{ id: 'ground.shops', strip: [30, 36, 6] }],
    props: [...row('shopfront/2', 36, 20), ...row('shopfront/0', 36, 50), ...row('taperec', 36, 23), ...row('mannequin', 24, 20, 36), ...row('mannequin', 22, 72), ...row('salesign', 13.5, 30), ...row('car/1', 36, 9), ...row('kelp', 36, 44, 56), ...row('bench11', 18, 90)],
    enemies: [['diver', 24, 36], ['wire', 34, 16], ['angler', 52, 16], ['diver', 48, 36], ['wire', 70, 10]],
    pickups: [{ kind: 'item', id: 'tag11.5', x: 62, y: 22 }],
    examine: [{ x: 23, y: 36, talk: 'C11-rec-man' }],
    hints: [{ x: 31, range: 7, rows: [20, 44], text: 'hint.cask', until: 'ground.shops' }],
    exits: [{ rect: [0, 32, 1, 4], to: 'av_street', spawn: 'right' }, { rect: [99, 14, 1, 4], to: 'av_bridge', spawn: 'left' }, { rect: [30, 43, 6, 1], to: 'av_metro', spawn: 'top', by: 'down' }],
    carve: [[30, 44, 6, 2]],
    spawns: { left: [3, 36], right: [96, 18], hole: [33, 41] },
  },
  {
    // El puente cortado. Abajo la corriente se lleva todo; la boya sirve de farola que se muda.
    ...AVENUE, id: 'av_bridge', name: 'room.av_bridge', width: 116, height: 50, map: [7.4, 5, 3.6, 1.6],
    solids: [[0, 18, 26, 4], [90, 18, 26, 4], [0, 46, 116, 4], [0, 0, 1, 14], [0, 22, 1, 24], [115, 0, 1, 28], [115, 32, 1, 14], [0, 0, 116, 2], [36, 24, 6, 22], [72, 24, 6, 22], [96, 32, 20, 2]],
    globes: [{ x: 8, y: 13, r: 5, on: true, mode: 'fixed' }, { x: 30, y: 14, r: 5.5, mode: 'buoy' }, { x: 57, y: 40, r: 6, mode: 'timer', ms: 9000 }, { id: 'lit.bridge', x: 104, y: 13, r: 6 }, { x: 108, y: 27, r: 5, on: true, mode: 'fixed' }],
    irises: [{ id: 'iris.bridge', column: 94, floor: 32, lamps: ['lit.bridge'] }],
    currents: [[[42, 2, 30, 22], -150, 0], [[42, 24, 30, 10], 0, 120]],
    props: [...row('railing', 18, 6, 14, 22, 94, 102, 110), ...row('car/0', 18, 18), ...row('bus', 46, 58), ...row('kelp', 46, 10, 48, 66, 90), ...row('trafficlight', 18, 98)],
    enemies: [['angler', 20, 10], ['wire', 34, 34], ['diver', 52, 46], ['diver', 64, 46], ['wire', 84, 36], ['signal', 82, 14]],
    antennas: [{ id: 'night.7', x: 102, y: 32 }],
    pickups: [{ kind: 'core', id: 'core.bus', x: 58, y: 44 }, { kind: 'item', id: 'tag11.6', x: 6, y: 46 }],
    hints: [{ x: 28, range: 7, text: 'hint.buoylamp', until: 'lit.bridge' }, { x: 46, range: 7, text: 'hint.current', until: 'lit.bridge' }],
    exits: [{ rect: [0, 14, 1, 4], to: 'av_shops', spawn: 'right' }, { rect: [115, 28, 1, 4], to: 'rf_queue', spawn: 'left' }, { rect: [82, 49, 6, 1], to: 'av_lamps', spawn: 'top', by: 'down' }],
    carve: [[82, 46, 6, 4]],
    spawns: { left: [3, 18], right: [112, 32], hole: [85, 43] },
  },
  {
    // El subterráneo. Por el túnel se llega a la Encrucijada, si alguien sabe nadar.
    ...AVENUE, id: 'av_metro', name: 'room.av_metro', width: 108, height: 36, map: [4.4, 6.5, 3.2, 1.2],
    solids: [[0, 28, 36, 8], [36, 32, 72, 4], [0, 0, 1, 24], [107, 0, 1, 28], [0, 0, 20, 4], [26, 0, 82, 4], [44, 12, 3, 20], [84, 4, 3, 18]],
    globes: [{ x: 14, y: 22, r: 5.5 }, { id: 'lit.metro', x: 65, y: 22, r: 7 }, { x: 96, y: 26, r: 5, mode: 'timer', ms: 7000 }],
    casks: [{ x: 72, y: 8 }, { x: 58, y: 8 }],
    currents: [[[47, 4, 37, 6], 130, 0]],
    props: [...row('train', 32, 66), ...row('metrosign', 28, 21), ...row('bench11', 28, 10, 28), ...row('kelp', 32, 42, 90), ...row('clockstopped', 28, 33)],
    enemies: [['diver', 24, 28], ['wire', 38, 14], ['wire', 60, 14], ['signal', 78, 18], ['diver', 96, 32]],
    pickups: [{ kind: 'relic', id: 'relic.35', x: 66, y: 27.6 }, { kind: 'item', id: 'tag11.7', x: 6, y: 28 }],
    exits: [{ rect: [20, 0, 6, 1], to: 'av_shops', spawn: 'hole', by: 'up' }, { rect: [107, 28, 1, 4], to: 'u_junction', spawn: 'flooded', requires: 'ch11.done' }, { rect: [0, 24, 1, 4], to: 're_square', spawn: 'pipe', requires: 'cerberus.dead' }],
    spawns: { top: [23, 6], right: [104, 32], left: [3, 28] },
  },
  {
    // Un edificio de oficinas por dentro. Se sube de luz en luz.
    ...AVENUE, id: 'av_tower', name: 'room.av_tower', width: 44, height: 84, map: [2.6, 2.6, 1.6, 2.4],
    solids: [[0, 0, 1, 84], [43, 0, 1, 84], [0, 82, 18, 2], [26, 82, 18, 2], [1, 64, 28, 2], [15, 46, 28, 2], [1, 28, 28, 2], [0, 0, 44, 2]],
    platforms: [[32, 72, 6], [33, 62, 6], [34, 55, 6], [6, 55, 5], [6, 44, 6], [6, 37, 6], [33, 37, 5], [33, 26, 6]],
    globes: [{ x: 36, y: 59.6, r: 6.5, mode: 'timer', ms: 8000 }, { x: 8, y: 42, r: 6.5, mode: 'timer', ms: 8000 }, { x: 36, y: 24, r: 6.5, mode: 'timer', ms: 8000 }, { id: 'lit.tower', x: 14, y: 14, r: 7 }],
    currents: [[[29, 58, 14, 6], 0, 150], [[1, 40, 14, 6], 0, 150], [[29, 22, 14, 6], 0, 150]],
    props: [...row('desk11', 64, 8, 18), ...row('desk11', 46, 24, 34), ...row('desk11', 28, 8, 20), ...row('watercooler', 64, 25), ...row('watercooler', 46, 18), ...row('kelp', 82, 6, 38), ],
    enemies: [['wire', 14, 72], ['angler', 22, 56], ['diver', 26, 46], ['wire', 20, 36], ['signal', 24, 14]],
    antennas: [{ id: 'night.9', x: 24, y: 28 }],
    pickups: [{ kind: 'core', id: 'core.fourteen', x: 5, y: 28 }, { kind: 'item', id: 'tag11.8', x: 5, y: 64 }],
    exits: [{ rect: [18, 83, 8, 1], to: 'av_street', spawn: 'top', by: 'down' }],
    spawns: { bottom: [22, 78] },
  },
  {
    // Una calle cortada. Nadie vive aquí. Diez farolas apagadas.
    ...AVENUE, id: 'av_lamps', name: 'room.av_lamps', width: 124, height: 30, map: [8.6, 6.6, 3.8, 1], music: 'none',
    solids: [[0, 26, 124, 4], [0, 0, 1, 26], [123, 0, 1, 26], [0, 0, 6, 3], [12, 0, 112, 3]],
    globes: Array.from({ length: 10 }, (_, i) => ({ id: `feralia.${i + 1}`, x: 18 + i * 11, y: 20, r: 4.4 })),
    props: [...row('house11/0', 26, 24, 57, 90), ...row('house11/1', 26, 35, 68, 101), ...row('house11/2', 26, 46, 79, 112), ...row('bench11', 26, 62), ...row('kelp', 26, 14, 118)],
    antennas: [{ id: 'night.11', x: 120, y: 26 }],
    pickups: [{ kind: 'item', id: 'tag11.9', x: 40, y: 26 }, { kind: 'item', id: 'tag11.10', x: 96, y: 26 }, { kind: 'gear', id: 'gear.eachlight', x: 115, y: 26, needs: 'C11-lamps-2' }],
    exits: [{ rect: [6, 0, 6, 1], to: 'av_bridge', spawn: 'hole', by: 'up' }],
    spawns: { top: [9, 5] },
  },
];

export const PLAZA_ROOMS: RoomDef[] = [
  {
    // Escaleras, y las primeras torres. Cada una empuja a su ritmo.
    ...PLAZA, id: 'pz_steps', name: 'room.pz_steps', width: 96, height: 44, map: [25.6, 5.6, 3, 1.5],
    solids: [[0, 19, 18, 25], [18, 25, 14, 19], [32, 32, 16, 12], [48, 40, 48, 4], [0, 0, 1, 15], [95, 0, 1, 36], [0, 0, 96, 2], [58, 22, 4, 18], [76, 2, 4, 26]],
    globes: [{ x: 8, y: 14, r: 5, on: true, mode: 'fixed' }, { x: 40, y: 26, r: 6 }, { id: 'lit.steps', x: 69, y: 34, r: 6 }],
    sirens: [{ x: 27, y: 25, ms: 3400 }, { x: 60, y: 22, ms: 3000 }, { x: 87, y: 40, ms: 3800 }],
    irises: [{ id: 'iris.steps', column: 92, floor: 40, lamps: ['lit.steps'] }],
    props: [...row('bench11', 19, 12), ...row('bench11', 32, 36), ...row('statue11', 40, 52), ...row('kelp', 40, 66, 82), ...row('kelp', 32, 45), ...row('megaphone', 40, 74)],
    enemies: [['signal', 26, 14], ['signal', 44, 16], ['diver', 42, 32], ['wire', 66, 14], ['signal', 86, 20], ['angler', 70, 26]],
    pickups: [{ kind: 'core', id: 'core.sirens', x: 78, y: 32 }, { kind: 'item', id: 'tag11.11', x: 50, y: 40 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'rf_sentinel', spawn: 'right' }, { rect: [95, 36, 1, 4], to: 'pz_fountain', spawn: 'left' }],
    spawns: { left: [3, 19], right: [93, 40] },
  },
  {
    // La fuente seca, en el fondo del mar.
    ...PLAZA, id: 'pz_fountain', name: 'room.pz_fountain', width: 108, height: 44, map: [28.6, 6.6, 3.2, 1.5], autosave: true,
    solids: [[0, 40, 108, 4], [0, 0, 1, 36], [107, 0, 1, 36], [0, 0, 108, 2], [36, 34, 28, 6], [44, 26, 12, 8], [80, 24, 27, 3]],
    globes: [{ x: 12, y: 34, r: 6, turns: 1, on: true }, { x: 24, y: 24, r: 6, turns: 1 }, { id: 'lit.fountain', x: 50, y: 20, r: 7 }, { x: 74, y: 34, r: 5.5, mode: 'timer', ms: 7000 }, { x: 94, y: 19, r: 5, on: true, mode: 'fixed' }],
    sirens: [{ x: 18, y: 40, ms: 3200 }, { x: 84, y: 40, ms: 3000 }],
    irises: [{ id: 'iris.fountain', column: 103, floor: 40, lamps: ['lit.fountain'] }],
    props: [...row('fountain11', 26, 50), ...row('bench11', 40, 8, 28, 70), ...row('statue11', 40, 32), ...row('statue11', 40, 66), ...row('kelp', 40, 22, 78, 90), ...row('megaphone', 24, 86)],
    enemies: [['signal', 20, 16], ['angler', 34, 20], ['signal', 60, 14], ['diver', 72, 40], ['wire', 86, 32], ['signal', 78, 16]],
    antennas: [{ id: 'night.4', x: 98, y: 24 }],
    beacon: { x: 91, y: 24, spawn: 'beacon' },
    pickups: [{ kind: 'item', id: 'tomas.3', x: 84, y: 24, talk: 'C11-tomas-3' }],
    exits: [{ rect: [0, 36, 1, 4], to: 'pz_steps', spawn: 'right' }, { rect: [107, 36, 1, 4], to: 'pz_choir', spawn: 'left' }],
    spawns: { left: [3, 40], beacon: [91, 24], right: [104.6, 40] },
  },
  {
    // Cinco altavoces, cinco órdenes.
    ...PLAZA, id: 'pz_choir', name: 'room.pz_choir', width: 40, height: 23, map: [31.8, 7.1, 1.4, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    exits: [{ rect: [0, 15, 1, 4], to: 'pz_fountain', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'as_gate', spawn: 'left', requires: 'C11-choir-end' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
