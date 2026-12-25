/** La Veta, capítulo 6.2: la Quebrantadora muele la montaña desde adentro, y nadie oye nada más. */
import type { PropDef, RoomDef } from '../../core/types';

const VEIN = { theme: 'vein', backdrop: 'vein', music: 'vein' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const VEIN_ROOMS: RoomDef[] = [
  {
    ...VEIN, id: 'ba_lift', name: 'room.ba_lift', width: 70, height: 26, map: [1, 4, 2.5, 1],
    solids: [[0, 19, 70, 7], [0, 0, 70, 4], [0, 4, 1, 11], [69, 4, 1, 11], [54, 4, 1, 11]],
    loose: [[24, 4, 16]],
    props: [...row('crusher', 19, 34), ...row('oreheap', 19, 22, 47), ...row('feltlamp', 19, 60).map((prop) => ({ ...prop, frame: 'prop/lamp/on' })), ...row('hand/3', 17, 62)],
    marks: [{ id: 'mark.lift', column: 54, floor: 19 }],
    pickups: [{ kind: 'item', id: 'sign.4', x: 62, y: 19 }],
    hints: [{ x: 49, range: 5, text: 'hint.seismic', until: 'mark.lift' }],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'tu_core', spawn: 'right' }, { rect: [69, 15, 1, 4], to: 'ba_belt', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [11, 19], right: [66.5, 19] },
  },
  {
    // Cintas que arrastran hacia las muelas.
    ...VEIN, id: 'ba_belt', name: 'room.ba_belt', width: 120, height: 28, map: [3.5, 4, 4, 1],
    solids: [[0, 22, 120, 6], [0, 0, 120, 5], [0, 5, 1, 13], [119, 5, 1, 13], [58, 12, 14, 1], [92, 5, 1, 13]], carve: [[46, 22, 8, 6], [76, 22, 10, 6]],
    spikes: [[46, 27, 8], [76, 27, 10]],
    belts: [[16, 22, 28, 78], [54, 22, 20, -90], [94, 22, 16, 84]],
    presses: [[24, 22, 12, 2600, 0], [36, 22, 12, 2600, 1300], [64, 22, 14, 2400, 600], [104, 22, 12, 2400, 0]],
    platforms: [[52, 17, 4]],
    loose: [[78, 5, 6]],
    marks: [{ id: 'mark.belt', column: 92, floor: 22 }],
    props: [...row('oreheap', 22, 9, 114), ...row('crusher', 22, 88).map((prop) => ({ ...prop, alpha: 0.4 }))],
    enemies: [['prospector', 72, 22], ['golem', 112, 22], ['bat', 50, 12]],
    pickups: [{ kind: 'gear', id: 'gear.belt', x: 68, y: 12 }],
    exits: [{ rect: [0, 18, 1, 4], to: 'ba_lift', spawn: 'right' }, { rect: [119, 18, 1, 4], to: 'ba_veins', spawn: 'bottom' }],
    spawns: { left: [3, 22], right: [116.5, 22] },
  },
  {
    // Subida entre filones. La onda de las Cargas pasa por detrás de los muros.
    ...VEIN, id: 'ba_veins', name: 'room.ba_veins', width: 50, height: 62, map: [7.5, 2, 2, 3],
    solids: [[0, 58, 50, 4], [0, 0, 50, 4], [0, 4, 1, 50], [49, 4, 1, 6], [49, 14, 1, 48], [12, 47, 37, 2], [1, 36, 34, 2], [15, 25, 34, 2], [1, 14, 14, 2], [26, 14, 23, 2], [26, 38, 1, 5], [20, 16, 1, 5]],
    marks: [{ id: 'mark.veins1', column: 26, floor: 47 }, { id: 'mark.veins2', column: 20, floor: 25 }],
    platforms: [[4, 53, 5], [5, 49, 4], [39, 42, 5], [40, 38, 4], [6, 31, 5], [6, 27, 4], [16, 19, 4], [22, 17, 4]],
    loose: [[30, 27, 12], [4, 16, 10]],
    props: [...row('oreheap', 58, 40, 20), ...row('oreheap', 36, 12), ...row('oreheap', 14, 42)],
    enemies: [['golem', 32, 58], ['prospector', 36, 47], ['golem', 14, 36], ['prospector', 38, 25], ['dangler', 34, 6.8]],
    pickups: [{ kind: 'gear', id: 'gear.veins', x: 46, y: 25 }],
    exits: [{ rect: [0, 54, 1, 4], to: 'ba_belt', spawn: 'right' }, { rect: [49, 10, 1, 4], to: 'ba_hang', spawn: 'left' }],
    spawns: { bottom: [3, 58], top: [46.5, 14] },
  },
  {
    // La cabina de Basalto cuelga de cuatro cables. Se llega por las cadenas.
    ...VEIN, id: 'ba_hang', name: 'room.ba_hang', width: 108, height: 32, map: [9.5, 2, 3.5, 1],
    solids: [[0, 20, 16, 12], [92, 20, 16, 12], [0, 0, 1, 16], [107, 0, 1, 16], [0, 0, 108, 4], [16, 30, 76, 2], [38, 20, 8, 1], [66, 18, 8, 1]],
    spikes: [[16, 29, 76]],
    rings: [[21, 11], [32, 11], [51, 11], [60, 11], [79, 10], [88, 11]],
    loose: [[38, 4, 8], [66, 4, 8]],
    platforms: [[55, 23, 4]],
    props: [...row('oreheap', 20, 8), ...row('quarrycrane', 20, 98)],
    enemies: [['prospector', 43, 20], ['bat', 57, 14], ['golem', 70, 18]],
    beacon: { x: 11, y: 20, spawn: 'beacon' },
    exits: [{ rect: [0, 16, 1, 4], to: 'ba_veins', spawn: 'top' }, { rect: [107, 16, 1, 4], to: 'ba_office', spawn: 'left' }],
    spawns: { left: [3, 20], beacon: [11, 20], right: [104.5, 20] },
  },
  {
    ...VEIN, id: 'ba_office', name: 'room.ba_office', width: 40, height: 23, map: [13, 2, 1.5, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 40, 4], [0, 4, 1, 11], [39, 4, 1, 11]],
    platforms: [[4, 14, 6], [30, 14, 6], [17, 12, 6]],
    loose: [[2, 4, 36]],
    props: [...row('bossdesk', 19, 8), ...row('crusher', 19, 20).map((prop) => ({ ...prop, alpha: 0.35 }))],
    exits: [{ rect: [0, 15, 1, 4], to: 'ba_hang', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'ba_beam', spawn: 'left', requires: 'basalto.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    // Una viga, un gato hidráulico y alguien que no quiso salir.
    ...VEIN, id: 'ba_beam', name: 'room.ba_beam', width: 60, height: 23, map: [14.5, 2, 2, 1], music: 'none',
    solids: [[0, 19, 60, 4], [0, 0, 60, 6], [0, 6, 1, 9], [59, 6, 1, 13]],
    props: [...row('oreheap', 19, 8, 54), ...row('timberframe', 19, 18)],
    exits: [{ rect: [0, 15, 1, 4], to: 'ba_office', spawn: 'right' }],
    spawns: { left: [3, 19] },
  },
  {
    // Cuesta arriba, con la montaña detrás.
    ...VEIN, id: 'ba_run', name: 'room.ba_run', theme: 'shaft', backdrop: 'shaft', music: 'chase', width: 240, height: 40, autosave: true, map: [0, 0, 0, 0],
    solids: [
      [0, 32, 34, 8], [34, 30, 22, 10], [56, 28, 18, 12], [82, 28, 20, 12], [102, 25, 26, 15], [136, 25, 16, 15], [152, 22, 24, 18], [176, 19, 22, 21], [206, 19, 34, 21],
      [0, 0, 1, 40], [239, 0, 1, 40], [0, 0, 240, 6], [44, 6, 4, 19], [112, 6, 4, 14], [160, 6, 4, 11], [188, 6, 3, 8], [66, 6, 1, 18], [168, 6, 1, 12],
    ],
    platforms: [[76, 27, 4], [130, 24, 4], [200, 18, 4]],
    hardrocks: [{ id: 'hard.run1', column: 66, floor: 28 }, { id: 'hard.run2', column: 168, floor: 22 }],
    loose: [[24, 6, 6]],
    props: [...row('timberframe', 32, 14), ...row('timberframe', 25, 122), ...row('timberframe', 19, 184, 214, 228), ...row('cart', 28, 92), ...row('oreheap', 25, 142)],
    hints: [{ x: 60, range: 6, text: 'hint.hammer', until: 'hard.run1' }],
    exits: [], spawns: { left: [8, 32] },
  },
];
