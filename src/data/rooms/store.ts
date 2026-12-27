/** El Depósito, capítulo 10.1: puertas sin casa, campanas sin pueblo y el trigo de dos años. Todo tiene etiqueta. */
import type { PropDef, RoomDef } from '../../core/types';

const STORE = { theme: 'store', backdrop: 'store', music: 'store' } as const;
const SILO = { theme: 'store', backdrop: 'silo', music: 'store', grain: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const STORE_ROOMS: RoomDef[] = [
  {
    // Las puertas de un pueblo entero, paradas como libros. La primera balanza pide lo que pesa una persona.
    ...STORE, id: 'st_gate', name: 'room.st_gate', width: 92, height: 27, map: [17.8, 4, 2.6, 1],
    solids: [[0, 20, 92, 7], [0, 0, 1, 16], [91, 0, 1, 16], [0, 0, 92, 2], [62, 2, 2, 14]],
    carve: [[46, 20, 4, 4]],
    scales: [{ id: 'scale.gate', a: [36, 13], b: [48, 21.6], load: [1, 0], column: 62, floor: 20 }],
    props: [...row('doorrack', 20, 12, 24), ...row('shelf/0', 20, 72), ...row('shelf/2', 20, 82), ...row('crate', 20, 56)],
    enemies: [['marker', 28, 20], ['taker', 76, 20]],
    pickups: [{ kind: 'item', id: 'back.1', x: 87, y: 20, talk: 'C10-back' }],
    hints: [{ x: 43, range: 6, text: 'hint.scale', until: 'scale.gate' }],
    examine: [{ x: 18, y: 20, talk: 'C10-doors' }],
    exits: [{ rect: [0, 16, 1, 4], to: 'en_hall', spawn: 'right' }, { rect: [91, 16, 1, 4], to: 'st_doors', spawn: 'left' }],
    spawns: { left: [3, 20], right: [88.5, 20] },
  },
  {
    // Aquí la cuenta es de dos: hace falta un bulto además de Rook.
    ...STORE, id: 'st_doors', name: 'room.st_doors', width: 112, height: 30, map: [20.4, 4, 3, 1],
    solids: [[0, 23, 112, 7], [0, 0, 1, 19], [111, 0, 1, 19], [0, 0, 112, 2], [26, 17, 10, 6], [84, 2, 2, 17]],
    carve: [[66, 23, 4, 4]],
    platforms: [[12, 19, 5], [44, 18, 6], [40, 13, 5], [50, 9, 8], [92, 18, 6]],
    parcels: [[50, 23], [15, 23]],
    scales: [{ id: 'scale.doors', a: [78, 15], b: [68, 24.6], load: [2, 0], column: 84, floor: 23 }],
    props: [...row('shelf/1', 23, 6, 100), ...row('doorrack', 23, 42), ...row('belltower', 17, 31), ...row('wellhead', 23, 58)],
    enemies: [['marker', 60, 23], ['taker', 46, 23], ['marker', 98, 23]],
    pickups: [{ kind: 'gear', id: 'gear.doors', x: 54, y: 9 }, { kind: 'item', id: 'late.3', x: 95, y: 18, talk: 'C10-late' }, { kind: 'item', id: 'back.2', x: 31, y: 17, talk: 'C10-back' }],
    hints: [{ x: 63, range: 5, text: 'hint.scale2', until: 'scale.doors' }],
    examine: [{ x: 58, y: 23, talk: 'C10-well' }],
    exits: [{ rect: [0, 19, 1, 4], to: 'st_gate', spawn: 'right' }, { rect: [111, 19, 1, 4], to: 'st_beds', spawn: 'left' }],
    spawns: { left: [3, 23], right: [108.5, 23] },
  },
  {
    // «Prohibido correr entre los muebles». El sello está arriba de todo.
    ...STORE, id: 'st_beds', name: 'room.st_beds', width: 56, height: 58, map: [23.4, 2.6, 2, 2.4],
    solids: [[0, 54, 56, 4], [0, 0, 1, 50], [55, 0, 1, 10], [55, 14, 1, 44], [0, 0, 56, 2], [1, 42, 18, 1], [34, 34, 21, 1], [1, 24, 20, 1], [32, 14, 24, 1]],
    platforms: [[24, 51, 5], [19, 48, 5], [21, 45, 6], [21, 39, 5], [27, 36, 5], [29, 31, 4], [23, 28, 5], [22, 25, 4], [22, 21, 5], [28, 18, 4], [26, 15, 4], [14, 21, 5], [7, 18, 5], [11, 15, 5], [18, 8, 6]],
    ban: { id: 'ban.beds', powers: ['dash', 'boots', 'sprint', 'hook', 'phase'], x: 11, y: 10 },
    props: [...row('bed', 54, 10, 40), ...row('bed', 42, 6), ...row('bunk', 34, 50), ...row('shelf/2', 24, 8), ...row('shelf/0', 14, 48), ...row('armchair', 54, 48)],
    enemies: [['marker', 12, 42], ['taker', 44, 34], ['marker', 14, 24]],
    pickups: [{ kind: 'core', id: 'core.beds', x: 21, y: 8 }, { kind: 'item', id: 'token.kite', x: 3.6, y: 24, talk: 'C10-kite' }, { kind: 'item', id: 'pick.1', x: 52, y: 54, talk: 'C10-pick' }],
    exits: [{ rect: [0, 50, 1, 4], to: 'st_doors', spawn: 'right' }, { rect: [55, 10, 1, 4], to: 'st_shelf', spawn: 'left' }],
    spawns: { left: [3, 54], right: [52.5, 14] },
  },
  {
    // El segundo estante, y al lado, entre relojes, alguien con una bolsa encima.
    ...STORE, id: 'st_shelf', name: 'room.st_shelf', width: 72, height: 23, map: [25.4, 2.6, 2, 1],
    solids: [[0, 19, 72, 4], [0, 0, 1, 15], [71, 0, 1, 15], [0, 0, 72, 3]],
    props: [...row('shelf/0', 19, 12), ...row('shelf/1', 19, 37), ...row('shelf/2', 19, 62), ...row('clock', 19, 57)],
    beacon: { x: 30, y: 19, spawn: 'beacon' },
    recalls: [{ x: 50, y: 19, talk: 'C10-memory', needs: 'C10-eco' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'st_beds', spawn: 'right' }, { rect: [71, 15, 1, 4], to: 'st_silo', spawn: 'left', requires: 'C10-eco' }],
    spawns: { left: [3, 19], beacon: [30, 19], right: [68.5, 19] },
  },
  {
    // El silo. Lo que cae no se termina, y algo vive adentro.
    ...SILO, id: 'st_silo', name: 'room.st_silo', width: 60, height: 60, map: [27.4, 2.6, 2, 2.4],
    solids: [[0, 56, 60, 4], [0, 0, 1, 4], [0, 8, 1, 48], [59, 0, 1, 52], [0, 0, 60, 2], [1, 8, 12, 2], [16, 50, 6, 6], [38, 50, 6, 6], [1, 40, 10, 2], [30, 32, 21, 4], [56, 32, 3, 4], [1, 22, 26, 4]],
    carve: [[22, 56, 16, 2], [34, 32, 16, 2], [5, 22, 14, 2]],
    mud: [[22, 56, 16], [34, 32, 16], [5, 22, 14]],
    platforms: [[14, 45, 6], [20, 37, 7], [46, 44, 6], [50, 40, 6], [51, 36, 5], [33, 27, 6], [30, 18, 6], [38, 14, 7], [24, 11, 7]],
    rings: [[28, 44], [20, 15]],
    props: [...row('grainspout', 4.4, 30, 48), ...row('sacks', 40, 5), ...row('sacks', 50, 41), ...row('barrel', 56, 54)],
    enemies: [['weevil', 30, 57], ['weevil', 42, 33], ['weevil', 12, 23], ['taker', 54, 32]],
    pickups: [{ kind: 'gear', id: 'gear.silo', x: 41, y: 14 }, { kind: 'item', id: 'wonder.1', x: 5, y: 40, talk: 'C10-soil' }, { kind: 'item', id: 'back.3', x: 56, y: 32, talk: 'C10-back' }],
    exits: [{ rect: [0, 4, 1, 4], to: 'st_shelf', spawn: 'right' }, { rect: [59, 52, 1, 4], to: 'st_weigh', spawn: 'left' }],
    spawns: { left: [3, 8], right: [56.5, 56] },
  },
  {
    // La sala de pesaje. Tres pesas de un lado, y el grano que no deja quedarse quieto.
    ...SILO, id: 'st_weigh', name: 'room.st_weigh', width: 112, height: 32, map: [29.4, 4, 3, 1],
    solids: [[0, 24, 112, 8], [0, 0, 1, 20], [111, 0, 1, 20], [0, 0, 112, 2], [44, 16, 8, 8], [88, 2, 2, 18]],
    carve: [[14, 24, 16, 2], [72, 24, 4, 4]],
    mud: [[14, 24, 16]],
    platforms: [[56, 20, 5], [34, 19, 5], [28, 14, 5], [96, 18, 6]],
    parcels: [[38, 24], [48, 16], [60, 24]],
    scales: [{ id: 'scale.weigh', a: [82, 15], b: [74, 25.6], load: [2, 0], column: 88, floor: 24 }],
    props: [...row('grainspout', 4.4, 22), ...row('sacks', 24, 8, 98), ...row('shelf/1', 24, 104)],
    enemies: [['weevil', 20, 25], ['marker', 56, 24], ['abacus', 100, 24]],
    pickups: [{ kind: 'relic', id: 'relic.32', x: 30, y: 14 }, { kind: 'item', id: 'token.spoon', x: 99, y: 18, talk: 'C10-spoon' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'st_silo', spawn: 'right' }, { rect: [111, 20, 1, 4], to: 'st_grano', spawn: 'left' }],
    spawns: { left: [3, 24], right: [108.5, 24] },
  },
  {
    // Lo guarda ella. Lo guarda tan bien que se olvidó de para quién.
    ...SILO, id: 'st_grano', name: 'room.st_grano', width: 40, height: 23, map: [32.4, 4, 1.4, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[6, 14, 6], [28, 14, 6]],
    props: [...row('grainspout', 3, 20)],
    exits: [{ rect: [0, 15, 1, 4], to: 'st_weigh', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'st_lift', spawn: 'left', requires: 'C10-grain-end' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    // Una reja sin argolla. Uno por uno: Rook de un lado, el bulto del otro.
    ...STORE, id: 'st_lift', name: 'room.st_lift', width: 84, height: 28, map: [33.8, 4, 2, 1],
    solids: [[0, 22, 84, 6], [0, 0, 1, 18], [83, 0, 1, 12], [0, 0, 84, 2], [28, 2, 2, 16], [54, 2, 2, 9], [54, 15, 2, 7], [66, 16, 18, 6]],
    grates: [{ column: 28, floor: 22 }, { column: 54, floor: 15 }],
    parcels: [[36, 22], [60, 15]],
    platforms: [[42, 18, 5], [47, 14, 6], [58, 15, 5]],
    props: [...row('shelf/2', 22, 10), ...row('doorrack', 22, 20), ...row('shelf/0', 16, 76)],
    beacon: { x: 72, y: 16, spawn: 'beacon' },
    enemies: [['taker', 44, 22]],
    pickups: [{ kind: 'item', id: 'pick.2', x: 57.6, y: 22, talk: 'C10-pick' }],
    hints: [{ x: 23, range: 5, text: 'hint.swap', until: 'air.dead' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'st_grano', spawn: 'right' }, { rect: [83, 12, 1, 4], to: 'bk_desks', spawn: 'left' }],
    spawns: { left: [3, 22], beacon: [72, 16], right: [80.5, 16] },
  },
];
