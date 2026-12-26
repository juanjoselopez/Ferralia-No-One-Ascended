/** Salas 6 a 8: el encuentro con Miri y la huida. */
import type { RoomDef } from '../../core/types';

export const CHASE_ROOMS: RoomDef[] = [
  {
    id: 'alley', name: 'room.alley', theme: 'town', backdrop: 'roofs', music: 'none',
    width: 44, height: 23, map: [18, 1, 3, 1], ambient: 0xc8c0e8,
    carve: [[0, 15, 1, 4]],
    solids: [[0, 19, 44, 4], [0, 0, 1, 19], [0, 0, 44, 3]],
    props: [
      { frame: 'prop/house/1', x: 6, y: 19 }, { frame: 'prop/house/2', x: 16, y: 19 }, { frame: 'prop/barrel', x: 11, y: 19 },
      { frame: 'prop/house/0', x: 27, y: 19 }, { frame: 'prop/crate', x: 21.5, y: 19 }, { frame: 'prop/house/1', x: 38, y: 19, flip: true },
    ],
    lanterns: [[1, 21, 8, 5], [21, 43, 8, 5]],
    exits: [{ rect: [0, 15, 1, 4], to: 'roofs', spawn: 'right', requires: 'prologue.done' }, { rect: [43, 3, 1, 16], to: 'market', spawn: 'left' }],
    spawns: { left: [3, 19], right: [41, 19] },
  },
  {
    id: 'market', name: 'room.market', theme: 'town', backdrop: 'roofs', music: 'chase',
    width: 126, height: 23, map: [21, 1, 6, 1], ambient: 0xc8c0e8,
    carve: [[0, 15, 1, 4]],
    solids: [[0, 19, 126, 4], [0, 0, 1, 19], [36, 17, 5, 2], [66, 16, 4, 3], [92, 0, 3, 15], [112, 17, 4, 2], [85, 6, 7, 2], [99, 0, 11, 2], [101, 6, 9, 1], [109, 2, 1, 4], [22, 6, 12, 1], [22, 1, 12, 1], [33, 2, 1, 4]],
    // El altillo de la izquierda tiene reja de energía: se cruza en fase.
    fences: [[24, 6]],
    platforms: [[15, 10, 4], [18, 15, 6], [48, 15, 6], [78, 14, 7], [96, 13, 4], [97, 6, 4]],
    ropes: [{ id: 'market.rope', x: 100.4, y: 3.7, gate: [102, 6] }],
    props: [
      { frame: 'prop/stall', x: 12, y: 19 }, { frame: 'prop/stall', x: 21, y: 19 }, { frame: 'prop/house/2', x: 31, y: 19 },
      { frame: 'prop/barrel', x: 38, y: 17 }, { frame: 'prop/stall', x: 51, y: 19 }, { frame: 'prop/house/0', x: 60, y: 19 },
      { frame: 'prop/crate', x: 68, y: 16 }, { frame: 'prop/stall', x: 81, y: 19 }, { frame: 'prop/house/1', x: 102, y: 19 },
      { frame: 'prop/crate', x: 114, y: 17 }, { frame: 'prop/stall', x: 121, y: 19 },
    ],
    lanterns: [[2, 30, 9, 9], [30, 60, 8, 9], [60, 91, 8, 9], [96, 125, 8, 8]],
    pickups: [{ kind: 'item', id: 'letter.3', x: 81.5, y: 14 }, { kind: 'core', id: 'core.market', x: 89.5, y: 6 }, { kind: 'core', id: 'core.fair', x: 106, y: 6 }, { kind: 'gear', id: 'gear.awning', x: 30, y: 6 }],
    enemies: [['shield', 28, 19], ['scout', 44, 13], ['shield', 55, 19], ['tallyman', 63, 19], ['shield', 104, 19], ['scout', 110, 12], ['shield', 119, 19]],
    hints: [{ x: 20, range: 9, text: 'hint.shield' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'alley', spawn: 'right', requires: 'prologue.done' }, { rect: [125, 0, 1, 19], to: 'watch', spawn: 'left' }],
    spawns: { left: [3, 19], right: [122.5, 19] },
  },
  {
    id: 'watch', name: 'room.watch', theme: 'dock', backdrop: 'dock', music: 'miri',
    width: 44, height: 23, map: [27, 1, 3, 1], ambient: 0xb0b8e0,
    carve: [[0, 15, 1, 4]],
    solids: [[0, 19, 44, 4], [0, 0, 1, 19]],
    props: [
      { frame: 'prop/rail', x: 6, y: 19 }, { frame: 'prop/rail', x: 10, y: 19 }, { frame: 'prop/rail', x: 32, y: 19 },
      { frame: 'prop/rail', x: 36, y: 19 }, { frame: 'prop/crate', x: 15, y: 19 }, { frame: 'prop/barrel', x: 28, y: 19 },
    ],
    lanterns: [[2, 20, 9, 7], [24, 42, 9, 7]],
    beacon: { x: 22, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'market', spawn: 'right', requires: 'prologue.done' }, { rect: [43, 0, 1, 19], to: 'dock', spawn: 'left' }],
    spawns: { left: [3, 19], right: [40.5, 19], beacon: [22, 19] },
  },
];
