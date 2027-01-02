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
    ...DOCK, id: 'dock', name: 'room.dock', backdrop: 'dock', map: [30, 1, 9, 1], ambient: 0xc0c4e4,
    carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    exits: [
      { rect: [0, 15, 1, 4], to: 'watch', spawn: 'right', requires: 'garm.dead' }, { rect: [39, 15, 1, 4], to: 'abyss', spawn: 'left', requires: 'garm.dead' },
      { rect: [19, 16, 2, 3], to: 'chamber', spawn: 'fall', door: true, by: 'down', requires: 'garm.dead' },
      { rect: [28, 16, 2, 3], to: 'p_halt', spawn: 'train', door: true, requires: 'C5-03' },
    ],
    spawns: { left: [4, 19], right: [36.5, 19], hatch: [23, 19], train: [29, 19] },
  },
  {
    id: 'chamber', name: 'room.chamber', theme: 'maker', backdrop: 'chamber', music: 'chamber',
    width: 108, height: 23, map: [30, 3, 6, 1],
    solids: [
      [0, 0, 1, 23], [1, 19, 53, 4], [10, 0, 98, 6], [63, 19, 17, 4], [90, 19, 18, 4], [75, 6, 3, 9], [93, 6, 1, 9],
    ],
    // Conducto en el techo: se alcanza trepando la viga que cuelga.
    carve: [[94, 1, 5, 5], [99, 1, 6, 3], [36, 1, 4, 5], [40, 1, 15, 4], [10, 1, 11, 4]],
    // Está ahí desde el primer día, y nada le hace una marca.
    vaults: [{ id: 'vault.chamber', column: 47, floor: 5 }],
    // Una boca en el conducto por el que se cae: la reja solo cede en fase.
    fences: [[13, 5]],
    // Vidrio Hacedor: apenas se ve desde el prólogo, y solo sostiene bajo el Foco.
    glints: [[28, 15, 3], [33, 11, 3], [36, 8, 3]],
    pickups: [{ kind: 'gear', id: 'gear.chamber', x: 102, y: 4 }, { kind: 'core', id: 'core.truth', x: 45, y: 5 }, { kind: 'core', id: 'core.fall', x: 18, y: 5 }, { kind: 'item', id: 'item.classphoto', x: 52, y: 5 }],
    spikes: [[54, 22, 9], [80, 22, 10]],
    props: [
      { frame: 'prop/pillar', x: 13, y: 19, alpha: 0.6 }, { frame: 'prop/mural/truth', x: 23, y: 17 }, { frame: 'prop/pillar', x: 32, y: 19, alpha: 0.6 },
      { frame: 'prop/pod', x: 38, y: 19 }, { frame: 'prop/pillar', x: 44, y: 19, alpha: 0.6 }, { frame: 'prop/pillar', x: 66, y: 19, alpha: 0.6 },
      { frame: 'prop/pillar', x: 77, y: 19, alpha: 0.6 }, { frame: 'prop/pillar', x: 93, y: 19, alpha: 0.6 },
    ],
    examine: [{ x: 23, y: 19, talk: 'P-10-mural' }],
    beacon: { x: 71.5, y: 19, spawn: 'beacon' },
    exits: [{ rect: [107, 6, 1, 13], to: 'shaft', spawn: 'left' }],
    spawns: { fall: [5, 2], beacon: [71.5, 19], right: [105, 19] },
  },
  {
    // La subida de vuelta: un rayo, un salto largo y dos acertijos con la Chispa de Eco.
    id: 'shaft', name: 'room.shaft', theme: 'maker', backdrop: 'chamber', music: 'chamber',
    width: 40, height: 64, map: [36, 2, 2, 1],
    solids: [
      [0, 60, 40, 4], [0, 0, 2, 64], [38, 0, 2, 64], [2, 0, 36, 3], [26, 51, 12, 2], [2, 42, 11, 2], [22, 42, 16, 2],
      [26, 30, 8, 9], [2, 30, 17, 2], [30, 12, 8, 2],
      [32, 3, 3, 5], [2, 36, 6, 2],
    ],
    carve: [[0, 56, 2, 4]],
    platforms: [
      [9, 57, 6], [17, 54, 6], [18, 48, 4], [14, 45, 5], [34, 39, 4], [34, 36, 4], [34, 33, 4],
      [12, 18, 6], [21, 15, 6],
    ],
    // Se ve al huir de la ciudad. Se abre cuatro fábricas después.
    marks: [{ id: 'mark.shaft', column: 7, floor: 42 }],
    pickups: [{ kind: 'core', id: 'core.shaft', x: 4, y: 42 }],
    props: [
      { frame: 'prop/pillar', x: 7, y: 60, alpha: 0.5 }, { frame: 'prop/pillar', x: 33, y: 60, alpha: 0.5 },
      { frame: 'prop/mural/truth', x: 15, y: 39, alpha: 0.7 }, { frame: 'prop/ladder', x: 36.5, y: 9 }, { frame: 'prop/ladder', x: 36.5, y: 12 },
    ],
    hints: [{ x: 6, range: 8, rows: [46, 62], text: 'hint.climb' }],
    exits: [{ rect: [35, 9, 2, 3], to: 'dockfire', spawn: 'hatch', door: true, by: 'up' }, { rect: [0, 56, 1, 4], to: 'chamber', spawn: 'right' }],
    spawns: { left: [3, 60] },
  },
  {
    ...DOCK, id: 'dockfire', name: 'room.dockfire', backdrop: 'dock', map: [0, 0, 0, 0], becomes: { flag: 'garm.dead', room: 'dock' }, ambient: 0xffc8a0,
    exits: [{ rect: [39, 15, 1, 4], to: 'abyss', spawn: 'left' }],
    carve: [[39, 15, 1, 4]],
    spawns: { hatch: [6, 19] },
  },
  {
    id: 'abyss', name: 'room.abyss', theme: 'dock', backdrop: 'abyss', music: 'dump',
    width: 90, height: 23, map: [39, 1, 5, 1],
    carve: [[0, 15, 1, 4]],
    solids: [[0, 19, 14, 4], [0, 0, 1, 19], [23, 19, 9, 4], [41, 17, 10, 6], [61, 19, 29, 4], [89, 0, 1, 19]],
    props: [
      { frame: 'prop/rail', x: 6, y: 19 }, { frame: 'prop/barrel', x: 28, y: 19 }, { frame: 'prop/crate', x: 48, y: 17 },
      { frame: 'prop/rail', x: 70, y: 19 }, { frame: 'prop/rail', x: 74, y: 19 }, { frame: 'prop/rail', x: 78, y: 19 },
      { frame: 'prop/hatch', x: 84, y: 19.4 }, { frame: 'prop/rail', x: 86, y: 19 },
    ],
    hints: [{ x: 8, range: 7, text: 'hint.dashjump' }],
    platforms: [[55, 18, 2]],
    exits: [
      { rect: [0, 15, 1, 4], to: 'dock', spawn: 'right' },
      { rect: [83, 16, 2, 3], to: 'u_gate', spawn: 'top', door: true, by: 'down', requires: 'prologue.done' },
    ],
    spawns: { left: [3, 19], hatch: [84, 19] },
  },
  {
    id: 'study', name: 'room.study', theme: 'town', backdrop: 'roofs', music: 'none',
    width: 40, height: 23, map: [0, 0, 0, 0], ambient: 0x9088c0, cutscene: true,
    // Las paredes terminan antes del piso: a cada lado hay un pasillo por donde se entra (`ending.ts`).
    solids: [[0, 19, 40, 4], [0, 0, 40, 4], [0, 0, 2, 14], [38, 0, 2, 14]],
    props: [
      { frame: 'prop/window', x: 9, y: 16 }, { frame: 'prop/window', x: 20, y: 16 }, { frame: 'prop/window', x: 31, y: 16 },
      { frame: 'prop/desk', x: 14, y: 19 },
    ],
    exits: [],
    spawns: { start: [5, 19] },
  },
];
