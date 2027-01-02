/** Bombas Anegadas, capítulo 3.2: las Compuertas y lo alto de la represa. */
import type { PropDef, RoomDef, TileRect } from '../../core/types';

const SLUICE = { theme: 'sluice', backdrop: 'sluice', music: 'sluice' } as const;
const CREST = { theme: 'sluice', backdrop: 'lake', music: 'river' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const back = (frame: string, y: number, ...columns: number[]): PropDef[] => row(frame, y, ...columns).map((prop) => ({ ...prop, alpha: 0.6 }));

const hall = (width: number, height: number, floor: number, ceiling = 4): TileRect[] => [[0, floor, width, height - floor], [0, 0, width, ceiling], [0, 0, 1, floor - 4], [width - 1, 0, 1, floor - 4]];

export const SLUICE_ROOMS: RoomDef[] = [
  {
    // Dos cascadas en fila: una se trepa, la otra tapa el camino mientras cae.
    ...SLUICE, id: 'c_falls', name: 'room.c_falls', width: 96, height: 40, map: [24, 1, 3.5, 2],
    solids: [[0, 34, 96, 6], [0, 0, 96, 3], [0, 0, 1, 30], [95, 0, 1, 14], [95, 18, 1, 16], [34, 18, 30, 3], [64, 18, 3, 16], [84, 18, 12, 16], [48, 9, 10, 2]],
    carve: [[70, 34, 14, 4]],
    falls: [[32, 18, 34], [78.5, 4, 35]],
    water: [{ x: 70, w: 14, level: 35 }],
    platforms: [[67, 18, 3], [16, 29, 5], [70, 12, 4], [40, 13, 4]],
    props: [...back('bigwheel', 30, 14, 48), ...row('crate', 34, 8), ...row('makerlamp', 34, 24), ...row('makerlamp', 18, 90), ...row('barrel', 18, 42)],
    enemies: [['turtle', 20, 34], ['jelly', 46, 27], ['turtle', 54, 18], ['net', 74, 8]],
    pickups: [{ kind: 'item', id: 'mark.4', x: 55, y: 9 }, { kind: 'core', id: 'core.falls', x: 60, y: 34 }],
    hints: [{ x: 28, range: 4, rows: [18, 34], text: 'hint.fall' }],
    exits: [{ rect: [0, 30, 1, 4], to: 'w_frost', spawn: 'top' }, { rect: [95, 14, 1, 4], to: 'c_marks', spawn: 'left' }],
    spawns: { left: [3, 34], right: [92.5, 18] },
  },
  {
    ...SLUICE, id: 'c_marks', name: 'room.c_marks', music: 'gallery', width: 82, height: 23, map: [27.5, 1, 3, 1],
    solids: hall(82, 23, 19, 4),
    props: [...row('marks', 18, 40), ...row('ladder', 19, 14), ...row('drain', 17.4, 14), ...row('makerlamp', 19, 31, 49), ...row('bench', 19, 58), ...row('files', 19, 64)],
    beacon: { x: 23, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'c_falls', spawn: 'right' }, { rect: [81, 15, 1, 4], to: 'c_wheels', spawn: 'left' }, { rect: [13, 16, 2, 3], to: 'd_wheel', spawn: 'lift', door: true, by: 'down' }],
    spawns: { left: [3, 19], right: [78.5, 19], beacon: [23, 19], lift: [14, 19] },
  },
  {
    // Las ruedas mueven cangilones: se viaja en ellos sobre el vacío.
    ...SLUICE, id: 'c_wheels', name: 'room.c_wheels', width: 114, height: 36, map: [30.5, 1, 4, 1],
    solids: [[0, 24, 18, 12], [0, 0, 114, 3], [0, 0, 1, 20], [113, 0, 1, 14], [113, 18, 1, 18], [50, 26, 14, 10], [96, 18, 18, 18], [50, 12, 8, 1]],
    chains: [{ from: [20, 26], to: [48, 20], gap: 7, speed: 52 }, { from: [94, 18], to: [66, 27], gap: 7, speed: 52, lever: 'wheels' }],
    levers: [{ id: 'wheels', x: 60, y: 26 }],
    platforms: [[38, 13, 4], [74, 14, 4]],
    props: [...back('bigwheel', 30, 33, 80), ...back('bigwheel', 18, 57), ...row('makerlamp', 24, 12), ...row('makerlamp', 18, 104), ...row('crate', 26, 53)],
    enemies: [['net', 34, 12], ['turtle', 56, 26], ['net', 80, 11], ['turtle', 104, 18]],
    pickups: [{ kind: 'gear', id: 'gear.wheels', x: 53, y: 12 }],
    exits: [{ rect: [0, 20, 1, 4], to: 'c_marks', spawn: 'right' }, { rect: [113, 14, 1, 4], to: 'c_locks', spawn: 'left' }],
    spawns: { left: [3, 24], right: [110.5, 18] },
  },
  {
    // Esclusas internas: el nivel abre un camino y cierra otro. Siempre hay una rueda del lado donde se queda.
    ...SLUICE, id: 'c_locks', name: 'room.c_locks', width: 104, height: 40, map: [34.5, 1, 3.5, 2],
    solids: [
      [0, 36, 104, 4], [0, 0, 104, 3], [0, 0, 1, 14], [103, 0, 1, 10], [103, 14, 1, 22], [0, 18, 10, 18], [32, 3, 4, 29], [62, 14, 4, 22], [94, 14, 10, 22], [36, 14, 8, 1], [78, 8, 8, 1],
    ],
    water: [
      { x: 10, w: 22, level: 19, other: 36, wheels: [[6, 15], [34, 34.2]], shutters: [[31, 36]] },
      { x: 36, w: 26, level: 36, other: 14.5, wheels: [[40, 34.2]], shutters: [[36, 36]] },
      { x: 66, w: 28, level: 33, other: 15, wheels: [[70, 32.4]] },
    ],
    platforms: [[10, 32, 4], [16, 28, 5], [10, 23, 4], [66, 30, 5], [72, 26, 5], [66, 21, 4], [56, 30, 6]],
    props: [...back('bigwheel', 32, 22, 82), ...back('glasswall', 28, 50), ...row('makerlamp', 18, 3.4), ...row('makerlamp', 14, 99)],
    enemies: [['eel', 22, 24], ['jelly', 50, 24], ['eel', 80, 35], ['jelly', 84, 20], ['turtle', 48, 36]],
    leaks: [{ id: 'leak.4', x: 41, y: 14 }],
    pickups: [{ kind: 'item', id: 'mark.5', x: 82, y: 8 }, { kind: 'gear', id: 'gear.lockdeep', x: 21, y: 36 }],
    hints: [{ x: 7, range: 4, rows: [10, 18], text: 'hint.wheel' }],
    exits: [{ rect: [0, 14, 1, 4], to: 'c_wheels', spawn: 'right' }, { rect: [103, 10, 1, 4], to: 'c_cold', spawn: 'left' }],
    spawns: { left: [3, 18], right: [100.5, 14] },
  },
  {
    // Tres cascadas y una raíz: hielo para subir, brasa para seguir.
    ...SLUICE, id: 'c_cold', name: 'room.c_cold', width: 60, height: 56, map: [38, 1, 2.5, 2],
    solids: [
      [0, 50, 60, 6], [0, 0, 60, 3], [0, 0, 1, 46], [59, 0, 1, 8], [59, 12, 1, 38], [18, 36, 26, 2], [48, 36, 12, 2], [12, 38, 6, 1], [0, 24, 12, 2], [18, 24, 24, 2], [18, 12, 26, 2], [48, 12, 12, 2], [0, 12, 8, 1], [30, 14, 1, 6],
    ],
    falls: [[46, 36, 50], [15, 24, 38], [46, 12, 24]],
    seals: [{ id: 'seal.cold', column: 30, floor: 24 }],
    platforms: [[42, 24, 8], [50, 30, 5]],
    props: [...back('bigwheel', 48, 26), ...row('makerlamp', 50, 8), ...row('makerlamp', 36, 55), ...row('makerlamp', 12, 40), ...row('crate', 24, 38), ...row('barrel', 24, 22)],
    enemies: [['turtle', 30, 50], ['net', 30, 28], ['turtle', 36, 24], ['jelly', 50, 20]],
    pickups: [{ kind: 'gear', id: 'gear.cold', x: 3.6, y: 24 }],
    hints: [{ x: 41, range: 4, rows: [12, 24], text: 'hint.fall' }, { x: 41, range: 4, rows: [36, 50], text: 'hint.fall' }],
    exits: [{ rect: [0, 46, 1, 4], to: 'c_locks', spawn: 'right' }, { rect: [59, 8, 1, 4], to: 'c_basin', spawn: 'left' }],
    spawns: { left: [3, 50], right: [56.5, 12] },
  },
  {
    ...SLUICE, id: 'c_basin', name: 'room.c_basin', width: 40, height: 23, autosave: true, map: [40.5, 1, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19]], carve: [[0, 15, 1, 4], [39, 15, 1, 4], [10, 19, 20, 3]],
    water: [{ x: 1, w: 9, level: 19 }, { x: 10, w: 20, level: 19 }, { x: 30, w: 9, level: 19 }],
    props: [...back('bigwheel', 16, 20)],
    exits: [{ rect: [0, 15, 1, 4], to: 'c_cold', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'c_ducts', spawn: 'left', requires: 'gully.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    // Los conductos de Gully: aquí se aprende a rodar. El último baja directo al Cauce.
    ...SLUICE, id: 'c_ducts', name: 'room.c_ducts', width: 92, height: 28, map: [40.5, 2, 2, 1],
    solids: [
      ...hall(92, 28, 22, 4), [16, 4, 8, 17], [34, 4, 10, 17], [52, 12, 14, 9], [52, 4, 3, 5], [72, 4, 8, 17], [58, 10, 4, 1],
    ],
    platforms: [[46, 17, 5], [66, 17, 5]],
    props: [...row('makerlamp', 22, 10, 29, 69), ...row('float', 22, 48, 85), ...row('hatch', 22, 30)],
    enemies: [['turtle', 28, 22], ['turtle', 68, 22]],
    pickups: [{ kind: 'core', id: 'core.gully', x: 63, y: 12 }],
    beacon: { x: 86.5, y: 22, spawn: 'beacon' },
    hints: [{ x: 13, range: 4, text: 'hint.roll' }],
    exits: [
      { rect: [0, 18, 1, 4], to: 'c_basin', spawn: 'right' }, { rect: [91, 18, 1, 4], to: 'h_stair', spawn: 'left' }, { rect: [29, 19, 2, 3], to: 's_square', spawn: 'beacon', door: true, by: 'down' },
    ],
    spawns: { left: [3, 22], right: [88.5, 22], beacon: [86.5, 22] },
  },
];

export const CREST_ROOMS: RoomDef[] = [
  {
    // Todo junto: cascadas, hielo, rodar y saltar.
    ...SLUICE, id: 'h_stair', name: 'room.h_stair', width: 48, height: 66, map: [42.5, 0, 2, 3],
    solids: [
      [0, 60, 48, 6], [0, 0, 48, 3], [0, 0, 1, 56], [47, 0, 1, 6], [47, 10, 1, 50], [0, 46, 14, 2], [20, 46, 28, 2], [0, 32, 36, 2], [42, 32, 6, 2], [0, 18, 12, 2], [18, 18, 30, 2], [27, 34, 4, 11], [30, 10, 18, 2],
    ],
    falls: [[17, 46, 60], [39, 32, 46], [15, 18, 32]],
    platforms: [[20, 40, 5], [24, 14, 5]],
    props: [...back('bigwheel', 58, 34), ...row('makerlamp', 60, 8), ...row('makerlamp', 46, 26), ...row('makerlamp', 32, 24), ...row('makerlamp', 10, 43)],
    enemies: [['turtle', 32, 60], ['jelly', 8, 42], ['turtle', 24, 32], ['net', 34, 13]],
    exits: [{ rect: [0, 56, 1, 4], to: 'c_ducts', spawn: 'right' }, { rect: [47, 6, 1, 4], to: 'h_walk', spawn: 'left' }],
    spawns: { left: [3, 60], right: [44.5, 10] },
  },
  {
    // La cima: huecos, ráfagas y el lago entero a un costado.
    ...CREST, id: 'h_walk', name: 'room.h_walk', width: 122, height: 30, map: [44.5, 0, 4, 1],
    solids: [[0, 20, 26, 10], [36, 20, 12, 10], [58, 18, 14, 12], [84, 20, 10, 10], [104, 18, 18, 12], [0, 0, 1, 16], [121, 0, 1, 14], [113, 8, 8, 1], [113, 3, 8, 1]],
    rings: [[83, 8]],
    blastdoors: [{ id: 'blast.walk', column: 113, floor: 8 }],
    platforms: [[104, 13, 5], [108, 8, 5], [89, 6, 5], [29, 17, 4], [50, 15, 4], [76, 15, 4], [97, 15, 4], [62, 11, 6]],
    gale: -92,
    props: [...row('lamp/off', 20, 14, 42, 89), ...row('lamp/off', 18, 65, 112), ...row('crate', 18, 69)],
    enemies: [['net', 32, 9], ['soldier', 44, 20], ['net', 56, 8], ['soldier', 68, 18], ['scout', 80, 8], ['net', 100, 8]],
    pickups: [{ kind: 'gear', id: 'gear.crest', x: 65, y: 11 }, { kind: 'core', id: 'core.walk', x: 91.5, y: 6 }, { kind: 'core', id: 'core.rampart', x: 118, y: 8 }],
    exits: [{ rect: [0, 16, 1, 4], to: 'h_stair', spawn: 'right' }, { rect: [121, 14, 1, 4], to: 'h_ledger', spawn: 'left' }],
    spawns: { left: [3, 20], right: [118.5, 18] },
  },
  {
    ...CREST, id: 'h_ledger', name: 'room.h_ledger', music: 'gallery', width: 66, height: 23, map: [48.5, 0, 2.5, 1],
    // Capítulo 10: una reja sin argolla, y un bulto adentro.
    grates: [{ column: 31, floor: 12 }],
    parcels: [[35, 12]],
    platforms: [[27, 12, 4], [23, 16, 3]],
    solids: [...hall(66, 23, 19, 3), [31, 12, 9, 1], [31, 7, 9, 1], [39, 8, 1, 4]],
    props: [...row('bigledger', 19, 34), ...row('files', 19, 24, 44, 48), ...row('bench', 19, 54), ...row('lamp/on', 19, 9, 58)],
    examine: [{ x: 34, y: 19, talk: 'C3-ledger' }],
    pickups: [{ kind: 'gear', id: 'gear.margin', x: 37.6, y: 12 }, { kind: 'item', id: 'mark.6', x: 50.5, y: 19 }],
    beacon: { x: 15, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'h_walk', spawn: 'right' }, { rect: [65, 15, 1, 4], to: 'h_hall', spawn: 'left' }],
    spawns: { left: [3, 19], right: [62.5, 19], beacon: [15, 19] },
  },
  {
    // El salón: agua hasta donde haga falta, y tres ruedas para la última parte.
    ...CREST, id: 'h_hall', name: 'room.h_hall', width: 40, height: 23, autosave: true, map: [51, 0, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19]], carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    water: [{ x: 1, w: 38, level: 19 }],
    platforms: [[3, 12, 5], [32, 12, 5], [17, 8, 6]],
    props: [...row('smallchair', 19, 30, 32.4)],
    exits: [{ rect: [0, 15, 1, 4], to: 'h_ledger', spawn: 'right' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    // El muro cede: se sube con el agua pisando los talones.
    ...CREST, id: 'h_wall', name: 'room.h_wall', music: 'chase', width: 40, height: 118, autosave: true, map: [53, -2, 1.5, 3],
    solids: [[0, 112, 40, 6], [0, 0, 3, 118], [37, 12, 3, 106], [37, 0, 3, 8], [3, 88, 28, 2], [9, 64, 28, 2], [3, 40, 28, 2], [9, 16, 28, 2]],
    platforms: [
      [6, 108, 6], [18, 104, 6], [28, 100, 6], [16, 96, 6], [31, 92, 5], [20, 84, 6], [8, 80, 6], [20, 76, 6], [10, 72, 6], [4, 68, 5], [14, 60, 6], [26, 56, 6], [14, 52, 6], [26, 48, 5], [31, 44, 5], [20, 36, 6], [8, 32, 6], [20, 28, 6], [10, 24, 6], [4, 20, 5], [16, 12, 6], [30, 12, 7],
    ],
    props: [...back('bigwheel', 104, 30), ...back('bigwheel', 80, 28), ...back('bigwheel', 58, 12), ...back('bigwheel', 34, 28)],
    exits: [],
    spawns: { left: [8, 112] },
  },
];
