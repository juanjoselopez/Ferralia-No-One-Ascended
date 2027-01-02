/** Los Invernaderos, capítulo 7.1: naves de vidrio donde las plantas se comieron los pasillos. */
import type { PropDef, RoomDef } from '../../core/types';

const HOUSE = { theme: 'hothouse', backdrop: 'hothouse', music: 'hothouse' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const HOTHOUSE_ROOMS: RoomDef[] = [
  {
    // La maleza tapa el pasillo: está seca, y Rook tiene con qué.
    ...HOUSE, id: 'in_door', name: 'room.in_door', width: 82, height: 23, map: [1, 1, 3, 1],
    solids: [[0, 19, 82, 4], [0, 0, 82, 4], [0, 4, 1, 11], [81, 4, 1, 11], [42, 4, 1, 11], [54, 11, 12, 1]],
    platforms: [[49, 15, 5]],
    thickets: [{ id: 'thicket.house', column: 42, floor: 19 }],
    props: [...row('glassrib', 19, 12, 34, 72), ...row('bigpot/0', 19, 22, 62), ...row('bigpot/1', 19, 29), ...row('jars', 11, 60)],
    enemies: [['vine', 34, 19], ['vine', 52, 19], ['sprayer', 70, 19]],
    pickups: [{ kind: 'core', id: 'core.house', x: 64, y: 11 }],
    beacon: { x: 7, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'pr_yard', spawn: 'right' }, { rect: [81, 15, 1, 4], to: 'in_vines', spawn: 'bottom' }],
    spawns: { left: [3, 19], beacon: [7, 19], right: [78.5, 19] },
  },
  {
    // Trepada entre macetas del tamaño de una casa.
    ...HOUSE, id: 'in_vines', name: 'room.in_vines', width: 50, height: 60, map: [4, 0, 2, 2],
    solids: [[0, 54, 50, 6], [0, 0, 1, 50], [49, 14, 1, 46], [49, 0, 1, 10], [14, 46, 20, 2], [36, 38, 13, 2], [8, 31, 18, 2], [32, 23, 17, 2], [1, 18, 9, 2], [20, 14, 30, 2]],
    platforms: [[6, 50, 5], [34, 42, 5], [28, 35, 5], [27, 27, 5], [19, 26, 5], [13, 22, 5], [12, 14, 5]],
    rings: [[23, 40]],
    props: [...row('bigpot/0', 54, 20, 40), ...row('bigpot/1', 46, 26), ...row('bigpot/0', 38, 43), ...row('bigpot/1', 31, 12), ...row('bigpot/0', 23, 44), ...row('glassrib', 14, 34)],
    enemies: [['vine', 30, 46], ['twin', 40, 38], ['twin', 45, 38], ['vine', 20, 31], ['sprayer', 38, 23], ['vine', 28, 14]],
    pickups: [{ kind: 'item', id: 'sleeve.3', x: 46.5, y: 23, talk: 'C7-gown' }],
    hints: [{ x: 34, range: 5, rows: [33, 46], text: 'hint.twin' }],
    exits: [{ rect: [0, 50, 1, 4], to: 'in_door', spawn: 'right' }, { rect: [49, 10, 1, 4], to: 'in_twins', spawn: 'left' }],
    spawns: { bottom: [3, 54], top: [46.5, 14] },
  },
  {
    // Miri llama por la radio. Después, dos parejas de Mutantes y una nave que gotea azul.
    ...HOUSE, id: 'in_twins', name: 'room.in_twins', width: 108, height: 30, map: [6, 0, 4, 1],
    solids: [[0, 24, 108, 6], [0, 0, 1, 20], [107, 0, 1, 20], [30, 21, 14, 3], [60, 15, 24, 9], [84, 12, 2, 12], [92, 7, 10, 1]],
    platforms: [[96, 16, 5]],
    spouts: [['blue', 55, 6, 3400, 0]],
    props: [...row('glassrib', 24, 18, 50, 98), ...row('bigpot/1', 24, 14), ...row('bigpot/0', 21, 40), ...row('bigpot/1', 15, 72), ...row('bigpot/0', 24, 104)],
    enemies: [['twin', 34, 21], ['twin', 40, 21], ['vine', 48, 24], ['twin', 68, 15], ['twin', 76, 15], ['sprayer', 92, 24]],
    pickups: [{ kind: 'gear', id: 'gear.twins', x: 99, y: 7 }],
    hints: [{ x: 53, range: 4, text: 'hint.blue' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'in_vines', spawn: 'top' }, { rect: [107, 20, 1, 4], to: 'in_canopy', spawn: 'left' }],
    spawns: { left: [3, 24], right: [104.5, 24] },
  },
  {
    // Por arriba de las copas. Abajo hay años de riego sin cambiar.
    ...HOUSE, id: 'in_canopy', name: 'room.in_canopy', width: 116, height: 34, map: [10, 0, 4, 1],
    solids: [[0, 22, 16, 12], [100, 22, 16, 12], [16, 31, 84, 3], [0, 0, 1, 18], [115, 0, 1, 18], [44, 20, 10, 11], [74, 18, 8, 13]],
    puddles: [[17, 31, 26], [55, 31, 18], [83, 31, 16]],
    platforms: [[20, 20, 6], [30, 17, 6], [58, 17, 5], [66, 20, 5], [86, 16, 6], [94, 20, 5], [22, 27, 4], [38, 25, 4], [56, 26, 4], [61, 22, 4], [70, 24, 3], [84, 25, 4], [95, 26, 4], [60, 8, 5]],
    rings: [[40, 12], [70, 10]],
    props: [...row('bigpot/0', 22, 9), ...row('bigpot/1', 20, 49), ...row('bigpot/0', 18, 78), ...row('bigpot/1', 22, 108)],
    enemies: [['vine', 47, 20], ['bat', 36, 9], ['bat', 64, 13], ['vine', 80, 18], ['vial', 104, 22]],
    pickups: [{ kind: 'gear', id: 'gear.canopy.glass', x: 62, y: 8 }],
    exits: [{ rect: [0, 18, 1, 4], to: 'in_twins', spawn: 'right' }, { rect: [115, 18, 1, 4], to: 'in_tray', spawn: 'left' }],
    spawns: { left: [3, 22], right: [112.5, 22] },
  },
  {
    // La espuma vieja no cede a golpes. Un Frasco verde roto a su lado, sí; una mina, también.
    ...HOUSE, id: 'in_tray', name: 'room.in_tray', width: 90, height: 26, map: [14, 0, 3.5, 1],
    solids: [[0, 22, 90, 4], [0, 0, 90, 4], [0, 4, 1, 14], [89, 4, 1, 14], [38, 4, 1, 14], [66, 4, 1, 14], [70, 12, 19, 1]],
    platforms: [[60, 17, 5], [67, 17, 3]],
    foams: [{ id: 'foam.tray', column: 38, floor: 22 }, { id: 'foam.vat', column: 66, floor: 22 }],
    spouts: [['green', 62.5, 6, 3200, 0.3]],
    props: [...row('compost', 22, 14, 52, 78), ...row('glassrib', 22, 26), ...row('jars', 12, 76), ...row('bigpot/1', 22, 46)],
    enemies: [['vial', 30, 22], ['twin', 50, 22], ['twin', 56, 22], ['vine', 74, 22]],
    pickups: [{ kind: 'item', id: 'sleeve.4', x: 86, y: 12, talk: 'C7-gown' }],
    hints: [{ x: 31, range: 6, text: 'hint.vial', until: 'foam.tray' }],
    beacon: { x: 83, y: 22, spawn: 'beacon' },
    exits: [{ rect: [0, 18, 1, 4], to: 'in_canopy', spawn: 'right' }, { rect: [89, 18, 1, 4], to: 'in_vat', spawn: 'left' }],
    spawns: { left: [3, 22], beacon: [83, 22], right: [86.5, 22] },
  },
  {
    ...HOUSE, id: 'in_vat', name: 'room.in_vat', width: 40, height: 23, autosave: true, map: [17.5, 0, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[5, 14, 5], [30, 14, 5]],
    props: [...row('glassrib', 19, 10, 30)],
    exits: [{ rect: [0, 15, 1, 4], to: 'in_tray', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'me_pipes', spawn: 'left', requires: 'culture.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
