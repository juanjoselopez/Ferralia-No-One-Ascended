/** El Ala Cerrada, capítulo 5.2. Aquí se tapió un accidente con la gente adentro. */
import type { PropDef, RoomDef } from '../../core/types';

/** El ala se queda a oscuras para siempre, también después del Goteo: esa es su gracia. */
const WARD = { theme: 'ward', backdrop: 'ward', music: 'ward', dark: 'deep', tar: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const WARD_ROOMS: RoomDef[] = [
  {
    ...WARD, id: 'a_door', name: 'room.a_door', width: 58, height: 23, map: [1, 1, 3, 1],
    solids: [[0, 19, 58, 4], [0, 0, 1, 19], [57, 0, 1, 15], [0, 0, 58, 5]],
    props: [...row('wingdoor', 19, 5), ...row('gurney', 19, 22), ...row('clock', 11, 30), ...row('wardsign', 11, 14), ...row('tarstain', 19, 38, 50)],
    lamps: [{ x: 9, y: 12, on: true }],
    exits: [{ rect: [4, 16, 2, 3], to: 'o_gate', spawn: 'wing', door: true }, { rect: [57, 15, 1, 4], to: 'a_lockers', spawn: 'left' }],
    spawns: { door: [5, 19], right: [54.5, 19] },
  },
  {
    // Treinta y un casilleros, con ropa adentro.
    ...WARD, id: 'a_lockers', name: 'room.a_lockers', width: 82, height: 23, map: [4, 1, 3.5, 1],
    solids: [[0, 19, 82, 4], [0, 0, 1, 15], [81, 0, 1, 15], [0, 0, 82, 5]],
    props: [...row('lockers', 19, 14, 20.4, 26.8, 33.2, 52, 58.4, 70), ...row('bench', 19, 41), ...row('tarstain', 19, 46, 65)],
    lamps: [{ x: 8, y: 12, on: true }, { x: 75, y: 12 }],
    plates: [{ id: 'tag.1', x: 41.5, y: 16.6, floor: 19 }],
    enemies: [['absent', 56, 19]],
    hints: [{ x: 48, range: 6, text: 'hint.absent' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'a_door', spawn: 'right' }, { rect: [81, 15, 1, 4], to: 'a_lamps', spawn: 'left' }],
    spawns: { left: [3, 19], right: [78.5, 19] },
  },
  {
    // Rook las enciende. Detrás, alguien las apaga.
    ...WARD, id: 'a_lamps', name: 'room.a_lamps', width: 104, height: 23, map: [7.5, 1, 4, 1],
    solids: [[0, 19, 104, 4], [0, 0, 1, 15], [103, 0, 1, 15], [0, 0, 104, 5], [68, 9, 9, 1]],
    platforms: [[62, 14, 4]],
    props: [...row('gurney', 19, 31), ...row('wardsign', 11, 15, 59), ...row('tarstain', 19, 27, 52, 86), ...row('chair', 19, 45, 80)],
    lamps: [{ x: 10, y: 12, on: true }, { x: 23, y: 12 }, { x: 36, y: 12 }, { x: 49, y: 12 }, { x: 65, y: 12 }, { x: 78, y: 12 }, { x: 92, y: 12 }],
    plates: [{ id: 'tag.2', x: 73, y: 6.6, floor: 9, flip: true }],
    enemies: [['absent', 42, 19], ['absent', 84, 19]],
    exits: [{ rect: [0, 15, 1, 4], to: 'a_lockers', spawn: 'right' }, { rect: [103, 15, 1, 4], to: 'a_showers', spawn: 'left' }],
    spawns: { left: [3, 19], right: [100.5, 19] },
  },
  {
    // La primera que toma cuerpo. No se puede evitar; sí vencer.
    ...WARD, id: 'a_showers', name: 'room.a_showers', width: 72, height: 23, map: [11.5, 1, 3, 1],
    solids: [[0, 19, 72, 4], [0, 0, 1, 15], [71, 0, 1, 15], [0, 0, 72, 5]],
    props: [...row('shower', 19, 14, 20, 26, 38, 44, 50), ...row('tarstain', 19, 32, 56)],
    lamps: [{ x: 8, y: 12, on: true }, { x: 64, y: 12, on: true }],
    plates: [{ id: 'tag.3', x: 47.5, y: 16.6, floor: 19, flip: true }],
    enemies: [['dropper', 56, 6.6]],
    exits: [{ rect: [0, 15, 1, 4], to: 'a_lamps', spawn: 'right' }, { rect: [71, 15, 1, 4], to: 'a_lit', spawn: 'left' }],
    spawns: { left: [3, 19], right: [68.5, 19] },
  },
  {
    // La única habitación con luz. Hay nombres en la pared.
    ...WARD, id: 'a_lit', name: 'room.a_lit', width: 46, height: 23, map: [14.5, 1, 2, 1], dark: false, music: 'chamber',
    solids: [[0, 19, 46, 4], [0, 0, 1, 15], [45, 0, 1, 15], [0, 0, 46, 5]],
    props: [...row('namewall', 17, 28), ...row('candles', 19, 18, 37), ...row('chair', 19, 14), ...row('gurney', 19, 40)],
    beacon: { x: 9, y: 19, spawn: 'beacon' },
    npcs: [{ id: 'ines', x: 25, y: 19, talk: 'C5-ines-1', after: [{ when: ['count.tag.6'], talk: 'C5-ines-2' }, { when: ['leak.dead'], talk: 'C5-ines-3' }], requires: 'C5-08', until: 'C5-10' }],
    examine: [{ x: 32, y: 19, talk: 'C5-wall' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'a_showers', spawn: 'right' }, { rect: [45, 15, 1, 4], to: 'a_mess', spawn: 'left' }],
    spawns: { left: [3, 19], right: [42.5, 19], beacon: [9, 19] },
  },
  {
    // El comedor: la fila solo avanza cuando nadie la mira, y la salida está detrás.
    ...WARD, id: 'a_mess', name: 'room.a_mess', width: 92, height: 23, map: [16.5, 1, 3.5, 1],
    solids: [[0, 19, 92, 4], [0, 0, 1, 15], [91, 0, 1, 15], [0, 0, 92, 5], [30, 9, 10, 1]],
    platforms: [[20, 17, 5], [27, 13, 3], [44, 17, 5], [70, 17, 5]],
    props: [...row('table', 19, 22.5, 46.5, 72.5), ...row('counter', 19, 82), ...row('wardsign', 11, 14), ...row('tarstain', 19, 34, 60), ...row('lunchbox', 17, 23)],
    lamps: [{ x: 8, y: 12, on: true }],
    plates: [{ id: 'tag.4', x: 36, y: 6.6, floor: 9 }],
    enemies: [['queue', 54, 19], ['queue', 57, 19], ['queue', 60, 19], ['queue', 63, 19]],
    hints: [{ x: 28, range: 7, text: 'hint.queue' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'a_lit', spawn: 'right' }, { rect: [91, 15, 1, 4], to: 'a_engine', spawn: 'left' }],
    spawns: { left: [3, 19], right: [88.5, 19] },
  },
  {
    // Un Farolero se lleva la luz. Se cruza de oído: las prensas golpean siempre al mismo ritmo.
    ...WARD, id: 'a_engine', name: 'room.a_engine', width: 90, height: 23, map: [20, 1, 3.5, 1],
    solids: [[0, 19, 90, 4], [0, 0, 1, 15], [89, 0, 1, 15], [0, 0, 90, 5], [72, 9, 8, 1]],
    platforms: [[66, 14, 4]],
    presses: [[34, 19, 11, 2600, 0], [46, 19, 11, 2600, 900], [58, 19, 11, 2600, 1800]],
    props: [...row('generator', 19, 20, 80), ...row('pipe', 19, 12, 70), ...row('tarstain', 19, 40, 52)],
    lamps: [{ x: 8, y: 12, on: true }, { x: 84, y: 12 }],
    plates: [{ id: 'tag.5', x: 77, y: 6.6, floor: 9, flip: true }],
    enemies: [['absent', 68, 19]],
    exits: [{ rect: [0, 15, 1, 4], to: 'a_mess', spawn: 'right' }, { rect: [89, 15, 1, 4], to: 'a_back', spawn: 'left' }],
    spawns: { left: [3, 19], right: [86.5, 19] },
  },
  {
    // La puerta de atrás. Las marcas están del lado de adentro. No hay enemigos.
    ...WARD, id: 'a_back', name: 'room.a_back', width: 52, height: 23, map: [23.5, 1, 2.5, 1], music: 'none',
    solids: [[0, 19, 52, 4], [0, 0, 1, 15], [51, 0, 1, 19], [0, 0, 52, 5]],
    props: [...row('backdoor', 19, 46), ...row('hatch', 19.4, 28), ...row('tarstain', 19, 14, 38), ...row('chair', 19, 41)],
    plates: [{ id: 'tag.6', x: 20, y: 16.6, floor: 19 }, { id: 'tag.7', x: 42.4, y: 16.6, floor: 19, flip: true }],
    pickups: [{ kind: 'item', id: 'item.night', x: 36, y: 19, needs: 'C5-tita-1' }],
    examine: [{ x: 46, y: 19, talk: 'C5-back' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'a_engine', spawn: 'right' }, { rect: [27, 16, 2, 3], to: 'a_leak', spawn: 'top', door: true, by: 'down' }],
    spawns: { left: [3, 19], hatch: [28, 19] },
  },
  {
    ...WARD, id: 'a_leak', name: 'room.a_leak', width: 40, height: 23, map: [24, 2, 1.5, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 23], [39, 0, 1, 23], [0, 0, 40, 5]],
    props: [...row('tarstain', 19, 12, 28), ...row('pipe', 19, 4, 36), ...row('ladder', 19, 34)],
    lamps: [{ x: 9, y: 12, on: true }, { x: 20, y: 12, on: true }, { x: 31, y: 12, on: true }],
    plates: [{ id: 'tag.8', x: 7, y: 16.6, floor: 19 }],
    exits: [{ rect: [33, 16, 2, 3], to: 'o_gate', spawn: 'wing', door: true, by: 'up', requires: 'leak.dead' }],
    spawns: { top: [5, 19] },
  },
];
