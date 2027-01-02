/** Los Tocones y Nudo, capítulo 4.1: lo que quedó de un bosque, y el pueblo que vive de terminarlo. */
import type { NpcDef, PropDef, RoomDef, TileRect } from '../../core/types';

const FIELD = { theme: 'stumps', backdrop: 'stumps', music: 'stumps' } as const;
const TOWN = { theme: 'timber', backdrop: 'stumps', music: 'knot' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const back = (frame: string, y: number, ...columns: number[]): PropDef[] => row(frame, y, ...columns).map((prop) => ({ ...prop, alpha: 0.45 }));

/** Tocón que se puede pisar: detrás de él no llegan los troncos. */
const STUMP = { w: 6, h: 3 } as const;
const stump = (x: number, floor: number): TileRect => [x, floor - STUMP.h, STUMP.w, STUMP.h];
const bark = (floor: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: 'prop/stump/2', x: x + STUMP.w / 2, y: floor, front: true }));

const PEOPLE: NpcDef[] = [
  { id: 'tilo', x: 41, y: 22, talk: 'C4-tilo-1', again: 'C4-tilo-2', after: [{ when: ['count.helmet.3', 'C4-tilo-1'], talk: 'C4-tilo-3', once: true }, { when: ['mill.fallen'], talk: 'C4-tilo-4' }], requires: 'C4-nudo' },
  { id: 'rufina', x: 50, y: 22, talk: 'C4-rufina-1', again: 'C4-rufina-2', after: [{ when: ['kill.saw.8', 'C4-rufina-1'], talk: 'C4-rufina-3', once: true }, { when: ['mill.fallen'], talk: 'C4-rufina-4' }, { when: ['C8-turn-barnaby'], talk: 'C8-turn-rufina', once: true }], requires: 'C4-nudo', faceLeft: true },
  { id: 'yema', x: 70, y: 22, talk: 'C4-yema-1', again: 'C4-yema-2', after: [{ when: ['count.seed.4', 'C4-yema-1'], talk: 'C4-yema-3', once: true }, { when: ['C4-yema-3', 'C4-after'], talk: 'C4-yema-4' }] },
  { id: 'pico', x: 85, y: 22, talk: 'C4-pico-1', again: 'C4-pico-2', after: [{ when: ['item.tone', 'C4-pico-1'], talk: 'C4-pico-3', once: true }, { when: ['C4-pico-3'], talk: 'C4-pico-4' }, { when: ['C4-pico-3', 'C6-04'], talk: 'C6-pico-1', once: true }, { when: ['C6-pico-1'], talk: 'C6-pico-2' }, { when: ['C6-pico-1', 'item.shard'], talk: 'C6-pico-3', once: true }, { when: ['C6-pico-3'], talk: 'C4-pico-4' }], faceLeft: true },
  { id: 'hackett', x: 96, y: 22, talk: 'C4-hackett-1', after: [{ when: ['C4-hackett-1'], talk: 'C4-hackett-2' }], requires: 'mill.fallen', faceLeft: true },
];

