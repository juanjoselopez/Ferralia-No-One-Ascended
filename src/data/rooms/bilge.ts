/** La Sentina y el Entrepuente, capítulo 10.1: lo más bajo de El Saldo, y la gente que vive a cuenta. */
import type { PropDef, RoomDef } from '../../core/types';

const BILGE = { theme: 'bilge', backdrop: 'bilge', music: 'bilge' } as const;
const TWEEN = { theme: 'tween', backdrop: 'tween', music: 'tween' } as const;

/** Entre los botes y el fin del capítulo, el Entrepuente está vacío. */
const ABOARD = [['C10-aboard', 'ch10.done']] as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const BILGE_ROOMS: RoomDef[] = [
  {
    // La celda. No queda nada, salvo lo que le pusieron.
    ...BILGE, id: 'bi_cell', name: 'room.bi_cell', width: 48, height: 23, map: [1, 6, 2, 1],
    solids: [[0, 19, 48, 4], [0, 0, 1, 19], [47, 0, 1, 15], [1, 0, 46, 8], [17, 8, 2, 7]],
    grates: [{ id: 'grate.cell', column: 17, floor: 19, tug: [23, 16] }],
    props: [...row('cot', 19, 5), ...row('bucket', 19, 14), ...row('irondoor/0', 19, 34)],
    enemies: [],
    hints: [{ x: 11, range: 7, text: 'hint.tug', until: 'grate.cell' }],
    examine: [{ x: 34, y: 19, talk: 'C10-inesdoor' }],
    exits: [{ rect: [47, 15, 1, 4], to: 'bi_row', spawn: 'left' }],
    spawns: { start: [9, 19], right: [44.5, 19] },
  },
  {
    // Una fila de celdas. Enseña a mover bultos: el escalón que falta está del otro lado.
    ...BILGE, id: 'bi_row', name: 'room.bi_row', width: 104, height: 24, map: [3, 6, 3, 1],
    solids: [[0, 20, 104, 4], [0, 0, 1, 16], [103, 0, 1, 16], [0, 0, 104, 3], [36, 14, 12, 6], [70, 3, 2, 13]],
    parcels: [[24, 20], [84, 20]],
    grates: [{ id: 'grate.row', column: 70, floor: 20, tug: [78, 16] }],
    platforms: [[92, 14, 6]],
    props: [...row('irondoor/1', 20, 9, 56), ...row('bucket', 20, 28), ...row('cot', 20, 62), ...row('barrel', 14, 42), ...row('chalkmark', 17, 30)],
    enemies: [['marker', 58, 20], ['marker', 90, 20]],
    pickups: [{ kind: 'core', id: 'core.row', x: 95, y: 14 }, { kind: 'item', id: 'token.pail', x: 100, y: 20, talk: 'C10-pail' }],
    hints: [{ x: 31, range: 6, text: 'hint.parcel', until: 'water.dead' }],
    exits: [{ rect: [0, 16, 1, 4], to: 'bi_cell', spawn: 'right' }, { rect: [103, 16, 1, 4], to: 'bi_sump', spawn: 'left' }],
    spawns: { left: [3, 20], right: [100.5, 20] },
  },
  {
    // Agua negra. Borra la tiza del guantelete, y con él se alcanza la rueda.
    ...BILGE, id: 'bi_sump', name: 'room.bi_sump', width: 100, height: 34, map: [6, 6, 3, 1],
    solids: [[0, 18, 18, 16], [84, 12, 16, 22], [18, 31, 66, 3], [0, 0, 1, 14], [99, 0, 1, 8], [0, 0, 100, 2]],
    platforms: [[46, 19, 8], [47, 6, 6], [66, 8, 5]],
    water: [{ x: 18, w: 66, level: 22, other: 13, wheels: [[50, 10]], foulUntil: 'C10-water-end' }],
    props: [...row('barrel', 18, 6), ...row('chalkmark', 15, 12), ...row('crate', 12, 90)],
    enemies: [['lamprey', 32, 28], ['lamprey', 70, 28]],
    pickups: [{ kind: 'gear', id: 'gear.blackwater', x: 50, y: 6 }, { kind: 'item', id: 'late.2', x: 68, y: 8, talk: 'C10-late' }],
    hints: [{ x: 14, range: 4, rows: [8, 18], text: 'hint.wash', until: 'C10-wash' }, { x: 50, range: 7, rows: [6, 19], text: 'hint.wheelshot', until: 'water.dead' }],
    exits: [{ rect: [0, 14, 1, 4], to: 'bi_row', spawn: 'right' }, { rect: [99, 8, 1, 4], to: 'bi_tanks', spawn: 'left' }],
    spawns: { left: [3, 18], right: [96.5, 12] },
  },
  {
    // Al lado del agua limpia, y sin poder tocarla. Los bultos bajan de a uno.
    ...BILGE, id: 'bi_tanks', name: 'room.bi_tanks', width: 56, height: 58, map: [9, 4, 2, 3],
    solids: [[0, 54, 56, 4], [0, 0, 1, 50], [55, 0, 1, 12], [55, 16, 1, 42], [0, 0, 56, 2], [1, 45, 16, 1], [34, 37, 21, 1], [1, 28, 18, 1], [30, 16, 26, 1], [40, 2, 2, 10]],
    platforms: [[20, 51, 5], [25, 48, 5], [20, 45, 5], [22, 42, 5], [27, 39, 5], [28, 34, 5], [21, 31, 5], [21, 25, 5], [25, 22, 4], [27, 19, 4], [14, 17, 5], [8, 13, 5], [15, 9, 5]],
    grates: [{ id: 'grate.tanks', column: 40, floor: 16, tug: [47, 13] }],
    props: [...row('barrel', 54, 46), ...row('crate', 54, 40), ...row('glasswall', 28, 10), ...row('bucket', 37, 51)],
    enemies: [['marker', 12, 45], ['taker', 42, 37], ['marker', 10, 28]],
    pickups: [{ kind: 'gear', id: 'gear.tanks', x: 17.4, y: 9 }, { kind: 'relic', id: 'relic.31', x: 3.6, y: 45 }],
    examine: [{ x: 14, y: 28, talk: 'C10-glass' }],
    exits: [{ rect: [0, 50, 1, 4], to: 'bi_sump', spawn: 'right' }, { rect: [55, 12, 1, 4], to: 'bi_shelf', spawn: 'left' }],
    spawns: { left: [3, 54], right: [52.5, 16] },
  },
  {
    // El primer estante: lo que le sacaron de los pies y de la mano.
    ...BILGE, id: 'bi_shelf', name: 'room.bi_shelf', width: 48, height: 23, map: [11, 4, 1.6, 1],
    solids: [[0, 19, 48, 4], [0, 0, 1, 15], [47, 0, 1, 15], [0, 0, 48, 5]],
    props: [...row('shelf/1', 19, 11), ...row('shelf/2', 19, 38), ...row('chalkmark', 15, 4)],
    beacon: { x: 32, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'bi_tanks', spawn: 'right' }, { rect: [47, 15, 1, 4], to: 'bi_tank', spawn: 'left', requires: 'C10-shelf-1' }],
    spawns: { left: [3, 19], beacon: [32, 19], right: [44.5, 19] },
  },
  {
    // El tanque. Toda el agua que faltaba, y un solo dueño.
    ...BILGE, id: 'bi_tank', name: 'room.bi_tank', width: 40, height: 23, map: [12.6, 4, 1.4, 1], autosave: true,
    solids: [[8, 20, 24, 3], [0, 12, 8, 11], [32, 12, 8, 11], [0, 0, 1, 8], [39, 0, 1, 8], [0, 0, 40, 2]],
    platforms: [[13, 9, 4], [23, 9, 4]],
    water: [{ x: 8, w: 24, level: 13, other: 20.6 }],
    exits: [{ rect: [0, 8, 1, 4], to: 'bi_shelf', spawn: 'right' }, { rect: [39, 8, 1, 4], to: 'en_door', spawn: 'left', requires: 'C10-water-end' }],
    spawns: { left: [3, 12], right: [36.5, 12] },
  },
];

