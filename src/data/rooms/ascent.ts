/** La Estación Ascenso y el Reparto, capítulo 11.2: de donde tenían que salir, y donde se repartía lo que quedaba. */
import type { PropDef, RoomDef } from '../../core/types';

const ASCENT = { theme: 'ascent', backdrop: 'ascent', music: 'ascent', dark: true, sea: 0 } as const;
const SUPPLY = { theme: 'supply', backdrop: 'supply', music: 'supply', dark: true, sea: 0 } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const ASCENT_ROOMS: RoomDef[] = [
  {
    // Las puertas se abren mientras dura la luz. Doscientas doce personas pasaron por aquí a la vez.
    ...ASCENT, id: 'as_gate', name: 'room.as_gate', width: 104, height: 36, map: [1, 6, 3.4, 1.3],
    solids: [[0, 19, 22, 17], [22, 32, 82, 4], [0, 0, 1, 15], [103, 0, 1, 28], [0, 0, 104, 2], [38, 2, 3, 26], [62, 2, 3, 12], [62, 18, 3, 14], [84, 2, 3, 26], [68, 12, 8, 2], [69, 26, 6, 6]],
    globes: [
      { x: 10, y: 13, r: 5, on: true, mode: 'fixed' },
      { x: 28, y: 26, r: 6, mode: 'timer', ms: 5200, door: [39, 32] },
      { x: 50, y: 18, r: 6, mode: 'timer', ms: 6400, door: [63, 18] },
      { id: 'lit.gate', x: 95, y: 26, r: 6 },
    ],
    casks: [{ x: 72, y: 16 }],
    pads: [{ id: 'pad.gate', x: 72, y: 26, gate: [85, 32] }],
    irises: [{ id: 'iris.gate', column: 100, floor: 32, lamps: ['lit.gate'] }],
    props: [...row('turnstile', 32, 34, 45, 66), ...row('queueline', 32, 52), ...row('rucksack/0', 32, 48, 90), ...row('gatesign', 19, 13), ...row('bench11', 19, 16), ...row('kelp', 32, 26, 58, 98)],
    enemies: [['wire', 30, 14], ['diver', 52, 32], ['signal', 56, 10], ['angler', 80, 20], ['diver', 92, 32]],
    pickups: [{ kind: 'item', id: 'tag11.12', x: 81, y: 32 }, { kind: 'item', id: 'tag11.13', x: 46, y: 32 }],
    hints: [{ x: 30, range: 8, rows: [18, 32], text: 'hint.timer', until: 'lit.gate' }, { x: 72, range: 9, rows: [10, 32], text: 'hint.drylight', until: 'pad.gate' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'pz_choir', spawn: 'right' }, { rect: [103, 28, 1, 4], to: 'as_seats', spawn: 'left' }],
    spawns: { left: [3, 19], right: [98, 32] },
  },
  {
    // Doscientas doce butacas que miran hacia arriba.
    ...ASCENT, id: 'as_seats', name: 'room.as_seats', width: 112, height: 46, map: [4.4, 6.4, 3.6, 1.6], autosave: true,
    solids: [[0, 16, 14, 30], [14, 22, 14, 24], [28, 28, 14, 18], [42, 34, 14, 12], [56, 42, 56, 4], [0, 0, 1, 12], [111, 0, 1, 38], [0, 0, 60, 2], [70, 0, 42, 2], [88, 20, 23, 3]],
    globes: [{ id: 'lit.seats.1', x: 21, y: 16, r: 5.5 }, { id: 'lit.seats.2', x: 49, y: 28, r: 5.5 }, { id: 'lit.seats.3', x: 78, y: 34, r: 7 }, { x: 100, y: 14, r: 5, on: true, mode: 'fixed' }],
    irises: [{ id: 'iris.seats', column: 107, floor: 42, lamps: ['lit.seats.1', 'lit.seats.2', 'lit.seats.3'] }],
    currents: [[[60, 2, 10, 18], 0, 160]],
    props: [...row('seatrow', 22, 21), ...row('seatrow', 28, 35), ...row('seatrow', 34, 49), ...row('seatrow', 42, 64, 74, 84), ...row('seatrow', 16, 8), ...row('stagelift', 42, 97), ...row('kelp', 42, 58, 90)],
    enemies: [['diver', 35, 28], ['signal', 40, 12], ['wire', 62, 26], ['angler', 80, 16], ['signal', 92, 34], ['diver', 72, 42]],
    antennas: [{ id: 'night.8', x: 106, y: 20 }],
    beacon: { x: 96, y: 20, spawn: 'beacon' },
    pickups: [{ kind: 'item', id: 'tag11.14', x: 46, y: 34 }, { kind: 'item', id: 'tag11.15', x: 86, y: 42 }],
    exits: [{ rect: [0, 12, 1, 4], to: 'as_gate', spawn: 'right' }, { rect: [111, 38, 1, 4], to: 'as_clock', spawn: 'left' }, { rect: [60, 0, 10, 1], to: 'as_clock', spawn: 'fall', by: 'up' }],
    spawns: { left: [3, 16], beacon: [96, 20], right: [108.6, 42], top: [65, 5] },
  },
  {
    // El reloj se paró a las nueve y diez. Las agujas sirven de escalera.
    ...ASCENT, id: 'as_clock', name: 'room.as_clock', width: 72, height: 66, map: [8.2, 5.4, 2.4, 2.2],
    solids: [[0, 62, 72, 4], [0, 0, 1, 58], [71, 0, 1, 20], [71, 24, 1, 34], [0, 0, 72, 2], [1, 24, 22, 2], [48, 24, 23, 2], [18, 44, 14, 2], [40, 44, 14, 2]],
    globes: [{ x: 12, y: 56, r: 6 }, { x: 36, y: 52, r: 6, mode: 'timer', ms: 6000 }, { x: 25, y: 38, r: 5, mode: 'timer', ms: 6000 }, { x: 47, y: 34, r: 5, mode: 'timer', ms: 6000 }, { id: 'lit.clock', x: 36, y: 16, r: 8 }],
    irises: [{ id: 'iris.clock', column: 66, floor: 24, lamps: ['lit.clock'] }],
    currents: [[[1, 26, 14, 16], 0, 165], [[57, 26, 14, 16], 0, 165]],
    props: [...row('bigclock', 40, 36), ...row('bench11', 62, 24, 48), ...row('rucksack/1', 24, 12), ...row('kelp', 62, 6, 64), ...row('stagelift', 24, 56)],
    enemies: [['wire', 20, 52], ['wire', 52, 50], ['signal', 36, 28], ['angler', 20, 12], ['signal', 50, 10], ['diver', 30, 62]],
    pickups: [{ kind: 'item', id: 'tag11.16', x: 52, y: 24 }, { kind: 'item', id: 'tag11.17', x: 4, y: 62 }],
    exits: [{ rect: [0, 58, 1, 4], to: 'as_seats', spawn: 'right' }, { rect: [71, 58, 1, 4], to: 'as_tags', spawn: 'left' }, { rect: [71, 20, 1, 4], to: 'as_diver', spawn: 'left' }],
    spawns: { left: [3, 62], right: [68.4, 62], top: [68.6, 24], fall: [40, 44] },
  },
  {
    // Objetos perdidos. Nadie los perdió: los dejaron para ir livianos.
    ...ASCENT, id: 'as_tags', name: 'room.as_tags', width: 84, height: 36, map: [10.6, 7.7, 2.8, 1.2],
    solids: [[0, 32, 84, 4], [0, 0, 1, 28], [83, 0, 1, 32], [0, 0, 84, 2], [18, 20, 16, 2], [46, 20, 16, 2], [18, 10, 2, 10], [60, 10, 2, 10], [72, 14, 11, 2]],
    globes: [{ x: 9, y: 26, r: 5.5, on: true, mode: 'fixed' }, { x: 40, y: 26, r: 5.5 }],
    casks: [{ x: 26, y: 8 }, { x: 54, y: 8 }],
    pads: [{ id: 'pad.lost', x: 26, y: 20, gate: [71, 14] }],
    props: [...row('luggage', 32, 16, 28, 52, 66), ...row('luggage', 20, 30, 50), ...row('rucksack/0', 32, 22, 60), ...row('rucksack/1', 32, 46, 74), ...row('doll', 20, 56), ...row('kelp', 32, 36, 80)],
    enemies: [['diver', 30, 32], ['wire', 40, 12], ['diver', 58, 32], ['signal', 68, 24]],
    pickups: [{ kind: 'relic', id: 'relic.36', x: 56, y: 20 }, { kind: 'gear', id: 'gear.luggage', x: 78, y: 14 }, { kind: 'item', id: 'tomas.4', x: 76, y: 32, talk: 'C11-tomas-4' }, { kind: 'item', id: 'tag11.18', x: 32, y: 32 }],
    hints: [{ x: 26, range: 8, rows: [2, 20], text: 'hint.cask', until: 'pad.lost' }],
    exits: [{ rect: [0, 28, 1, 4], to: 'as_clock', spawn: 'right' }],
    spawns: { left: [3, 32] },
  },
  {
    // El andén de los que faltan.
    ...ASCENT, id: 'as_diver', name: 'room.as_diver', width: 64, height: 26, map: [10.6, 6, 2, 1], autosave: true,
    solids: [[0, 22, 64, 4], [0, 0, 1, 18], [63, 0, 1, 18], [0, 0, 64, 1]],
    globes: [{ x: 32, y: 15, r: 6.6, on: true, mode: 'fixed' }],
    props: [...row('stagelift', 22, 40), ...row('luggage', 22, 14), ...row('gatesign', 22, 50)],
    exits: [{ rect: [0, 18, 1, 4], to: 'as_clock', spawn: 'top' }, { rect: [63, 18, 1, 4], to: 're_pipes', spawn: 'left', requires: 'C11-diver-end' }],
    spawns: { left: [3, 22], right: [60.5, 22] },
  },
];

