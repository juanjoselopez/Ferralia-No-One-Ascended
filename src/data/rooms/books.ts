/** Los Libros y la Cubierta, capítulo 10.2: donde se anota lo que falta, y donde se cobra. */
import type { PropDef, RoomDef } from '../../core/types';

const BOOKS = { theme: 'books', backdrop: 'books', music: 'books' } as const;
const DECK = { theme: 'deckhouse', backdrop: 'storm', music: 'weather', rain: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const BOOK_ROOMS: RoomDef[] = [
  {
    // Filas de escritorios. Las prensas de sellar no miran qué aprueban.
    ...BOOKS, id: 'bk_desks', name: 'room.bk_desks', width: 116, height: 26, map: [35.8, 4, 3, 1],
    solids: [[0, 20, 116, 6], [0, 0, 1, 16], [115, 0, 1, 16], [0, 0, 116, 4], [64, 4, 2, 12]],
    grates: [{ column: 64, floor: 20 }],
    parcels: [[72, 20]],
    presses: [[20, 20, 4, 2600, 0], [27, 20, 4, 2600, 700], [34, 20, 4, 2600, 1400], [88, 20, 4, 2400, 0], [96, 20, 4, 2400, 1200]],
    platforms: [[42, 16, 5], [48, 12, 6], [78, 15, 5]],
    props: [...row('desk10/0', 20, 10, 50, 80, 104), ...row('desk10/1', 20, 14, 44, 57, 108), ...row('paperpile/0', 20, 39), ...row('paperpile/1', 20, 61, 100)],
    enemies: [['abacus', 52, 20], ['folder', 46, 9], ['stamper', 82, 20], ['taker', 106, 20]],
    pickups: [{ kind: 'core', id: 'core.desks', x: 51, y: 12 }, { kind: 'item', id: 'wonder.2', x: 80, y: 15, talk: 'C10-leaf' }],
    exits: [{ rect: [0, 16, 1, 4], to: 'st_lift', spawn: 'right' }, { rect: [115, 16, 1, 4], to: 'bk_stairs', spawn: 'left' }],
    spawns: { left: [3, 20], right: [112.5, 20] },
  },
  {
    // Escalera de papel: cada hoja aguanta un paso.
    ...BOOKS, id: 'bk_stairs', name: 'room.bk_stairs', width: 52, height: 62, map: [38.8, 2.4, 2, 2.6],
    solids: [[0, 58, 52, 4], [0, 0, 1, 54], [51, 0, 1, 8], [51, 12, 1, 46], [0, 0, 52, 2], [1, 46, 12, 1], [38, 36, 13, 1], [1, 26, 12, 1], [36, 12, 16, 1]],
    brittle: [[18, 54, 6], [27, 50, 6], [18, 46, 6], [27, 42, 6], [30, 38, 5], [22, 34, 6], [14, 30, 6], [18, 22, 6], [27, 18, 6], [32, 15, 4]],
    platforms: [[14, 38, 4], [44, 25, 5], [4, 16, 5], [12, 10, 5]],
    props: [...row('desk10/1', 58, 8, 44), ...row('desk10/0', 46, 6), ...row('paperpile/0', 36, 47), ...row('paperpile/1', 26, 5), ...row('desk10/0', 12, 44)],
    enemies: [['folder', 45, 47], ['stamper', 44, 36], ['folder', 8, 20]],
    pickups: [{ kind: 'item', id: 'back.4', x: 6, y: 16, talk: 'C10-back' }, { kind: 'item', id: 'late.4', x: 46, y: 25, talk: 'C10-late' }, { kind: 'item', id: 'pick.3', x: 14, y: 10, talk: 'C10-pick' }],
    exits: [{ rect: [0, 54, 1, 4], to: 'bk_desks', spawn: 'right' }, { rect: [51, 8, 1, 4], to: 'bk_ink', spawn: 'left' }],
    spawns: { left: [3, 58], right: [48.5, 12] },
  },
  {
    // Tinteros del tamaño de un estanque. Del otro lado siempre hay algo que se puede canjear.
    ...BOOKS, id: 'bk_ink', name: 'room.bk_ink', width: 116, height: 26, map: [40.8, 2.4, 3, 1], dark: 'dim',
    solids: [[0, 19, 18, 7], [40, 19, 12, 7], [74, 19, 14, 7], [104, 19, 12, 7], [0, 24, 116, 2], [0, 0, 1, 15], [115, 0, 1, 15], [0, 0, 116, 3]],
    liquids: [[18, 20, 22, 4], [52, 20, 22, 4], [88, 20, 16, 4]],
    platforms: [[26, 17, 5], [57, 15, 5], [62, 10, 5], [94, 16, 5]],
    parcels: [[29, 17], [43, 19], [77, 19], [107, 19]],
    lamps: [{ x: 6, y: 12, on: true }, { x: 46, y: 12 }, { x: 81, y: 12 }, { x: 110, y: 12, on: true }],
    rings: [[70, 8]],
    props: [...row('desk10/0', 19, 10), ...row('desk10/1', 19, 49, 84), ...row('paperpile/0', 19, 112)],
    enemies: [['folder', 34, 10], ['abacus', 82, 19], ['folder', 66, 10], ['folder', 96, 9]],
    pickups: [{ kind: 'relic', id: 'relic.33', x: 64.4, y: 10 }, { kind: 'item', id: 'back.5', x: 113, y: 19, talk: 'C10-back' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'bk_stairs', spawn: 'right' }, { rect: [115, 15, 1, 4], to: 'bk_tinta', spawn: 'left' }],
    spawns: { left: [3, 19], right: [112.5, 19] },
  },
  {
    // Ocho brazos, ocho libros. Aquí no se cuenta: se anota.
    ...BOOKS, id: 'bk_tinta', name: 'room.bk_tinta', width: 76, height: 23, map: [43.8, 2.4, 2, 1],
    solids: [[0, 19, 76, 4], [0, 0, 1, 15], [75, 0, 1, 15], [0, 0, 76, 4]],
    props: [...row('desk10/1', 19, 9), ...row('paperpile/0', 19, 14, 52), ...row('paperpile/1', 19, 55), ...row('bookcase', 19, 18)],
    beacon: { x: 22, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'bk_ink', spawn: 'right' }, { rect: [75, 15, 1, 4], to: 'bk_vault', spawn: 'left', requires: 'C10-shelf-3' }],
    spawns: { left: [3, 19], beacon: [22, 19], right: [72.5, 19] },
  },
  {
    // El archivo de lo que no se debe leer. La balanza está del otro lado de la reja.
    ...BOOKS, id: 'bk_vault', name: 'room.bk_vault', width: 100, height: 34, map: [45.8, 2.4, 2.8, 1],
    solids: [[0, 28, 100, 6], [0, 0, 1, 24], [99, 0, 1, 24], [0, 0, 100, 3], [30, 3, 2, 21], [76, 3, 2, 21], [86, 3, 1, 21], [44, 20, 8, 8]],
    carve: [[60, 28, 4, 4]],
    grates: [{ column: 30, floor: 28 }],
    parcels: [[40, 28], [50.8, 20]],
    scales: [{ id: 'scale.vault', a: [70, 18], b: [62, 29.6], load: [2, 0], column: 76, floor: 28 }],
    chalks: [{ id: 'chalk.vault', column: 86, floor: 28 }],
    platforms: [[8, 23, 5], [14, 18, 5], [6, 13, 6], [34, 16, 6], [56, 15, 6], [88, 20, 6]],
    props: [...row('shelf/2', 28, 16), ...row('desk10/0', 28, 36), ...row('paperpile/0', 28, 54), ...row('desk10/1', 28, 94), ...row('chalkmark', 25, 82)],
    enemies: [['stamper', 20, 28], ['taker', 56, 28], ['abacus', 82, 28]],
    pickups: [{ kind: 'core', id: 'core.vault', x: 9, y: 13 }, { kind: 'item', id: 'item.oldhat', x: 59, y: 15, talk: 'C10-hat' }, { kind: 'item', id: 'late.5', x: 91, y: 20, talk: 'C10-late' }],
    hints: [{ x: 82, range: 4, text: 'hint.chalkwall', until: 'chalk.vault' }],
    exits: [{ rect: [0, 24, 1, 4], to: 'bk_tinta', spawn: 'right' }, { rect: [99, 24, 1, 4], to: 'bk_aire', spawn: 'left' }],
    spawns: { left: [3, 28], right: [96.5, 28] },
  },
  {
    // Techo alto, ventanas abiertas y alguien que no baja.
    ...BOOKS, id: 'bk_aire', name: 'room.bk_aire', width: 40, height: 23, map: [48.6, 2.4, 1.4, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[7, 15, 5], [17, 12, 6], [28, 15, 5]],
    exits: [{ rect: [0, 15, 1, 4], to: 'bk_vault', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'dk_hatch', spawn: 'left', requires: 'C10-air-end' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];

export const DECK_ROOMS: RoomDef[] = [
  {
    // Afuera llueve. La tiza no dura.
    ...DECK, id: 'dk_hatch', name: 'room.dk_hatch', width: 96, height: 28, map: [36, 1, 3, 1],
    solids: [[0, 22, 96, 6], [0, 0, 1, 18], [95, 0, 1, 18], [34, 17, 12, 5], [62, 12, 10, 10]],
    platforms: [[52, 17, 5], [26, 18, 5], [76, 14, 5]],
    props: [...row('hatchplate', 22, 18), ...row('barrel', 22, 26), ...row('crate', 17, 40), ...row('door', 12, 67), ...row('lantern10', 9, 67)],
    beacon: { x: 12, y: 22, spawn: 'beacon' },
    enemies: [['taker', 52, 22], ['marker', 40, 17], ['abacus', 82, 22]],
    exits: [
      { rect: [0, 18, 1, 4], to: 'bk_aire', spawn: 'right' }, { rect: [95, 18, 1, 4], to: 'dk_mast', spawn: 'left' },
      { rect: [17, 19, 2, 3], to: 'en_hall', spawn: 'top', door: true, by: 'down', requires: 'hold.open' }, { rect: [66, 9, 2, 3], to: 'dk_cabin', spawn: 'door', door: true, by: 'up' },
    ],
    spawns: { left: [3, 22], beacon: [12, 22], hold: [18, 22], cabin: [67, 12], right: [92.5, 22] },
  },
  {
    // El camarote de quien no duerme. Todo está doblado por el mismo lugar.
    theme: 'office', backdrop: 'cabin10', music: 'none', id: 'dk_cabin', name: 'room.dk_cabin', width: 44, height: 23, map: [38, 0, 1.4, 1],
    solids: [[0, 19, 44, 4], [0, 0, 1, 19], [43, 0, 1, 19], [0, 0, 44, 4]],
    props: [...row('door', 19, 4), ...row('captainbed', 19, 36), ...row('seachart', 13, 24), ...row('lettersbox', 19, 15), ...row('smallchair', 19, 29), ...row('lantern10', 8, 12)],
    pickups: [{ kind: 'item', id: 'late.6', x: 40, y: 19, talk: 'C10-late' }, { kind: 'item', id: 'wonder.3', x: 20, y: 19, talk: 'C10-fruit' }],
    examine: [{ x: 15, y: 19, talk: 'C10-elia' }, { x: 24.4, y: 19, talk: 'C10-chart' }, { x: 29, y: 19, talk: 'C10-chair' }, { x: 36, y: 19, talk: 'C10-bed' }],
    exits: [{ rect: [3, 16, 2, 3], to: 'dk_hatch', spawn: 'cabin', door: true, by: 'down' }],
    spawns: { door: [4, 19] },
  },
  {
    // El palo mayor. En la vela hay una cuenta de diez pueblos.
    ...DECK, id: 'dk_mast', name: 'room.dk_mast', width: 60, height: 60, map: [39, 0, 2, 2], gale: 26,
    solids: [[0, 56, 60, 4], [0, 0, 1, 52], [59, 0, 1, 52], [40, 40, 19, 1], [48, 41, 1, 11], [1, 30, 14, 1]],
    platforms: [[8, 52, 5], [16, 48, 5], [22, 44, 14], [30, 36, 5], [22, 33, 5], [18, 26, 5], [22, 22, 16], [42, 18, 5], [48, 14, 6], [12, 16, 6]],
    rings: [[44, 32], [12, 24]],
    bulkheads: [{ id: 'bulk.mast', column: 48, floor: 56 }],
    props: [...row('mast', 56, 29), ...row('barrel', 56, 8), ...row('crate', 40, 55)],
    enemies: [['folder', 34, 40], ['marker', 50, 40], ['folder', 26, 28], ['taker', 8, 30]],
    pickups: [{ kind: 'gear', id: 'gear.mast', x: 51, y: 14 }, { kind: 'item', id: 'back.6', x: 4, y: 30, talk: 'C10-back' }],
    exits: [{ rect: [0, 52, 1, 4], to: 'dk_hatch', spawn: 'right' }, { rect: [59, 52, 1, 4], to: 'dk_boats', spawn: 'left' }],
    spawns: { left: [3, 56], right: [56.5, 56] },
  },
  {
    // Dos botes y tres sellos.
    ...DECK, id: 'dk_boats', name: 'room.dk_boats', width: 72, height: 23, map: [41, 1, 2, 1],
    solids: [[0, 19, 72, 4], [0, 0, 1, 15], [71, 0, 1, 15]],
    props: [...row('barrel', 19, 8), ...row('crate', 19, 64)],
    beacon: { x: 14, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'dk_mast', spawn: 'right' }, { rect: [71, 15, 1, 4], to: 'dk_bow', spawn: 'left', requires: 'C10-aboard' }],
    spawns: { left: [3, 19], beacon: [14, 19], right: [68.5, 19] },
  },
  {
    // La proa. Quien pregunta espera ahí.
    ...DECK, id: 'dk_bow', name: 'room.dk_bow', width: 40, height: 23, map: [43, 1, 1.4, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    exits: [{ rect: [0, 15, 1, 4], to: 'dk_boats', spawn: 'right' }],
    spawns: { left: [3, 19] },
  },
  {
    // La caída. No hay nada que hacer, salvo mirar cómo se va la luz.
    theme: 'abyssal', backdrop: 'deepsea', music: 'sinking', id: 'fo_sink', name: 'room.fo_sink', width: 40, height: 90, map: [0, 0, 0, 0], cutscene: true, ambient: 0x8ab0c8,
    solids: [[0, 86, 40, 4], [0, 0, 1, 86], [39, 0, 1, 86]],
    exits: [],
    spawns: { start: [20, 6] },
  },
  {
    // La esclusa. Alguien dejó una luz prendida hace mucho, y pide las cosas por favor.
    theme: 'abyssal', backdrop: 'deepsea', music: 'none', id: 'fo_lock', name: 'room.fo_lock', width: 44, height: 23, map: [46, 5, 1.6, 1],
    solids: [[0, 19, 44, 4], [0, 0, 1, 19], [43, 0, 1, 19], [0, 0, 44, 5]],
    props: [...row('sealdoor/0', 19, 8), ...row('sealdoor/0', 19, 36)],
    beacon: { x: 22, y: 19, spawn: 'beacon' },
    examine: [{ x: 36, y: 19, talk: 'C10-lockdoor' }],
    exits: [{ rect: [35, 16, 2, 3], to: 'sc_hall', spawn: 'left', door: true, requires: 'C11-01' }],
    spawns: { start: [14, 19], beacon: [22, 19], door: [36, 19] },
  },
];