export const STUMP_ROOMS: RoomDef[] = [
  {
    ...FIELD, id: 'l_deck', name: 'room.l_deck', theme: 'timber', backdrop: 'deck', music: 'miri', width: 40, height: 23, map: [0, 0, 0, 0], cutscene: true,
    // El barco y todo lo que se mueve lo pone story/voyage.ts: aquí solo está el lago.
    solids: [],
    water: [{ x: 0, w: 40, level: 18.6, flow: -150 }],
    exits: [], spawns: { start: [22, 17] },
  },
  {
    // El viaje termina en un muelle de carga. Desde aquí se vuelve a Puerto Salvia.
    ...FIELD, id: 'l_landing', name: 'room.l_landing', width: 74, height: 23, map: [1, 6, 3, 1],
    prelude: { until: 'C4-02', room: 'l_deck', spawn: 'start', when: 'time.night' },
    solids: [[16, 19, 58, 4], [0, 22, 16, 1], [73, 0, 1, 15]],
    water: [{ x: 0, w: 16, level: 20 }],
    platforms: [[6, 19, 10]],
    props: [
      { frame: 'dredge/idle/0', x: 5, y: 21.4 }, ...row('logpile', 19, 33), ...row('stump/0', 19, 42, 58), ...row('stump/1', 19, 50), ...row('axestump', 19, 66), ...row('crate', 19, 20.6), ...row('ribbon/0', 19, 61.5),
    ],
    beacon: { x: 25, y: 19, spawn: 'beacon' },
    exits: [{ rect: [9, 16, 2, 3], to: 's_quay', spawn: 'pier', door: true }, { rect: [73, 15, 1, 4], to: 'l_stumps', spawn: 'left' }],
    spawns: { pier: [10, 19], beacon: [25, 19], right: [70.5, 19] },
  },
  {
    // El primer tronco cae a la vista, del otro lado de un tocón que lo detiene.
    ...FIELD, id: 'l_stumps', name: 'room.l_stumps', width: 112, height: 26, map: [4, 6, 4, 1],
    solids: [[0, 22, 112, 4], [0, 0, 1, 18], [111, 0, 1, 10], stump(28, 22), stump(56, 22), [38, 13, 8, 2], [90, 14, 22, 12]],
    platforms: [[82, 18, 4], [20, 9, 4]],
    logs: [{ x: 106, y: 8, direction: -1, ms: 4600 }],
    rings: [[31, 6]],
    props: [...bark(22, 28, 56), ...row('ribbon/0', 22, 15), ...row('stump/0', 22, 22, 50, 74), ...row('stump/1', 22, 8, 68), ...row('stump/1', 14, 100), ...row('logpile', 14, 107), ...back('stump/2', 22, 40, 84), ...row('ribbon/0', 22, 79)],
    enemies: [['saw', 41, 13], ['logworm', 66, 22], ['feller', 97, 14]],
    pickups: [{ kind: 'gear', id: 'gear.stumps', x: 22, y: 9 }, { kind: 'item', id: 'seed.1', x: 59, y: 19 }],
    hints: [{ x: 62, range: 6, text: 'hint.logs' }, { x: 44, range: 5, text: 'hint.saw' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'l_landing', spawn: 'right' }, { rect: [111, 10, 1, 4], to: 'l_slope', spawn: 'bottom' }],
    spawns: { left: [3, 22], right: [108.5, 14] },
  },
  {
    // Subida en zigzag: los troncos bajan por el mismo camino.
    ...FIELD, id: 'l_slope', name: 'room.l_slope', width: 48, height: 60, map: [8, 4, 2, 3],
    solids: [[0, 56, 48, 4], [0, 0, 1, 52], [47, 12, 1, 48], [47, 0, 1, 8], [15, 47, 32, 2], [1, 38, 32, 2], [15, 29, 32, 2], [1, 20, 32, 2], [16, 12, 32, 2], [1, 9, 5, 1]],
    platforms: [[4, 51, 6], [38, 42, 6], [4, 33, 6], [38, 24, 6], [5, 16, 6]],
    logs: [{ x: 43, y: 7, direction: -1, ms: 5200, turns: 4 }],
    props: [...row('stump/0', 56, 20, 36), ...row('stump/1', 47, 30), ...row('stump/0', 38, 12), ...row('stump/1', 29, 36), ...row('stump/0', 20, 20), ...row('ribbon/0', 47, 41), ...row('ribbon/0', 20, 8), ...row('logpile', 12, 44)],
    enemies: [['feller', 26, 47], ['saw', 12, 38], ['feller', 30, 29]],
    pickups: [{ kind: 'item', id: 'plank.1', x: 3, y: 9 }],
    exits: [{ rect: [0, 52, 1, 4], to: 'l_stumps', spawn: 'right' }, { rect: [47, 8, 1, 4], to: 'l_rings', spawn: 'left' }],
    spawns: { bottom: [3, 56], top: [44.5, 12] },
  },
  {
    // Un tronco tapa el hueco y el siguiente rompe la empalizada.
    ...FIELD, id: 'l_rings', name: 'room.l_rings', width: 92, height: 24, map: [10, 4, 3.5, 1],
    solids: [[0, 19, 92, 5], [0, 0, 1, 15], [91, 0, 1, 15], [1, 8, 9, 2], [70, 0, 1, 15]],
    carve: [[54, 19, 3, 4]],
    slots: [{ id: 'rings.bridge', x: 54, y: 19, w: 3 }],
    logs: [{ x: 4, y: 4, direction: 1, ms: 3600, needs: 'rings.release', until: 'rings.wall' }],
    barricades: [{ id: 'rings.wall', column: 70, floor: 19 }],
    switches: [{ id: 'rings.release', x: 62, y: 13 }],
    props: [{ frame: 'prop/bigrings', x: 36, y: 19.6 }, ...row('ribbon/0', 19, 47), ...row('stump/1', 19, 16), ...row('stump/0', 19, 78), ...row('axestump', 19, 84), ...row('logpile', 8, 3.6)],
    enemies: [['logworm', 82, 19], ['feller', 66, 19]],
    hints: [{ x: 60, range: 8, text: 'hint.slot', until: 'rings.wall' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'l_slope', spawn: 'top' }, { rect: [91, 15, 1, 4], to: 'l_flume', spawn: 'left' }],
    spawns: { left: [3, 19], right: [88.5, 19] },
  },
  {
    // El canal lleva los troncos solos, río abajo.
    ...FIELD, id: 'l_flume', name: 'room.l_flume', theme: 'timber', width: 118, height: 28, map: [13.5, 4, 4, 1],
    solids: [[0, 19, 20, 9], [98, 19, 20, 9], [0, 27, 118, 1], [0, 0, 1, 15], [117, 0, 1, 15], [55, 19, 10, 9], [57, 8, 6, 1]],
    water: [{ x: 20, w: 35, level: 21, flow: -95 }, { x: 65, w: 33, level: 21, flow: -95 }],
    platforms: [[50, 14, 4]],
    rafts: [[26, 49, 20.4], [70, 92, 20.4]],
    blades: [{ path: [[38, 12], [38, 19]], speed: 90 }, { path: [[76, 19], [76, 11], [86, 11], [86, 19]], speed: 105 }],
    props: [...row('sawbench', 19, 12), ...row('logpile', 19, 106), ...row('stump/1', 19, 60), ...row('ribbon/0', 19, 114)],
    enemies: [['feller', 60, 19], ['saw', 59, 8]],
    pickups: [{ kind: 'item', id: 'card.2', x: 61, y: 8 }, { kind: 'core', id: 'core.flume', x: 82, y: 27 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'l_rings', spawn: 'right' }, { rect: [117, 15, 1, 4], to: 'l_camp', spawn: 'left' }],
    spawns: { left: [3, 19], right: [114.5, 19] },
  },
  {
    ...FIELD, id: 'l_camp', name: 'room.l_camp', width: 92, height: 23, map: [17.5, 4, 3, 1],
    // La empalizada sigue hasta arriba: así las compuertas de la emboscada cierran de verdad.
    solids: [[0, 19, 92, 4], [0, 0, 1, 15], [91, 0, 1, 15], [54, 0, 1, 15], [86, 0, 1, 15]],
    platforms: [[42, 11, 7]],
    props: [...row('hut/1', 19, 12), ...row('hut/0', 19, 32), ...row('mailbag', 19, 27.5, 37.6), ...row('clothesline', 14.5, 22), ...row('sawbench', 19, 52), ...row('axestump', 19, 60), ...row('logpile', 19, 74), ...row('cookpot', 19, 44), ...row('stump/0', 19, 82), ...row('leaves', 19, 66)],
    enemies: [['saw', 45, 11]],
    pickups: [{ kind: 'item', id: 'seed.2', x: 46, y: 11 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'l_flume', spawn: 'right' }, { rect: [91, 15, 1, 4], to: 'l_den', spawn: 'left' }],
    spawns: { left: [3, 19], right: [88.5, 19] },
  },
  {
    // El tronco hueco: la Carcoma recorre suelo, paredes y techo.
    ...FIELD, id: 'l_den', name: 'room.l_den', theme: 'timber', backdrop: 'mill', width: 40, height: 23, autosave: true, map: [20.5, 4, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 40, 4], [0, 4, 1, 11], [39, 4, 1, 11]],
    platforms: [[8, 13, 6], [26, 13, 6]],
    props: [...row('mailbag', 19, 34), ...row('leaves', 19, 10, 26)],
    exits: [{ rect: [0, 15, 1, 4], to: 'l_camp', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'n_square', spawn: 'left', requires: 'carcoma.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];

export const KNOT_ROOMS: RoomDef[] = [
  {
    ...TOWN, id: 'n_square', name: 'room.n_square', width: 108, height: 26, map: [22, 4, 4, 1],
    solids: [[0, 22, 108, 4], [0, 0, 1, 18], [107, 0, 1, 18]],
    props: [
      ...back('hut/2', 22, 26, 50, 92), ...row('hut/0', 22, 14), ...row('hut/1', 22, 64), ...row('hut/2', 22, 90), ...row('daysboard/0', 22, 46), ...row('cookpot', 22, 55), ...row('clothesline', 17, 36, 78),
      ...row('axestump', 22, 26), ...row('sawbench', 22, 82), ...row('bench', 22, 60.6), ...row('barrel', 22, 73, 20), ...row('ladder', 22, 77), ...row('ladder', 20, 77), ...row('ladder', 18, 77), ...row('crate', 22, 102),
    ],
    lanterns: [[30, 52, 12, 7], [52, 76, 13, 8]],
    npcs: PEOPLE,
    beacon: { x: 32, y: 22, spawn: 'beacon' },
    exits: [{ rect: [0, 18, 1, 4], to: 'l_den', spawn: 'right' }, { rect: [107, 18, 1, 4], to: 'm_gate', spawn: 'left' }, { rect: [76, 19, 2, 3], to: 'n_homes', spawn: 'bottom', door: true, by: 'up' }],
    spawns: { left: [3, 22], right: [104.5, 22], beacon: [32, 22], homes: [77, 22] },
  },
  {
    // Casas colgadas del borde del tocón. Con el Garfio se llega hasta la escalera del bosque: se sube por donde se baja.
    ...TOWN, id: 'n_homes', name: 'room.n_homes', width: 48, height: 54, map: [23, 2, 1.5, 2],
    solids: [[0, 50, 48, 4], [0, 0, 1, 50], [47, 0, 1, 54], [2, 41, 14, 1], [30, 37, 16, 1], [2, 30, 12, 1], [32, 12, 16, 1]],
    platforms: [[20, 45, 5], [20, 34, 5], [16, 21, 6]],
    rings: [[23, 25], [31, 18], [26, 9]],
    props: [...row('hut/2', 41, 8), ...row('hut/0', 37, 38), ...row('hut/1', 30, 7), ...row('ladder', 50, 9), ...row('clothesline', 32, 22), ...row('oillamp', 39.9, 33), ...row('oillamp', 32.9, 4), ...row('barrel', 50, 30), ...row('ribbon/1', 12, 40), ...row('ladder', 12, 44), ...row('ladder', 6, 44), { frame: 'prop/canopy', x: 43, y: 3.4, front: true }],
    pickups: [{ kind: 'item', id: 'seed.3', x: 12, y: 30 }, { kind: 'gear', id: 'gear.lofts', x: 19, y: 21 }],
    exits: [{ rect: [8, 47, 2, 3], to: 'n_square', spawn: 'homes', door: true, by: 'down' }, { rect: [43, 9, 2, 3], to: 'b_edge', spawn: 'homes', door: true, by: 'up', requires: 'hackett.dead' }],
    spawns: { bottom: [9, 50], top: [44, 12] },
  },
];
