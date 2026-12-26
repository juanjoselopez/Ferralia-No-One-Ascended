/** La Escuela y el Refugio, capítulo 11.1: donde esperaron los más chicos, y donde esperó todo el mundo. */
import type { PropDef, RoomDef } from '../../core/types';

const SCHOOL = { theme: 'school', backdrop: 'school', music: 'school', dark: 'dim' } as const;
const SHELTER = { theme: 'shelter', backdrop: 'shelter', music: 'shelter', dark: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const SCHOOL_ROOMS: RoomDef[] = [
  {
    // En fila y sin correr. Rook lleva a Eco en brazos, y las lámparas se prenden a mano.
    ...SCHOOL, id: 'sc_hall', name: 'room.sc_hall', width: 76, height: 23, map: [1, 1, 2.4, 1],
    solids: [[0, 19, 26, 4], [26, 22, 18, 1], [44, 19, 32, 4], [0, 0, 1, 19], [75, 0, 1, 15], [0, 0, 76, 5]],
    platforms: [[32, 17, 5]],
    water: [{ x: 26, w: 18, level: 20 }],
    lamps: [{ x: 12, y: 13 }, { x: 34, y: 12 }, { x: 52, y: 13 }, { x: 66, y: 13 }],
    props: [...row('hooks', 14, 20, 58), ...row('tinybench', 19, 17, 49, 62), ...row('filesign', 11, 9), ...row('rucksack/0', 19, 23, 70), ...row('rucksack/1', 17, 34), ...row('drawings/0', 14, 47)],
    hints: [{ x: 9, range: 7, text: 'hint.carryeco', until: 'C11-eco' }],
    examine: [{ x: 58, y: 19, talk: 'C11-hooks' }],
    exits: [{ rect: [3, 16, 2, 3], to: 'fo_lock', spawn: 'door', door: true }, { rect: [75, 15, 1, 4], to: 'sc_class', spawn: 'left' }],
    spawns: { left: [5, 19], right: [72.5, 19] },
  },
  {
    // Treinta cunas en la pared. Una está vacía.
    ...SCHOOL, id: 'sc_class', name: 'room.sc_class', width: 60, height: 23, map: [3.4, 1, 2, 1], autosave: true,
    solids: [[0, 19, 60, 4], [0, 0, 1, 15], [59, 0, 1, 15], [0, 0, 60, 4]],
    lamps: [{ x: 10, y: 12 }, { x: 24, y: 12, until: 'C11-eco' }],
    props: [...row('cradlewall', 19, 42), ...row('schooldesk', 19, 14, 19, 24, 29), ...row('smallchair', 19, 11.4, 16.6, 21.6, 26.6), ...row('blackboard', 14, 20), ...row('drawings/1', 13, 8), ...row('rucksack/0', 19, 32)],
    hints: [{ x: 33, range: 7, text: 'hint.cradle', until: 'C11-eco' }],
    examine: [{ x: 20, y: 19, talk: 'C11-board' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'sc_hall', spawn: 'right' }, { rect: [59, 15, 1, 4], to: 'sc_play', spawn: 'left', requires: 'C11-eco' }],
    spawns: { left: [3, 19], right: [56.5, 19] },
  },
  {
    // El patio techado. Un tobogán, una rayuela y agua donde había arena.
    ...SCHOOL, id: 'sc_play', name: 'room.sc_play', width: 92, height: 34, map: [5.4, 1, 2.8, 1.4],
    solids: [[0, 19, 16, 15], [16, 30, 60, 4], [38, 24, 12, 6], [76, 19, 16, 15], [0, 0, 1, 15], [91, 0, 1, 15], [0, 0, 92, 3], [30, 11, 10, 2], [62, 14, 6, 2]],
    platforms: [[20, 24, 5], [27, 19, 5], [53, 19, 5], [46, 14, 6], [70, 24, 4]],
    water: [{ x: 16, w: 22, level: 27 }, { x: 50, w: 26, level: 27 }],
    lamps: [{ x: 8, y: 13 }, { x: 44, y: 19 }, { x: 82, y: 13 }],
    props: [...row('slide', 24, 44), ...row('hopscotch', 19, 11), ...row('swingset', 30, 24), ...row('seesaw', 30, 62), ...row('drawings/0', 9, 35), ...row('taperec', 19, 81)],
    enemies: [['wire', 27, 29], ['wire', 60, 29], ['wire', 70, 29]],
    examine: [{ x: 81, y: 19, talk: 'C11-rec-child' }],
    antennas: [{ id: 'night.5', x: 87, y: 19 }],
    pickups: [{ kind: 'gear', id: 'gear.recess', x: 35, y: 11 }, { kind: 'item', id: 'tag11.1', x: 65, y: 14 }, { kind: 'relic', id: 'relic.34', x: 24, y: 30, talk: 'C11-relic-1' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'sc_class', spawn: 'right' }, { rect: [91, 15, 1, 4], to: 'sc_exit', spawn: 'left' }],
    spawns: { left: [3, 19], right: [88.5, 19] },
  },
  {
    // Un traje colgado y un gancho vacío, con un nombre.
    ...SCHOOL, id: 'sc_exit', name: 'room.sc_exit', width: 50, height: 23, map: [8.2, 1, 1.8, 1], autosave: true,
    solids: [[0, 19, 50, 4], [0, 0, 1, 15], [49, 0, 1, 15], [0, 0, 50, 5]],
    lamps: [{ x: 14, y: 13 }, { x: 34, y: 13 }],
    props: [...row('suitrack', 19, 24), ...row('exitsign', 9, 43), ...row('tinybench', 19, 12), ...row('sealdoor/0', 19, 44)],
    pickups: [{ kind: 'item', id: 'tomas.1', x: 31, y: 19, talk: 'C11-tomas-1' }],
    beacon: { x: 8, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'sc_play', spawn: 'right' }, { rect: [49, 15, 1, 4], to: 'av_street', spawn: 'left', requires: 'C11-suit' }],
    spawns: { left: [3, 19], beacon: [8, 19], right: [46, 19] },
  },
];