export const SUPPLY_ROOMS: RoomDef[] = [
  {
    // Tuberías secas del tamaño de una calle.
    ...SUPPLY, id: 're_pipes', name: 'room.re_pipes', width: 108, height: 46, map: [12.6, 6, 3.4, 1.6],
    solids: [[0, 19, 16, 27], [16, 42, 92, 4], [0, 0, 1, 15], [107, 0, 1, 38], [0, 0, 108, 2], [28, 14, 4, 28], [48, 2, 4, 26], [68, 18, 4, 24], [88, 2, 4, 28]],
    globes: [{ x: 8, y: 13, r: 5, on: true, mode: 'fixed' }, { x: 40, y: 34, r: 6 }, { id: 'lit.pipes', x: 78, y: 12, r: 6 }, { x: 98, y: 32, r: 5.5, mode: 'timer', ms: 7000 }],
    casks: [{ x: 60, y: 8 }, { x: 80, y: 28 }],
    pads: [{ id: 'pad.pipes', x: 60, y: 42, gate: [90, 34] }],
    currents: [[[32, 2, 16, 12], 170, 0], [[52, 2, 16, 14], 0, 150]],
    props: [...row('pipewell', 42, 22, 56, 82), ...row('gauge', 42, 44, 74), ...row('sluicegate', 42, 102)],
    enemies: [['porter', 24, 4], ['wire', 40, 18], ['diver', 60, 42], ['porter', 80, 4], ['warder', 98, 42], ['wire', 74, 26]],
    antennas: [{ id: 'night.6', x: 12, y: 19 }],
    pickups: [{ kind: 'item', id: 'tag11.19', x: 20, y: 42 }, { kind: 'item', id: 'tag11.20', x: 70, y: 18 }],
    hints: [{ x: 56, range: 9, text: 'hint.drylight', until: 'pad.pipes' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'as_diver', spawn: 'right' }, { rect: [107, 38, 1, 4], to: 're_press', spawn: 'left' }],
    spawns: { left: [3, 19], right: [104.4, 42] },
  },
  {
    // Prensas y tambores: el racionamiento, visto de atrás.
    ...SUPPLY, id: 're_press', name: 'room.re_press', width: 100, height: 48, map: [16, 6, 3.2, 1.6],
    solids: [[0, 44, 100, 4], [0, 0, 1, 40], [99, 0, 1, 15], [99, 19, 1, 25], [0, 0, 100, 2], [18, 30, 20, 2], [46, 24, 22, 2], [74, 19, 25, 2], [44, 2, 2, 12], [72, 21, 2, 15]],
    globes: [{ x: 10, y: 38, r: 6 }, { x: 28, y: 24, r: 5.5, mode: 'timer', ms: 7000 }, { x: 56, y: 38, r: 6, turns: 1, on: true }, { x: 56, y: 18, r: 6, turns: 1 }, { id: 'lit.press', x: 86, y: 13, r: 5.5 }],
    casks: [{ x: 28, y: 12 }, { x: 56, y: 30 }],
    grounds: [{ id: 'ground.press', strip: [38, 30, 9] }],
    presses: [[25, 44, 32, 2600, 0], [36, 44, 32, 2600, 900], [82, 44, 21, 2800, 400]],
    irises: [{ id: 'iris.press', column: 95, floor: 19, lamps: ['lit.press'] }],
    props: [...row('ration', 44, 14, 50, 66), ...row('ration', 30, 22), ...row('ration', 24, 64), ...row('gauge', 44, 46), ...row('gauge', 19, 90)],
    enemies: [['porter', 34, 4], ['warder', 50, 44], ['porter', 62, 4], ['warder', 78, 19], ['wire', 60, 12], ['diver', 88, 44]],
    pickups: [{ kind: 'core', id: 'core.forty', x: 64, y: 24 }, { kind: 'item', id: 'tag11.21', x: 90, y: 44 }, { kind: 'item', id: 'tag11.22', x: 4, y: 44 }],
    exits: [{ rect: [0, 40, 1, 4], to: 're_pipes', spawn: 'right' }, { rect: [99, 15, 1, 4], to: 're_square', spawn: 'left' }],
    spawns: { left: [3, 44], right: [96.8, 19] },
  },
  {
    // La plaza del reparto. Un vaso por persona, y un vaso que nadie vino a buscar.
    ...SUPPLY, id: 're_square', name: 'room.re_square', width: 64, height: 26, map: [19.2, 6, 2, 1], autosave: true, dark: 'dim', music: 'none',
    solids: [[0, 22, 26, 4], [32, 22, 32, 4], [0, 0, 1, 18], [63, 0, 1, 18], [0, 0, 64, 2]],
    globes: [{ x: 8, y: 15, r: 6, on: true, mode: 'fixed' }, { x: 36, y: 14, r: 7.5, on: true, mode: 'fixed' }],
    props: [...row('drytap', 22, 40), ...row('lonecup', 22, 44), ...row('ration', 22, 18, 50), ...row('queueline', 22, 54)],
    beacon: { x: 12, y: 22, spawn: 'beacon' },
    antennas: [{ id: 'night.12', x: 20, y: 22 }],
    examine: [{ x: 44, y: 22, talk: 'C11-cup' }],
    exits: [{ rect: [0, 18, 1, 4], to: 're_press', spawn: 'right' }, { rect: [63, 18, 1, 4], to: 're_cerberus', spawn: 'left' }, { rect: [26, 25, 6, 1], to: 'av_metro', spawn: 'left', by: 'down', requires: 'cerberus.dead' }],
    carve: [[26, 22, 6, 4]],
    spawns: { left: [3, 22], beacon: [12, 22], right: [60.5, 22], pipe: [23, 22] },
  },
  {
    // La última llave. Alguien la sigue cuidando.
    ...SUPPLY, id: 're_cerberus', name: 'room.re_cerberus', width: 40, height: 23, map: [21.2, 6, 1.4, 1], autosave: true, dark: 'dim', sea: -1,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    lamps: [{ x: 7, y: 10, on: true }, { x: 20, y: 10, on: true }, { x: 33, y: 10, on: true }],
    exits: [{ rect: [0, 15, 1, 4], to: 're_square', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'si_shaft', spawn: 'top', requires: 'C11-cerberus-end' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
