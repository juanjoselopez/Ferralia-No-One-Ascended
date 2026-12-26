/** La Mancha y Candil, capítulo 5.1: petróleo hasta donde se ve, y un pueblo que nunca conoció la noche. */
import type { NpcDef, PropDef, RoomDef } from '../../core/types';
import { MIRI_LETTERS } from './woods';

const FIELD = { theme: 'tar', backdrop: 'tar', music: 'tar', tar: true } as const;
const TOWN = { theme: 'stilt', backdrop: 'candle', music: 'candle', tar: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

const PEOPLE: NpcDef[] = [
  { id: 'candida', x: 24, y: 19, talk: 'C5-candida-1', again: 'C5-candida-2', after: [{ when: ['count.tag.8', 'C5-candida-1', 'C5-leak-end'], talk: 'C5-candida-3', once: true }, { when: ['C5-10', 'C5-candida-1'], talk: 'C5-candida-4' }, { when: ['C8-turn-bruno'], talk: 'C8-turn-candida', once: true }], requires: 'C5-04' },
  { id: 'tita', x: 41, y: 19, talk: 'C5-tita-1', again: 'C5-tita-2', after: [{ when: ['item.night', 'C5-tita-1'], talk: 'C5-tita-3', once: true }, { when: ['C5-10'], talk: 'C5-tita-5' }, { when: ['C5-tita-3', 'C5-10'], talk: 'C5-tita-4' }], requires: 'C5-04' },
  { id: 'gaspar', x: 66, y: 19, talk: 'C5-gaspar-1', again: 'C5-gaspar-2', after: [{ when: ['count.crumb.3', 'C5-gaspar-1'], talk: 'C5-gaspar-3', once: true }, { when: ['C5-gaspar-3', 'C5-10'], talk: 'C5-gaspar-4' }], faceLeft: true },
  { id: 'miri', x: 74, y: 19, talk: 'C5-miri-1', after: [...MIRI_LETTERS, { when: ['C5-06'], talk: 'C5-miri-2' }, { when: ['C5-09'], talk: 'C5-miri-3' }], requires: 'C5-04', until: 'C5-10', faceLeft: true },
];

export const TAR_ROOMS: RoomDef[] = [
  {
    // El tren del turno deja a la gente en la orilla. Hacia el oeste solo hay vía.
    ...FIELD, id: 'p_halt', name: 'room.p_halt', width: 62, height: 23, map: [1, 6, 3, 1],
    solids: [[0, 19, 62, 4], [0, 0, 1, 19], [61, 0, 1, 15]],
    props: [...row('nighttrain', 19, 11), ...row('sign', 19, 25), ...row('lamp/on', 19, 21, 43), ...row('rail', 19, 50, 54), ...row('drum', 19, 38, 39.4), ...row('barrel', 19, 47)],
    beacon: { x: 32, y: 19, spawn: 'beacon' },
    exits: [{ rect: [10, 16, 2, 3], to: 'dock', spawn: 'train', door: true }, { rect: [61, 15, 1, 4], to: 'p_shore', spawn: 'left' }],
    spawns: { train: [14, 19], beacon: [32, 19], right: [58.5, 19] },
  },
  {
    // Primer petróleo: frena y hunde, pero se puede saltar desde adentro.
    ...FIELD, id: 'p_shore', name: 'room.p_shore', width: 104, height: 26, map: [4, 6, 4, 1],
    solids: [[0, 19, 104, 7], [0, 0, 1, 15], [103, 0, 1, 15], [58, 9, 6, 1]], carve: [[16, 19, 12, 2], [40, 19, 16, 2], [72, 19, 12, 2]],
    mud: [[16, 19, 12], [40, 19, 16], [72, 19, 12]],
    platforms: [[45, 15, 5]],
    rings: [[53, 7]],
    props: [...row('pipe', 19, 10, 66), ...row('deadpump', 19, 33), ...row('drum', 19, 37, 88, 89.6), ...row('sign/tar', 19, 13), ...row('lamp/off', 19, 61), ...row('pipe', 19, 95)],
    enemies: [['tar', 34, 19], ['tar', 64, 19], ['burner', 80, 13], ['tar', 92, 19]],
    pickups: [{ kind: 'gear', id: 'gear.shore', x: 61, y: 9 }],
    hints: [{ x: 13, range: 6, text: 'hint.tar' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'p_halt', spawn: 'right' }, { rect: [103, 15, 1, 4], to: 'p_pumps', spawn: 'left' }],
    spawns: { left: [3, 19], right: [100.5, 19] },
  },
  {
    // Las cabezas de las bombas suben y bajan: son el camino.
    ...FIELD, id: 'p_pumps', name: 'room.p_pumps', width: 112, height: 30, map: [8, 6, 4, 1],
    solids: [[0, 22, 14, 8], [98, 22, 14, 8], [0, 26, 112, 4], [44, 22, 8, 8], [73, 22, 6, 8], [0, 0, 1, 18], [111, 0, 1, 18]],
    mud: [[14, 24, 30], [52, 24, 21], [79, 24, 19]],
    pumps: [{ x: 20, top: 17, travel: 5, floor: 26 }, { x: 30, top: 16, travel: 5, floor: 26, offset: 0.5, flip: true }, { x: 38.5, top: 17, travel: 5, floor: 26, offset: 0.25 },
      { x: 58, top: 14, travel: 8, floor: 26, ms: 6200 }, { x: 67, top: 17, travel: 5, floor: 26, offset: 0.6, flip: true }, { x: 84.5, top: 16, travel: 6, floor: 26, offset: 0.3 }, { x: 93, top: 17, travel: 5, floor: 26, offset: 0.8, flip: true }],
    platforms: [[62, 9, 4]],
    props: [...row('drum', 22, 5), ...row('lamp/on', 22, 9, 48, 104), ...row('barrel', 22, 76)],
    enemies: [['burner', 48, 15], ['tar', 47, 22], ['burner', 88, 14]],
    pickups: [{ kind: 'gear', id: 'gear.pumps', x: 64, y: 9 }],
    hints: [{ x: 11, range: 5, text: 'hint.pumps' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'p_shore', spawn: 'right' }, { rect: [111, 18, 1, 4], to: 'p_spill', spawn: 'bottom' }],
    spawns: { left: [3, 22], right: [108.5, 22] },
  },
  {
    // El derrame: se sube por tuberías rotas y por una bomba que hace de montacargas.
    ...FIELD, id: 'p_spill', name: 'room.p_spill', width: 46, height: 56, map: [12, 4, 2, 3],
    solids: [[0, 52, 46, 4], [0, 0, 1, 48], [45, 12, 1, 44], [45, 0, 1, 8], [6, 47, 8, 2], [15, 43, 8, 2], [33, 33, 12, 2], [18, 29, 10, 2], [4, 24, 10, 2], [33, 12, 13, 2], [1, 13, 5, 1]],
    carve: [[26, 52, 14, 2]], mud: [[26, 52, 14]],
    platforms: [[16, 19, 6], [25, 15, 5]],
    pumps: [{ x: 27.5, top: 33, travel: 9, floor: 54, ms: 6400 }],
    rings: [[11, 12]],
    props: [...row('pipe', 52, 18), ...row('drum', 33, 41), ...row('deadpump', 24, 8), ...row('lamp/on', 12, 38), ...row('barrel', 47, 12.6)],
    enemies: [['tar', 38, 33], ['burner', 22, 24], ['burner', 14, 38]],
    pickups: [{ kind: 'item', id: 'crumb.1', x: 3, y: 13 }],
    exits: [{ rect: [0, 48, 1, 4], to: 'p_pumps', spawn: 'right' }, { rect: [45, 8, 1, 4], to: 'p_fire', spawn: 'left' }],
    spawns: { bottom: [3, 52], top: [42.5, 12] },
  },
  {
    // Gas: el primer disparo enseña todo lo que hace falta saber.
    ...FIELD, id: 'p_fire', name: 'room.p_fire', width: 108, height: 24, map: [14, 4, 4, 1],
    solids: [[0, 19, 108, 5], [0, 0, 1, 15], [107, 0, 1, 15], [37, 0, 1, 15], [80, 0, 1, 15], [56, 3, 11, 1], [56, 8, 11, 1], [66, 4, 1, 4]], carve: [[64, 19, 10, 2]],
    mud: [[64, 19, 10]],
    platforms: [[43, 14, 4], [49, 8, 7]],
    gas: [{ rect: [30, 14, 7, 5] }, { rect: [72, 14, 8, 5] }, { rect: [50, 4, 6, 4] }],
    boards: [{ id: 'fire.first', column: 37, floor: 19 }, { id: 'fire.second', column: 80, floor: 19 }, { id: 'fire.niche', column: 56, floor: 8 }],
    props: [...row('sign/gas', 19, 22), ...row('pipe', 19, 12, 90), ...row('leak', 19, 33.5, 76), ...row('drum', 19, 45, 100), ...row('lamp/off', 19, 26)],
    enemies: [['burner', 58, 13], ['tar', 86, 19], ['burner', 94, 13], ['burner', 98, 12]],
    pickups: [{ kind: 'gear', id: 'gear.fire', x: 62, y: 8 }],
    hints: [{ x: 23, range: 6, text: 'hint.gas', until: 'fire.first' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'p_spill', spawn: 'top' }, { rect: [107, 15, 1, 4], to: 'p_wreck', spawn: 'left' }],
    spawns: { left: [3, 19], right: [104.5, 19] },
  },
  {
    // Un vagón del turno, hundido. Nadie lo anotó.
    ...FIELD, id: 'p_wreck', name: 'room.p_wreck', width: 90, height: 28, map: [18, 4, 3.5, 1],
    solids: [[0, 19, 24, 9], [58, 19, 32, 9], [24, 25, 34, 3], [30, 23, 22, 2], [30, 18, 22, 1], [0, 0, 1, 15], [89, 0, 1, 15]],
    mud: [[24, 23, 6], [52, 23, 6]],
    props: [{ frame: 'prop/sunkcar', x: 41, y: 23 }, ...row('lamp/off', 19, 16), ...row('rail', 19, 8, 12), ...row('drum', 19, 66), ...row('lunchbox', 23, 44), ...row('deadpump', 19, 76)],
    enemies: [['tar', 36, 23], ['walker', 70, 19], ['burner', 62, 12]],
    pickups: [{ kind: 'relic', id: 'relic.16', x: 48, y: 23 }],
    examine: [{ x: 44, y: 23, talk: 'C5-lunch' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'p_fire', spawn: 'right' }, { rect: [89, 15, 1, 4], to: 'p_nod', spawn: 'left' }],
    spawns: { left: [3, 19], right: [86.5, 19] },
  },
  {
    ...FIELD, id: 'p_nod', name: 'room.p_nod', width: 40, height: 23, map: [21.5, 4, 1.5, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    props: [...row('pumpbase', 19, 20), ...row('pipe', 19, 6, 34)],
    exits: [{ rect: [0, 15, 1, 4], to: 'p_wreck', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'e_pier', spawn: 'left', requires: 'nodder.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    // Candil: pilotes alrededor de una llama que nunca se apaga.
    ...TOWN, id: 'e_pier', name: 'room.e_pier', width: 100, height: 23, map: [23.5, 4, 3.5, 1],
    solids: [[0, 19, 100, 4], [0, 0, 1, 15], [99, 0, 1, 15]],
    props: [...row('stilthouse/0', 19, 14), ...row('stilthouse/1', 19, 34.5), ...row('eternal', 19, 52), ...row('stilthouse/2', 19, 84), ...row('shorelamp', 19, 19, 21, 23, 25.4, 27.4, 45, 58.6, 60.6, 62.6, 77.6, 91.4, 93.4), ...row('bench', 19, 69.4), ...row('radio', 19, 76), ...row('barrel', 19, 6.4), ...row('crate', 19, 90)],
    npcs: PEOPLE,
    beacon: { x: 47.6, y: 19, spawn: 'beacon' },
    examine: [{ x: 60.6, y: 19, talk: 'C5-lamps31' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'p_nod', spawn: 'right' }, { rect: [99, 15, 1, 4], to: 'o_gate', spawn: 'left' }, { rect: [33.5, 16, 2, 3], to: 'e_homes', spawn: 'bottom', door: true }],
    spawns: { left: [3, 19], right: [96.5, 19], beacon: [47.6, 19], homes: [34.5, 19] },
  },
  {
    // Las casas se apilan una sobre otra. Todas tienen las cortinas cerradas.
    ...TOWN, id: 'e_homes', name: 'room.e_homes', width: 44, height: 42, map: [24.5, 3, 1.5, 1],
    solids: [[0, 38, 44, 4], [0, 0, 1, 42], [43, 0, 1, 42], [1, 30, 14, 1], [22, 22, 21, 1], [1, 14, 16, 1], [32, 8, 11, 1]],
    platforms: [[18, 34, 5], [16, 26, 5], [30, 29, 6], [18, 18, 5], [22, 12, 6]],
    props: [...row('door', 38, 6), ...row('curtain', 34, 14, 30), ...row('curtain', 19, 34), ...row('curtain', 11, 8), ...row('bunk', 30, 5), ...row('table', 38, 36), ...row('bunk', 22, 38), ...row('shorelamp', 14, 13), ...row('crate', 8, 41)],
    lanterns: [[1, 22, 23, 4], [22, 42, 14, 5]],
    pickups: [{ kind: 'gear', id: 'gear.candil', x: 37, y: 8 }, { kind: 'item', id: 'crumb.2', x: 9, y: 30 }, { kind: 'item', id: 'crumb.3', x: 40, y: 22 }],
    examine: [{ x: 36, y: 38, talk: 'C5-table' }],
    exits: [{ rect: [5, 35, 2, 3], to: 'e_pier', spawn: 'homes', door: true }],
    spawns: { bottom: [6, 38] },
  },
];