export const SHELTER_ROOMS: RoomDef[] = [
  {
    // La fila sigue pintada en el piso. Da nueve vueltas.
    ...SHELTER, id: 'rf_queue', name: 'room.rf_queue', width: 112, height: 36, map: [14.6, 5, 3.4, 1.2], sea: 0,
    solids: [[0, 32, 112, 4], [0, 0, 1, 28], [111, 0, 1, 14], [111, 18, 1, 14], [0, 0, 112, 3], [20, 3, 3, 19], [44, 13, 3, 19], [68, 3, 3, 19], [92, 18, 20, 14]],
    globes: [{ x: 10, y: 27, r: 6, on: true, mode: 'fixed' }, { x: 32, y: 27, r: 6, turns: 1, on: true }, { x: 34, y: 11, r: 6, turns: 1 }, { x: 57, y: 11, r: 6, turns: 2, on: true }, { x: 58, y: 27, r: 6, turns: 2 }, { id: 'lit.queue', x: 81, y: 24, r: 7 }],
    irises: [{ id: 'iris.queue', column: 90, floor: 18, lamps: ['lit.queue'] }],
    props: [...row('queueline', 32, 12, 32, 58, 80), ...row('postrope', 32, 16, 28, 38, 54, 62, 76, 86), ...row('ticketbox', 32, 88), ...row('stretcher', 18, 100)],
    enemies: [['warder', 34, 32], ['wire', 34, 8], ['warder', 58, 32], ['angler', 80, 10], ['warder', 82, 32]],
    pickups: [{ kind: 'item', id: 'tag11.2', x: 30, y: 32 }],
    hints: [{ x: 32, range: 8, text: 'hint.turns', until: 'lit.queue' }],
    exits: [{ rect: [0, 28, 1, 4], to: 'av_bridge', spawn: 'right' }, { rect: [111, 14, 1, 4], to: 'rf_beacon', spawn: 'left' }],
    spawns: { left: [3, 32], right: [108, 18] },
  },
  {
    // Enfermería. Seca, tibia y con las camas hechas.
    ...SHELTER, id: 'rf_beacon', name: 'room.rf_beacon', width: 48, height: 23, map: [18, 5, 1.6, 1], autosave: true, dark: false,
    solids: [[0, 19, 48, 4], [0, 0, 1, 15], [47, 0, 1, 15], [0, 0, 48, 5]],
    props: [...row('stretcher', 19, 16, 32), ...row('medcabinet', 19, 28), ...row('drawings/1', 13, 12)],
    beacon: { x: 24, y: 19, spawn: 'beacon' },
    antennas: [{ id: 'night.3', x: 40, y: 19 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'rf_queue', spawn: 'right' }, { rect: [47, 15, 1, 4], to: 'rf_bunks', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [24, 19], right: [44.5, 19] },
  },
  {
    // Literas hasta el techo: cupos 001 a 212.
    ...SHELTER, id: 'rf_bunks', name: 'room.rf_bunks', width: 84, height: 48, map: [19.6, 5, 2.6, 1.6], sea: 0,
    solids: [[0, 44, 84, 4], [0, 0, 1, 14], [0, 18, 14, 2], [0, 20, 1, 24], [83, 0, 1, 36], [83, 40, 1, 4], [0, 0, 84, 3], [28, 14, 3, 30], [52, 3, 3, 28], [14, 30, 6, 2], [66, 20, 17, 2], [66, 32, 17, 2]],
    platforms: [],
    globes: [{ x: 7, y: 13, r: 6, on: true, mode: 'fixed' }, { id: 'lit.bunks.1', x: 21, y: 25, r: 5 }, { x: 40, y: 38, r: 6, mode: 'timer', ms: 8000 }, { id: 'lit.bunks.2', x: 41, y: 10, r: 5 }, { x: 74, y: 27, r: 5, mode: 'timer', ms: 6500 }],
    irises: [{ id: 'iris.bunks', column: 79, floor: 44, lamps: ['lit.bunks.1', 'lit.bunks.2'] }],
    props: [...row('bunk/0', 44, 8, 18, 38, 46, 62, 70), ...row('bunk/1', 18, 9), ...row('bunk/0', 32, 74), ...row('bunk/1', 20, 74), ...row('rucksack/1', 44, 24)],
    enemies: [['wire', 12, 36], ['warder', 40, 44], ['wire', 42, 20], ['angler', 62, 14], ['warder', 72, 44]],
    pickups: [{ kind: 'gear', id: 'gear.bunk', x: 78, y: 32 }, { kind: 'item', id: 'tag11.3', x: 5, y: 44 }, { kind: 'item', id: 'tomas.2', x: 78, y: 20, talk: 'C11-tomas-2' }],
    exits: [{ rect: [0, 14, 1, 4], to: 'rf_beacon', spawn: 'right' }, { rect: [83, 36, 1, 4], to: 'rf_mural', spawn: 'left' }],
    carve: [[82, 36, 2, 8]],
    spawns: { left: [3, 18], right: [80.5, 43] },
  },
  {
    // El mural. Aquí la luz es una lámpara.
    ...SHELTER, id: 'rf_mural', name: 'room.rf_mural', width: 64, height: 23, map: [22.2, 5.6, 2, 1], autosave: true, music: 'none',
    solids: [[0, 19, 64, 4], [0, 0, 1, 15], [63, 0, 1, 15], [0, 0, 64, 4]],
    props: [...row('truemural', 17, 32), ...row('paintcan', 19, 24, 41), ...row('tinybench', 19, 14, 50), ...row('stepladder', 19, 40), ...row('greenlamp', 8, 48), ...row('taperec', 19, 36.6)],
    exits: [{ rect: [0, 15, 1, 4], to: 'rf_bunks', spawn: 'right' }, { rect: [63, 15, 1, 4], to: 'rf_sentinel', spawn: 'left' }],
    spawns: { left: [3, 19], right: [60.5, 19] },
  },
  {
    // Ventanilla única. Todavía atiende.
    ...SHELTER, id: 'rf_sentinel', name: 'room.rf_sentinel', width: 40, height: 23, map: [24.2, 5.6, 1.4, 1], autosave: true, sea: 0,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15], [0, 0, 40, 1]],
    globes: [{ x: 8, y: 13, r: 5.5, on: true }, { x: 20, y: 13, r: 5.5, on: true }, { x: 32, y: 13, r: 5.5, on: true }],
    exits: [{ rect: [0, 15, 1, 4], to: 'rf_mural', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'pz_steps', spawn: 'left', requires: 'C11-sentinel-end' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
