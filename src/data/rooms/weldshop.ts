/** Las Naves de soldadura, capítulo 9.1: cortinas, chispas y gente que solo ve lo que tiene adelante de la máscara. */
import type { PropDef, RoomDef } from '../../core/types';

const WELD = { theme: 'weld', backdrop: 'weld', music: 'weld' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const WELD_ROOMS: RoomDef[] = [
  {
    // Detrás de cada cortina hay una sombra que suelda. Ninguna sabe qué hay detrás de la siguiente.
    ...WELD, id: 'so_door', name: 'room.so_door', width: 84, height: 28, map: [1, 3, 3.5, 1],
    solids: [[0, 22, 84, 6], [0, 0, 84, 4], [0, 4, 1, 18], [83, 4, 1, 14], [36, 12, 14, 1]],
    platforms: [[29, 17, 5], [54, 16, 5]],
    props: [...row('door', 22, 6), ...row('weldcurtain/0', 22, 17, 45, 73), ...row('rivetpile', 22, 25, 61), ...row('chalkmark', 19, 56)],
    enemies: [['riveter', 34, 22], ['riveter', 62, 22]],
    pickups: [{ kind: 'item', id: 'stroke.2', x: 43, y: 12, talk: 'C9-stroke' }],
    examine: [{ x: 17, y: 22, talk: 'C9-curtain' }],
    exits: [{ rect: [5, 19, 2, 3], to: 'di_tarp', spawn: 'lift', door: true, by: 'up' }, { rect: [83, 18, 1, 4], to: 'so_fans', spawn: 'left' }],
    spawns: { lift: [6, 22], right: [80.5, 22] },
  },
  {
    // Ventiladores que se llevan el humo, y a quien pese poco. Tres remaches encima resuelven eso.
    ...WELD, id: 'so_fans', name: 'room.so_fans', width: 100, height: 30, map: [4.5, 3, 4, 1],
    solids: [[0, 24, 100, 6], [0, 0, 100, 4], [0, 4, 1, 16], [99, 4, 1, 16], [40, 13, 16, 1]],
    platforms: [[22, 18, 6], [32, 13, 5], [60, 17, 6], [72, 12, 7]],
    gale: -124,
    props: [...row('weldcurtain/0', 24, 9, 64), ...row('extractor', 9, 84, 92), ...row('rivetpile', 24, 28, 78)],
    enemies: [['riveter', 30, 24], ['riveter', 50, 24], ['plated', 74, 24], ['riveter', 88, 24]],
    pickups: [{ kind: 'gear', id: 'gear.extractors', x: 53, y: 13 }, { kind: 'item', id: 'drawing.5', x: 76, y: 12, talk: 'C9-drawing' }],
    hints: [{ x: 14, range: 7, text: 'hint.ballast', until: 'remache.dead' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'so_door', spawn: 'right' }, { rect: [99, 20, 1, 4], to: 'so_plates', spawn: 'left' }],
    spawns: { left: [3, 24], right: [96.5, 24] },
  },
  {
    // El techo cuelga de tirantes. Se puede elegir qué se cae y dónde.
    ...WELD, id: 'so_plates', name: 'room.so_plates', width: 108, height: 32, map: [8.5, 3, 4, 1],
    solids: [[0, 24, 36, 8], [54, 24, 54, 8], [36, 30, 18, 2], [0, 0, 108, 3], [0, 3, 1, 17], [107, 3, 1, 17]],
    platforms: [[86, 12, 7]],
    spikes: [[36, 29, 18]],
    struts: [{ id: 'strut.bridge', x: 33, floor: 24, slab: [33, 13, 21], drop: 24 }, { x: 64, floor: 24, slab: [60, 12, 9], drop: 24 }, { id: 'strut.step', x: 80, floor: 24, slab: [78, 9, 6], drop: 18 }],
    props: [...row('weldcurtain/0', 24, 12, 98), ...row('rivetpile', 24, 22, 74), ...row('barrel', 24, 92)],
    enemies: [['riveter', 26, 24], ['plated', 65, 24], ['claw', 94, 14]],
    pickups: [{ kind: 'core', id: 'core.plates', x: 89, y: 12 }],
    hints: [{ x: 28, range: 6, text: 'hint.hanging', until: 'strut.bridge' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'so_fans', spawn: 'right' }, { rect: [107, 20, 1, 4], to: 'so_tower', spawn: 'left' }],
    spawns: { left: [3, 24], right: [104.5, 24] },
  },
  {
    // Andamios. Por aquí suben las chapas; por aquí bajan los que se cansan.
    ...WELD, id: 'so_tower', name: 'room.so_tower', width: 56, height: 54, map: [12.5, 1, 2, 3],
    solids: [[0, 48, 56, 6], [0, 0, 1, 44], [55, 0, 1, 8], [55, 12, 1, 36], [0, 0, 56, 2], [40, 12, 15, 2], [1, 34, 9, 1], [46, 28, 9, 1]],
    platforms: [[14, 43, 6], [25, 38, 6], [36, 33, 6], [24, 28, 8], [10, 23, 6], [20, 18, 6], [31, 14, 6], [3, 18, 5]],
    turrets: [{ x: 50, floor: 28, direction: -1, ms: 3800 }],
    props: [...row('weldcurtain/0', 48, 22, 44), ...row('rivetpile', 48, 34)],
    beacon: { x: 47, y: 12, spawn: 'beacon' },
    enemies: [['riveter', 5, 34], ['claw', 26, 10], ['plated', 38, 48]],
    pickups: [{ kind: 'gear', id: 'gear.scaffold', x: 5, y: 18 }],
    exits: [{ rect: [0, 44, 1, 4], to: 'so_plates', spawn: 'right' }, { rect: [55, 8, 1, 4], to: 'so_remache', spawn: 'left' }],
    spawns: { left: [3, 48], beacon: [47, 12], right: [52.5, 12] },
  },
  {
    // La nave grande. Abajo trabajan doscientos; arriba, un pelícano con un soplete.
    ...WELD, id: 'so_remache', name: 'room.so_remache', width: 40, height: 23, map: [14.5, 1, 2, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 40, 3], [0, 3, 1, 12], [39, 3, 1, 16]],
    props: [...row('hullstrut', 11, 5, 12.4, 20, 27.6, 35), ...row('rivetpile', 19, 6, 34)],
    exits: [{ rect: [0, 15, 1, 4], to: 'so_tower', spawn: 'right' }],
    spawns: { left: [3, 19] },
  },
];
