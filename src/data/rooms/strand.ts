/** El Varadero y la Grada, capítulo 9.1: la primera vez que se ve el mar, y un pueblo sentado a esperar un barco. */
import type { NpcDef, PropDef, RoomDef } from '../../core/types';

const STRAND = { theme: 'strand', backdrop: 'strand', music: 'strand' } as const;
const STAND = { theme: 'stand', backdrop: 'stand', music: 'stand' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const STRAND_ROOMS: RoomDef[] = [
  {
    // La Draga llegó. La arena baja es del mar cada ocho segundos.
    ...STRAND, id: 'va_shore', name: 'room.va_shore', width: 84, height: 28, map: [1, 3, 3.5, 1],
    solids: [[0, 24, 84, 4], [0, 0, 1, 24], [83, 0, 1, 20], [12, 22, 9, 2], [44, 21, 10, 3]],
    platforms: [[50, 17, 4], [56, 15, 12]],
    surge: { high: 22.3, ms: 8200, offset: 0.3, sea: -1 },
    props: [...row('bigship', 24, 62.4), ...row('anchor', 24, 27), ...row('shiprib', 24, 37, 74, 79), ...row('crate', 22, 18.6)],
    beacon: { x: 16, y: 22, spawn: 'beacon' },
    enemies: [['barnacle', 34, 24], ['barnacle', 73, 24]],
    pickups: [{ kind: 'item', id: 'bottle.1', x: 65, y: 15, talk: 'C9-bottle-1' }],
    hints: [{ x: 26, range: 5, text: 'hint.surge', until: 'hulk.dead' }],
    exits: [{ rect: [4, 21, 2, 3], to: 's_quay', spawn: 'draga', door: true, requires: 'C9-02' }, { rect: [83, 20, 1, 4], to: 'va_ribs', spawn: 'left' }],
    spawns: { draga: [6, 24], beacon: [16, 22], right: [80.5, 24] },
  },
  {
    // Costillas de barcos que nadie terminó de hundir. Arriba, un pasillo pide carrera.
    ...STRAND, id: 'va_ribs', name: 'room.va_ribs', width: 104, height: 32, map: [4.5, 3, 4, 1],
    solids: [[0, 26, 30, 6], [38, 26, 28, 6], [74, 26, 30, 6], [30, 30, 8, 2], [66, 30, 8, 2], [0, 0, 1, 22], [103, 0, 1, 22], [36, 13, 32, 1], [44, 8, 24, 1], [67, 9, 1, 4]],
    platforms: [[31, 22, 5], [36, 17, 5], [58, 20, 4], [69, 22, 4], [84, 20, 6], [91, 15, 5]],
    water: [{ x: 30, w: 8, level: 27.2 }, { x: 66, w: 8, level: 27.2 }],
    surge: { high: 24.6, ms: 7600, sea: -1 },
    bulkheads: [{ id: 'bulk.ribs', column: 56, floor: 13 }],
    props: [...row('shiprib', 26, 14, 21, 43, 50, 80, 88, 96), ...row('anchor', 26, 60)],
    enemies: [['barnacle', 25, 26], ['barnacle', 47, 26], ['barnacle', 93, 26], ['bat', 54, 18]],
    pickups: [{ kind: 'gear', id: 'gear.ribs', x: 63, y: 13 }, { kind: 'item', id: 'bottle.2', x: 93.4, y: 15, talk: 'C9-bottle-2' }, { kind: 'item', id: 'drawing.1', x: 86.6, y: 20, talk: 'C9-drawing' }],
    hints: [{ x: 50, range: 5, rows: [6, 13], text: 'hint.bulkhead', until: 'bulk.ribs', needs: 'can.sprint' }],
    exits: [{ rect: [0, 22, 1, 4], to: 'va_shore', spawn: 'right' }, { rect: [103, 22, 1, 4], to: 'va_wreck', spawn: 'left' }],
    spawns: { left: [3, 26], right: [100.5, 26] },
  },
  {
    // Un barco acostado: las paredes eran pisos. La torreta de adentro sigue de guardia.
    ...STRAND, id: 'va_wreck', name: 'room.va_wreck', theme: 'hull', backdrop: 'hull', width: 58, height: 50, map: [8.5, 1.5, 2.5, 2.5],
    solids: [[0, 46, 58, 4], [0, 0, 1, 42], [57, 0, 1, 42], [0, 0, 58, 2], [46, 40, 11, 2], [1, 30, 7, 1], [30, 24, 9, 1]],
    platforms: [[16, 42, 5], [24, 38, 5], [15, 34, 5], [9, 29, 4], [18, 25, 6], [42, 21, 6], [50, 16, 5], [40, 11, 5], [26, 11, 6]],
    turrets: [{ x: 33, floor: 46, direction: -1 }],
    bulkheads: [{ id: 'bulk.wreck', column: 46, floor: 46 }],
    props: [...row('smallbunks', 46, 52), ...row('barrel', 46, 8, 38), ...row('lamp/off', 46, 27)],
    enemies: [['barnacle', 20, 46], ['bat', 30, 32], ['bat', 40, 18]],
    pickups: [{ kind: 'core', id: 'core.lyingship', x: 52.6, y: 16 }, { kind: 'relic', id: 'relic.28', x: 28.6, y: 11 }, { kind: 'item', id: 'drawing.2', x: 3.4, y: 30, talk: 'C9-drawing' }],
    hints: [{ x: 28, range: 7, rows: [36, 46], text: 'hint.turret', until: 'bulk.wreck' }],
    exits: [{ rect: [0, 42, 1, 4], to: 'va_ribs', spawn: 'right' }, { rect: [57, 42, 1, 4], to: 'va_hull', spawn: 'left' }],
    spawns: { left: [3, 46], right: [54.5, 46] },
  },
  {
    // La sala es el barco, y el barco sigue de guardia.
    ...STRAND, id: 'va_hull', name: 'room.va_hull', music: 'dread', width: 40, height: 23, map: [11, 3, 2, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15], [1, 9, 7, 1], [17, 5, 6, 1]],
    platforms: [[13, 14, 7], [23, 12, 5], [9, 12, 3]],
    props: [...row('shiprib', 19, 3)],
    exits: [{ rect: [0, 15, 1, 4], to: 'va_wreck', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'va_bunks', spawn: 'left', requires: 'hulk.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    // La bodega. Ninguna munición: trescientas literas y chalecos de talle seis.
    ...STRAND, id: 'va_bunks', name: 'room.va_bunks', music: 'chamber', theme: 'maker', backdrop: 'chamber', width: 60, height: 23, map: [13, 3, 2, 1],
    solids: [[0, 19, 60, 4], [0, 0, 60, 7], [0, 7, 1, 8], [59, 7, 1, 8]],
    props: [...row('smallbunks', 19, 10, 16, 22, 36, 42, 48), ...row('vests', 13.4, 19, 39), ...row('makerlamp', 19, 28.6)],
    beacon: { x: 5.6, y: 19, spawn: 'beacon' },
    recalls: [{ x: 29, y: 19, talk: 'C9-memory' }],
    pickups: [{ kind: 'item', id: 'bottle.3', x: 45, y: 19, talk: 'C9-bottle-3' }],
    examine: [{ x: 13, y: 19, talk: 'C9-bunks' }, { x: 39, y: 19, talk: 'C9-vests' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'va_hull', spawn: 'right' }, { rect: [59, 15, 1, 4], to: 'gr_stand', spawn: 'left', needs: 'C9-memory' }],
    spawns: { left: [3, 19], beacon: [5.6, 19], right: [56.5, 19] },
  },
];

/** Gente de la Grada. Antes esperan un barco; después, no saben qué esperar. */
const STANDERS: NpcDef[] = [
  { id: 'worker', x: 22, y: 21, talk: 'C9-worker-1', again: 'C9-worker-2', after: [{ when: ['remache.dead'], talk: 'C9-worker-3' }, { when: ['C9-15'], talk: 'C9-worker-4' }] },
  { id: 'yara', x: 33.4, y: 21, talk: 'C9-yara-1', again: 'C9-yara-2', after: [{ when: ['count.drawing.8', 'C9-yara-1'], talk: 'C9-yara-3', once: true }, { when: ['C9-yara-3'], talk: 'C9-yara-4' }, { when: ['C9-15', 'C9-yara-3'], talk: 'C9-yara-5' }], faceLeft: true },
  { id: 'brakk', x: 46, y: 21, talk: 'C9-brakk-1', after: [{ when: ['remache.dead'], talk: 'C9-brakk-2' }], until: 'C9-15', faceLeft: true },
  { id: 'brakk', x: 46, y: 21, talk: 'C9-cannon-1', again: 'C9-cannon-wait', after: [
    { when: ['C9-cannon-1'], talk: 'C9-cannon-2', once: true }, { when: ['C9-cannon-2'], talk: 'C9-cannon-3', once: true }, { when: ['C9-cannon-3'], talk: 'C9-cannon-4', once: true }, { when: ['C9-cannon-4'], talk: 'C9-cannon-5', once: true }, { when: ['C9-cannon-5'], talk: 'C9-cannon-wait' }, { when: ['cannon.all'], talk: 'C9-cannon-end' },
  ], requires: 'C9-15', faceLeft: true },
  { id: 'neighbor', x: 57.6, y: 21, talk: 'C9-crowd-1', after: [{ when: ['C9-15'], talk: 'C9-crowd-3' }] },
  { id: 'traveler', x: 74, y: 21, talk: 'C9-crowd-2', after: [{ when: ['C9-15'], talk: 'C9-crowd-4' }], faceLeft: true },
  { id: 'remache', x: 80, y: 21, talk: 'C9-remache-after', requires: 'C9-15', faceLeft: true },
];

export const STAND_ROOMS: RoomDef[] = [
  {
    // Un pueblo que vive en una tribuna. Tiene un puesto de pescado, guirnaldas y una cuenta regresiva.
    ...STAND, id: 'gr_stand', name: 'room.gr_stand', width: 108, height: 25, map: [15, 3, 4.5, 1],
    solids: [[0, 21, 108, 4], [0, 0, 1, 17], [107, 0, 1, 17]],
    platforms: [[9, 17, 8], [10, 12, 6], [91, 17, 8], [92, 12, 6]],
    props: [...row('bleachers', 21, 13, 95, 69), ...row('countdown/0', 21, 30), ...row('fishstall', 21, 41.4), ...row('longtable/0', 21, 52.6), ...row('door', 21, 36.6, 62, 88), ...row('barrel', 21, 25.4, 84), ...row('crate', 21, 77)],
    lanterns: [[3, 28, 8, 6], [34, 60, 9, 6], [64, 104, 8, 9]],
    npcs: STANDERS,
    beacon: { x: 49.4, y: 21, spawn: 'beacon' },
    pickups: [{ kind: 'item', id: 'drawing.8', x: 95, y: 12, talk: 'C9-drawing' }],
    examine: [{ x: 30, y: 21, talk: 'C9-count', after: [{ when: ['C9-15'], talk: 'C9-count-after' }] }, { x: 41.4, y: 21, talk: 'C9-fish' }],
    exits: [
      { rect: [0, 17, 1, 4], to: 'va_bunks', spawn: 'right' }, { rect: [107, 17, 1, 4], to: 'di_gate', spawn: 'left', requires: 'C9-ines' },
      { rect: [35.6, 18, 2, 3], to: 'gr_mess', spawn: 'door', door: true, requires: 'C9-06' }, { rect: [61, 18, 2, 3], to: 'gr_loft', spawn: 'door', door: true, requires: 'C9-06' }, { rect: [87, 18, 2, 3], to: 'gr_pool', spawn: 'door', door: true, requires: 'C9-06' },
    ],
    spawns: { left: [3, 21], beacon: [49.4, 21], mess: [36.6, 21], loft: [62, 21], pool: [88, 21], right: [104.5, 21] },
  },
  {
    // El comedor de los doscientos.
    ...STAND, id: 'gr_mess', name: 'room.gr_mess', width: 56, height: 23, map: [15.3, 4, 1.6, 1],
    solids: [[0, 19, 56, 4], [0, 0, 56, 7], [0, 7, 1, 12], [55, 7, 1, 12]],
    props: [...row('door', 19, 5), ...row('longtable/0', 19, 15, 26, 48), ...row('longtable/1', 19, 37), ...row('cookpot', 19, 11.4), ...row('bench', 19, 20.6, 31.6, 43)],
    lanterns: [[2, 54, 8, 9]],
    npcs: [{ id: 'neighbor', x: 9.4, y: 19, talk: 'C9-cook-1', after: [{ when: ['C9-ines'], talk: 'C9-cook-2' }, { when: ['C9-15'], talk: 'C9-cook-3' }] }],
    examine: [{ x: 38, y: 19, talk: 'C9-plate', after: [{ when: ['C9-ines'], talk: 'C9-plate-after' }] }],
    exits: [{ rect: [4, 16, 2, 3], to: 'gr_stand', spawn: 'mess', door: true }],
    spawns: { door: [5, 19] },
  },
  {
    // El taller de Marga: el único techo de la Grada con una claraboya a la altura de sus ojos.
    ...STAND, id: 'gr_loft', name: 'room.gr_loft', width: 46, height: 25, map: [17.1, 2, 1.5, 1],
    solids: [[0, 21, 46, 4], [0, 0, 46, 5], [0, 5, 1, 16], [45, 5, 1, 16]],
    platforms: [[34, 13, 6]],
    props: [...row('door', 21, 5, 41), ...row('sewing', 21, 21), ...row('cityflag/0', 21, 27), ...row('cityflag/1', 21, 30), ...row('cityflag/2', 21, 33), ...row('washline', 21, 12), ...row('crate', 21, 37)],
    npcs: [{ id: 'marga', x: 17, y: 21, talk: 'C9-marga-1', again: 'C9-marga-2', after: [{ when: ['kill.captain.8', 'C9-marga-1'], talk: 'C9-marga-3', once: true }, { when: ['C9-marga-3'], talk: 'C9-marga-4' }, { when: ['C9-15'], talk: 'C9-marga-5' }] }],
    examine: [{ x: 30, y: 21, talk: 'C9-flags' }],
    exits: [{ rect: [4, 18, 2, 3], to: 'gr_stand', spawn: 'loft', door: true }, { rect: [40, 18, 2, 3], to: 'di_stack', spawn: 'top', door: true, by: 'up', requires: 'stack.open' }],
    spawns: { door: [5, 21], roof: [41, 21] },
  },
  {
    // La pileta de pruebas. De un lado, el agua; del otro, Nilo.
    ...STAND, id: 'gr_pool', name: 'room.gr_pool', width: 64, height: 26, map: [17.8, 4, 1.6, 1],
    solids: [[0, 19, 64, 7], [0, 0, 64, 5], [0, 5, 1, 14], [63, 5, 1, 14]], carve: [[22, 19, 28, 5]],
    water: [{ x: 22, w: 28, level: 19.8 }],
    props: [...row('door', 19, 5), ...row('toyship', 20.2, 41), ...row('vests', 13.4, 11), ...row('barrel', 19, 58), ...row('noswim', 19, 19.4)],
    npcs: [
      { id: 'nilo', x: 15, y: 19, talk: 'C9-nilo-1', again: 'C9-nilo-2', after: [{ when: ['C9-float', 'C9-nilo-1'], talk: 'C9-nilo-3', once: true }, { when: ['C9-nilo-3'], talk: 'C9-nilo-4' }], until: 'C9-nilo-3' },
      { id: 'nilo', x: 21, y: 19, talk: 'C9-nilo-4', after: [{ when: ['C9-15'], talk: 'C9-nilo-5' }], requires: 'C9-nilo-3' },
    ],
    examine: [{ x: 58, y: 19, talk: 'C9-tub' }],
    exits: [{ rect: [4, 16, 2, 3], to: 'gr_stand', spawn: 'pool', door: true }],
    spawns: { door: [5, 19] },
  },
];
