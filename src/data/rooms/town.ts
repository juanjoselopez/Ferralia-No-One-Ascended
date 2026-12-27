/** Salas 1 a 5: el vertedero y el pueblo. El suelo está en la fila 19. */
import type { RoomDef } from '../../core/types';

export const TOWN_ROOMS: RoomDef[] = [
  {
    id: 'dump', name: 'room.dump', theme: 'scrap', backdrop: 'dump', music: 'dump',
    width: 76, height: 23, map: [0, 2, 4, 1],
    solids: [[0, 19, 76, 4], [0, 0, 1, 19], [0, 14, 5, 1], [20, 17, 6, 2], [26, 15, 6, 4], [48, 16, 5, 3], [53, 13, 4, 6], [38, 8, 15, 2], [38, 2, 15, 2], [38, 4, 1, 4], [69, 4, 7, 2]],
    carve: [[38, 19, 4, 2]],
    platforms: [[60, 15, 5], [66, 12, 5], [57, 9, 6]],
    // Un hueco tapado con un mamparo oxidado, a un paso de donde Rook despierta: pide la Carrera límite.
    bulkheads: [{ id: 'bulk.dump', column: 4, floor: 19 }],
    // Bóveda Hacedora: se ve desde el primer minuto y se abre al volver con la Chispa.
    sparkDoors: [{ id: 'dump.vault', column: 50, floor: 8, node: [53, 5.6] }],
    // La cumbre pide dos saltos.
    pickups: [{ kind: 'gear', id: 'gear.buried', x: 2.4, y: 19 }, { kind: 'gear', id: 'gear.dump', x: 41, y: 8 }, { kind: 'core', id: 'core.dump', x: 73, y: 4 }],
    props: [
      { frame: 'prop/heap/1', x: 9, y: 19 }, { frame: 'prop/mural/myth', x: 36, y: 17.4 }, { frame: 'prop/heap/0', x: 45, y: 19 },
      { frame: 'prop/barrel', x: 23, y: 17 }, { frame: 'prop/crate', x: 29, y: 15 }, { frame: 'prop/heap/2', x: 55, y: 13 },
      { frame: 'prop/heap/1', x: 68, y: 19, flip: true }, { frame: 'prop/heap/2', x: 2.5, y: 14.3 },
      { frame: 'prop/heap/2', x: 74, y: 19.5, front: true, flip: true },
    ],
    examine: [{ x: 36, y: 19, talk: 'P-01-mural' }],
    hints: [{ x: 8, range: 6, text: 'hint.bulkhead', until: 'bulk.dump', needs: 'can.sprint' }, { x: 6, range: 8, text: 'hint.move' }, { x: 18, range: 5, text: 'hint.jump' }, { x: 36, range: 6, text: 'hint.interact' }],
    exits: [{ rect: [75, 0, 1, 19], to: 'sink', spawn: 'left' }],
    spawns: { start: [7, 19], right: [73, 19] },
  },
  {
    id: 'sink', name: 'room.sink', theme: 'scrap', backdrop: 'dump', music: 'dump',
    width: 68, height: 23, map: [4, 2, 4, 1],
    solids: [
      [0, 19, 68, 4], [0, 0, 68, 5], [0, 5, 5, 6], [21, 9, 10, 2], [36, 17, 4, 2], [40, 15, 4, 4],
      [55, 5, 3, 10], [60, 5, 8, 6], [31, 9, 1, 6], [44, 17, 2, 2],
    ],
    // Un hueco bajo el piso agrietado: se ve desde el prólogo y pide el Taladro.
    carve: [[6, 19, 6, 3]], floors: [{ id: 'sink.floor', strip: [6, 19, 6] }],
    pickups: [{ kind: 'gear', id: 'gear.sink', x: 26, y: 9 }, { kind: 'gear', id: 'gear.hollow', x: 9, y: 22 }],
    props: [
      { frame: 'prop/heap/0', x: 14, y: 19 }, { frame: 'prop/heap/2', x: 33, y: 19 }, { frame: 'prop/barrel', x: 42, y: 15 },
      { frame: 'prop/heap/1', x: 64, y: 19 }, { frame: 'prop/pole', x: 50, y: 9.5 },
    ],
    enemies: [['rat', 18, 19], ['rat', 27, 19], ['rat', 32, 19], ['rat', 47, 19]],
    examine: [{ x: 26, y: 19, talk: 'P-02-ledge' }],
    hints: [{ x: 11, range: 6, text: 'hint.attack' }, { x: 50, range: 5, text: 'hint.up' }],
    exits: [{ rect: [0, 11, 1, 8], to: 'dump', spawn: 'right' }, { rect: [67, 11, 1, 8], to: 'plaza', spawn: 'left' }],
    spawns: { left: [2.5, 19], right: [65, 19] },
  },
  {
    id: 'plaza', name: 'room.plaza', theme: 'town', backdrop: 'town', music: 'festival',
    width: 100, height: 23, map: [8, 2, 5, 1],
    solids: [[0, 19, 100, 4], [90, 17, 10, 2]],
    carve: [[76, 19, 6, 3]], floors: [{ id: 'plaza.floor', strip: [76, 19, 6] }],
    pickups: [{ kind: 'core', id: 'core.plaza', x: 79, y: 22 }],
    props: [
      { frame: 'prop/house/0', x: 5, y: 19 }, { frame: 'prop/house/2', x: 24, y: 19 }, { frame: 'prop/door', x: 24, y: 19 },
      { frame: 'prop/house/1', x: 34, y: 19 }, { frame: 'prop/fountain', x: 45, y: 19 }, { frame: 'prop/stall', x: 55, y: 19 },
      { frame: 'prop/crate', x: 62, y: 19 }, { frame: 'prop/house/0', x: 85, y: 19, flip: true }, { frame: 'prop/barrel', x: 66, y: 19 },
      { frame: 'prop/screen/off', x: 73, y: 19 }, { frame: 'prop/signpost', x: 92.6, y: 17 },
    ],
    lanterns: [[1, 20, 9, 7], [20, 42, 8, 8], [42, 64, 7, 8], [80, 99, 8, 7]],
    npcs: [
      { id: 'neighbor', x: 39.5, y: 19, talk: 'P-03-queue', after: [{ when: ['prologue.done'], talk: 'C1-plaza-queue' }, { when: ['C2-15'], talk: 'C2-plaza-queue' }, { when: ['C3-12'], talk: 'C3-plaza-queue' }, { when: ['C2-bread-2'], talk: 'C2-bread-3', once: true }] },
      { id: 'worker', x: 42, y: 19, talk: 'P-03-queue', after: [{ when: ['prologue.done'], talk: 'C1-plaza-queue' }, { when: ['C2-15'], talk: 'C2-plaza-queue' }, { when: ['C3-12'], talk: 'C3-plaza-queue' }], faceLeft: true, until: 'C9-01' },
      { id: 'traveler', x: 49, y: 19, talk: 'P-03-traveler', after: [{ when: ['prologue.done'], talk: 'C1-plaza-traveler' }, { when: ['C2-15'], talk: 'C2-plaza-traveler' }], faceLeft: true },
      { id: 'olmo', x: 62, y: 17.5, talk: 'P-03-olmo', after: [
        { when: ['prologue.done'], talk: 'C1-plaza-olmo' }, { when: ['C1-memory-2', 'prologue.done'], talk: 'C1-olmo-doubt', once: true }, { when: ['C1-olmo-lamp'], talk: 'C1-olmo-3' }, { when: ['C2-15'], talk: 'C2-plaza-olmo' }, { when: ['C3-12'], talk: 'C3-plaza-olmo' }, { when: ['C4-lia'], talk: 'C4-olmo' },
      ], faceLeft: true },
      { id: 'lia', x: 68, y: 19, talk: 'P-03-lia', after: [
        { when: ['prologue.done'], talk: 'C1-plaza-lia' }, { when: ['C1-tula-water'], talk: 'C1-lia-water', once: true }, { when: ['C1-lia-water'], talk: 'C1-lia-2' }, { when: ['C2-15'], talk: 'C2-plaza-lia' }, { when: ['C3-12'], talk: 'C3-plaza-lia' }, { when: ['C4-end'], talk: 'C4-lia' }, { when: ['ch7.done'], talk: 'C7-lia-2' }, { when: ['C8-14'], talk: 'C8-lia-1' },
      ], away: [['C7-01', 'ch7.done'], ['C9-18', 'ch10.done']] },
    ],
    beacon: { x: 14, y: 19, spawn: 'beacon' },
    hints: [{ x: 14, range: 5, text: 'hint.beacon' }],
    exits: [
      { rect: [17.6, 16, 2, 3], to: 'fu_base', spawn: 'left', door: true, requires: 'C12-eve-2' },
      { rect: [0, 0, 1, 19], to: 'sink', spawn: 'right' },
      { rect: [23, 16, 2, 3], to: 'well', spawn: 'left', door: true },
      { rect: [99, 0, 1, 17], to: 'roofs', spawn: 'left' },
      { rect: [91.6, 14, 2, 3], to: 'po_last', spawn: 'right', door: true, requires: 'ch10.done' },
    ],
    spawns: { left: [2.5, 19], road: [92.6, 17], beacon: [14, 19], well: [24, 19], right: [97, 17] },
  },
  {
    id: 'well', name: 'room.well', theme: 'town', backdrop: 'town', music: 'dump',
    width: 42, height: 23, map: [9, 3, 3, 1],
    solids: [[0, 19, 42, 4], [0, 0, 1, 19], [41, 0, 1, 19], [33, 16, 8, 3]],
    platforms: [[25, 14, 5], [32, 11, 6]],
    props: [
      { frame: 'prop/door', x: 4, y: 19 }, { frame: 'prop/house/1', x: 12, y: 19 }, { frame: 'prop/chalk', x: 13.2, y: 16.6 },
      { frame: 'prop/well', x: 21, y: 19 }, { frame: 'prop/crate', x: 30, y: 19 }, { frame: 'prop/barrel', x: 38, y: 16 },
    ],
    npcs: [{ id: 'barnaby', x: 24.5, y: 19, talk: 'P-04', again: 'P-04-again', faceLeft: true, until: 'prologue.done' }],
    pickups: [{ kind: 'relic', id: 'relic.1', x: 35, y: 11, talk: 'P-04-relic' }],
    examine: [{ x: 13, y: 19, talk: 'P-04-mark' }],
    hints: [{ x: 33, range: 5, text: 'hint.drop' }],
    exits: [{ rect: [3, 16, 2, 3], to: 'plaza', spawn: 'well', door: true }, { rect: [20, 16, 2, 3], to: 'u_climb', spawn: 'top', door: true, by: 'down', requires: 'shortcut.well' }],
    spawns: { left: [4, 19], shaft: [21, 19] },
  },
  {
    id: 'roofs', name: 'room.roofs', theme: 'town', backdrop: 'roofs', music: 'festival',
    width: 96, height: 30, map: [13, 1, 5, 1],
    solids: [
      [0, 22, 14, 8], [11, 8, 3, 10], [17, 20, 10, 10], [30, 18, 8, 12], [42, 21, 9, 9], [55, 18, 10, 12], [69, 16, 9, 14], [82, 19, 14, 11],
    ],
    // Los cables de los Tejados: se vuelve con el Garfio.
    rings: [[73, 8], [66, 6]],
    platforms: [[38, 16, 4], [57, 4, 5]],
    props: [
      { frame: 'prop/crate', x: 24, y: 20 }, { frame: 'prop/barrel', x: 36, y: 18 },
      { frame: 'prop/crate', x: 49, y: 21 }, { frame: 'prop/pole', x: 57, y: 18 }, { frame: 'prop/pole', x: 76, y: 16 },
      { frame: 'prop/barrel', x: 88, y: 19 },
    ],
    lanterns: [[14, 27, 14, 5], [57, 76, 12.5, 7]],
    enemies: [['bat', 24, 14], ['bat', 36, 12], ['bat', 47, 14], ['bat', 61, 11], ['bat', 74, 10]],
    hints: [{ x: 22, range: 8, text: 'hint.shoot' }],
    exits: [{ rect: [0, 0, 1, 22], to: 'plaza', spawn: 'right' }, { rect: [95, 0, 1, 19], to: 'alley', spawn: 'left' }, { rect: [89, 16, 2, 3], to: 'te_dock', spawn: 'cabin', door: true, by: 'up', requires: 'C8-01' }],
    pickups: [{ kind: 'gear', id: 'gear.roofs', x: 12.5, y: 8 }, { kind: 'core', id: 'core.cables', x: 58.5, y: 4 }],
    spawns: { left: [2.5, 22], right: [93, 19], cabin: [90, 19] },
  },
];
