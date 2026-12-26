/**
 * Yermo de Vidrio, primera parte del capítulo 2. Se recorre de este a oeste y se vuelve por el aire:
 * el Manto, al final del Mar de Vidrio, abre el regreso al Parador por arriba.
 */
import type { LaterTalk, PropDef, RoomDef } from '../../core/types';

const BASE = { theme: 'glass', backdrop: 'glass', music: 'glass' } as const;
const SUNNY = { ...BASE, sun: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
/** Carro abandonado: se puede pisar y da sombra. */
const wreck = (x: number, floor: number): PropDef => ({ frame: 'prop/wreck', x: x + 3, y: floor });
const roofs = (floor: number, ...columns: number[]): [number, number, number][] => columns.map((x) => [x, floor - 3, 6]);

const DUNIA: readonly LaterTalk[] = [
  { when: ['C2-dunia-1', 'kill.scorpion.10'], talk: 'C2-dunia-hunt', once: true },
  { when: ['C2-dunia-1', 'caravan.dead', 'badge.1'], talk: 'C2-dunia-3', once: true },
  { when: ['C2-dunia-3'], talk: 'C2-dunia-4' },
  { when: ['C2-dunia-3', 'count.badge.3'], talk: 'C2-dunia-5', once: true },
  { when: ['breaker.dead'], talk: 'C2-water-2' },
];

export const GLASS_ROOMS: RoomDef[] = [
  {
    // Umbral: la última sombra de la Linterna enseña qué hace el sol.
    ...SUNNY, id: 'g_door', name: 'room.g_door', width: 60, height: 23, map: [40, 3, 2.5, 1],
    solids: [[0, 19, 60, 4], [48, 0, 12, 15]],
    awnings: [[14, 14, 7]],
    props: [...row('pillar', 19, 54), ...row('shards', 19, 40, 8), ...row('sign', 19, 44), ...row('barrel', 19, 16), ...row('hatch', 19, 30)],
    exits: [{ rect: [59, 15, 1, 4], to: 'lantern', spawn: 'left' }, { rect: [0, 0, 1, 19], to: 'g_flats', spawn: 'right' }, { rect: [29, 16, 2, 3], to: 'g_gate', spawn: 'hatch', door: true, by: 'down', requires: 'breaker.dead' }],
    spawns: { hatch: [30, 19], right: [56.5, 19], left: [3, 19] },
  },
  {
    ...SUNNY, id: 'g_flats', name: 'room.g_flats', width: 112, height: 23, map: [35.5, 3, 4.5, 1],
    solids: [[0, 19, 112, 4], [88, 16, 9, 3], [54, 9, 10, 2], [56, 11, 6, 3], [57, 4, 7, 1], [63, 5, 1, 4]],
    drafts: [[51, 19, 6]],
    turbines: [{ id: 'flats.fan', x: 54.6, y: 5.4, gate: [57, 9] }],
    carve: [[72, 19, 5, 4], [36, 19, 6, 4], [88, 18, 7, 1]],
    pickups: [{ kind: 'gear', id: 'gear.flats', x: 93.6, y: 19 }, { kind: 'core', id: 'core.flats', x: 60.6, y: 9 }],
    hints: [{ x: 86.5, range: 2, text: 'hint.roll', until: 'gully.dead' }],
    spikes: [[72, 22, 5], [36, 22, 6]],
    awnings: [[100, 14, 6], [79, 14, 5], [25, 14, 6], [6, 14, 5]],
    props: [...row('shards', 19, 109, 68, 48, 20), ...row('sign', 19, 83), ...row('cairn', 19, 58), ...row('barrel', 19, 27)],
    enemies: [['rat', 86, 19], ['scorpion', 66, 19], ['scorpion', 47, 19], ['rat', 20, 19], ['scorpion', 14, 19]],
    exits: [{ rect: [111, 0, 1, 19], to: 'g_door', spawn: 'left' }, { rect: [0, 0, 1, 19], to: 'g_inn', spawn: 'right' }],
    spawns: { right: [109, 19], left: [3, 19] },
  },
  {
    // Refugio y centro del Yermo. Arriba a la izquierda llega el camino del viento.
    ...BASE, id: 'g_inn', name: 'room.g_inn', music: 'inn', width: 92, height: 26, map: [31, 3, 4, 1],
    solids: [[0, 22, 92, 4], [0, 9, 9, 2]],
    drafts: [[14, 22, 5], [21, 22, -3]],
    escort: true,
    props: [
      ...row('tent', 22, 74, 40), ...row('well', 22, 57), ...row('stall', 22, 49), ...row('barrel', 22, 53, 33), ...row('crate', 22, 80, 34.5), ...row('bench', 22, 66, 28), ...row('shards', 22, 88, 5),
      ...row('hatch', 22, 61), ...row('sign', 22, 21), ...row('bedroll', 22, 30, 24.5),
    ],
    lanterns: [[24, 46, 13, 8], [46, 70, 12, 9], [70, 86, 14, 6]],
    npcs: [
      { id: 'sera', x: 63.5, y: 22, talk: 'C2-sera-1', again: 'C2-sera-2', after: [{ when: ['C2-wall'], talk: 'C2-sera-3' }, { when: ['breaker.dead'], talk: 'C2-water-1' }, { when: ['C2-recall-wall'], talk: 'C2-sera-4', once: true }, { when: ['C2-sera-4'], talk: 'C2-sera-5' }], requires: 'C2-inn' },
      { id: 'dunia', x: 46, y: 22, talk: 'C2-dunia-1', again: 'C2-dunia-2', after: DUNIA, requires: 'C2-inn' },
      { id: 'bruno', x: 31, y: 22, talk: 'C2-bruno-1', again: 'C2-bruno-2', after: [{ when: ['C2-bruno-1', 'count.cloth.3'], talk: 'C2-bruno-done', once: true }, { when: ['C2-bruno-done'], talk: 'C2-bruno-3' }], until: 'C2-07' },
      { id: 'bruno', x: 31, y: 22, talk: 'C2-bruno-5', after: [{ when: ['C4-edge'], talk: 'C4-bruno' }, { when: ['C8-turn-rufina'], talk: 'C8-turn-bruno', once: true }], requires: 'crisol.fallen' },
      { id: 'nadia', x: 36, y: 22, talk: 'C2-nadia-4', after: [{ when: ['C2-nadia-4'], talk: 'C2-nadia-5', once: true }, { when: ['C2-nadia-1', 'count.plate.3'], talk: 'C2-nadia-done', once: true }, { when: ['C5-leak-end'], talk: 'C5-nadia-1', once: true }, { when: ['C5-nadia-1'], talk: 'C5-nadia-2' }], requires: 'crisol.fallen' },
      { id: 'fermin', x: 26.5, y: 22, talk: 'C2-angry', after: [{ when: ['C3-01'], talk: 'C3-fermin-1' }, { when: ['bucket.3'], talk: 'C3-fermin-2', once: true }], requires: 'crisol.fallen' },
      { id: 'brakk', x: 69, y: 22, talk: 'C2-brakk-2', requires: 'crisol.fallen', faceLeft: true },
      { id: 'pilgrim', x: 78, y: 22, talk: 'C2-pilgrims', after: [{ when: ['C2-pip-bread-1'], talk: 'C2-bread-2', once: true }], faceLeft: true },
    ],
    beacon: { x: 53.5, y: 22, spawn: 'beacon' },
    examine: [{ x: 21, y: 22, talk: 'C2-north', after: [{ when: ['mantle.got'], talk: 'C2-north-2' }] }],
    exits: [
      { rect: [91, 0, 1, 22], to: 'g_flats', spawn: 'left' }, { rect: [0, 11, 1, 11], to: 'g_dunes', spawn: 'right' },
      { rect: [60, 19, 2, 3], to: 'g_cellar', spawn: 'top', door: true, by: 'down' }, { rect: [0, 0, 1, 9], to: 'g_shrine', spawn: 'top', needs: 'can.mantle' },
      { rect: [18, 0, 7, 1], to: 'g_rim', spawn: 'bottom', by: 'up', requires: 'C2-north-go' },
    ],
    spawns: { north: [25, 22], right: [89, 22], left: [3, 22], beacon: [53.5, 22], cellar: [61, 22], roof: [3.5, 9] },
  },
  {
    // Bajo el pozo del Parador: una cisterna Hacedora que nadie sabe que está vacía desde adentro.
    theme: 'maker', backdrop: 'chamber', music: 'chamber', id: 'g_cellar', name: 'room.g_cellar', width: 46, height: 23, map: [32, 4, 2, 1],
    solids: [[0, 19, 46, 4], [0, 0, 46, 5], [0, 0, 1, 23], [45, 0, 1, 23], [43, 5, 1, 10], [9, 5, 2, 10], [22, 15, 6, 4], [28, 17, 3, 2]],
    carve: [[45, 15, 1, 4]],
    panes: [{ id: 'cellar.pane', column: 43, floor: 19 }],
    hints: [{ x: 42, range: 1.5, text: 'hint.pane' }],
    props: [...row('hatch', 19, 6.5), ...row('pillar', 19, 32, 18), ...row('gauge', 19, 14), ...row('ladder', 19, 40), ...row('ladder', 17, 40), ...row('ladder', 15, 40), ...row('ladder', 13, 40), ...row('drain', 12, 36, 20)],
    enemies: [['bat', 24, 9], ['bat', 17, 8]],
    sparkDoors: [{ id: 'cellar.vault', column: 9, floor: 19, node: [24.5, 13] }],
    pickups: [{ kind: 'gear', id: 'gear.cellar', x: 4.5, y: 19 }],
    examine: [{ x: 14, y: 19, talk: 'C2-cellar' }],
    exits: [{ rect: [39, 16, 2, 3], to: 'g_inn', spawn: 'cellar', door: true, by: 'up' },
      { rect: [6, 16, 2, 3], to: 'g_mouth', spawn: 'top', door: true, by: 'down', requires: 'mantle.got' }, { rect: [45, 15, 1, 4], to: 'g_sunken', spawn: 'left', needs: 'can.charge' }],
    spawns: { top: [40, 19], hatch: [7, 19], right: [41, 19] },
  },
  {
    // Primer tramo del Mar de Vidrio: escorpiones y sombra escasa. El secreto alto pide Manto.
    ...SUNNY, id: 'g_dunes', name: 'room.g_dunes', width: 118, height: 28, map: [26, 3, 5, 1],
    solids: [[0, 24, 118, 4], [84, 21, 14, 3], [88, 18, 7, 3], [58, 21, 12, 3], [28, 20, 14, 4], [42, 22, 6, 2], [30, 12, 9, 2]],
    carve: [[74, 24, 7, 4], [16, 24, 8, 4]],
    spikes: [[74, 27, 7], [16, 27, 8]],
    drafts: [[51, 24, 5]],
    awnings: [[106, 19, 6], [62, 16, 5], [9, 19, 5]],
    props: [...row('shards', 24, 115, 102, 54, 4), ...row('shards', 20, 40), ...row('cairn', 24, 71), ...row('sign', 24, 112)],
    enemies: [['scorpion', 101, 24], ['scorpion', 91, 18], ['scorpion', 67, 21], ['scorpion', 53, 24], ['scorpion', 34, 20], ['scorpion', 12, 24]],
    pickups: [{ kind: 'gear', id: 'gear.dunes', x: 33, y: 12 }],
    exits: [{ rect: [117, 0, 1, 24], to: 'g_inn', spawn: 'left' }, { rect: [0, 0, 1, 24], to: 'g_tracks', spawn: 'right' }],
    spawns: { right: [115, 24], left: [3, 24] },
  },
  {
    // Ruta: los carros son puente y techo; dos toldos sueltos cruzan los tramos abiertos.
    ...SUNNY, id: 'g_tracks', name: 'room.g_tracks', width: 126, height: 23, map: [20.5, 3, 5.5, 1],
    solids: [[0, 19, 126, 4], [98, 17, 2, 2], [76, 17, 2, 2], [46, 17, 2, 2], [22, 17, 2, 2]],
    carve: [[60, 19, 7, 4]],
    spikes: [[60, 22, 7]],
    platforms: [...roofs(19, 106, 68, 50, 12), [71, 12, 5]],
    sails: [[78, 92, 12, 6], [26, 40, 12, 6]],
    props: [wreck(106, 19), wreck(68, 19), wreck(50, 19), wreck(12, 19), ...row('shards', 19, 122, 58, 5), ...row('crate', 19, 104, 19.5), ...row('barrel', 19, 66 + 9.4)],
    enemies: [['roller', 88, 19], ['scorpion', 102, 19], ['roller', 36, 19], ['scorpion', 57, 19], ['scorpion', 8, 19]],
    pickups: [{ kind: 'item', id: 'cloth.1', x: 73.5, y: 12 }],
    hints: [{ x: 94, range: 6, text: 'hint.roller' }],
    exits: [{ rect: [125, 0, 1, 19], to: 'g_dunes', spawn: 'left' }, { rect: [0, 0, 1, 19], to: 'g_wall', spawn: 'right' }],
    spawns: { right: [123, 19], left: [3, 19] },
  },
  {
    // Descanso. Las siluetas se miran caminando; la que se cubre está al final.
    ...BASE, id: 'g_wall', name: 'room.g_wall', music: 'chamber', width: 76, height: 23, map: [17, 3, 3.5, 1],
    solids: [[0, 19, 76, 4], [0, 4, 76, 2]],
    props: [...row('print/up', 19, 58, 52, 46, 40, 34), ...row('print/cover', 19, 24), ...row('cairn', 19, 29, 18), ...row('shards', 19, 72, 4), ...row('hatch', 19, 62)],
    npcs: [{ id: 'pilgrim', x: 27, y: 19, talk: 'C2-pilgrim-2', faceLeft: true, requires: 'C2-wall' }],
    beacon: { x: 66, y: 19, spawn: 'beacon' },
    recalls: [{ x: 24, y: 19, talk: 'C2-recall-wall' }, { x: 24, y: 19, talk: 'C3-recall-wall', needs: 'sound.got' }],
    pickups: [{ kind: 'relic', id: 'relic.4', x: 11, y: 19 }],
    exits: [{ rect: [75, 0, 1, 19], to: 'g_tracks', spawn: 'left' }, { rect: [0, 0, 1, 19], to: 'g_canyon', spawn: 'right' }, { rect: [61, 16, 2, 3], to: 'g_command', spawn: 'hatch', door: true, by: 'down', requires: 'order.dead' }],
    spawns: { hatch: [62, 19], right: [73, 19], left: [3, 19], beacon: [66, 19] },
  },
  {
    // Subida en zigzag entre buitres. Las propias repisas dan la sombra.
    ...SUNNY, id: 'g_canyon', name: 'room.g_canyon', width: 40, height: 48, map: [15, 2, 2, 2],
    solids: [[0, 44, 40, 4], [0, 14, 3, 34], [37, 0, 3, 40], [3, 32, 8, 2], [28, 23, 9, 2], [0, 14, 12, 2], [27, 9, 6, 2]],
    platforms: [[28, 41, 5], [20, 38, 5], [12, 35, 5], [13, 29, 5], [21, 26, 5], [21, 20, 5], [14, 17, 5]],
    props: [...row('shards', 44, 33, 14), ...row('shards', 14, 8), ...row('heap/1', 44, 7), ...row('cairn', 23, 34.5)],
    enemies: [['vulture', 20, 32], ['vulture', 24, 15], ['scorpion', 16, 44], ['scorpion', 32, 23]],
    pickups: [{ kind: 'item', id: 'cloth.2', x: 5, y: 44 }, { kind: 'gear', id: 'gear.canyon', x: 29, y: 9 }],
    exits: [{ rect: [39, 40, 1, 4], to: 'g_wall', spawn: 'left' }, { rect: [0, 0, 1, 14], to: 'g_camp', spawn: 'right' }],
    spawns: { right: [36.5, 44], left: [3, 14] },
  },
  {
    // La caravana de Dunia, tal como quedó.
    ...SUNNY, id: 'g_camp', name: 'room.g_camp', width: 98, height: 23, map: [10, 2, 5, 1],
    solids: [[0, 19, 98, 4], [58, 16, 7, 3]],
    carve: [[24, 19, 6, 4], [88, 19, 6, 3]], floors: [{ id: 'camp.floor', strip: [88, 19, 6] }],
    spikes: [[24, 22, 6]],
    platforms: [...roofs(19, 84, 66, 44, 34), [52, 13, 5]],
    awnings: [[74, 14, 6], [10, 14, 6]],
    props: [
      wreck(84, 19), wreck(66, 19), wreck(44, 19), wreck(34, 19), ...row('tent', 19, 77), ...row('bedroll', 19, 81), ...row('stall', 19, 54), ...row('crate', 19, 64.8, 31.5), ...row('shards', 19, 94, 20, 5),
    ],
    enemies: [['vulture', 60, 6], ['scorpion', 72, 19], ['scorpion', 42, 19], ['roller', 18, 19], ['scorpion', 32, 19]],
    pickups: [{ kind: 'item', id: 'cloth.3', x: 54.5, y: 13 }, { kind: 'item', id: 'badge.1', x: 37, y: 16 }, { kind: 'core', id: 'core.camp', x: 91, y: 22 }],
    exits: [{ rect: [97, 0, 1, 19], to: 'g_canyon', spawn: 'left' }, { rect: [0, 0, 1, 19], to: 'g_pass', spawn: 'right' }],
    spawns: { right: [95, 19], left: [3, 19] },
  },
  {
    ...BASE, id: 'g_pass', name: 'room.g_pass', width: 40, height: 23, autosave: true, map: [8, 2, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19], [0, 0, 40, 4]],
    carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    exits: [{ rect: [39, 15, 1, 4], to: 'g_camp', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'g_shrine', spawn: 'right', requires: 'caravan.dead' }],
    spawns: { right: [36.5, 19], left: [3, 19] },
  },
  {
    // El foso no se cruza sin Manto: aquí se aprende a planear y a subir, y de aquí se vuelve al Parador.
    ...BASE, id: 'g_shrine', name: 'room.g_shrine', music: 'miri', width: 64, height: 42, map: [5, 1, 3, 2],
    solids: [[0, 38, 64, 4], [60, 0, 4, 42], [46, 15, 18, 2], [0, 14, 2, 28]],
    carve: [[60, 34, 4, 4], [60, 0, 4, 15], [22, 38, 16, 4]],
    spikes: [[22, 41, 16]],
    drafts: [[30, 41, 6]],
    props: [...row('cloaks', 38, 48), ...row('cairn', 38, 43, 16), ...row('cairn', 15, 54), ...row('shards', 38, 4, 57), ...row('sign', 15, 50), ...row('cloaks', 38, 9)],
    hints: [{ x: 41, range: 3, text: 'hint.draft' }],
    examine: [{ x: 16, y: 38, talk: 'C2-names' }],
    exits: [{ rect: [63, 34, 1, 4], to: 'g_pass', spawn: 'left' }, { rect: [63, 0, 1, 15], to: 'g_inn', spawn: 'roof', needs: 'can.mantle' }],
    spawns: { right: [60.5, 38], top: [60.5, 15] },
  },
];
