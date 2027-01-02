/**
 * El Subsuelo, bioma del capítulo 1. Se recorre de este a oeste: desde el Abismo
 * hasta quedar justo debajo del Pozo seco, donde se abre un atajo a la plaza.
 * Las salas que construyeron los Hacedores y el campamento están en station.ts.
 */
import type { LaterTalk, PropDef, RoomDef, TileRect } from '../../core/types';
import { STATION_ROOMS } from './station';
import { MIRI_LETTERS } from './woods';

const BASE = { theme: 'sewer', backdrop: 'sewer', music: 'sewer' } as const;

/** Arena de una pantalla con salida a ambos lados; las compuertas las pone la pelea. */
const ARENA = {
  ...BASE, width: 40, height: 23, autosave: true,
  solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19], [0, 0, 40, 5]] as TileRect[],
  carve: [[0, 15, 1, 4], [39, 15, 1, 4]] as TileRect[],
  spawns: { left: [3, 19], right: [36.5, 19] } as RoomDef['spawns'],
} as const;

/** Pip recibe el correo donde esté. */
export const PIP_MAIL: readonly LaterTalk[] = [{ when: ['C11-08'], talk: 'C11-pip', once: true }, { when: ['count.letter.3', 'C1-03'], talk: 'C1-pip-letters', once: true }, { when: ['C1-pip-letters'], talk: 'C1-pip-2' },
  { when: ['C2-inn'], talk: 'C2-pip-bread-1', once: true }, { when: ['C2-bread-3'], talk: 'C2-pip-bread-4', once: true },
  { when: ['C3-01'], talk: 'C3-pip-1', once: true }, { when: ['C3-ramona-nela'], talk: 'C3-pip-2', once: true }, { when: ['C4-end', 'C4-pico-1'], talk: 'C4-pip', once: true },
  { when: ['C5-nela'], talk: 'C5-pip-1', once: true }, { when: ['C6-vera-nela'], talk: 'C6-pip-1', once: true },
  { when: ['C7-01'], talk: 'C7-pip-1', once: true }, { when: ['item.order', 'C7-pip-1'], talk: 'C7-pip-2', once: true },
  { when: ['ch10.done', 'count.late.6'], talk: 'C10-pip-mail', once: true }];

const pipes = (...at: [x: number, y: number][]): PropDef[] => at.map(([x, y]) => ({ frame: 'prop/pipe/v', x, y, alpha: 0.7 }));
const mains = (...at: [x: number, y: number][]): PropDef[] => at.map(([x, y]) => ({ frame: 'prop/pipe/h', x, y, alpha: 0.8 }));

