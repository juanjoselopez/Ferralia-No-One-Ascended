/** Programa Calma y la Torre, capítulo 7.2: una sala de embarque donde nadie corrió, y lo que sube por el vidrio. */
import type { PropDef, RoomDef } from '../../core/types';

const GATE = { theme: 'calm', backdrop: 'calm', music: 'calm' } as const;
const STILL = { theme: 'still', backdrop: 'still', music: 'still' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
/** Tramo de columna de vidrio, de una fila a otra. */
const glass = (x: number, top: number, bottom: number, full: 0 | 1 = 1): PropDef[] => Array.from({ length: Math.ceil((bottom - top) / 6) }, (_, i) => ({ frame: `prop/stillcolumn/${full}`, x, y: bottom - i * 6 }));

export const CALM_ROOMS: RoomDef[] = [
  {
    // Todo sigue funcionando. Los Asépticos no miran a quien llega limpio.
    ...GATE, id: 'ca_hall', name: 'room.ca_hall', width: 110, height: 23, map: [1, 3, 4, 1],
    solids: [[0, 19, 110, 4], [0, 0, 110, 3], [0, 3, 1, 12], [109, 3, 1, 12], [70, 16, 10, 3]],
    platforms: [[82, 12, 7]],
    puddles: [[44, 19, 7], [58, 19, 6]],
    showers: [[92, 19]],
    props: [...row('calmchairs', 19, 20, 29, 38), ...row('fakeplant', 19, 14.5, 34, 66), ...row('drinkfount', 19, 55), ...row('calmchairs', 16, 75), ...row('calmchairs', 19, 99)],
    enemies: [['aseptic', 50, 14], ['aseptic', 64, 13], ['aseptic', 86, 14]],
    pickups: [{ kind: 'item', id: 'receipt.1', x: 85, y: 12, needs: 'C7-lucanne-1' }],
    examine: [{ x: 29, y: 19, talk: 'C7-chairs' }],
    hints: [{ x: 41, range: 5, text: 'hint.aseptic' }],
    beacon: { x: 8, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'me_lab', spawn: 'right' }, { rect: [109, 15, 1, 4], to: 'ca_desk', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [8, 19], right: [106.5, 19] },
  },
  {
    // El mostrador, con la duda del capítulo delante.
    ...GATE, id: 'ca_desk', name: 'room.ca_desk', width: 84, height: 26, map: [5, 3, 3, 1],
    solids: [[0, 22, 84, 4], [0, 0, 84, 3], [0, 3, 1, 15], [83, 3, 1, 15], [16, 12, 14, 1], [54, 12, 14, 1]],
    platforms: [[10, 17, 5], [48, 17, 5]],
    puddles: [[50, 22, 9], [64, 22, 6]],
    props: [...row('boardingdesk', 22, 36), ...row('fakeplant', 22, 29, 43), ...row('calmchairs', 22, 12), ...row('calmchairs', 12, 23, 61), ...row('drinkfount', 22, 46.5)],
    enemies: [['aseptic', 24, 8], ['aseptic', 56, 17], ['reagent', 72, 22], ['aseptic', 74, 15]],
    pickups: [{ kind: 'item', id: 'receipt.2', x: 27, y: 12, needs: 'C7-lucanne-1' }, { kind: 'item', id: 'sleeve.6', x: 65, y: 12, talk: 'C7-gown' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'ca_hall', spawn: 'right' }, { rect: [83, 18, 1, 4], to: 'ca_queue', spawn: 'left' }],
    spawns: { left: [3, 22], right: [80.5, 22] },
  },
  {
    // La fila pasa por el calmante: despacio, limpio y sin apuro. A propósito.
    ...GATE, id: 'ca_queue', name: 'room.ca_queue', width: 118, height: 30, map: [8, 3, 4.5, 1],
    solids: [[0, 24, 118, 6], [0, 0, 118, 3], [0, 3, 1, 17], [117, 3, 1, 17], [34, 20, 12, 4], [66, 16, 16, 8], [92, 11, 14, 1]],
    platforms: [[60, 20, 5], [86, 15, 5]],
    calms: [[18, 14, 14, 10], [84, 14, 18, 10]],
    puddles: [[48, 24, 10], [104, 24, 6]],
    props: [...row('calmchairs', 24, 14, 24, 90), ...row('calmchairs', 20, 40), ...row('calmchairs', 16, 73), ...row('fakeplant', 24, 31, 111), ...row('fakeplant', 16, 67.5), ...row('drinkfount', 24, 98)],
    enemies: [['aseptic', 42, 13], ['aseptic', 55, 16], ['reagent', 76, 16], ['aseptic', 70, 9], ['aseptic', 108, 16]],
    pickups: [{ kind: 'item', id: 'receipt.3', x: 103, y: 11, needs: 'C7-lucanne-1' }, { kind: 'core', id: 'core.queue', x: 95, y: 11 }],
    exits: [{ rect: [0, 20, 1, 4], to: 'ca_desk', spawn: 'right' }, { rect: [117, 20, 1, 4], to: 'ca_mirror', spawn: 'left' }],
    spawns: { left: [3, 24], right: [114.5, 24] },
  },
  {
    ...GATE, id: 'ca_mirror', name: 'room.ca_mirror', width: 40, height: 23, autosave: true, map: [12.5, 3, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[8, 14, 6], [26, 14, 6]],
    props: [...row('calmchairs', 19, 6, 34)],
    exits: [{ rect: [0, 15, 1, 4], to: 'ca_queue', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'ca_rows', spawn: 'left', requires: 'nine.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    // Sin enemigos. La quinta silla está ocupada.
    ...GATE, id: 'ca_rows', name: 'room.ca_rows', width: 84, height: 23, map: [14.5, 3, 3, 1],
    solids: [[0, 19, 84, 4], [0, 0, 84, 3], [0, 3, 1, 12], [83, 3, 1, 12]],
    props: [...row('calmchairs', 19, 12, 21, 30, 39, 57, 66, 75), ...row('fakeplant', 19, 16.5, 34.5, 61.5), ...row('calmchairs/saved', 19, 48)],
    pickups: [{ kind: 'relic', id: 'relic.23', x: 78, y: 19 }, { kind: 'item', id: 'receipt.4', x: 21, y: 19, needs: 'C7-lucanne-1' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'ca_mirror', spawn: 'right' }, { rect: [83, 15, 1, 4], to: 'de_base', spawn: 'left', requires: 'C7-08' }],
    spawns: { left: [3, 19], right: [80.5, 19] },
  },
];

export const STILL_ROOMS: RoomDef[] = [
  {
    ...STILL, id: 'de_base', name: 'room.de_base', width: 48, height: 23, map: [18, 3, 2, 1],
    solids: [[0, 19, 48, 4], [0, 0, 48, 3], [0, 3, 1, 12], [47, 3, 1, 12]],
    props: [...glass(24, 3, 19), ...row('workbench', 19, 35), ...row('jars', 19, 40)],
    beacon: { x: 12, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'ca_rows', spawn: 'right' }, { rect: [47, 15, 1, 4], to: 'de_first', spawn: 'bottom', requires: 'C7-09' }],
    spawns: { left: [3, 19], beacon: [12, 19], right: [44.5, 19] },
  },
  {
    // Alrededor de la columna. Se habla subiendo.
    ...STILL, id: 'de_first', name: 'room.de_first', width: 48, height: 62, map: [20, 2, 2, 2],
    solids: [[0, 56, 48, 6], [0, 0, 1, 52], [47, 14, 1, 48], [47, 0, 1, 10], [26, 48, 21, 2], [1, 40, 20, 2], [28, 32, 19, 2], [1, 24, 20, 2], [24, 14, 24, 2]],
    platforms: [[18, 52, 6], [21, 44, 5], [22, 36, 5], [21, 28, 5], [16, 19, 6]],
    puddles: [[6, 40, 6], [36, 32, 6]],
    props: [...glass(24, 2, 56), ...row('workbench', 48, 42), ...row('jars', 24, 6), ...row('vialcrate', 32, 43)],
    enemies: [['reagent', 38, 48], ['aseptic', 12, 34], ['vial', 32, 32], ['reagent', 10, 24], ['aseptic', 36, 20]],
    pickups: [{ kind: 'gear', id: 'gear.first', x: 3, y: 24 }],
    exits: [{ rect: [0, 52, 1, 4], to: 'de_base', spawn: 'right' }, { rect: [47, 10, 1, 4], to: 'de_second', spawn: 'bottom' }],
    spawns: { bottom: [3, 56], top: [44.5, 14] },
  },
  {
    // Las tres llaves otra vez, ahora sin que nadie las explique.
    ...STILL, id: 'de_second', name: 'room.de_second', width: 60, height: 58, map: [22, 1, 2, 2],
    solids: [[0, 50, 60, 8], [0, 0, 1, 46], [59, 14, 1, 44], [59, 0, 1, 10], [30, 32, 29, 2], [1, 24, 16, 2], [28, 14, 32, 2], [30, 34, 2, 12]], carve: [[14, 50, 9, 4], [44, 32, 6, 1], [43, 14, 8, 2]],
    brews: [
      { pool: [14, 9, 50, 4], taps: [['white', 6, 50], ['blue', 10, 50], ['green', 26, 50]], lift: 31 },
      { pool: [44, 6, 32, 1], taps: [['green', 36, 32], ['blue', 40, 32]], lift: 20 },
    ],
    platforms: [[20, 28, 5], [18, 20, 5]],
    calms: [[31, 22, 10, 10]],
    props: [...glass(52, 2, 32), ...row('jars', 50, 40), ...row('workbench', 50, 48), ...row('files', 24, 5)],
    enemies: [['aseptic', 24, 40], ['reagent', 52, 50], ['reagent', 56, 32], ['aseptic', 8, 16], ['vial', 36, 14]],
    pickups: [{ kind: 'core', id: 'core.second', x: 8, y: 24 }, { kind: 'relic', id: 'relic.24', x: 56, y: 50 }],
    exits: [{ rect: [0, 46, 1, 4], to: 'de_first', spawn: 'top' }, { rect: [59, 10, 1, 4], to: 'de_third', spawn: 'bottom' }],
    spawns: { bottom: [3, 50], top: [56.5, 14] },
  },
  {
    // El vidrio se rajó abajo. Desde aquí hay que subir más rápido que el líquido.
    ...STILL, id: 'de_third', name: 'room.de_third', width: 48, height: 74, map: [24, 0, 2, 3],
    solids: [[0, 68, 48, 6], [0, 0, 1, 64], [47, 16, 1, 58], [47, 0, 1, 12], [20, 61, 12, 2], [36, 54, 11, 2], [16, 47, 12, 2], [1, 40, 10, 2], [18, 33, 14, 2], [36, 26, 11, 2], [30, 16, 18, 2]],
    platforms: [[13, 64, 5], [32, 57, 4], [29, 50, 5], [11, 44, 5], [12, 36, 5], [32, 29, 4], [24, 21, 5]],
    rings: [[24, 23], [10, 28]],
    props: [...glass(24, 0, 61)],
    enemies: [['aseptic', 38, 48], ['aseptic', 10, 32], ['aseptic', 38, 20]],
    pickups: [{ kind: 'gear', id: 'gear.third', x: 4, y: 40 }],
    exits: [{ rect: [0, 64, 1, 4], to: 'de_second', spawn: 'top' }, { rect: [47, 12, 1, 4], to: 'de_top', spawn: 'left' }],
    spawns: { bottom: [3, 68], top: [44.5, 16] },
  },
  {
    // Una pantalla de ancho y tres de alto: la tercera fase se pelea trepando.
    ...STILL, id: 'de_top', name: 'room.de_top', width: 40, height: 66, autosave: true, map: [26, 0, 1.5, 2],
    solids: [[0, 60, 40, 6], [0, 0, 1, 56], [39, 14, 1, 46], [39, 0, 1, 10], [26, 14, 13, 2]],
    platforms: [[5, 55, 5], [30, 55, 5]],
    props: [...glass(20, 0, 60)],
    exits: [{ rect: [0, 56, 1, 4], to: 'de_third', spawn: 'top' }, { rect: [39, 10, 1, 4], to: 'de_control', spawn: 'left', requires: 'lucanne.dead' }],
    spawns: { left: [3, 60], right: [36, 14] },
  },
  {
    ...STILL, id: 'de_control', name: 'room.de_control', width: 48, height: 23, map: [27.5, 0, 2, 1],
    solids: [[0, 19, 48, 4], [0, 0, 48, 3], [0, 3, 1, 12], [47, 3, 1, 16]],
    props: [...row('verdinpanel', 19, 30), ...row('tubes', 7, 12, 22, 38), ...row('fakeplant', 19, 42)],
    npcs: [{ id: 'lucanne', x: 13, y: 19, talk: 'C7-lucanne-1', again: 'C7-lucanne-2', after: [{ when: ['count.receipt.4', 'C7-lucanne-1'], talk: 'C7-lucanne-3', once: true }], requires: 'C7-11' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'de_top', spawn: 'right' }],
    spawns: { left: [3, 19] },
  },
];
