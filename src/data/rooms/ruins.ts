/** Salas 9 a 12, la escena final y sus arenas. */
import type { PropDef, RoomDef, TileRect, TileStrip } from '../../core/types';

/** El andén aparece dos veces: intacto y en llamas. Mide justo una pantalla. */
const DOCK = {
  theme: 'dock', width: 40, height: 23, music: 'boss', autosave: true,
  solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19]] as TileRect[],
  platforms: [[5, 15, 5], [30, 15, 5]] as TileStrip[],
  props: [
    { frame: 'prop/crane', x: 1, y: 9 }, { frame: 'prop/crane', x: 12, y: 9 }, { frame: 'prop/crane', x: 23, y: 9 }, { frame: 'prop/crane', x: 34, y: 9 },
    { frame: 'prop/wagon', x: 20, y: 19, alpha: 0.75 }, { frame: 'prop/barrel', x: 3, y: 19 }, { frame: 'prop/barrel', x: 37, y: 19 },
  ] as PropDef[],
} as const;

export const RUIN_ROOMS: RoomDef[] = [
  {
    ...DOCK, id: 'dock', name: 'room.dock', backdrop: 'dock', map: [30, 1, 3, 1], ambient: 0xc0c4e4,
    exits: [], spawns: { left: [4, 19] },
  },
  {
    id: 'chamber', name: 'room.chamber', theme: 'maker', backdrop: 'chamber', music: 'chamber',
    width: 108, height: 23, map: [30, 3, 6, 1],
    solids: [
      [0, 0, 1, 23], [1, 19, 53, 4], [10, 0, 98, 6], [63, 19, 17, 4], [90, 19, 18, 4],
    ],
    spikes: [[54, 22, 9], [80, 22, 10]],
    props: [
      { frame: 'prop/pillar', x: 13, y: 19, alpha: 0.6 }, { frame: 'prop/mural/truth', x: 23, y: 17 }, { frame: 'prop/pillar', x: 32, y: 19, alpha: 0.6 },
      { frame: 'prop/pod', x: 38, y: 19 }, { frame: 'prop/pillar', x: 44, y: 19, alpha: 0.6 }, { frame: 'prop/pillar', x: 66, y: 19, alpha: 0.6 },
      { frame: 'prop/pillar', x: 77, y: 19, alpha: 0.6 }, { frame: 'prop/pillar', x: 93, y: 19, alpha: 0.6 },
    ],
    examine: [{ x: 23, y: 19, talk: 'P-10-mural' }],
    beacon: { x: 71.5, y: 19, spawn: 'beacon' },
    exits: [{ rect: [107, 6, 1, 13], to: 'dockfire', spawn: 'left' }],
    spawns: { fall: [5, 2], beacon: [71.5, 19] },
  },
  {
    ...DOCK, id: 'dockfire', name: 'room.dockfire', backdrop: 'dock', map: [36, 1, 3, 1], ambient: 0xffc8a0,
    exits: [{ rect: [38, 15, 1, 4], to: 'abyss', spawn: 'left' }],
    spawns: { left: [3, 19] },
  },
  {
    id: 'abyss', name: 'room.abyss', theme: 'dock', backdrop: 'abyss', music: 'dump',
    width: 90, height: 23, map: [39, 1, 5, 1],
    solids: [[0, 19, 14, 4], [0, 0, 1, 19], [23, 19, 9, 4], [41, 17, 10, 6], [61, 19, 29, 4], [89, 0, 1, 19]],
    props: [
      { frame: 'prop/rail', x: 6, y: 19 }, { frame: 'prop/barrel', x: 28, y: 19 }, { frame: 'prop/crate', x: 48, y: 17 },
      { frame: 'prop/rail', x: 70, y: 19 }, { frame: 'prop/rail', x: 74, y: 19 }, { frame: 'prop/rail', x: 78, y: 19 },
      { frame: 'prop/rail', x: 82, y: 19 }, { frame: 'prop/rail', x: 86, y: 19 },
    ],
    hints: [{ x: 8, range: 7, text: 'hint.dashjump' }],
    exits: [],
    spawns: { left: [3, 19] },
  },
  {
    id: 'study', name: 'room.study', theme: 'town', backdrop: 'roofs', music: 'none',
    width: 40, height: 23, map: [0, 0, 0, 0], ambient: 0x9088c0,
    solids: [[0, 19, 40, 4], [0, 0, 40, 4], [0, 0, 2, 19], [38, 0, 2, 19]],
    props: [
      { frame: 'prop/window', x: 9, y: 16 }, { frame: 'prop/window', x: 20, y: 16 }, { frame: 'prop/window', x: 31, y: 16 },
      { frame: 'prop/desk', x: 14, y: 19 },
    ],
    exits: [],
    spawns: { start: [5, 19] },
  },
];
