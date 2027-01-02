/** Sala de mezclas, capítulo 7.1: tres líquidos sin etiqueta. Se entiende probando. */
import type { PropDef, RoomDef } from '../../core/types';

const LAB = { theme: 'lab', backdrop: 'lab', music: 'lab' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const LAB_ROOMS: RoomDef[] = [
  {
    // Una llave sola: el verde se come la reja.
    ...LAB, id: 'me_pipes', name: 'room.me_pipes', width: 76, height: 26, map: [19.5, 0, 3, 1],
    solids: [[0, 19, 76, 7], [0, 0, 76, 4], [0, 4, 1, 11], [75, 4, 1, 11], [46, 4, 1, 11]], carve: [[32, 19, 9, 4]],
    brews: [{ pool: [32, 9, 19, 4], taps: [['green', 27, 19]], lift: 8, melts: { id: 'rust.pipes', column: 46, floor: 19 } }],
    props: [...row('tubes', 11, 14, 24, 56, 66), ...row('workbench', 19, 12), ...row('jars', 19, 18), ...row('files', 19, 68)],
    enemies: [['vial', 22, 19], ['reagent', 57, 19], ['vial', 64, 19]],
    hints: [{ x: 25, range: 5, text: 'hint.taps', until: 'rust.pipes' }, { x: 53, range: 4, text: 'hint.reagent' }],
    beacon: { x: 7, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'in_vat', spawn: 'right' }, { rect: [75, 15, 1, 4], to: 'me_bubbles', spawn: 'bottom' }],
    spawns: { left: [3, 19], beacon: [7, 19], right: [72.5, 19] },
  },
  {
    // El azul sube. Primero una burbuja, después una fila de ellas.
    ...LAB, id: 'me_bubbles', name: 'room.me_bubbles', width: 56, height: 50, map: [22.5, 0, 2, 2],
    solids: [[0, 44, 56, 6], [0, 0, 56, 3], [0, 3, 1, 37], [55, 14, 1, 36], [55, 3, 1, 7], [26, 26, 29, 2], [1, 26, 9, 2], [26, 28, 2, 9], [30, 14, 26, 2], [1, 12, 9, 2]], carve: [[14, 44, 9, 4], [40, 26, 6, 1], [39, 14, 8, 2]],
    brews: [
      { pool: [14, 9, 44, 4], taps: [['blue', 9, 44], ['green', 25, 44]], lift: 22 },
      { pool: [40, 6, 26, 1], taps: [['blue', 34, 26]], lift: 14 },
    ],
    platforms: [[6, 22, 4], [7, 18, 5], [13, 15, 4]],
    props: [...row('tubes', 38, 38, 48), ...row('workbench', 44, 46), ...row('jars', 44, 34), ...row('jars', 26, 50)],
    enemies: [['reagent', 40, 44], ['vial', 30, 26], ['reagent', 50, 26], ['vial', 34, 14]],
    pickups: [{ kind: 'gear', id: 'gear.bubbles', x: 4, y: 12 }],
    hints: [{ x: 9, range: 4, rows: [34, 46], text: 'hint.blue' }],
    exits: [{ rect: [0, 40, 1, 4], to: 'me_pipes', spawn: 'right' }, { rect: [55, 10, 1, 4], to: 'me_valves', spawn: 'left' }],
    spawns: { bottom: [3, 44], top: [52.5, 14] },
  },
  {
    // De a dos. La balsa sube a la cornisa; la nube no sube a ningún lado.
    ...LAB, id: 'me_valves', name: 'room.me_valves', width: 104, height: 38, map: [24.5, 0, 3.5, 2],
    solids: [[0, 30, 104, 8], [0, 0, 1, 26], [103, 16, 1, 22], [103, 0, 1, 12], [36, 14, 14, 16], [50, 14, 30, 2], [88, 16, 16, 14]], carve: [[22, 30, 9, 4], [66, 30, 9, 4]],
    brews: [
      { pool: [22, 9, 30, 4], taps: [['blue', 12, 30], ['white', 16, 30], ['green', 20, 30]], lift: 13 },
      { pool: [66, 9, 30, 4], taps: [['green', 54, 30], ['white', 58, 30], ['blue', 62, 30]], lift: 16, melts: { id: 'rust.valves', column: 80, floor: 30 } },
    ],
    platforms: [[80, 14, 6]],
    props: [...row('tubes', 8, 14, 24, 60, 70), ...row('door', 14, 43), ...row('workbench', 30, 6), ...row('jars', 14, 38.6), ...row('files', 16, 97)],
    enemies: [['reagent', 60, 14], ['reagent', 72, 14], ['sprayer', 92, 16]],
    hints: [{ x: 17, range: 5, text: 'hint.mix' }],
    exits: [{ rect: [0, 26, 1, 4], to: 'me_bubbles', spawn: 'top' }, { rect: [103, 12, 1, 4], to: 'me_rain', spawn: 'left' }, { rect: [42, 11, 2, 3], to: 'me_store', spawn: 'door', door: true }],
    spawns: { left: [3, 30], right: [100.5, 16], store: [43, 14] },
    pickups: [{ kind: 'core', id: 'core.valves', x: 84, y: 30 }],
  },
  {
    // El depósito: la tabla de Nico, y el pedido que firmó alguien con dos orejas grandes.
    ...LAB, id: 'me_store', name: 'room.me_store', width: 58, height: 23, map: [26, 2, 2, 1],
    solids: [[7, 12, 9, 1], [7, 7, 9, 1], [15, 8, 1, 4], [0, 19, 58, 4], [0, 0, 58, 4], [0, 4, 1, 15], [57, 4, 1, 15], [40, 12, 17, 1]],
    // Capítulo 10: una reja sin argolla, y un bulto adentro.
    grates: [{ column: 7, floor: 12 }],
    parcels: [[11, 12]],
    platforms: [[3, 12, 4], [1, 16, 2], [34, 15, 5]],
    props: [...row('door', 19, 6), ...row('vialcrate', 19, 13, 30), ...row('chart', 17, 22), ...row('files', 19, 37), ...row('vialcrate', 12, 46), ...row('jars', 19, 50)],
    enemies: [['vial', 42, 19], ['vial', 48, 19]],
    pickups: [{ kind: 'core', id: 'core.stock', x: 13.6, y: 12 }, { kind: 'item', id: 'item.order', x: 53, y: 12, talk: 'C7-order' }],
    examine: [{ x: 22, y: 19, talk: 'C7-table' }],
    exits: [{ rect: [5, 16, 2, 3], to: 'me_valves', spawn: 'store', door: true }],
    spawns: { door: [6, 19] },
  },
  {
    // Todas las canillas pierden. Lo que cae se mezcla en el suelo, sin que nadie lo ordene.
    ...LAB, id: 'me_rain', name: 'room.me_rain', width: 112, height: 28, map: [28, 0, 4, 1],
    solids: [[0, 22, 112, 6], [0, 0, 112, 4], [0, 4, 1, 14], [111, 4, 1, 14], [44, 18, 10, 4], [78, 17, 12, 5], [58, 10, 14, 1]],
    platforms: [[52, 14, 5], [92, 13, 5]],
    spouts: [['green', 18, 4, 3000, 0], ['blue', 25, 4, 3600, 0.4], ['white', 32, 4, 3300, 0.7], ['green', 38, 4, 2800, 0.2], ['blue', 60, 11, 3400, 0.1], ['green', 65, 11, 3000, 0.6], ['white', 70, 11, 3200, 0.3], ['green', 84, 4, 2600, 0.5], ['green', 95, 4, 3000, 0.1], ['white', 101, 4, 3400, 0.6]],
    showers: [[106, 22]],
    props: [...row('tubes', 7, 21, 35, 88, 98), ...row('workbench', 22, 10), ...row('files', 22, 74), ...row('jars', 18, 49)],
    enemies: [['vial', 28, 22], ['reagent', 48, 18], ['reagent', 82, 17], ['vial', 97, 22]],
    pickups: [{ kind: 'gear', id: 'gear.rain', x: 65, y: 10 }, { kind: 'item', id: 'sleeve.5', x: 57, y: 22, talk: 'C7-gown' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'me_valves', spawn: 'right' }, { rect: [111, 18, 1, 4], to: 'me_lab', spawn: 'left' }],
    spawns: { left: [3, 22], right: [108.5, 22] },
  },
  {
    ...LAB, id: 'me_lab', name: 'room.me_lab', width: 40, height: 23, autosave: true, map: [32, 0, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[4, 14, 5], [31, 14, 5]],
    props: [...row('tubes', 6, 10, 20, 30), ...row('chart', 13, 20), ...row('workbench', 19, 34)],
    exits: [{ rect: [0, 15, 1, 4], to: 'me_rain', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'ca_hall', spawn: 'left', requires: 'fango.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
