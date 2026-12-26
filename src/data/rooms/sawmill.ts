/** Aserradero Caída Verde, capítulo 4.1: cintas que arrastran, sierras que no miran y contrapesos. */
import type { PropDef, RoomDef, TileRect } from '../../core/types';

const MILL = { theme: 'timber', backdrop: 'mill', music: 'mill' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
/** Galpón cerrado: suelo, techo y paredes con vanos de cuatro baldosas en las puntas. */
const hall = (w: number, h: number, floor: number, roof: number): TileRect[] => [[0, floor, w, h - floor], [0, 0, w, roof], [0, roof, 1, floor - 4 - roof], [w - 1, roof, 1, floor - 4 - roof]];

export const MILL_ROOMS: RoomDef[] = [
  {
    ...MILL, id: 'm_gate', name: 'room.m_gate', backdrop: 'stumps', width: 66, height: 23, map: [26, 4, 2.5, 1],
    solids: [[0, 19, 66, 4], [0, 0, 1, 15], [65, 0, 1, 15], [44, 0, 22, 9]],
    carve: [[48, 3, 4, 6], [52, 3, 5, 4]],
    nets: [{ id: 'net.gate', strip: [48, 8, 4] }],
    pickups: [{ kind: 'gear', id: 'gear.millgate', x: 55, y: 7 }],
    props: [...row('logpile', 19, 14, 24), ...row('sign', 19, 6), ...row('sawbench', 19, 36), ...row('oillamp', 10.9, 46, 58), ...row('stump/1', 19, 19), ...row('crate', 19, 42)],
    enemies: [['saw', 50, 9]],
    exits: [{ rect: [0, 15, 1, 4], to: 'n_square', spawn: 'right' }, { rect: [65, 15, 1, 4], to: 'm_belts', spawn: 'left' }],
    spawns: { left: [3, 19], right: [62.5, 19] },
  },
  {
    // Cada cinta corre distinto; las sierras marcan cuándo pasar.
    ...MILL, id: 'm_belts', name: 'room.m_belts', width: 118, height: 27, map: [28.5, 4, 4, 1],
    solids: [[0, 22, 12, 5], [106, 22, 12, 5], [0, 26, 118, 1], [0, 0, 118, 4], [0, 4, 1, 14], [117, 4, 1, 14], [17, 20, 20, 2], [43, 18, 18, 2], [68, 20, 20, 2], [93, 18, 8, 2]],
    spikes: [[12, 25, 94]],
    platforms: [[28, 12, 5]],
    belts: [[17, 20, 20, 72], [43, 18, 18, -84], [68, 20, 20, 96]],
    blades: [{ path: [[40, 12], [40, 22]], speed: 80 }, { path: [[64.5, 10], [64.5, 22]], speed: 96 }, { path: [[74, 19], [82, 19]], speed: 60 }, { path: [[90.5, 12], [90.5, 22]], speed: 105 }],
    props: [...row('logpile', 22, 5), ...row('oillamp', 5.9, 22, 52, 78), ...row('crate', 22, 112), ...row('sawbench', 18, 97)],
    enemies: [['feller', 54, 18], ['bat', 34, 7], ['bat', 80, 8]],
    pickups: [{ kind: 'item', id: 'helmet.1', x: 30.5, y: 12 }],
    hints: [{ x: 14, range: 5, text: 'hint.belt' }, { x: 38, range: 3, text: 'hint.saw' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'm_gate', spawn: 'right' }, { rect: [117, 18, 1, 4], to: 'm_weights', spawn: 'bottom' }],
    spawns: { left: [3, 22], right: [114.5, 22] },
  },
  {
    // Subir a una plataforma hace subir a la otra.
    ...MILL, id: 'm_weights', name: 'room.m_weights', width: 46, height: 64, map: [32.5, 2, 1.5, 3],
    solids: [[0, 58, 46, 6], [0, 0, 1, 54], [45, 12, 1, 52], [45, 0, 1, 8], [0, 0, 46, 2], [27, 45, 18, 2], [1, 33, 17, 2], [27, 22, 18, 2], [31, 12, 15, 2]],
    weights: [{ a: [9, 51], b: [20, 51], travel: 6 }, { a: [36, 39], b: [23, 39], travel: 6 }, { a: [10, 27], b: [21, 27], travel: 6 }],
    platforms: [[22, 16, 5], [1, 18, 6]],
    blades: [{ path: [[4, 43], [24, 43]], speed: 110 }, { path: [[20, 31], [42, 31]], speed: 120 }],
    props: [...row('logpile', 58, 34), ...row('sawbench', 45, 40), ...row('rack', 33, 6), ...row('crate', 22, 42), ...row('oillamp', 48.9, 30), ...row('oillamp', 25.9, 30), ...row('oillamp', 36.9, 14)],
    enemies: [['feller', 36, 45], ['logworm', 8, 33], ['feller', 36, 22]],
    pickups: [{ kind: 'gear', id: 'gear.weights', x: 3.5, y: 18 }, { kind: 'item', id: 'helmet.2', x: 4, y: 33 }],
    hints: [{ x: 14, range: 9, text: 'hint.weight' }],
    exits: [{ rect: [0, 54, 1, 4], to: 'm_belts', spawn: 'right' }, { rect: [45, 8, 1, 4], to: 'm_rails', spawn: 'left' }],
    spawns: { bottom: [3, 58], top: [42.5, 12] },
  },
  {
    // La Rodada pasa bajo la mesa de corte.
    ...MILL, id: 'm_rails', name: 'room.m_rails', width: 116, height: 24, map: [34, 2, 4, 1],
    solids: [...hall(116, 24, 19, 4), [48, 4, 14, 14], [80, 12, 16, 2]],
    carve: [[20, 19, 8, 4], [98, 19, 8, 4]],
    spikes: [[20, 22, 8], [98, 22, 8]],
    blades: [{ path: [[10, 18.4], [18, 18.4]], speed: 74 }, { path: [[31, 17], [36, 10], [41, 17], [46, 10]], speed: 118 }, { path: [[65, 18], [65, 7], [76, 7], [76, 18]], speed: 125 }, { path: [[79, 14.6], [97, 14.6]], speed: 100 }],
    props: [...row('sawbench', 19, 70), ...row('logpile', 19, 88), ...row('oillamp', 5.9, 14, 38, 72, 104), ...row('rack', 19, 110)],
    enemies: [['logworm', 42, 19], ['feller', 92, 19], ['saw', 86, 12]],
    pickups: [{ kind: 'item', id: 'plank.2', x: 88, y: 12 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'm_weights', spawn: 'top' }, { rect: [115, 15, 1, 4], to: 'm_office', spawn: 'left' }],
    spawns: { left: [3, 19], right: [112.5, 19] },
  },
  {
    ...MILL, id: 'm_office', name: 'room.m_office', music: 'knot', width: 54, height: 23, map: [38, 2, 2, 1],
    solids: hall(54, 23, 19, 5),
    props: [...row('ledgerdesk', 19, 27), ...row('bookcase', 19, 36), ...row('rack', 19, 44), ...row('oillamp', 6.9, 18, 30, 42), ...row('bench', 19, 18), ...row('crate', 19, 49)],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'm_rails', spawn: 'right' }, { rect: [53, 15, 1, 4], to: 'm_drop', spawn: 'bottom' }],
    spawns: { left: [3, 19], right: [50.5, 19], beacon: [11, 19] },
  },
  {
    // La caída de troncos: todo lo aprendido, hacia arriba.
    ...MILL, id: 'm_drop', name: 'room.m_drop', width: 48, height: 66, map: [40, 0, 1.5, 3],
    solids: [[0, 60, 48, 6], [0, 0, 1, 56], [47, 12, 1, 54], [47, 0, 1, 8], [0, 0, 48, 2], [15, 50, 32, 2], [1, 40, 32, 2], [15, 31, 32, 2], [1, 21, 32, 2], [17, 12, 31, 2]],
    platforms: [[3, 55, 6], [38, 45, 6], [3, 36, 6], [38, 26, 6], [4, 16, 6]],
    belts: [[16, 50, 22, -70], [10, 40, 20, 80], [18, 31, 20, -86]],
    logs: [{ x: 44, y: 7, direction: -1, ms: 4400, turns: 4 }],
    blades: [{ path: [[10, 24.4], [28, 24.4]], speed: 100 }],
    weights: [],
    props: [...row('logpile', 60, 30), ...row('sawbench', 21, 26), ...row('oillamp', 53.9, 28), ...row('oillamp', 34.9, 24), ...row('oillamp', 15.9, 34)],
    enemies: [['saw', 24, 40], ['feller', 32, 21], ['feller', 30, 12]],
    pickups: [{ kind: 'item', id: 'helmet.3', x: 3, y: 21 }],
    exits: [{ rect: [0, 56, 1, 4], to: 'm_office', spawn: 'right' }, { rect: [47, 8, 1, 4], to: 'm_deck', spawn: 'left' }],
    spawns: { bottom: [3, 60], top: [44.5, 12] },
  },
  {
    // Tres plataformas colgadas entre dos bordes firmes. Para salir hay que columpiarse.
    ...MILL, id: 'm_deck', name: 'room.m_deck', width: 40, height: 28, autosave: true, map: [41.5, 0, 1.5, 1],
    solids: [[0, 19, 6, 9], [34, 19, 6, 9], [0, 0, 1, 15], [39, 8, 1, 11]],
    platforms: [[33, 8, 6]],
    rings: [[28, 8]],
    props: row('ribbon/1', 8, 37),
    exits: [{ rect: [0, 15, 1, 4], to: 'm_drop', spawn: 'top' }, { rect: [39, 4, 1, 4], to: 'b_edge', spawn: 'left', requires: 'hackett.dead' }],
    spawns: { left: [3, 19], right: [36.5, 8] },
  },
];