const TUNNELS: RoomDef[] = [
  {
    // Bajada con dos pisos. A la izquierda, un conducto que pide Agarre de muro.
    ...BASE, id: 'u_gate', name: 'room.u_gate', width: 40, height: 50, map: [41.5, 2, 2.5, 2],
    solids: [[0, 0, 40, 3], [0, 0, 2, 50], [38, 0, 2, 50], [0, 46, 40, 4], [26, 8, 12, 2], [2, 20, 22, 2], [16, 29, 22, 2], [5, 8, 2, 9]],
    carve: [[0, 42, 2, 4]],
    platforms: [[20, 11, 4], [16, 14, 5], [11, 17, 5], [25, 23, 5], [30, 26, 5], [10, 31, 4], [4, 34, 4], [9, 37, 5], [4, 40, 5], [10, 43, 5]],
    props: [
      { frame: 'prop/ladder', x: 34, y: 8 }, { frame: 'prop/hatch', x: 34, y: 3.9 }, ...pipes([14, 14], [30, 20], [35, 46], [22, 38]), ...mains([30, 13], [9, 27], [30, 36]),
      { frame: 'prop/valve', x: 21, y: 44 }, { frame: 'prop/barrel', x: 33, y: 46 }, { frame: 'prop/heap/2', x: 27, y: 46 },
    ],
    enemies: [['blob', 9, 20], ['crawler', 21, 24.4], ['blob', 31, 29], ['blob', 26, 46]],
    pickups: [{ kind: 'gear', id: 'gear.gate', x: 6, y: 8 }],
    hints: [{ x: 34, range: 4, rows: [3, 14], text: 'hint.drop' }],
    exits: [{ rect: [33, 5, 2, 3], to: 'abyss', spawn: 'hatch', door: true, by: 'up' }, { rect: [0, 42, 1, 4], to: 'u_canal', spawn: 'right' }],
    spawns: { top: [34, 8], left: [3, 46] },
  },
  {
    ...BASE, id: 'u_canal', name: 'room.u_canal', width: 110, height: 23, map: [37.5, 4, 4, 1],
    solids: [[0, 19, 110, 4], [0, 0, 110, 6], [0, 6, 1, 13], [109, 6, 1, 13], [68, 6, 1, 9]],
    carve: [[0, 15, 1, 4], [109, 15, 1, 4], [76, 19, 9, 4], [50, 19, 12, 4], [26, 19, 11, 4], [64, 1, 4, 5], [58, 1, 6, 3]],
    liquids: [[76, 19, 9, 4], [50, 19, 12, 4], [26, 19, 11, 4]],
    rinses: true,
    platforms: [[54, 16, 4], [30, 17, 3]],
    props: [
      ...mains([102, 11], [90, 9], [44, 10], [18, 9]), ...pipes([97, 13], [73, 13], [40, 13], [8, 13]),
      { frame: 'prop/drain', x: 92, y: 17 }, { frame: 'prop/drain', x: 45, y: 17 }, { frame: 'prop/barrel', x: 87, y: 19 }, { frame: 'prop/heap/2', x: 20, y: 19 },
      { frame: 'prop/plank', x: 39, y: 19 }, { frame: 'prop/crate', x: 65, y: 19 },
    ],
    enemies: [['blob', 96, 19], ['crawler', 80.5, 8.6], ['blob', 70, 19], ['meter', 64, 19], ['crawler', 44, 8.6], ['blob', 41, 19], ['meter', 15, 19], ['crawler', 21, 8.6]],
    pickups: [{ kind: 'gear', id: 'gear.canal', x: 60, y: 4 }, { kind: 'gear', id: 'gear.canaldeep', x: 56, y: 23 }],
    hints: [{ x: 68, range: 7, text: 'hint.meter' }],
    exits: [{ rect: [109, 15, 1, 4], to: 'u_gate', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'u_lock', spawn: 'right' }],
    spawns: { right: [106.5, 19], left: [3, 19] },
  },
  {
    // Subjefe 1: la Estancada.
    ...ARENA, id: 'u_sump', name: 'room.u_sump', map: [32, 5, 1.5, 1],
    platforms: [[4, 15, 5], [31, 15, 5]],
    props: [...mains([8, 9], [31, 9]), ...pipes([14, 12], [26, 12]), { frame: 'prop/drain', x: 20, y: 14 }, { frame: 'prop/valve', x: 33, y: 13 }],
    exits: [{ rect: [39, 15, 1, 4], to: 'u_camp', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'u_junction', spawn: 'right' }],
  },
  {
    // Encrucijada: deja ver caminos que aún no se pueden tomar. El Faro más cercano está en el Campamento, una sala más allá.
    ...BASE, id: 'u_junction', name: 'room.u_junction', width: 60, height: 39, map: [29.5, 5, 2.5, 1],
    solids: [[0, 29, 60, 10], [0, 0, 60, 5], [0, 0, 2, 39], [58, 0, 2, 39], [2, 15, 11, 2], [2, 21, 14, 1], [47, 21, 11, 2], [47, 5, 1, 12]],
    hardrocks: [{ id: 'hard.junction', column: 11, floor: 21 }],
    seals: [{ id: 'junction.root', column: 47, floor: 21 }],
    carve: [[0, 25, 2, 4], [58, 25, 2, 4], [40, 29, 8, 7], [48, 33, 7, 3], [55, 32, 5, 4]],
    // El fondo se ve desde el primer día. Con el Sello ácido, además, se camina.
    liquids: [[40, 29, 8, 7], [48, 33, 7, 3], [55, 32, 5, 4]],
    platforms: [[26, 26, 5], [32, 23, 5], [25, 20, 6], [40, 22, 3]],
    buoys: [[20.4, 19]],
    props: [
      ...pipes([10, 12], [38, 12], [55, 18], [16, 29]), ...mains([24, 11], [48, 13]), { frame: 'prop/drain', x: 44, y: 34 },
      { frame: 'prop/plank', x: 38, y: 29 }, { frame: 'prop/barrel', x: 56, y: 29 }, { frame: 'prop/crate', x: 12, y: 29 }, { frame: 'prop/heap/2', x: 6, y: 29 },
    ],
    enemies: [['blob', 24, 29], ['collector', 12, 29], ['crawler', 32, 7.6]],
    pickups: [{ kind: 'gear', id: 'gear.junction', x: 6, y: 15 }, { kind: 'gear', id: 'gear.sump', x: 53, y: 36 }, { kind: 'core', id: 'core.junction', x: 54, y: 21 }, { kind: 'core', id: 'core.branch', x: 4.5, y: 21 }],
    examine: [{ x: 49.6, y: 29, talk: 'C1-02-flood', post: true }],
    hints: [{ x: 14, range: 6, rows: [21, 29], text: 'hint.collector' }],
    // Por el fondo se llega a la Avenida. El túnel estuvo ahí desde siempre.
    exits: [{ rect: [59, 25, 1, 4], to: 'u_sump', spawn: 'left' }, { rect: [0, 25, 1, 4], to: 'u_station', spawn: 'right' }, { rect: [59, 32, 1, 4], to: 'av_metro', spawn: 'right', requires: 'ch11.done' }],
    // Aquí hubo un Faro. Su entrada se queda para las partidas guardadas ahí.
    spawns: { flooded: [56.5, 36], right: [56, 29], left: [3.5, 29], beacon: [53.5, 29] },
  },
  {
    // Subjefe 2: la Hilandera, que tiene a Pip.
    ...ARENA, id: 'u_nest', name: 'room.u_nest', map: [20.5, 4, 1.5, 1],
    props: [...mains([6, 8], [20, 8], [34, 8]), ...pipes([3, 12], [37, 12]), { frame: 'prop/cocoon', x: 27, y: 10, alpha: 0.6 }, { frame: 'prop/cocoon', x: 12, y: 9.4, alpha: 0.5 }],
    npcs: [{ id: 'pip', x: 8, y: 19, talk: 'C1-03-again', after: PIP_MAIL, requires: 'C1-03', until: 'C1-06' }],
    exits: [{ rect: [39, 15, 1, 4], to: 'u_webs', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'u_pipes', spawn: 'right' }],
  },
  {
    // La picada es obligatoria: el agua es más ancha que cualquier salto.
    ...BASE, id: 'u_pipes', name: 'room.u_pipes', width: 84, height: 28, map: [17.5, 4, 3, 1],
    solids: [[0, 21, 84, 7], [0, 0, 84, 4], [0, 4, 1, 17], [83, 4, 1, 17]],
    carve: [[0, 17, 1, 4], [83, 17, 1, 4], [54, 21, 14, 4], [10, 21, 26, 4], [3, 22, 7, 3]],
    liquids: [[54, 21, 14, 4], [10, 21, 26, 4], [3, 22, 7, 3]],
    platforms: [[20, 19, 4], [45, 11, 6]],
    buoys: [[64, 20.4], [58.5, 20.4], [54, 14.2], [31, 20.4], [26.5, 20.2], [15, 20.4], [56.8, 17]],
    props: [
      ...pipes([79, 11], [71, 13], [48, 18], [4, 12]), ...mains([75, 9], [61, 8], [40, 8], [22, 9]), { frame: 'prop/drain', x: 42, y: 19 },
      { frame: 'prop/barrel', x: 40, y: 21 }, { frame: 'prop/plank', x: 6, y: 21 },
    ],
    enemies: [['crawler', 74, 6.6], ['blob', 43, 21], ['crawler', 40, 6.6], ['meter', 5, 21]],
    pickups: [{ kind: 'relic', id: 'relic.2', x: 47, y: 11 }, { kind: 'gear', id: 'gear.pipes.deep', x: 4.5, y: 25 }],
    hints: [{ x: 70, range: 6, text: 'hint.buoy' }],
    exits: [{ rect: [83, 17, 1, 4], to: 'u_nest', spawn: 'left' }, { rect: [0, 17, 1, 4], to: 'u_shrine', spawn: 'right' }],
    spawns: { right: [80.5, 21], left: [3, 21] },
  },
  {
    // Estación de medidores: dos compuertas eléctricas y un recorrido en S.
    ...BASE, id: 'u_works', name: 'room.u_works', width: 50, height: 37, map: [14, 4, 2, 2],
    solids: [
      [0, 0, 50, 5], [0, 0, 2, 37], [48, 0, 2, 37], [0, 32, 50, 5], [30, 13, 18, 2], [2, 20, 34, 2],
      [29, 13, 2, 3], [18, 22, 2, 6],
    ],
    carve: [[48, 9, 2, 4], [0, 28, 2, 4]],
    platforms: [[13, 17, 5], [20, 15, 5], [42, 29, 5], [38, 26, 4], [37, 23, 4]],
    sparkDoors: [{ id: 'works.upper', column: 29, floor: 20, node: [24.5, 18] }, { id: 'works.lower', column: 18, floor: 32, node: [25, 27.5] }],
    props: [
      { frame: 'prop/board', x: 40, y: 11.6 }, ...pipes([45, 20], [34, 32], [12, 13]), ...mains([24, 9], [40, 19], [10, 26]),
      { frame: 'prop/valve', x: 9, y: 18.4 }, { frame: 'prop/valve', x: 12, y: 18.4 }, { frame: 'prop/valve', x: 15, y: 18.4 }, { frame: 'prop/crate', x: 45, y: 32 },
    ],
    enemies: [['meter', 34, 13], ['collector', 18, 20], ['collector', 32, 32], ['blob', 40, 32], ['meter', 8, 32]],
    pickups: [{ kind: 'gear', id: 'gear.works', x: 3.6, y: 20 }],
    examine: [{ x: 12, y: 20, talk: 'C1-04-valves' }],
    hints: [{ x: 27, range: 5, rows: [12, 32], text: 'hint.spark' }],
    exits: [{ rect: [49, 9, 1, 4], to: 'u_shrine', spawn: 'left' }, { rect: [0, 28, 1, 4], to: 'u_vault', spawn: 'right' }],
    spawns: { right: [45.5, 13], left: [4, 32] },
  },
  {
    // Jefe: Rattigan.
    ...ARENA, id: 'u_throne', name: 'room.u_throne', map: [10.5, 5, 1.5, 1],
    platforms: [[5, 15, 5], [30, 15, 5]],
    props: [{ frame: 'prop/throne', x: 20, y: 19, alpha: 0.85 }, { frame: 'prop/board', x: 9, y: 12 }, { frame: 'prop/board', x: 31, y: 12, flip: true }, ...mains([13, 8], [27, 8])],
    npcs: [{ id: 'rattigan', x: 24, y: 19, talk: 'C1-04-after', requires: 'rattigan.dead' }],
    exits: [{ rect: [39, 15, 1, 4], to: 'u_vault', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'u_climb', spawn: 'bottom', requires: 'rattigan.dead' }],
  },
  {
    // Conducto vertical: enseña el Agarre y une el Subsuelo con la plaza y la Linterna.
    // Mide lo mismo que la pantalla: más angosta, a la derecha se veía el vacío donde tenía que seguir el pasillo.
    ...BASE, id: 'u_climb', name: 'room.u_climb', width: 40, height: 60, map: [9, 4, 1.5, 2],
    solids: [[0, 0, 8, 60], [22, 0, 18, 60], [0, 56, 40, 4], [0, 0, 40, 5], [13, 40, 3, 12], [15, 9, 7, 2], [12, 18, 2, 12]],
    carve: [[22, 52, 18, 4], [0, 36, 8, 4], [1, 20, 7, 4], [22, 5, 6, 4]],
    vaults: [{ id: 'vault.climb', column: 22, floor: 9 }],
    platforms: [[8, 40, 5], [8, 24, 3]],
    marks: [{ id: 'mark.climb', column: 7, floor: 24 }],
    props: [
      ...pipes([10, 34], [20, 48], [20, 28]), { frame: 'prop/ladder', x: 19, y: 9 }, { frame: 'prop/ladder', x: 19, y: 7 }, { frame: 'prop/valve', x: 18, y: 54 },
      { frame: 'prop/lantern/on', x: 5, y: 39 }, { frame: 'prop/barrel', x: 20.5, y: 56 },
    ],
    enemies: [['crawler', 18, 13.4]],
    pickups: [{ kind: 'gear', id: 'gear.climb', x: 13, y: 18 }, { kind: 'core', id: 'core.climb', x: 3, y: 24 }, { kind: 'core', id: 'core.sealed', x: 26, y: 9 }],
    hints: [{ x: 14, range: 7, rows: [40, 56], text: 'hint.grip' }],
    exits: [
      { rect: [39, 52, 1, 4], to: 'u_throne', spawn: 'left' }, { rect: [0, 36, 1, 4], to: 'lantern', spawn: 'right' },
      { rect: [18, 6, 2, 3], to: 'well', spawn: 'shaft', door: true, by: 'up' },
    ],
    spawns: { bottom: [36.5, 56], lantern: [3, 40], top: [19, 9] },
  },
  {
    // Refugio y centro del mapa. La salida oeste lleva al Yermo (capítulo 2).
    id: 'lantern', name: 'room.lantern', theme: 'maker', backdrop: 'dome', music: 'miri', width: 72, height: 23, map: [4.5, 4, 4.5, 1],
    solids: [[0, 19, 72, 4], [0, 0, 1, 19], [71, 0, 1, 19], [24, 17, 16, 2]],
    carve: [[71, 15, 1, 4], [0, 15, 1, 4]],
    props: [
      { frame: 'prop/pillar', x: 66, y: 19, alpha: 0.6 }, { frame: 'prop/telescope', x: 32, y: 17 }, { frame: 'prop/radio', x: 45, y: 19 },
      { frame: 'prop/board', x: 50, y: 15.6 }, { frame: 'prop/bunk', x: 17, y: 19 }, { frame: 'prop/bunk', x: 12, y: 19, flip: true }, { frame: 'prop/pillar', x: 5, y: 19, alpha: 0.6 },
      { frame: 'prop/crate', x: 60, y: 19 }, { frame: 'prop/ladder', x: 63.4, y: 19 }, { frame: 'prop/ladder', x: 63.4, y: 17 },
    ],
    lanterns: [[1, 24, 10, 6], [40, 70, 9, 8]],
    npcs: [
      { id: 'barnaby', x: 38, y: 17, talk: 'C1-05-barnaby', again: 'C1-05-barnaby2', after: [{ when: ['C11-08'], talk: 'C11-barnaby', once: true }, { when: ['C2-dunes'], talk: 'C2-barnaby', once: true }, { when: ['C3-marks'], talk: 'C3-barnaby', once: true }, { when: ['C4-end'], talk: 'C4-barnaby', once: true }, { when: ['C5-06'], talk: 'C5-barnaby-1', once: true }, { when: ['kill.lamper.6', 'C5-barnaby-1'], talk: 'C5-barnaby-3', once: true }, { when: ['C4-barnaby'], talk: 'C4-barnaby-1' }, { when: ['C5-barnaby-1'], talk: 'C5-barnaby-2' }, { when: ['C5-barnaby-3', 'C4-barnaby'], talk: 'C4-barnaby-1' }, { when: ['C6-13'], talk: 'C6-barnaby', once: true }, { when: ['C7-01'], talk: 'C7-barnaby-1', once: true }, { when: ['C7-13'], talk: 'C7-barnaby-2', once: true }, { when: ['C8-01'], talk: 'C8-barnaby-1', once: true, unless: 'C8-14' }, { when: ['C8-14'], talk: 'C8-barnaby-2', once: true }, { when: ['C8-turn-1'], talk: 'C8-turn-barnaby', once: true },
        { when: ['C9-01'], talk: 'C9-barnaby-1', once: true }, { when: ['C9-barnaby-1', 'count.stroke.3'], talk: 'C9-barnaby-3', once: true }, { when: ['C9-barnaby-1'], talk: 'C9-barnaby-2' }, { when: ['C9-barnaby-3'], talk: 'C9-barnaby-4' }, { when: ['C11-08'], talk: 'C11-barnaby' }], faceLeft: true, requires: 'C1-06' },
      { id: 'miri', x: 47.5, y: 19, talk: 'C1-06-miri', again: 'C1-06-miri2', after: [{ when: ['C2-memory-1'], talk: 'C2-miri-wall', once: true }], requires: 'C1-06', until: 'C2-north-go' },
      { id: 'miri', x: 47.5, y: 19, talk: 'C1-06-miri2', after: [{ when: ['C2-memory-1'], talk: 'C2-miri-wall', once: true }, { when: ['C2-15', 'count.report.3'], talk: 'C2-numbers', once: true }, { when: ['C2-05'], talk: 'C2-hum', once: true }], requires: 'mirrors.done', until: 'C3-05' },
      { id: 'miri', x: 47.5, y: 19, talk: 'C4-cards-1', after: [...MIRI_LETTERS, { when: ['C9-18'], talk: 'C9-miri-1', once: true }], requires: 'C4-end', away: [['C5-01', 'C5-10'], ['C6-01', 'C6-12'], ['C7-01', 'C7-12'], ['C8-01', 'C8-13'], ['C9-01', 'C9-18']] },
      { id: 'lia', x: 33.6, y: 17, talk: 'C7-lia-1', after: [{ when: ['C7-13'], talk: 'C7-lia-2' }], requires: 'C7-01', until: 'ch7.done' },
      { id: 'lia', x: 33.6, y: 17, talk: 'C9-lia-1', again: 'C9-lia-2', requires: 'C9-18', until: 'ch10.done', faceLeft: true },
      { id: 'ines', x: 45.6, y: 19, talk: 'C11-ines', requires: 'C11-08', until: 'C12-home', faceLeft: true },
      { id: 'pip', x: 21, y: 19, talk: 'C1-05-pip', after: PIP_MAIL, requires: 'C1-06', away: [['C8-02', 'ch8.done']] },
    ],
    beacon: { x: 56, y: 19, spawn: 'beacon' },
    examine: [{ x: 32, y: 17, talk: 'C1-05-telescope' }, { x: 51.5, y: 19, talk: 'C1-05-board' }, { x: 4.4, y: 19, talk: 'C1-05-door', after: [{ when: ['C1-06-miri'], talk: 'C2-door' }] }],
    exits: [{ rect: [71, 15, 1, 4], to: 'u_climb', spawn: 'lantern' }, { rect: [0, 15, 1, 4], to: 'g_door', spawn: 'right', requires: 'C1-06' }, { rect: [62.4, 16, 2, 3], to: 'po_first', spawn: 'hatch', door: true, by: 'up', requires: 'ch10.done' }],
    spawns: { left: [3, 19], right: [68.5, 19], beacon: [56, 19], road: [63.4, 19] },
  },
];

export const UNDERCITY_ROOMS: RoomDef[] = [...TUNNELS, ...STATION_ROOMS];