export const TWEEN_ROOMS: RoomDef[] = [
  {
    // Una escotilla que del otro lado tiene cortina.
    ...TWEEN, id: 'en_door', name: 'room.en_door', width: 44, height: 23, map: [14, 4, 1.2, 1],
    solids: [[0, 19, 44, 4], [0, 0, 1, 15], [43, 0, 1, 15], [0, 0, 44, 4]],
    props: [...row('lantern10', 9, 16, 34), ...row('hammock/1', 15, 12), ...row('barrel', 19, 38)],
    exits: [{ rect: [0, 15, 1, 4], to: 'bi_tank', spawn: 'right' }, { rect: [43, 15, 1, 4], to: 'en_hall', spawn: 'left' }],
    spawns: { left: [3, 19], right: [40.5, 19] },
  },
  {
    // Cuarenta y una hamacas. El piso de arriba es del que ronca.
    ...TWEEN, id: 'en_hall', name: 'room.en_hall', width: 104, height: 27, map: [15.2, 4, 2.6, 1],
    solids: [[0, 23, 104, 4], [0, 0, 1, 19], [103, 0, 1, 19], [0, 0, 104, 3], [30, 13, 22, 1], [66, 13, 24, 1]],
    platforms: [[24, 18, 5], [54, 18, 5], [92, 18, 5]],
    props: [
      ...row('hammock/0', 18, 14, 74), ...row('hammock/1', 18, 34, 84), ...row('hammock/2', 18, 44), ...row('hammock/2', 9, 36, 72), ...row('hammock/0', 9, 46), ...row('hammock/1', 9, 82),
      ...row('lantern10', 7, 28, 60, 98), ...row('namestrings', 21, 54), ...row('clothesline', 23, 86), ...row('barrel', 23, 6), ...row('longtable/1', 23, 66), ...row('hatchplate', 23, 78), ...row('ladder', 13, 41), ...row('ladder', 9, 41),
    ],
    beacon: { x: 24, y: 23, spawn: 'beacon' },
    pickups: [{ kind: 'core', id: 'core.tween', x: 86, y: 13 }],
    npcs: [
      { id: 'ofelia', x: 50, y: 23, talk: 'C10-ofelia-1', again: 'C10-ofelia-2', requires: 'C10-08', away: ABOARD, faceLeft: true, after: [{ when: ['C10-ofelia-1', 'grain.dead'], talk: 'C10-ofelia-3', once: true }, { when: ['C10-ofelia-1', 'air.dead'], talk: 'C10-ofelia-4' }] },
      { id: 'girl', x: 57, y: 23, talk: 'C10-girl-1', again: 'C10-girl-2', requires: 'C10-08', away: ABOARD, after: [
        { when: ['count.wonder.1'], talk: 'C10-girl-3', once: true }, { when: ['count.wonder.2'], talk: 'C10-girl-4', once: true }, { when: ['C10-girl-1', 'count.wonder.3'], talk: 'C10-girl-5', once: true }, { when: ['C10-girl-5'], talk: 'C10-girl-6' },
      ] },
    ],
    exits: [
      { rect: [0, 19, 1, 4], to: 'en_door', spawn: 'right' }, { rect: [103, 19, 1, 4], to: 'st_gate', spawn: 'left', requires: 'C10-count' },
      { rect: [77, 20, 2, 3], to: 'en_galley', spawn: 'left', door: true, by: 'down', requires: 'C10-08' }, { rect: [40, 10, 2, 3], to: 'dk_hatch', spawn: 'hold', door: true, by: 'up', requires: 'hold.open' },
    ],
    spawns: { left: [3, 23], beacon: [24, 23], after: [70, 23], galley: [78, 23], top: [41, 13], right: [100.5, 23] },
  },
  {
    // La cocina, que también es taller. Aquí todo sirve para dos cosas.
    ...TWEEN, id: 'en_galley', name: 'room.en_galley', width: 52, height: 23, map: [16.2, 5, 1.6, 1],
    solids: [[0, 19, 52, 4], [0, 0, 1, 19], [51, 0, 1, 19], [0, 0, 52, 4], [40, 13, 11, 1]],
    platforms: [[33, 16, 5]],
    props: [...row('cookpot', 19, 18), ...row('workbench', 19, 36), ...row('lantern10', 9, 12, 28, 44), ...row('sacks', 19, 24), ...row('barrel', 13, 48), ...row('door', 19, 4)],
    npcs: [
      { id: 'baltasar', x: 14, y: 19, talk: 'C10-baltasar-1', again: 'C10-baltasar-2', away: ABOARD, after: [{ when: ['C10-baltasar-1', 'item.oldhat'], talk: 'C10-baltasar-3', once: true }, { when: ['C10-baltasar-3'], talk: 'C10-baltasar-4' }] },
      { id: 'nemesio', x: 39, y: 19, talk: 'C10-nemesio-1', again: 'C10-nemesio-2', away: ABOARD, faceLeft: true, after: [{ when: ['C10-nemesio-1', 'count.pick.3'], talk: 'C10-nemesio-3', once: true }, { when: ['C10-nemesio-3'], talk: 'C10-nemesio-4' }] },
    ],
    // Lo que cerró Nemesio lo abre Nemesio.
    pickups: [{ kind: 'gear', id: 'gear.lockbox', x: 45, y: 13, needs: 'C10-nemesio-3' }],
    exits: [{ rect: [3, 16, 2, 3], to: 'en_hall', spawn: 'galley', door: true, by: 'up' }],
    spawns: { left: [4, 19] },
  },
];
