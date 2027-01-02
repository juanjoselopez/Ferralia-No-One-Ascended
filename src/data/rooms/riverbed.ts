/** El Cauce, capítulo 3.1: un río sin agua. Las cubiertas de los barcos quedan siempre por encima de la crecida. */
import type { PropDef, RoomDef, TileRect } from '../../core/types';

const RIVER = { theme: 'river', backdrop: 'river', music: 'river' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

/** Lecho a `bed`, con dos orillas altas de `bank` columnas donde están las salidas. */
const bed = (width: number, height: number, floor: number, high: number, bank: number): TileRect[] => [
  [0, floor, width, height - floor], [0, high, bank, height - high], [width - bank, high, bank, height - high], [0, 0, 1, high - 4], [width - 1, 0, 1, high - 4],
];

export const RIVER_ROOMS: RoomDef[] = [
  {
    // La esclusa mayor: se sube por repisas a dos saltos, junto a un barco que quedó a mitad de camino.
    ...RIVER, id: 'r_lock', name: 'room.r_lock', theme: 'sluice', width: 46, height: 48, map: [1, 4, 2, 3],
    water: [{ x: 2, w: 42, level: 40.2, needs: 'river.free' }],
    solids: [[0, 42, 46, 6], [0, 0, 2, 38], [44, 10, 2, 38], [44, 0, 2, 6], [2, 24, 5, 2], [36, 32, 8, 2], [30, 10, 14, 2]],
    carve: [[14, 42, 14, 2]],
    mud: [[14, 42, 14]],
    platforms: [[10, 37, 6], [22, 33, 7], [12, 28, 6], [22, 22, 8], [10, 16, 7], [21, 13, 5]],
    props: [...row('boat/1', 33.6, 25), ...row('lamp/off', 42, 9), ...row('crate', 32, 41), ...row('post', 42, 33)],
    enemies: [['lamprey', 21, 42.6], ['net', 28, 26], ['net', 14, 11]],
    pickups: [{ kind: 'gear', id: 'gear.greatlock', x: 4, y: 24 }],
    exits: [{ rect: [0, 38, 1, 4], to: 'u_lock', spawn: 'river' }, { rect: [45, 6, 1, 4], to: 'r_shoal', spawn: 'left' }],
    spawns: { bottom: [3, 42], top: [42, 10] },
  },
  {
    // Primera crecida. La sirena suena cuando Rook ya puede ver un barco.
    ...RIVER, id: 'r_shoal', name: 'room.r_shoal', width: 112, height: 26, map: [3, 4, 4, 1],
    water: [{ x: 14, w: 84, level: 20.2, flow: -30, needs: 'river.free' }],
    solids: bed(112, 26, 22, 15, 14), carve: [[42, 22, 12, 2], [74, 22, 12, 2]],
    mud: [[42, 22, 12], [74, 22, 12]],
    flood: { high: 19.4, ms: 15000 , until: 'river.free' },
    platforms: [[26, 18, 10], [58, 18, 8], [90, 17, 3]],
    props: [...row('boat/0', 21.6, 31), ...row('boat/1', 21.6, 62), ...row('post', 22, 91.5), ...row('netrack', 22, 50), ...row('barrel', 22, 38, 70)],
    enemies: [['lamprey', 48, 22.6], ['net', 72, 13], ['lamprey', 80, 22.6]],
    hints: [{ x: 45, range: 6, text: 'hint.mud' }],
    exits: [{ rect: [0, 11, 1, 4], to: 'r_lock', spawn: 'top' }, { rect: [111, 11, 1, 4], to: 'r_boats', spawn: 'left' }],
    spawns: { left: [3, 15], right: [108.5, 15] },
  },
  {
    ...RIVER, id: 'r_boats', name: 'room.r_boats', width: 126, height: 30, map: [7, 4, 4.5, 1],
    water: [{ x: 12, w: 102, level: 24.2, flow: -30, needs: 'river.free' }],
    solids: bed(126, 30, 26, 19, 12), carve: [[34, 26, 10, 2], [72, 26, 14, 2], [98, 26, 10, 2]],
    mud: [[34, 26, 10], [72, 26, 14], [98, 26, 10]],
    flood: { high: 23.4, ms: 14000, offset: 0.1, until: 'river.free' },
    platforms: [[20, 22, 8], [50, 22, 12], [53, 18, 6], [88, 22, 9], [109, 21, 3], [63, 14, 4], [40, 17, 4]],
    props: [...row('boat/1', 25.6, 24), ...row('boat/2', 25.6, 56), ...row('cabin', 22, 56), ...row('boat/0', 25.6, 92), ...row('post', 26, 110.5), ...row('hatch', 22, 52), ...row('netrack', 26, 80), ...row('crate', 22, 93)],
    enemies: [['lamprey', 39, 26.6], ['net', 44, 13], ['lamprey', 76, 26.6], ['lamprey', 83, 26.6], ['net', 100, 16]],
    pickups: [{ kind: 'gear', id: 'gear.boats', x: 65, y: 14 }],
    exits: [
      { rect: [0, 15, 1, 4], to: 'r_shoal', spawn: 'right' }, { rect: [125, 15, 1, 4], to: 'r_nets', spawn: 'left' },
      { rect: [51, 19, 2, 3], to: 'r_wreck', spawn: 'top', door: true, by: 'down' },
    ],
    spawns: { left: [3, 19], right: [122.5, 19], hatch: [52, 22] },
  },
  {
    // Por dentro todo está girado: las paredes eran el piso. Arriba hay un techo que solo abre la Alzada.
    ...RIVER, id: 'r_wreck', name: 'room.r_wreck', theme: 'scrap', backdrop: 'dock', music: 'chamber', width: 44, height: 40, dark: true, map: [9, 5, 1.5, 1],
    solids: [[0, 34, 44, 6], [0, 0, 44, 3], [0, 0, 2, 40], [42, 0, 2, 40], [2, 14, 17, 2], [25, 14, 17, 2], [2, 24, 28, 2], [30, 8, 1, 6], [37, 8, 5, 1], [30, 8, 4, 1]],
    lids: [{ id: 'lid.wreck', strip: [34, 8, 3] }],
    platforms: [[19, 14, 6], [34, 29, 5], [31, 19, 5]],
    props: [...row('crate', 34, 8, 11, 30), ...row('barrel', 24, 6), ...row('bunk', 34, 20), ...row('ladder', 14, 22), ...row('ladder', 9, 22), ...row('table', 24, 20), ...row('shards', 34, 26)],
    enemies: [['rat', 14, 24], ['crawler', 24, 17], ['rat', 14, 34], ['rat', 26, 34]],
    pickups: [{ kind: 'item', id: 'name.1', x: 4.5, y: 34 }, { kind: 'core', id: 'core.wreck', x: 39.5, y: 8 }],
    hints: [{ x: 35.5, range: 3, rows: [7, 14], text: 'hint.rise', until: 'lid.wreck' }],
    // La puerta va a la altura de quien está de pie en la pasarela: arriba, junto a la escotilla, nadie la alcanzaba.
    exits: [{ rect: [21, 11, 2, 3], to: 'r_boats', spawn: 'hatch', door: true, by: 'up' }],
    spawns: { top: [22, 14] },
  },
  {
    // Redes tendidas entre postes: se camina por arriba. Los drones siguen pescando.
    ...RIVER, id: 'r_nets', name: 'room.r_nets', width: 104, height: 30, map: [11.5, 4, 3.5, 1],
    water: [{ x: 11, w: 82, level: 24.2, flow: -30, needs: 'river.free' }],
    solids: [...bed(104, 30, 26, 19, 11), [83, 10, 12, 1], [84, 5, 11, 1], [94, 6, 1, 4]], carve: [[24, 26, 14, 2], [60, 26, 18, 2]],
    mud: [[24, 26, 14], [60, 26, 18]],
    flood: { high: 23.4, ms: 13500, offset: 0.2, until: 'river.free' },
    ropes: [{ id: 'nets.rope', x: 86, y: 7.7, gate: [88, 10] }],
    pickups: [{ kind: 'gear', id: 'gear.nets', x: 91.5, y: 10 }],
    platforms: [[78, 14, 4], [18, 22, 3], [28, 20, 6], [40, 22, 3], [47, 18, 8], [60, 21, 6], [71, 19, 6], [82, 22, 4]],
    props: [...row('post', 26, 19.5, 41.5, 83.5), ...row('netrack', 23.7, 31), ...row('netrack', 21.8, 51), ...row('netrack', 24.8, 63), ...row('netrack', 22.8, 74), ...row('float', 26, 46, 56)],
    enemies: [['net', 34, 12], ['lamprey', 31, 26.6], ['net', 56, 11], ['lamprey', 66, 26.6], ['lamprey', 74, 26.6], ['net', 80, 12]],
    recalls: [{ x: 51, y: 18, talk: 'C3-recall-nico', needs: 'sound.got' }],
    runners: [[44, 26, 1, 1]],
    exits: [{ rect: [0, 15, 1, 4], to: 'r_boats', spawn: 'right' }, { rect: [103, 15, 1, 4], to: 'r_crosses', spawn: 'left' }],
    spawns: { left: [3, 19], right: [100.5, 19] },
  },
  {
    // Una orilla que el agua no alcanza. Descanso, y once cruces.
    ...RIVER, id: 'r_crosses', name: 'room.r_crosses', music: 'miri', width: 80, height: 23, map: [15, 4, 3, 1],
    solids: [[0, 19, 80, 4], [0, 0, 1, 15], [79, 0, 1, 15], [28, 17, 28, 2]],
    props: [...row('cross/0', 17, 31, 40, 49), ...row('cross/1', 17, 34, 43, 52), ...row('cross/2', 17, 37, 46), ...row('cross/0', 19, 60, 63.5, 67), ...row('sled', 19, 24), ...row('bench', 19, 14), ...row('lamp/off', 19, 7, 73)],
    npcs: [{ id: 'tobias', x: 57.5, y: 19, talk: 'C3-tobias-1', again: 'C3-tobias-2', after: [
      { when: ['C3-tobias-1', 'count.name.2'], talk: 'C3-tobias-3' }, { when: ['C3-tobias-1', 'count.name.2', 'C3-recall-nico'], talk: 'C3-tobias-4', once: true }, { when: ['C3-tobias-4'], talk: 'C3-tobias-5' },
    ], faceLeft: true }],
    examine: [{ x: 37, y: 17, talk: 'C3-cross' }],
    pickups: [{ kind: 'item', id: 'mark.1', x: 76, y: 19 }],
    beacon: { x: 18.5, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'r_nets', spawn: 'right' }, { rect: [79, 15, 1, 4], to: 'r_silt', spawn: 'left' }],
    spawns: { left: [3, 19], right: [76.5, 19], beacon: [18.5, 19] },
  },
  {
    // El tramo más largo de barro: hay que elegir cuándo cruzar.
    ...RIVER, id: 'r_silt', name: 'room.r_silt', width: 124, height: 30, map: [18, 4, 4.5, 1],
    water: [{ x: 12, w: 100, level: 24.2, flow: -30, needs: 'river.free' }],
    solids: [...bed(124, 30, 26, 19, 12), [100, 10, 7, 2]], carve: [[22, 26, 22, 2], [54, 26, 24, 2], [90, 26, 16, 2]],
    mud: [[22, 26, 22], [54, 26, 24], [90, 26, 16]],
    flood: { high: 23.4, ms: 12600, offset: 0.15, until: 'river.free' },
    platforms: [[32, 21, 3], [45, 22, 8], [65, 21, 3], [79, 22, 9], [97, 21, 3], [92, 15, 4]],
    props: [...row('post', 26, 33.5, 66.5, 98.5), ...row('boat/1', 25.6, 49), ...row('boat/0', 25.6, 83.5), ...row('cabin', 22, 49), ...row('barrel', 26, 18, 110)],
    enemies: [['lamprey', 27, 26.6], ['lamprey', 39, 26.6], ['net', 58, 14], ['lamprey', 60, 26.6], ['lamprey', 73, 26.6], ['net', 92, 9], ['lamprey', 102, 26.6]],
    pickups: [{ kind: 'gear', id: 'gear.silt', x: 103.5, y: 10 }, { kind: 'item', id: 'name.2', x: 109, y: 26 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'r_crosses', spawn: 'right' }, { rect: [123, 15, 1, 4], to: 'r_dredge', spawn: 'left' }],
    spawns: { left: [3, 19], right: [120.5, 19] },
  },
  {
    ...RIVER, id: 'r_dredge', name: 'room.r_dredge', width: 40, height: 23, autosave: true, map: [22.5, 4, 1.5, 1],
    water: [{ x: 1, w: 38, level: 17.2, needs: 'river.free' }],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19]], carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    flood: { high: 17, ms: 24000, warnMs: 2600, until: 'dredge.dead' },
    exits: [{ rect: [0, 15, 1, 4], to: 'r_silt', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 's_quay', spawn: 'left', requires: 'dredge.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
