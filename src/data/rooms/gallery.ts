/** Bombas Anegadas, capítulo 3.2: las Galerías, llenas de agua que no llega a nadie, y el pueblo del fondo. */
import type { PropDef, RoomDef, TileRect } from '../../core/types';

const GALLERY = { theme: 'gallery', backdrop: 'gallery', music: 'gallery' } as const;
const DROWNED = { theme: 'drowned', backdrop: 'drowned', music: 'drowned' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const back = (frame: string, y: number, ...columns: number[]): PropDef[] => row(frame, y, ...columns).map((prop) => ({ ...prop, alpha: 0.75 }));

/** Sala con techo, suelo en `floor` y salidas de cuatro filas a ambos lados. */
const hall = (width: number, height: number, floor: number, ceiling = 4): TileRect[] => [[0, floor, width, height - floor], [0, 0, width, ceiling], [0, 0, 1, floor - 4], [width - 1, 0, 1, floor - 4]];

const GALLERIES: RoomDef[] = [
  {
    // Primera agua limpia: una pileta quieta para aprender a flotar y otra con corriente.
    ...GALLERY, id: 'w_intake', name: 'room.w_intake', width: 88, height: 28, map: [1, 5, 3.5, 1],
    solids: hall(88, 28, 20), carve: [[24, 20, 16, 5], [52, 20, 22, 5]],
    water: [{ x: 24, w: 16, level: 21 }, { x: 52, w: 22, level: 21, flow: 46 }],
    platforms: [[61, 17, 4]],
    props: [...back('glasswall', 19, 9, 15, 46), ...back('glasswall', 15, 32, 60, 66), ...row('makerlamp', 20, 20, 43, 78), ...row('crate', 20, 83)],
    enemies: [['jelly', 63, 14]],
    hints: [{ x: 23, range: 6, text: 'hint.swim' }],
    exits: [{ rect: [0, 16, 1, 4], to: 's_square', spawn: 'right' }, { rect: [87, 16, 1, 4], to: 'w_glass', spawn: 'left' }],
    spawns: { left: [3, 20], right: [84.5, 20] },
  },
  {
    // La corriente empuja hacia las rejas: hay que cruzar por arriba o contra ella.
    ...GALLERY, id: 'w_glass', name: 'room.w_glass', width: 116, height: 30, map: [4.5, 5, 4, 1],
    solids: [...hall(116, 30, 22), [33, 4, 3, 7], [70, 4, 3, 9], [94, 14, 8, 2]], carve: [[18, 22, 26, 5], [54, 22, 34, 5]],
    water: [{ x: 18, w: 26, level: 23, flow: -58 }, { x: 54, w: 34, level: 23, flow: 64 }],
    spikes: [[18, 26, 3], [85, 26, 3]],
    platforms: [[28, 18, 5], [62, 18, 4], [74, 17, 4], [83, 18, 3]],
    props: [...back('glasswall', 21, 8, 48.5, 92), ...back('glasswall', 16, 24, 40, 58, 80), ...row('makerlamp', 22, 14, 50, 106)],
    enemies: [['eel', 34, 24.6], ['jelly', 46, 15], ['eel', 66, 24.6], ['eel', 78, 24.6], ['jelly', 90, 17]],
    leaks: [{ id: 'leak.1', x: 98, y: 14 }],
    pickups: [{ kind: 'gear', id: 'gear.glassgallery', x: 57, y: 14.4 }, { kind: 'item', id: 'mark.3', x: 111, y: 22 }, { kind: 'core', id: 'core.glassdeep', x: 72, y: 27 }],
    exits: [{ rect: [0, 18, 1, 4], to: 'w_intake', spawn: 'right' }, { rect: [115, 18, 1, 4], to: 'w_levels', spawn: 'left' }],
    spawns: { left: [3, 22], right: [112.5, 22] },
  },
  {
    // Dos cámaras. En la primera hay que bajar el agua para pasar por el fondo; en la segunda, subirla para salir.
    ...GALLERY, id: 'w_levels', name: 'room.w_levels', width: 80, height: 44, map: [8.5, 4, 3, 2],
    solids: [
      [0, 38, 80, 6], [0, 0, 80, 3], [0, 0, 1, 12], [79, 0, 1, 8], [0, 16, 7, 28], [79, 12, 1, 26], [36, 0, 8, 33], [72, 12, 8, 26], [18, 8, 8, 1], [18, 5, 1, 3], [66, 24, 6, 2],
    ],
    carve: [[36, 34, 8, 4]],
    water: [
      { x: 7, w: 29, level: 17, other: 38, wheels: [[9, 13.6], [40, 36.2]], shutters: [[35, 38]] },
      { x: 44, w: 28, level: 38, other: 13, wheels: [[47.6, 36.2]], shutters: [[44, 38]] },
    ],
    platforms: [[7, 34, 4], [13, 30, 5], [7, 26, 5], [14, 21, 5], [48, 28, 5], [58, 24, 5]],
    props: [...back('glasswall', 34, 20, 30, 54, 62), ...back('glasswall', 22, 28, 52, 64), ...row('makerlamp', 16, 4), ...row('makerlamp', 12, 75)],
    enemies: [['eel', 24, 34], ['jelly', 30, 27], ['jelly', 60, 18], ['turtle', 56, 38]],
    pickups: [{ kind: 'core', id: 'core.levels', x: 22, y: 8 }],
    hints: [{ x: 9, range: 4, rows: [8, 18], text: 'hint.wheel' }, { x: 48, range: 4, rows: [30, 38], text: 'hint.wheel' }],
    exits: [{ rect: [0, 12, 1, 4], to: 'w_glass', spawn: 'right' }, { rect: [79, 8, 1, 4], to: 'w_guard', spawn: 'left' }],
    spawns: { left: [3, 16], right: [76.5, 12] },
  },
  {
    ...GALLERY, id: 'w_guard', name: 'room.w_guard', width: 54, height: 23, map: [11.5, 4, 2, 1],
    solids: hall(54, 23, 19, 7),
    props: [...back('glasswall', 18, 24, 30, 36), ...row('desk', 19, 41), ...row('files', 19, 47), ...row('bench', 19, 19), ...row('makerlamp', 19, 8), ...row('float', 19, 14.4, 16.4)],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'w_levels', spawn: 'right' }, { rect: [53, 15, 1, 4], to: 'w_ducts', spawn: 'left' }],
    spawns: { left: [3, 19], right: [50.5, 19], beacon: [11, 19] },
  },
  {
    // Las medusas hacen de ascensor sobre las rejas. Un conducto bajo pide la Rodada.
    ...GALLERY, id: 'w_ducts', name: 'room.w_ducts', width: 122, height: 32, map: [13.5, 4, 4, 1],
    solids: [...hall(122, 32, 24), [44, 14, 12, 2], [84, 4, 3, 10], [98, 19, 10, 4], [98, 14, 10, 4]], carve: [[20, 24, 18, 5], [60, 24, 30, 5]],
    water: [{ x: 20, w: 18, level: 25, flow: 70 }, { x: 60, w: 30, level: 25, flow: -76 }],
    spikes: [[35, 28, 3], [60, 28, 4]],
    // La última repisa queda a la altura del hueco: se entra rodando.
    platforms: [[27, 20, 4], [68, 20, 4], [79, 18, 4], [92, 19, 6]],
    props: [...back('glasswall', 23, 11, 50, 114), ...back('glasswall', 18, 26, 72, 80), ...row('makerlamp', 24, 16, 56, 111), ...row('vent', 24, 95.4)],
    enemies: [['eel', 28, 26.6], ['jelly', 40, 20], ['jelly', 48, 19], ['eel', 70, 26.6], ['eel', 82, 26.6], ['jelly', 75, 15], ['turtle', 115, 24]],
    pickups: [{ kind: 'gear', id: 'gear.ducts', x: 106.5, y: 19 }, { kind: 'relic', id: 'relic.10', x: 50, y: 14 }],
    hints: [{ x: 96, range: 2.5, rows: [12, 19], text: 'hint.roll', until: 'gully.dead' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'w_guard', spawn: 'right' }, { rect: [121, 20, 1, 4], to: 'w_stacks', spawn: 'left' }],
    spawns: { left: [3, 24], right: [118.5, 24] },
  },
  {
    // La rueda inunda la base: flotando se llega a la primera repisa, y de ahí en zigzag hasta la salida.
    ...GALLERY, id: 'w_stacks', name: 'room.w_stacks', width: 48, height: 62, map: [17.5, 2, 2, 3],
    solids: [
      [0, 56, 48, 6], [0, 0, 48, 3], [0, 0, 1, 52], [47, 0, 1, 8], [47, 12, 1, 50], [0, 34, 9, 2], [38, 38, 10, 2], [38, 22, 1, 16], [0, 22, 11, 2], [30, 12, 18, 2], [0, 12, 8, 1],
    ],
    carve: [[14, 56, 20, 4]],
    water: [{ x: 1, w: 46, level: 57, other: 44, wheels: [[7, 53.6]] }],
    platforms: [[12, 48, 4], [32, 44, 5], [14, 38, 6], [28, 34, 6], [16, 28, 6], [30, 24, 6], [14, 18, 5], [23, 15, 5]],
    props: [...back('glasswall', 34, 20, 28), ...back('glasswall', 50, 24), ...back('glasswall', 20, 24), ...row('makerlamp', 56, 40), ...row('makerlamp', 12, 44)],
    enemies: [['eel', 24, 58.6], ['jelly', 24, 44], ['turtle', 42, 38], ['jelly', 26, 22], ['jelly', 10, 28]],
    leaks: [{ id: 'leak.2', x: 43, y: 38 }],
    pickups: [{ kind: 'gear', id: 'gear.stacks', x: 3.4, y: 12 }],
    hints: [{ x: 7, range: 3, rows: [46, 58], text: 'hint.wheel' }],
    exits: [{ rect: [0, 52, 1, 4], to: 'w_ducts', spawn: 'right' }, { rect: [47, 8, 1, 4], to: 'w_drain', spawn: 'left' }],
    spawns: { left: [3, 56], right: [44.5, 12] },
  },
  {
    ...GALLERY, id: 'w_drain', name: 'room.w_drain', width: 40, height: 23, autosave: true, map: [19.5, 2, 2, 1],
    solids: [[0, 15, 7, 8], [33, 15, 7, 8], [0, 21, 40, 2], [0, 0, 40, 1], [0, 0, 1, 15], [39, 0, 1, 15]], carve: [[0, 11, 1, 4], [39, 11, 1, 4]],
    water: [{ x: 7, w: 26, level: 15.2 }],
    platforms: [[13, 10, 4], [23, 10, 4]],
    props: [...back('glasswall', 14, 10, 20, 30)],
    exits: [{ rect: [0, 11, 1, 4], to: 'w_stacks', spawn: 'right' }, { rect: [39, 11, 1, 4], to: 'w_frost', spawn: 'left', requires: 'drain.dead' }],
    spawns: { left: [3, 15], right: [36.5, 15] },
  },
  {
    // El chip, y dos caminos que lo piden: el pueblo, cruzando el agua, y las Compuertas, trepando la cascada.
    ...GALLERY, id: 'w_frost', name: 'room.w_frost', width: 64, height: 40, map: [21.5, 1, 2.5, 2],
    solids: [[0, 34, 64, 6], [0, 0, 1, 30], [63, 0, 1, 14], [63, 18, 1, 12], [0, 0, 24, 4], [32, 0, 32, 4], [32, 4, 32, 10], [32, 18, 32, 3], [0, 4, 6, 26]],
    carve: [[40, 34, 16, 5]],
    water: [{ x: 40, w: 16, level: 35, flow: -120 }], spikes: [[40, 38, 16]],
    falls: [[28.5, 16, 34]],
    props: [...back('glasswall', 33, 12, 18, 37), ...row('makerlamp', 34, 9, 36), ...row('makerlamp', 18, 50), ...row('altar', 34, 21)],
    beacon: { x: 14, y: 34, spawn: 'beacon' },
    hints: [{ x: 38, range: 4, rows: [24, 34], text: 'hint.frost' }, { x: 28, range: 4, rows: [14, 34], text: 'hint.fall' }],
    exits: [{ rect: [0, 30, 1, 4], to: 'w_drain', spawn: 'right' }, { rect: [63, 30, 1, 4], to: 'd_gate', spawn: 'left' }, { rect: [63, 14, 1, 4], to: 'c_falls', spawn: 'left', needs: 'C3-recall-wheel' }],
    spawns: { left: [8, 34], right: [60.5, 34], beacon: [14, 34], top: [60.5, 18] },
  },
];

