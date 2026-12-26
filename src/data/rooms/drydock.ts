/** El Dique, capítulo 9.1: cascos que no entran en la pantalla, y palancas que mueven pedazos de barco de un lado a otro. */
import type { PropDef, RoomDef } from '../../core/types';

const DRY = { theme: 'dry', backdrop: 'dry', music: 'dry' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const DRY_ROOMS: RoomDef[] = [
  {
    // La primera grúa: el pedazo que tapa el paso es también el escalón que falta.
    ...DRY, id: 'di_gate', name: 'room.di_gate', width: 78, height: 30, map: [19.5, 3, 3, 1],
    solids: [[0, 24, 78, 6], [0, 0, 1, 20], [77, 0, 1, 20], [42, 0, 2, 20], [15, 13, 6, 1]],
    cranes: [{ id: 'crane.gate', size: [4, 4], spots: [[38, 20], [25, 20]], rail: 7, levers: [[22, 24], [50, 24]] }],
    props: [...row('dropsign', 20, 10), ...row('crate', 24, 6.6), ...row('barrel', 24, 58, 70)],
    enemies: [['riveter', 56, 24], ['captain', 67, 24]],
    pickups: [{ kind: 'core', id: 'core.drydock', x: 17, y: 13 }],
    hints: [{ x: 19, range: 6, text: 'hint.crane', until: 'remache.dead' }],
    examine: [{ x: 10, y: 24, talk: 'C9-dropsign' }],
    exits: [{ rect: [0, 20, 1, 4], to: 'gr_stand', spawn: 'right' }, { rect: [77, 20, 1, 4], to: 'di_crane', spawn: 'left' }],
    spawns: { left: [3, 24], right: [74.5, 24] },
  },
  {
    // Dos cargas y dos placas. La segunda, además, es lo único que hay entre la palanca y la torreta.
    ...DRY, id: 'di_crane', name: 'room.di_crane', width: 104, height: 36, map: [22.5, 3, 4, 1],
    solids: [[0, 30, 104, 6], [0, 0, 1, 26], [103, 0, 1, 26], [46, 0, 2, 26], [88, 0, 2, 26]],
    platforms: [[8, 21, 5], [30, 20, 5], [37, 14, 6], [52, 20, 5], [64, 14, 6], [75, 11, 7]],
    cranes: [
      { id: 'crane.a', size: [6, 2], spots: [[12, 28], [34, 28]], rail: 8, levers: [[24, 30], [52, 30]], plate: { spot: 1, gate: [46, 30] } },
      { id: 'crane.b', size: [4, 4], spots: [[59, 26], [73, 26]], rail: 6, levers: [[55, 30], [94, 30]], plate: { spot: 1, gate: [88, 30] } },
    ],
    turrets: [{ x: 84, floor: 30, direction: -1, ms: 3200 }],
    props: [...row('barrel', 30, 6, 98), ...row('crate', 30, 100)],
    enemies: [['riveter', 40, 30], ['claw', 20, 16], ['riveter', 68, 30]],
    pickups: [{ kind: 'gear', id: 'gear.twocranes', x: 78.4, y: 11 }, { kind: 'item', id: 'drawing.3', x: 40, y: 14, talk: 'C9-drawing' }],
    hints: [{ x: 24, range: 6, text: 'hint.plate', until: 'remache.dead' }],
    exits: [{ rect: [0, 26, 1, 4], to: 'di_gate', spawn: 'right' }, { rect: [103, 26, 1, 4], to: 'di_yard', spawn: 'left' }],
    spawns: { left: [3, 30], right: [100.5, 30] },
  },
  {
    // Contenedores que se hamacan sobre las púas. Quien salta en el momento justo llega al doble de lejos.
    ...DRY, id: 'di_yard', name: 'room.di_yard', width: 124, height: 34, map: [26.5, 3, 4.5, 1],
    solids: [[0, 26, 20, 8], [104, 26, 20, 8], [0, 0, 1, 22], [123, 0, 1, 22], [57, 27, 9, 7], [20, 33, 84, 1]],
    platforms: [[58, 17, 6], [107, 17, 7]],
    spikes: [[20, 32, 37], [66, 32, 38]],
    swings: [
      // Los dos primeros se encuentran a mitad de camino; los otros dos, no: ahí hace falta el envión.
      { x: 29, y: 4, length: 20, degrees: 21, ms: 3600 }, { x: 47, y: 4, length: 20, degrees: 21, ms: 3600, offset: 0.5 },
      { x: 76, y: 4, length: 20, degrees: 21, ms: 3200 }, { x: 94, y: 4, length: 20, degrees: 21, ms: 3200, offset: 0.25 },
    ],
    props: [...row('barrel', 26, 8, 116), ...row('crate', 26, 14)],
    enemies: [['claw', 61, 20], ['riveter', 112, 26]],
    pickups: [{ kind: 'core', id: 'core.containers', x: 61, y: 17 }, { kind: 'gear', id: 'gear.swing', x: 111.4, y: 17 }, { kind: 'item', id: 'bottle.4', x: 61.4, y: 27, talk: 'C9-bottle-4' }],
    hints: [{ x: 16, range: 5, text: 'hint.swing', until: 'remache.dead' }],
    exits: [{ rect: [0, 22, 1, 4], to: 'di_crane', spawn: 'right' }, { rect: [123, 22, 1, 4], to: 'di_tarp', spawn: 'left' }],
    spawns: { left: [3, 26], right: [120.5, 26] },
  },
  {
    // Debajo de una lona del largo de una calle hay un aljibe. Eso dice el cartel.
    ...DRY, id: 'di_tarp', name: 'room.di_tarp', width: 100, height: 30, map: [31, 3, 3.5, 1],
    solids: [[0, 24, 100, 6], [0, 0, 1, 20], [99, 0, 1, 20], [82, 0, 2, 20], [50, 12, 12, 1]],
    platforms: [[44, 18, 5], [64, 17, 5]],
    bulkheads: [{ id: 'bulk.slip', column: 82, floor: 24 }],
    props: [...row('cannontarp/0', 24, 30), ...row('dropsign', 19, 18), ...row('door', 24, 66), ...row('door', 12, 56), ...row('barrel', 24, 13), ...row('crate', 24, 92)],
    beacon: { x: 8, y: 24, spawn: 'beacon' },
    enemies: [['captain', 56, 24]],
    pickups: [{ kind: 'item', id: 'drawing.4', x: 60, y: 12, talk: 'C9-drawing' }],
    hints: [{ x: 72, range: 7, text: 'hint.bulkhead', until: 'bulk.slip', needs: 'can.sprint' }],
    examine: [{ x: 24, y: 24, talk: 'C9-tarp' }],
    exits: [
      { rect: [0, 20, 1, 4], to: 'di_yard', spawn: 'right' }, { rect: [99, 20, 1, 4], to: 'di_slip', spawn: 'left', needs: 'can.sprint' },
      { rect: [65, 21, 2, 3], to: 'so_door', spawn: 'lift', door: true, by: 'down', requires: 'C9-08' }, { rect: [55, 9, 2, 3], to: 'di_stack', spawn: 'door', door: true, by: 'up' },
    ],
    spawns: { left: [3, 24], beacon: [8, 24], lift: [66, 24], stack: [56, 12], right: [96.5, 24] },
  },
  {
    // La torre de carga. La grúa también sirve de ascensor.
    ...DRY, id: 'di_stack', name: 'room.di_stack', width: 52, height: 60, map: [32.2, 0.5, 2, 2.5],
    solids: [[0, 56, 52, 4], [0, 0, 1, 56], [51, 0, 1, 56], [0, 0, 52, 2], [1, 40, 9, 1], [42, 30, 9, 1], [1, 21, 8, 1], [40, 14, 11, 2]],
    platforms: [[20, 47, 6], [30, 38, 5], [14, 31, 6], [22, 22, 5], [30, 16, 5]],
    cranes: [{ id: 'crane.stack', size: [6, 2], spots: [[12, 54], [31, 26]], rail: 5, levers: [[23, 56], [46, 30]] }],
    props: [...row('door', 56, 6), ...row('door', 14, 47), ...row('barrel', 56, 44), ...row('crate', 56, 40, 42.6), ...row('chalkmark', 53, 34)],
    enemies: [['claw', 34, 46], ['riveter', 47, 30], ['bat', 14, 26]],
    pickups: [{ kind: 'relic', id: 'relic.29', x: 4, y: 21 }, { kind: 'item', id: 'stroke.1', x: 5, y: 40, talk: 'C9-stroke' }],
    exits: [{ rect: [5, 53, 2, 3], to: 'di_tarp', spawn: 'stack', door: true, by: 'down' }, { rect: [46, 11, 2, 3], to: 'gr_loft', spawn: 'roof', door: true, by: 'down' }],
    spawns: { door: [6, 56], top: [47, 14] },
  },
  {
    // La rampa de pruebas: nada de lo que hay acá aguanta a alguien parado.
    ...DRY, id: 'di_slip', name: 'room.di_slip', width: 104, height: 28, map: [34.5, 3, 4, 1],
    solids: [[0, 20, 16, 8], [37, 20, 10, 8], [68, 20, 36, 8], [0, 0, 1, 16], [103, 0, 1, 16], [16, 26, 21, 2], [47, 26, 21, 2], [80, 0, 2, 16]],
    platforms: [[52, 12, 6]],
    rotten: [[16, 20, 21]],
    water: [{ x: 16, w: 21, level: 23 }, { x: 47, w: 21, level: 20.9 }],
    rings: [[44, 11]],
    bulkheads: [{ id: 'bulk.slip2', column: 80, floor: 20 }],
    props: [...row('barrel', 20, 5, 96), ...row('crate', 20, 98.6)],
    enemies: [['plated', 90, 20]],
    pickups: [{ kind: 'core', id: 'core.slip', x: 55, y: 12 }, { kind: 'core', id: 'core.slipdeep', x: 60, y: 26 }],
    hints: [{ x: 9, range: 6, text: 'hint.sprint', until: 'bulk.slip2', needs: 'can.sprint' }, { x: 42, range: 5, text: 'hint.skim', until: 'bulk.slip2', needs: 'can.sprint' }],
    exits: [{ rect: [0, 16, 1, 4], to: 'di_tarp', spawn: 'right' }, { rect: [103, 16, 1, 4], to: 'cu_quay', spawn: 'left' }],
    spawns: { left: [3, 20], right: [100.5, 20] },
  },
];
