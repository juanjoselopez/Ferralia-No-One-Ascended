/** Secaderos y Casa Cardo, capítulo 4.2: humo, viento, y la mansión de quien colecciona lo que ya no existe. */
import type { PropDef, RoomDef, TileRect } from '../../core/types';

const KILN = { theme: 'kiln', backdrop: 'kiln', music: 'kiln' } as const;
const MANOR = { theme: 'manor', backdrop: 'manor', music: 'manor' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const hall = (w: number, h: number, floor: number, roof: number): TileRect[] => [[0, floor, w, h - floor], [0, 0, w, roof], [0, roof, 1, floor - 4 - roof], [w - 1, roof, 1, floor - 4 - roof]];
/** Lámpara de techo: la argolla queda abajo. */
const lamp = (x: number, y: number): PropDef => ({ frame: 'prop/chandelier', x, y: y + 0.9 });

export const KILN_ROOMS: RoomDef[] = [
  {
    ...KILN, id: 'k_gate', name: 'room.k_gate', width: 72, height: 23, map: [23, 5, 2.5, 1],
    solids: hall(72, 23, 19, 5),
    smoke: [[34, 5, 22, 14]],
    props: [...row('kiln', 19, 22, 60), ...row('rack', 19, 11, 44), ...row('logpile', 19, 32), ...row('oillamp', 6.9, 16, 48), ...row('fern', 19, 4)],
    enemies: [['soot', 50, 15]],
    hints: [{ x: 30, range: 5, text: 'hint.smoke' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'b_heart', spawn: 'right' }, { rect: [71, 15, 1, 4], to: 'k_smoke', spawn: 'left' }],
    spawns: { left: [3, 19], right: [68.5, 19] },
  },
  {
    // El humo se abre por unos segundos: hay que cruzar mientras dura.
    ...KILN, id: 'k_smoke', name: 'room.k_smoke', width: 118, height: 26, map: [25.5, 5, 4, 1],
    solids: [...hall(118, 26, 22, 4), [30, 18, 10, 4], [64, 14, 10, 8]],
    carve: [[46, 22, 12, 4], [80, 22, 14, 4]],
    spikes: [[46, 25, 12], [80, 25, 14]],
    platforms: [[50, 18, 4], [58, 18, 4], [85, 18, 4]],
    smoke: [[16, 4, 26, 18], [46, 4, 26, 18], [78, 4, 22, 21]],
    blades: [{ path: [[53, 8], [53, 21]], speed: 90 }],
    props: [...row('kiln', 22, 12, 72.6, 108), ...row('kiln', 18, 35), ...row('rack', 22, 24), ...row('rack', 14, 69), ...row('oillamp', 5.9, 8, 44, 76, 102)],
    enemies: [['soot', 34, 12], ['soot', 68, 9], ['feller', 104, 22], ['soot', 88, 12]],
    pickups: [{ kind: 'item', id: 'plank.3', x: 37, y: 18 }],
    exits: [{ rect: [0, 18, 1, 4], to: 'k_gate', spawn: 'right' }, { rect: [117, 18, 1, 4], to: 'k_racks', spawn: 'left' }],
    spawns: { left: [3, 22], right: [114.5, 22] },
  },
  {
    // Bandejas colgadas sobre las brasas: el soplido las lleva hasta la otra orilla.
    ...KILN, id: 'k_racks', name: 'room.k_racks', width: 116, height: 30, map: [29.5, 5, 4, 1],
    solids: [[0, 19, 16, 11], [100, 19, 16, 11], [0, 0, 116, 4], [0, 4, 1, 11], [115, 4, 1, 11], [48, 19, 14, 11], [0, 29, 116, 1], [52, 9, 6, 1]],
    spikes: [[16, 28, 32], [62, 28, 38]],
    drafts: [[60, 19, 8]],
    hangers: [{ x: 21, y: 19, push: 22, ms: 3600 }, { x: 67, y: 19, push: 14, ms: 3400 }, { x: 95, y: 17, push: -8, ms: 3600 }],
    props: [...row('kiln', 19, 8, 108), ...row('rack', 19, 55), ...row('oillamp', 5.9, 24, 40, 70, 92)],
    enemies: [['pruner', 36, 9], ['soot', 58, 12], ['pruner', 82, 9]],
    pickups: [{ kind: 'gear', id: 'gear.racks', x: 55, y: 9 }],
    hints: [{ x: 13, range: 5, text: 'hint.hanger' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'k_smoke', spawn: 'right' }, { rect: [115, 15, 1, 4], to: 'k_fans', spawn: 'bottom' }],
    spawns: { left: [3, 19], right: [112.5, 19] },
  },
  {
    // Las aspas detenidas cierran el paso. El aire caliente sube a quien planea.
    ...KILN, id: 'k_fans', name: 'room.k_fans', width: 46, height: 66, map: [33.5, 2, 1.5, 4],
    solids: [[0, 60, 46, 6], [0, 0, 1, 56], [45, 12, 1, 54], [45, 0, 1, 8], [0, 0, 46, 2], [26, 45, 10, 2], [41, 45, 4, 2], [26, 47, 1, 9], [1, 31, 7, 2], [12, 31, 8, 2], [20, 22, 1, 5], [26, 20, 19, 2], [30, 12, 16, 2]],
    platforms: [[1, 17, 5]],
    turbines: [{ id: 'fans.low', x: 14, y: 54, gate: [26, 60] }, { id: 'fans.high', x: 13, y: 26, gate: [20, 31] }],
    drafts: [[38, 60, 42], [10, 49, 29], [23, 31, 17]],
    props: [...row('kiln', 60, 38), ...row('rack', 45, 30), ...row('rack', 31, 5), ...row('oillamp', 48.9, 34), ...row('oillamp', 34.9, 8), ...row('oillamp', 23.9, 38)],
    enemies: [['soot', 34, 38], ['pruner', 12, 20], ['soot', 38, 15]],
    pickups: [{ kind: 'gear', id: 'gear.fans', x: 3, y: 17 }],
    hints: [{ x: 14, range: 8, rows: [48, 62], text: 'hint.fan', until: 'fans.low' }],
    exits: [{ rect: [0, 56, 1, 4], to: 'k_racks', spawn: 'right' }, { rect: [45, 8, 1, 4], to: 'k_ash', spawn: 'left' }],
    spawns: { bottom: [3, 60], top: [42.5, 12] },
  },
  {
    ...KILN, id: 'k_ash', name: 'room.k_ash', width: 60, height: 23, map: [35, 2, 2, 1],
    solids: hall(60, 23, 19, 5),
    props: [...row('kiln', 19, 24), ...row('ledgerdesk', 19, 38), ...row('chalkmark', 15, 41), ...row('oillamp', 6.9, 18, 34, 48), ...row('rack', 19, 52)],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'k_fans', spawn: 'top' }, { rect: [59, 15, 1, 4], to: 'k_roof', spawn: 'left' }],
    spawns: { left: [3, 19], right: [56.5, 19], beacon: [11, 19] },
  },
  {
    // Desde la azotea se ven los techos de Nudo.
    ...KILN, id: 'k_roof', name: 'room.k_roof', backdrop: 'stumps', width: 40, height: 23, autosave: true, map: [37, 2, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[6, 15, 6], [17, 12, 6], [28, 15, 6]],
    props: [...row('stack', 19, 20), ...row('chalkmark', 17.4, 20)],
    exits: [{ rect: [0, 15, 1, 4], to: 'k_ash', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'v_hall', spawn: 'left', requires: 'ines2.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];

export const MANOR_ROOMS: RoomDef[] = [
  {
    ...MANOR, id: 'v_hall', name: 'room.v_hall', width: 68, height: 24, map: [38.5, 2, 3, 1],
    solids: [...hall(68, 24, 19, 2), [40, 11, 28, 2]],
    rings: [[24, 8], [34, 6]],
    props: [lamp(24, 8), lamp(34, 6), ...row('bookcase', 19, 14, 48), ...row('armchair', 19, 20, 56), ...row('ledgerdesk', 19, 30), ...row('bookcase', 11, 50, 60)],
    enemies: [['pruner', 28, 5], ['feller', 46, 19]],
    exits: [{ rect: [0, 15, 1, 4], to: 'k_roof', spawn: 'right' }, { rect: [67, 15, 1, 4], to: 'v_gallery', spawn: 'left' }],
    pickups: [{ kind: 'item', id: 'card.4', x: 63, y: 11 }],
    spawns: { left: [3, 19], right: [64.5, 19] },
  },
  {
    // Vitrinas con lo último de cada especie. Arriba a la derecha, una soga que solo corta el Disco.
    ...MANOR, id: 'v_gallery', name: 'room.v_gallery', width: 114, height: 28, map: [41.5, 2, 3.5, 1],
    solids: [[0, 19, 114, 9], [0, 0, 114, 2], [0, 2, 1, 13], [113, 2, 1, 13], [50, 9, 9, 2], [97, 9, 16, 2], [103, 2, 1, 3]],
    carve: [[26, 19, 18, 9], [66, 19, 24, 9]],
    spikes: [[26, 27, 18], [66, 27, 24]],
    rings: [[31, 8], [39, 8], [72, 8], [80, 7], [86, 9], [93, 6]],
    ropes: [{ id: 'gallery.rope', x: 101, y: 6, gate: [103, 9] }],
    props: [lamp(31, 8), lamp(39, 8), lamp(72, 8), lamp(80, 7), lamp(86, 9), lamp(93, 6), ...row('bookcase', 19, 9, 18, 50, 60, 96), ...row('armchair', 19, 55, 108), ...row('bookcase', 9, 54.5)],
    enemies: [['pruner', 36, 4], ['bramble', 60, 19], ['pruner', 78, 4]],
    pickups: [{ kind: 'item', id: 'item.tone', x: 51.5, y: 9, talk: 'C4-gallery' }, { kind: 'gear', id: 'gear.panels', x: 109, y: 9 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'v_hall', spawn: 'right' }, { rect: [113, 15, 1, 4], to: 'v_stairs', spawn: 'bottom' }],
    spawns: { left: [3, 19], right: [110.5, 19] },
  },
  {
    // La escalera se cayó. Quedan las lámparas.
    ...MANOR, id: 'v_stairs', name: 'room.v_stairs', width: 46, height: 66, map: [45, 0, 1.5, 3],
    solids: [[0, 60, 46, 6], [0, 0, 1, 56], [45, 12, 1, 54], [45, 0, 1, 8], [0, 0, 46, 2], [34, 46, 11, 2], [1, 32, 11, 2], [34, 21, 11, 2], [34, 12, 12, 2], [1, 13, 7, 1]],
    rings: [[14, 49], [24, 40], [20, 32], [24, 25], [18, 17], [25, 9]],
    // Los bordes se atraviesan desde abajo: quien sale volando de una lámpara no se golpea la cabeza.
    platforms: [[4, 54, 6], [29, 46, 5], [12, 32, 4], [29, 21, 5], [29, 12, 5]],
    props: [lamp(14, 49), lamp(24, 40), lamp(20, 32), lamp(24, 25), lamp(18, 17), lamp(25, 9), ...row('bookcase', 60, 32), ...row('armchair', 46, 41), ...row('bookcase', 32, 6), ...row('armchair', 21, 40)],
    enemies: [['pruner', 20, 36], ['pruner', 22, 13], ['bramble', 38, 46], ['bramble', 8, 32]],
    pickups: [{ kind: 'gear', id: 'gear.stairs', x: 4, y: 13 }],
    exits: [{ rect: [0, 56, 1, 4], to: 'v_gallery', spawn: 'right' }, { rect: [45, 8, 1, 4], to: 'v_orangery', spawn: 'left' }],
    spawns: { bottom: [3, 60], top: [42.5, 12] },
  },
  {
    ...MANOR, id: 'v_orangery', name: 'room.v_orangery', width: 74, height: 23, map: [46.5, 0, 3, 1],
    solids: hall(74, 23, 19, 3),
    props: [...row('potsprout', 19, 24, 27, 30, 33, 48, 51, 54, 57), ...row('jars', 14, 28, 52), ...row('ledgerdesk', 19, 41), ...row('armchair', 19, 64), ...row('fern', 19, 18)],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    pickups: [{ kind: 'relic', id: 'relic.15', x: 68, y: 19 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'v_stairs', spawn: 'top' }, { rect: [73, 15, 1, 4], to: 'v_dome', spawn: 'left' }],
    spawns: { left: [3, 19], right: [70.5, 19], beacon: [11, 19] },
  },
  {
    // El último árbol, bajo vidrio, en el centro de la arena.
    ...MANOR, id: 'v_dome', name: 'room.v_dome', backdrop: 'stumps', width: 40, height: 23, autosave: true, map: [49.5, 0, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    rings: [[8, 9], [32, 9]],
    props: [lamp(8, 9), lamp(32, 9)],
    exits: [{ rect: [0, 15, 1, 4], to: 'v_orangery', spawn: 'right' }],
    spawns: { left: [3, 19] },
  },
  {
    // Río abajo sobre un tronco, con la avalancha detrás.
    ...MANOR, id: 'm_run', name: 'room.m_run', theme: 'timber', backdrop: 'stumps', music: 'chase', width: 250, height: 26, autosave: true, map: [0, 0, 0, 0],
    solids: [[0, 19, 14, 7], [236, 19, 14, 7], [0, 25, 250, 1], [0, 0, 1, 19], [249, 0, 1, 19], [104, 9, 3, 10], [150, 12, 3, 7], [196, 8, 3, 11]],
    water: [{ x: 14, w: 222, level: 20, flow: 70 }],
    rings: [[100, 5], [192, 4]],
    hints: [{ x: 96, range: 8, text: 'hint.hook2' }, { x: 188, range: 8, text: 'hint.hook2' }],
    // Bajas, se saltan; altas, se pasa por debajo; las que van y vienen piden esperar.
    blades: [
      { path: [[46, 18.4], [46, 17.6]], speed: 40 }, { path: [[66, 18.4], [66, 17.6]], speed: 40 }, { path: [[84, 9], [84, 18]], speed: 110 }, { path: [[126, 18.4], [126, 17.6]], speed: 40 },
      { path: [[138, 12], [138, 14.6]], speed: 60 }, { path: [[170, 18.4], [170, 17.6]], speed: 40 }, { path: [[180, 10], [180, 18]], speed: 120 }, { path: [[212, 18.4], [212, 17.6]], speed: 40 }, { path: [[222, 18.4], [222, 17.6]], speed: 40 },
    ],
    props: [
      ...row('logpile', 19, 5), ...row('logpile', 19, 246), ...row('oillamp', 8, 105.5), ...row('ribbon/0', 9, 105.5), ...row('ribbon/0', 12, 151.5), ...row('ribbon/0', 8, 197.5),
      ...['stump/0', 'stump/1'].flatMap((frame, i) => row(frame, 21.4, 28 + i * 14, 74 + i * 18, 116 + i * 16, 160 + i * 26, 206 + i * 22)).map((prop) => ({ ...prop, alpha: 0.5 })),
    ],
    exits: [], spawns: { left: [10, 19] },
  },
];
