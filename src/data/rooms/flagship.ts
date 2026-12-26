/** La Capitana, capítulo 9.2: amanece, suena una banda y el barco que todo el pueblo espera ya está bajando. */
import type { PropDef, RoomDef } from '../../core/types';

const FLAG = { theme: 'flag', backdrop: 'flag', music: 'flag' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const FLAG_ROOMS: RoomDef[] = [
  {
    // Por los andamios, del lado que no se ve desde la tribuna.
    ...FLAG, id: 'al_ramp', name: 'room.al_ramp', width: 112, height: 42, map: [18, 1.5, 4, 1.5],
    solids: [[0, 36, 34, 6], [34, 40, 44, 2], [78, 26, 34, 16], [0, 0, 1, 32], [111, 0, 1, 22], [53, 31, 6, 1]],
    platforms: [[26, 30, 5], [16, 25, 6], [60, 25, 6]],
    spikes: [[34, 39, 44]],
    swings: [{ x: 41, y: 8, length: 25, degrees: 21, ms: 3600 }, { x: 68, y: 5, length: 24, degrees: 20, ms: 3400 }],
    turrets: [{ x: 90, floor: 26, direction: -1, ms: 3200 }],
    props: [...row('brassband', 36, 12), ...row('cargo/0', 36, 20), ...row('cargo/1', 26, 100), ...row('cargo/0', 26, 104)],
    beacon: { x: 7, y: 36, spawn: 'beacon' },
    enemies: [['captain', 28, 36], ['claw', 56, 21], ['captain', 98, 26]],
    exits: [{ rect: [0, 32, 1, 4], to: 'cu_deck', spawn: 'right' }, { rect: [111, 22, 1, 4], to: 'al_hold', spawn: 'left' }],
    spawns: { left: [3, 36], beacon: [7, 36], right: [108.5, 26] },
  },
  {
    // La bodega: recta, larga y llena de cosas que no deberían estar en un barco de agua.
    ...FLAG, id: 'al_hold', name: 'room.al_hold', theme: 'hull', backdrop: 'hull', width: 116, height: 30, map: [22, 1.5, 4, 1],
    solids: [[0, 22, 30, 8], [51, 22, 65, 8], [30, 28, 21, 2], [0, 0, 116, 4], [0, 4, 1, 14], [115, 4, 1, 14], [66, 4, 2, 14], [92, 4, 2, 14]],
    rotten: [[30, 22, 21]],
    liquids: [[30, 25, 21, 3]],
    bulkheads: [{ id: 'bulk.hold1', column: 66, floor: 22 }, { id: 'bulk.hold2', column: 92, floor: 22 }],
    props: [...row('cargo/0', 22, 8, 72), ...row('cargo/1', 22, 11, 100), ...row('maingun', 22, 82), ...row('lamp/on', 22, 20, 60, 106)],
    enemies: [['plated', 56, 22], ['captain', 102, 22]],
    exits: [{ rect: [0, 18, 1, 4], to: 'al_ramp', spawn: 'right' }, { rect: [115, 18, 1, 4], to: 'al_tower', spawn: 'left' }],
    spawns: { left: [3, 22], right: [112.5, 22] },
  },
  {
    // Por dentro del puente de mando.
    ...FLAG, id: 'al_tower', name: 'room.al_tower', theme: 'hull', backdrop: 'hull', width: 52, height: 56, map: [26, 0, 1.8, 2.5],
    solids: [[0, 50, 52, 6], [0, 0, 1, 46], [51, 0, 1, 8], [51, 12, 1, 38], [0, 0, 52, 2], [38, 12, 13, 2], [1, 37, 10, 1], [41, 27, 10, 1]],
    platforms: [[14, 45, 6], [25, 41, 6], [15, 36, 6], [26, 32, 6], [16, 27, 6], [26, 23, 6], [15, 18, 6], [24, 14, 6], [32, 12, 5]],
    turrets: [{ x: 5, floor: 37, direction: 1, ms: 3600 }, { x: 47, floor: 27, direction: -1, ms: 3600, offset: 0.5 }],
    props: [...row('cargo/0', 50, 40), ...row('lamp/on', 50, 12), ...row('lamp/on', 12, 46)],
    enemies: [['claw', 28, 10], ['riveter', 44, 27], ['plated', 34, 50]],
    exits: [{ rect: [0, 46, 1, 4], to: 'al_hold', spawn: 'right' }, { rect: [51, 8, 1, 4], to: 'al_bridge', spawn: 'left' }],
    spawns: { left: [3, 50], right: [48.5, 12] },
  },
  {
    // El camarote de Harrow. En la pared, lo único que no es una medalla.
    ...FLAG, id: 'al_bridge', name: 'room.al_bridge', width: 58, height: 23, map: [27.8, 0, 2, 1],
    solids: [[0, 19, 58, 4], [0, 0, 58, 6], [0, 6, 1, 9], [57, 6, 1, 9]],
    props: [...row('captainbed', 19, 14), ...row('helm/0', 19, 46), ...row('brotherphoto', 13, 25), ...row('bossdesk', 19, 32), ...row('cityflag/0', 19, 37), ...row('cityflag/1', 19, 39), ...row('cityflag/2', 19, 41), ...row('cityflag/3', 19, 43)],
    beacon: { x: 7, y: 19, spawn: 'beacon' },
    examine: [{ x: 25, y: 19, talk: 'C9-photo' }, { x: 32, y: 19, talk: 'C9-order' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'al_tower', spawn: 'right' }, { rect: [57, 15, 1, 4], to: 'al_deck', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [7, 19], right: [54.5, 19] },
  },
  {
    // Cubierta: primero quieta, después cuesta abajo.
    ...FLAG, id: 'al_deck', name: 'room.al_deck', width: 40, height: 23, map: [29.8, 0, 1.6, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[8, 13, 5], [27, 13, 5]],
    exits: [{ rect: [0, 15, 1, 4], to: 'al_bridge', spawn: 'right' }],
    spawns: { left: [3, 19] },
  },
  {
    // Ya flota.
    ...FLAG, id: 'al_sea', name: 'room.al_deck', backdrop: 'afloat', width: 40, height: 23, map: [0, 0, 0, 0], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19]],
    platforms: [[12, 13, 5]],
    props: [...row('cargo/0', 19, 6), { frame: 'prop/deckgun', x: 36.6, y: 19, flip: true }],
    exits: [],
    spawns: { left: [6, 19] },
  },
  {
    // Una mesa, dos sillas, una lámpara.
    ...FLAG, id: 'ask_room', name: 'room.ask', theme: 'sluice', backdrop: 'grid', music: 'none', width: 40, height: 23, map: [0, 0, 0, 0], ambient: 0x8888a0, cutscene: true,
    solids: [[0, 19, 40, 4], [0, 0, 40, 5], [0, 0, 8, 19], [32, 0, 8, 19]],
    props: [...row('asktable', 19, 20), ...row('irondoor/0', 19, 29)],
    exits: [], spawns: { start: [5, 2] },
  },
  {
    // Un pasillo, del otro lado de esa puerta.
    ...FLAG, id: 'ask_hall', name: 'room.ask', theme: 'sluice', backdrop: 'grid', music: 'none', width: 40, height: 23, map: [0, 0, 0, 0], ambient: 0x7878a0, cutscene: true,
    solids: [[0, 19, 40, 4], [0, 0, 40, 5], [0, 0, 4, 19], [36, 0, 4, 19]],
    props: [...row('irondoor/1', 19, 24), ...row('bench', 19, 14)],
    exits: [], spawns: { start: [2, 2] },
  },
];
