/** El camino de los postes, capítulo 10: un farol por cada quien vuelve tarde, y alguien que los va apagando. */
import type { PropDef, RoomDef } from '../../core/types';

const ROAD = { theme: 'posts', backdrop: 'posts', music: 'posts' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const POST_ROOMS: RoomDef[] = [
  {
    // Se sale de la Linterna por una escotilla. El pueblo queda del otro lado de la loma.
    ...ROAD, id: 'po_first', name: 'room.po_first', width: 96, height: 23, map: [4.5, 3, 1.4, 1],
    solids: [[0, 19, 96, 4], [0, 0, 1, 19], [34, 17, 26, 2], [40, 15, 14, 2]],
    props: [...row('signpost', 19, 9), ...row('heap/1', 19, 70), ...row('hatchplate', 19, 4), ...row('chalkmark', 17, 86)],
    enemies: [['bat', 50, 9]],
    examine: [{ x: 9, y: 19, talk: 'C10-signpost' }],
    exits: [{ rect: [3, 16, 2, 3], to: 'lantern', spawn: 'road', door: true, by: 'down' }, { rect: [95, 15, 1, 4], to: 'po_slope', spawn: 'left' }],
    spawns: { left: [4, 19], right: [92.5, 19] },
  },
  {
    // La cuesta. Los faroles de atrás se apagan: nadie los tocó.
    ...ROAD, id: 'po_slope', name: 'room.po_slope', width: 96, height: 32, map: [5.9, 3, 1.1, 1],
    solids: [[0, 28, 96, 4], [18, 25, 78, 3], [34, 22, 62, 3], [52, 19, 44, 3], [70, 16, 26, 3], [0, 0, 1, 24], [95, 0, 1, 12]],
    platforms: [[8, 23, 5], [26, 17, 5], [38, 13, 5], [30, 9, 6]],
    props: [...row('heap/2', 28, 6), ...row('chalkmark', 20, 48), ...row('chalkmark', 14, 80)],
    enemies: [['marker', 62, 19], ['marker', 84, 16]],
    pickups: [{ kind: 'core', id: 'core.posts', x: 33, y: 9 }],
    exits: [{ rect: [0, 24, 1, 4], to: 'po_first', spawn: 'right' }, { rect: [95, 12, 1, 4], to: 'po_bridge', spawn: 'left' }],
    spawns: { left: [3, 28], right: [92.5, 16] },
  },
  {
    // Un puente de tablas sobre un arroyo seco. Después de aquí, el pueblo; antes, nadie oye nada.
    ...ROAD, id: 'po_bridge', name: 'room.po_bridge', width: 84, height: 30, map: [7, 3, 1, 1],
    solids: [[0, 19, 24, 11], [60, 19, 24, 11], [24, 27, 36, 3], [0, 0, 1, 15], [83, 0, 1, 15], [24, 23, 5, 4], [55, 23, 5, 4]],
    platforms: [[24, 19, 36]],
    props: [...row('footbridge', 19.8, 25.5, 28.5, 31.5, 34.5, 37.5, 40.5, 43.5, 46.5, 49.5, 52.5, 55.5, 58.5), ...row('heap/0', 27, 42), ...row('chalkmark', 17, 70)],
    enemies: [['rat', 34, 27], ['rat', 46, 27]],
    pickups: [{ kind: 'item', id: 'late.1', x: 50, y: 27, talk: 'C10-late' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'po_slope', spawn: 'right' }, { rect: [83, 15, 1, 4], to: 'po_last', spawn: 'left' }],
    spawns: { left: [3, 19], right: [80.5, 19] },
  },
  {
    // Cinco faroles y una campana que no se ve.
    ...ROAD, id: 'po_last', name: 'room.po_last', width: 40, height: 23, map: [8, 3, 1, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[8, 14, 5], [27, 14, 5]],
    examine: [{ x: 20, y: 19, talk: 'C10-lastpost' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'po_bridge', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'plaza', spawn: 'road', requires: 'C10-taken' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
