/** La Subestación y las Bobinas, capítulo 8.1: lo que late, lo que se reparte y lo que se atrae. */
import type { PropDef, RoomDef } from '../../core/types';

const GRID = { theme: 'grid', backdrop: 'grid', music: 'grid' } as const;
const COIL = { theme: 'coil', backdrop: 'coil', music: 'coil' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const GRID_ROOMS: RoomDef[] = [
  {
    // Toda la sala late junta. Primero se mira; después se camina.
    ...GRID, id: 'su_hall', name: 'room.su_hall', width: 96, height: 32, map: [1, 6, 3.5, 1],
    solids: [[0, 28, 28, 4], [60, 28, 36, 4], [0, 0, 1, 24], [95, 0, 1, 24], [0, 0, 96, 3]],
    platforms: [[42, 23, 5]],
    spikes: [[28, 31, 32]],
    pulse: { ms: 3600 },
    steps: [[30, 26, 3, 'lit'], [36, 24, 3, 'lit'], [49, 24, 3, 'lit'], [55, 26, 3, 'lit']],
    props: [...row('districts/0', 18, 74), ...row('lineboard/1', 28, 88), ...row('crate', 28, 20)],
    beacon: { x: 11, y: 28, spawn: 'beacon' },
    enemies: [['shifter', 72, 28], ['shifter', 84, 28]],
    hints: [{ x: 24, range: 4, text: 'hint.pulse' }],
    exits: [{ rect: [0, 24, 1, 4], to: 'mi_yard', spawn: 'right' }, { rect: [95, 24, 1, 4], to: 'su_beat', spawn: 'left' }],
    spawns: { left: [3, 28], beacon: [11, 28], right: [92.5, 28] },
  },
  {
    // Azul con luz, violeta sin luz: siempre hay uno donde pisar.
    ...GRID, id: 'su_beat', name: 'room.su_beat', width: 112, height: 36, map: [4.5, 6, 4, 1],
    solids: [[0, 30, 16, 6], [96, 30, 16, 6], [47, 26, 12, 10], [0, 0, 1, 26], [111, 0, 1, 26], [0, 0, 112, 3], [47, 3, 12, 9]],
    platforms: [[71, 13, 5], [98, 26, 4], [104, 22, 5]],
    spikes: [[16, 35, 31], [59, 35, 37]],
    pulse: { ms: 3200, on: 0.5 },
    steps: [[18, 28, 3, 'lit'], [24, 26, 3, 'shade'], [30, 25, 3, 'lit'], [36, 25, 3, 'shade'], [42, 25, 3, 'lit'], [61, 24, 3, 'shade'], [67, 22, 3, 'lit'], [73, 20, 3, 'shade'], [79, 20, 3, 'lit'], [85, 22, 3, 'shade'], [91, 25, 3, 'lit']],
    arcs: [[53, 12, 26, 'lit']],
    props: [...row('lineboard/1', 30, 8), ...row('crate', 30, 109)],
    enemies: [['jumper', 100, 30]],
    pickups: [{ kind: 'gear', id: 'gear.beat', x: 73.5, y: 13 }, { kind: 'item', id: 'stray.4', x: 106.5, y: 22, talk: 'C8-stray' }],
    hints: [{ x: 13, range: 4, text: 'hint.shade' }],
    exits: [{ rect: [0, 26, 1, 4], to: 'su_hall', spawn: 'right' }, { rect: [111, 26, 1, 4], to: 'su_fuses', spawn: 'left' }],
    spawns: { left: [3, 30], right: [108.5, 30] },
  },
  {
    // Alcanza para dos llaves. Son tres, y el hospital no se negocia.
    ...GRID, id: 'su_fuses', name: 'room.su_fuses', width: 98, height: 32, map: [8.5, 6, 3.5, 1],
    solids: [[0, 26, 64, 6], [80, 26, 18, 6], [0, 0, 1, 22], [97, 0, 1, 22], [0, 0, 98, 3], [30, 3, 2, 19], [55, 3, 2, 19], [86, 3, 2, 19], [1, 16, 10, 1], [10, 3, 1, 9]],
    platforms: [[14, 21, 4], [12, 17, 3]],
    spikes: [[64, 31, 16]],
    feed: {
      capacity: 2, lamp: [14.4, 26],
      breakers: [
        { x: 22, y: 26, also: [35, 26], gates: [[30, 26], [86, 26]] },
        { x: 44, y: 26, also: [60, 26], gates: [[55, 26]] },
        { x: 62.4, y: 26, gates: [[10, 16]], steps: [[66, 25, 3], [72, 25, 3], [77, 25, 3]] },
      ],
    },
    props: [...row('coil/0', 26, 6), ...row('crate', 26, 50)],
    enemies: [['toll', 40, 14], ['shifter', 91, 26]],
    pickups: [{ kind: 'core', id: 'core.fuses', x: 4, y: 16 }, { kind: 'item', id: 'blind.2', x: 40, y: 26 }],
    hints: [{ x: 18, range: 4, text: 'hint.feed' }],
    exits: [{ rect: [0, 22, 1, 4], to: 'su_beat', spawn: 'right' }, { rect: [97, 22, 1, 4], to: 'su_shaft', spawn: 'left' }],
    spawns: { left: [3, 26], right: [94.5, 26] },
  },
  {
    ...GRID, id: 'su_shaft', name: 'room.su_shaft', width: 44, height: 66, map: [12, 4, 1.5, 3],
    solids: [[0, 62, 44, 4], [0, 0, 1, 58], [43, 0, 1, 8], [43, 12, 1, 50], [0, 0, 44, 3], [34, 12, 9, 2], [36, 36, 7, 1], [1, 20, 5, 1]],
    platforms: [[5, 58, 5], [30, 46, 5], [13, 38, 4], [4, 35, 5], [28, 24, 5], [35, 20, 4], [27, 16, 4]],
    pulse: { ms: 3800 },
    steps: [[13, 54, 3, 'lit'], [21, 50, 3, 'lit'], [22, 42, 3, 'shade'], [12, 31, 3, 'lit'], [20, 27, 3, 'lit'], [9, 26, 3, 'shade']],
    props: [...row('districts/0', 56, 32), ...row('crate', 62, 38)],
    enemies: [['jumper', 22, 62]],
    pickups: [{ kind: 'relic', id: 'relic.26', x: 40, y: 36 }, { kind: 'item', id: 'hand.1', x: 3, y: 20 }],
    exits: [{ rect: [0, 58, 1, 4], to: 'su_fuses', spawn: 'right' }, { rect: [43, 8, 1, 4], to: 'su_board', spawn: 'left' }],
    spawns: { left: [3, 62], right: [40.5, 12] },
  },
  {
    // Cuarenta distritos. Queda una luz.
    ...GRID, id: 'su_board', name: 'room.su_board', music: 'chamber', width: 72, height: 23, map: [13.5, 4, 3, 1],
    solids: [[0, 19, 72, 4], [0, 0, 1, 15], [71, 0, 1, 15], [0, 0, 72, 4]],
    props: [...row('districts/1', 14, 36), ...row('pillar', 19, 6, 28, 45, 66), ...row('lineboard/1', 19, 60)],
    beacon: { x: 64, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'su_shaft', spawn: 'right' }, { rect: [71, 15, 1, 4], to: 'su_breaker', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [64, 19], right: [68.5, 19] },
  },
  {
    ...GRID, id: 'su_breaker', name: 'room.su_breaker', music: 'grid', width: 40, height: 23, autosave: true, map: [16.5, 4, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15], [0, 0, 40, 3]],
    platforms: [[8, 14, 6], [26, 14, 6], [17, 11, 6]],
    exits: [{ rect: [0, 15, 1, 4], to: 'su_board', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'bo_door', spawn: 'left', requires: 'switcher.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];

export const COIL_ROOMS: RoomDef[] = [
  {
    // Un poste contagia su signo. Iguales se rechazan: el suelo mismo levanta.
    ...COIL, id: 'bo_door', name: 'room.bo_door', width: 90, height: 34, map: [1, 1, 3.5, 1],
    solids: [[0, 28, 50, 6], [70, 28, 20, 6], [0, 0, 1, 24], [89, 0, 1, 24], [32, 17, 3, 11], [48, 0, 24, 10]],
    platforms: [[80, 23, 4], [74, 18, 4]],
    spikes: [[50, 33, 20]],
    posts: [[14, 28, 'plus'], [42, 28, 'minus'], [73, 28, 'plus']],
    magnets: [{ pole: 'plus', side: 'floor', x: 26, y: 28, w: 6, reach: 14 }, { pole: 'plus', side: 'ceiling', x: 48, y: 10, w: 24, reach: 17 }],
    props: [...row('coil/1', 28, 7, 38), ...row('coil/0', 28, 86)],
    enemies: [['polar', 76, 28], ['polar', 84, 28]],
    pickups: [{ kind: 'item', id: 'blind.3', x: 76, y: 18 }],
    hints: [{ x: 12, range: 4, text: 'hint.post' }, { x: 43, range: 4, text: 'hint.ceiling' }],
    exits: [{ rect: [0, 24, 1, 4], to: 'su_breaker', spawn: 'right' }, { rect: [89, 24, 1, 4], to: 'bo_rails', spawn: 'left' }],
    spawns: { left: [3, 28], right: [86.5, 28] },
  },
  {
    // Un empujón de lado a lado, y después el techo.
    ...COIL, id: 'bo_rails', name: 'room.bo_rails', width: 124, height: 36, map: [4.5, 1, 4.5, 1],
    solids: [[0, 26, 20, 10], [44, 26, 16, 10], [96, 26, 28, 10], [0, 0, 1, 22], [123, 0, 1, 22], [60, 0, 38, 12], [74, 21, 5, 15]],
    carve: [[86, 8, 4, 4]],
    platforms: [[50, 21, 4], [54, 16, 5]],
    spikes: [[20, 35, 24], [60, 35, 14], [79, 35, 17]],
    posts: [[8, 26, 'plus'], [55, 26, 'minus'], [76.5, 21, 'plus'], [100, 26, 'minus']],
    magnets: [
      { pole: 'plus', side: 'right', x: 1, y: 20, w: 6, reach: 44 },
      { pole: 'plus', side: 'ceiling', x: 60, y: 12, w: 15, reach: 14 }, { pole: 'minus', side: 'ceiling', x: 77, y: 12, w: 9, reach: 14 }, { pole: 'minus', side: 'ceiling', x: 86, y: 8, w: 3, reach: 18 }, { pole: 'minus', side: 'ceiling', x: 90, y: 12, w: 8, reach: 14 },
    ],
    props: [...row('coil/1', 26, 14, 48), ...row('coil/0', 26, 118)],
    enemies: [['spool', 52, 26], ['polar', 106, 26], ['polar', 114, 26]],
    pickups: [{ kind: 'gear', id: 'gear.coil', x: 88, y: 10.4 }, { kind: 'item', id: 'stray.5', x: 56.5, y: 16, talk: 'C8-stray' }],
    exits: [{ rect: [0, 22, 1, 4], to: 'bo_door', spawn: 'right' }, { rect: [123, 22, 1, 4], to: 'bo_pairs', spawn: 'left' }],
    spawns: { left: [3, 26], right: [120.5, 26] },
  },
  {
    ...COIL, id: 'bo_pairs', name: 'room.bo_pairs', width: 100, height: 30, map: [9, 1, 4, 1],
    solids: [[0, 24, 100, 6], [0, 0, 1, 20], [99, 0, 1, 20], [46, 12, 4, 12]],
    platforms: [[30, 11, 6], [57, 11, 8]],
    posts: [[12, 24, 'plus'], [58, 24, 'minus']],
    magnets: [{ pole: 'plus', side: 'floor', x: 40, y: 24, w: 6, reach: 15 }, { pole: 'minus', side: 'floor', x: 66, y: 24, w: 6, reach: 16 }],
    props: [...row('coil/1', 24, 20, 78), ...row('coil/0', 24, 54)],
    enemies: [['polar', 24, 24], ['polar', 32, 24], ['spool', 72, 24], ['polar', 80, 24], ['polar', 90, 24]],
    pickups: [{ kind: 'core', id: 'core.pairs', x: 60, y: 11 }],
    exits: [{ rect: [0, 20, 1, 4], to: 'bo_rails', spawn: 'right' }, { rect: [99, 20, 1, 4], to: 'bo_core', spawn: 'left' }],
    spawns: { left: [3, 24], right: [96.5, 24] },
  },
  {
    // El pozo de la bobina mayor, de abajo hacia arriba.
    ...COIL, id: 'bo_core', name: 'room.bo_core', width: 48, height: 64, map: [13, 1, 1.5, 3],
    solids: [[0, 60, 48, 4], [0, 0, 1, 56], [47, 0, 1, 10], [47, 14, 1, 46], [0, 0, 48, 3], [22, 26, 14, 4], [38, 34, 9, 2], [27, 19, 11, 2], [36, 14, 11, 2], [1, 30, 6, 1]],
    platforms: [[13, 43, 7], [9, 35, 4]],
    pulse: { ms: 3000 },
    posts: [[3.4, 60, 'plus'], [16, 43, 'minus'], [44.6, 34, 'minus']],
    magnets: [{ pole: 'plus', side: 'floor', x: 6, y: 60, w: 6, reach: 20 }, { pole: 'plus', side: 'ceiling', x: 22, y: 30, w: 14, reach: 14 }, { pole: 'minus', side: 'floor', x: 38, y: 34, w: 6, reach: 18 }],
    arcs: [[26, 50, 60, 'lit'], [34, 50, 60, 'shade']],
    props: [...row('coil/1', 60, 20), ...row('coil/0', 60, 44)],
    beacon: { x: 33, y: 19, spawn: 'beacon' },
    enemies: [['jumper', 30, 60]],
    pickups: [{ kind: 'gear', id: 'gear.windings', x: 40, y: 60 }, { kind: 'item', id: 'hand.2', x: 3, y: 30 }],
    exits: [{ rect: [0, 56, 1, 4], to: 'bo_pairs', spawn: 'right' }, { rect: [47, 10, 1, 4], to: 'bo_volta', spawn: 'left' }],
    spawns: { left: [3, 60], beacon: [33, 19], right: [44.5, 14] },
  },
  {
    ...COIL, id: 'bo_volta', name: 'room.bo_volta', width: 40, height: 23, autosave: true, map: [14.5, 1, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 19], [0, 0, 40, 3]],
    platforms: [[9, 14, 5], [26, 14, 5]],
    magnets: [{ pole: 'plus', side: 'floor', x: 17, y: 19, w: 6, reach: 9 }],
    props: [...row('coil/1', 19, 2.6, 37.4), ...row('ladder', 19, 34), ...row('ladder', 15, 34), ...row('ladder', 11, 34), ...row('ladder', 7, 34)],
    exits: [{ rect: [0, 15, 1, 4], to: 'bo_core', spawn: 'right' }, { rect: [33, 16, 2, 3], to: 'mi_yard', spawn: 'lift', door: true, by: 'up', requires: 'volta.dead' }],
    spawns: { left: [3, 19], lift: [34, 19] },
  },
];