const TOWN: RoomDef[] = [
  {
    ...DROWNED, id: 'd_gate', name: 'room.d_gate', width: 78, height: 26, map: [24.5, 3, 3, 1],
    solids: [...hall(78, 26, 22, 3), [30, 20, 6, 2]],
    props: [...row('wallhouse', 22, 44, 56, 68), ...row('makerlamp', 22, 38, 50, 62, 73), ...row('bench', 22, 53), ...back('glasswall', 21, 10, 16)],
    exits: [{ rect: [0, 18, 1, 4], to: 'w_frost', spawn: 'right' }, { rect: [77, 18, 1, 4], to: 'd_street', spawn: 'left' }],
    spawns: { left: [3, 22], right: [74.5, 22] },
  },
  {
    // La calle principal: tramos hundidos que solo existen en el Recuerdo.
    ...DROWNED, id: 'd_street', name: 'room.d_street', width: 122, height: 28, map: [27.5, 3, 4, 1],
    solids: [...hall(122, 28, 22, 3), [46, 19, 8, 3]], carve: [[26, 22, 12, 6], [60, 22, 21, 6], [94, 22, 9, 6]],
    spikes: [[26, 27, 12], [60, 27, 21], [94, 27, 9]],
    echoes: [[63, 20, 6], [73, 18, 6]], brittle: [[29, 20, 6], [97, 20, 3]],
    props: [...row('wallhouse', 22, 12, 21, 43, 88, 110), ...row('wallhouse', 19, 50), ...row('makerlamp', 22, 16, 41, 57, 84, 106), ...row('door', 22, 88), ...row('stall', 22, 116)],
    enemies: [['suit', 42, 22], ['suit', 86, 22], ['jelly', 70, 13], ['suit', 108, 22]],
    runners: [[14, 22, 1, 4], [84, 22, 1, 3]],
    exits: [
      { rect: [0, 18, 1, 4], to: 'd_gate', spawn: 'right' }, { rect: [121, 18, 1, 4], to: 'd_square', spawn: 'left' },
      { rect: [87, 19, 2, 3], to: 'd_school', spawn: 'door', door: true },
    ],
    spawns: { left: [3, 22], right: [118.5, 22], school: [88, 22] },
  },
  {
    // La escuela: pupitres, un pizarrón y un simulacro que salía cada vez mejor.
    ...DROWNED, id: 'd_school', name: 'room.d_school', width: 64, height: 40, map: [29, 4, 2, 1], dark: true,
    solids: [[0, 34, 64, 6], [0, 0, 64, 3], [0, 0, 2, 40], [62, 0, 2, 40], [2, 22, 26, 2], [36, 22, 26, 2], [18, 11, 28, 2], [46, 30, 1, 3], [46, 24, 16, 1], [47, 32, 14, 1]],
    brittle: [[30, 28, 6]], echoes: [[30, 18, 6], [8, 16, 6]],
    platforms: [[50, 16, 5], [10, 28, 5]],
    props: [
      ...row('door', 34, 8), ...row('schooldesk', 34, 16, 21, 26, 31), ...row('chalkboard', 32, 39), ...row('schooldesk', 22, 8, 13, 18), ...row('chalkboard', 20, 23.4), ...row('makerlamp', 22, 58), ...row('bench', 22, 44), ...row('crate', 11, 24),
    ],
    enemies: [['suit', 22, 34], ['suit', 44, 22], ['jelly', 32, 8]],
    leaks: [{ id: 'leak.3', x: 41, y: 11 }],
    pickups: [{ kind: 'relic', id: 'relic.9', x: 4.6, y: 22 }, { kind: 'core', id: 'core.school', x: 58, y: 32 }],
    hints: [{ x: 45, range: 2.5, rows: [28, 34], text: 'hint.roll', until: 'gully.dead' }],
    exits: [{ rect: [7, 31, 2, 3], to: 'd_street', spawn: 'school', door: true }],
    spawns: { door: [8, 34] },
  },
  {
    ...DROWNED, id: 'd_square', name: 'room.d_square', width: 86, height: 26, map: [31.5, 3, 3, 1],
    solids: hall(86, 26, 22, 3),
    props: [...row('wallhouse', 22, 13, 66, 77), ...row('fountain', 22, 40), ...row('makerlamp', 22, 22, 32, 48, 58), ...row('bench', 22, 27, 53), ...row('stall', 22, 71)],
    beacon: { x: 18, y: 22, spawn: 'beacon' },
    recalls: [{ x: 40, y: 22, talk: 'C3-recall-siren', needs: 'sound.got' }],
    runners: [[30, 22, 1, 4], [52, 22, -1, 4]],
    exits: [{ rect: [0, 18, 1, 4], to: 'd_street', spawn: 'right' }, { rect: [85, 18, 1, 4], to: 'd_homes', spawn: 'left' }],
    spawns: { left: [3, 22], right: [82.5, 22], beacon: [18, 22] },
  },
  {
    // Casas con la mesa puesta. El techo de la última cedió y se sube por ahí.
    ...DROWNED, id: 'd_homes', name: 'room.d_homes', width: 98, height: 30, map: [34.5, 3, 3.5, 1],
    solids: [...hall(98, 30, 24, 3), [20, 14, 1, 6], [20, 14, 22, 1], [42, 14, 1, 6], [56, 14, 1, 6], [56, 14, 9, 1], [71, 14, 9, 1], [80, 14, 1, 6]], carve: [[46, 24, 8, 6]],
    spikes: [[46, 29, 8]], brittle: [[65, 14, 6]],
    platforms: [[60, 19, 5], [74, 18, 4]],
    props: [...row('setTable', 24, 28, 37, 68), ...row('bunk', 24, 22.8, 76), ...row('makerlamp', 24, 11, 90), ...row('table', 24, 61)],
    enemies: [['suit', 32, 24], ['suit', 70, 24], ['jelly', 50, 14], ['suit', 86, 24]],
    pickups: [{ kind: 'gear', id: 'gear.homes', x: 30, y: 14 }, { kind: 'relic', id: 'relic.11', x: 78, y: 14 }],
    exits: [{ rect: [0, 20, 1, 4], to: 'd_square', spawn: 'right' }, { rect: [97, 20, 1, 4], to: 'd_wheel', spawn: 'left' }],
    spawns: { left: [3, 24], right: [94.5, 24] },
  },
  {
    // Donde alguien giró una rueda. Una escalera sube a las Compuertas.
    ...DROWNED, id: 'd_wheel', name: 'room.d_wheel', width: 58, height: 28, map: [38, 3, 2, 1],
    solids: [...hall(58, 28, 24, 3), [57, 4, 1, 20]],
    props: [...row('bigwheel', 24, 31), ...row('desk', 24, 40), ...row('makerlamp', 24, 18, 44), ...row('ladder', 24, 51), ...row('ladder', 22, 51), ...row('ladder', 20, 51), ...row('drain', 20, 51)],
    recalls: [{ x: 31, y: 24, talk: 'C3-recall-wheel' }],
    pickups: [{ kind: 'relic', id: 'relic.12', x: 38, y: 24 }],
    exits: [{ rect: [0, 20, 1, 4], to: 'd_homes', spawn: 'right' }, { rect: [50, 21, 2, 3], to: 'c_marks', spawn: 'lift', door: true, by: 'up' }],
    spawns: { left: [3, 24], lift: [51, 24] },
  },
];

export const GALLERY_ROOMS = GALLERIES;
export const DROWNED_ROOMS = TOWN;
