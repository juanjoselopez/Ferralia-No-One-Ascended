/** Bosque con Nombres, capítulo 4.2: el último bosque, plantado en filas. Un árbol, una chapa, un nombre. */
import type { LaterTalk, PropDef, RoomDef, TileRect } from '../../core/types';

/** Lo que Miri lee cuando Rook le lleva papeles: las cartas de Elia, y lo que haya quedado pendiente de la represa. */
export const MIRI_LETTERS: readonly LaterTalk[] = [
  { when: ['item.ledger', 'C3-05'], talk: 'C3-account-1', once: true }, { when: ['C3-marks', 'count.mark.6'], talk: 'C3-letter', once: true }, { when: ['count.card.5'], talk: 'C4-cards', once: true },
  { when: ['C7-13'], talk: 'C7-miri-1', once: true },
];

const WOODS = { theme: 'woods', backdrop: 'woods', music: 'woods' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const back = (frame: string, y: number, ...columns: number[]): PropDef[] => row(frame, y, ...columns).map((prop) => ({ ...prop, alpha: 0.62 }));
/** Copa que tapa el final de un tronco. */
const crown = (y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: 'prop/canopy', x, y, front: true, alpha: 0.92 }));
const ends = (w: number, floor: number): TileRect[] => [[0, 0, 1, floor - 4], [w - 1, 0, 1, floor - 4]];

export const WOODS_ROOMS: RoomDef[] = [
  {
    // Verde de golpe. El Garfio encuentra sus primeras ramas.
    ...WOODS, id: 'b_edge', name: 'room.b_edge', width: 88, height: 26, map: [1, 5, 3, 1],
    solids: [[0, 22, 88, 4], ...ends(88, 22).slice(0, 1), [87, 0, 1, 8], [62, 12, 26, 14]],
    carve: [[42, 22, 20, 3]],
    water: [{ x: 42, w: 20, level: 23 }],
    rings: [[48, 9], [57, 5]],
    props: [...back('trunk/0', 22, 20, 34), ...back('trunk/1', 22, 27), ...back('trunk/1', 12, 70, 82), ...crown(5, 12, 24, 36), ...crown(3, 72, 82), ...row('fern', 22, 8, 23, 39), ...row('fern', 12, 66, 78), ...row('ribbon/1', 22, 31), ...row('ribbon/1', 12, 74), ...row('ladder', 22, 13), ...row('drain', 20.4, 13), ...row('leaves', 22, 17)],
    hints: [{ x: 40, range: 6, text: 'hint.hook' }, { x: 52, range: 5, text: 'hint.hook2' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'm_deck', spawn: 'right' }, { rect: [12, 19, 2, 3], to: 'n_homes', spawn: 'top', door: true, by: 'down' }, { rect: [87, 8, 1, 4], to: 'b_canopy', spawn: 'left' }],
    spawns: { left: [3, 22], homes: [13, 22], right: [84.5, 12] },
  },
  {
    // De rama en rama. Abajo solo hay hojas.
    ...WOODS, id: 'b_canopy', name: 'room.b_canopy', width: 122, height: 36, map: [4, 4.5, 4, 1.5],
    solids: [[0, 20, 13, 16], [109, 17, 13, 19], [53, 23, 11, 13], [0, 0, 1, 16], [121, 0, 1, 13]],
    platforms: [[28, 7, 5], [80, 6, 4]],
    rings: [[18, 11], [27, 12], [36, 10], [45, 13], [70, 13], [79, 11], [88, 13], [97, 10], [104, 9]],
    props: [...back('trunk/1', 36, 18, 36, 70, 88), ...back('trunk/0', 36, 27, 45, 79, 97), ...crown(34, 16, 24, 32, 40, 48, 68, 76, 84, 92, 100, 107), ...crown(3, 10, 42, 58, 94, 114), ...row('fern', 20, 4), ...row('fern', 23, 60), ...row('fern', 17, 112), ...row('ribbon/1', 23, 57)],
    enemies: [['spore', 32, 16], ['spore', 84, 16], ['bramble', 60, 23]],
    pickups: [{ kind: 'gear', id: 'gear.canopy', x: 30.5, y: 7 }, { kind: 'relic', id: 'relic.13', x: 82, y: 6 }],
    exits: [{ rect: [0, 16, 1, 4], to: 'b_edge', spawn: 'right' }, { rect: [121, 13, 1, 4], to: 'b_hollow', spawn: 'bottom' }],
    spawns: { left: [3, 20], right: [118.5, 17] },
  },
  {
    // Un tronco hueco por dentro: los hongos hacen de ascensor.
    ...WOODS, id: 'b_hollow', name: 'room.b_hollow', theme: 'timber', width: 42, height: 66, map: [8, 2, 1.5, 4],
    solids: [[0, 60, 42, 6], [0, 0, 1, 56], [41, 12, 1, 54], [41, 0, 1, 8], [23, 47, 18, 2], [1, 35, 18, 2], [23, 23, 18, 2], [27, 12, 15, 2]],
    platforms: [[1, 16, 6]],
    caps: [[17, 60, 700], [27, 47, 700], [15, 35, 690], [26, 23, 640]],
    props: [...row('fern', 60, 30), ...row('fern', 47, 38), ...row('fern', 35, 4), ...row('fern', 23, 38), ...row('ribbon/1', 60, 7), ...row('ribbon/1', 23, 34)],
    enemies: [['bramble', 35, 47], ['spore', 10, 28], ['logworm', 8, 35], ['bramble', 33, 23]],
    pickups: [{ kind: 'item', id: 'seed.4', x: 3.6, y: 16 }],
    hints: [{ x: 14, range: 6, rows: [48, 62], text: 'hint.cap' }],
    exits: [{ rect: [0, 56, 1, 4], to: 'b_canopy', spawn: 'right' }, { rect: [41, 8, 1, 4], to: 'b_names', spawn: 'left' }],
    spawns: { bottom: [3, 60], top: [38.5, 12] },
  },
  {
    // Las filas: siempre la misma distancia. El árbol nueve de la fila tres espera.
    ...WOODS, id: 'b_names', name: 'room.b_names', width: 114, height: 23, map: [9.5, 2, 4, 1],
    solids: [[0, 19, 114, 4], ...ends(114, 19)],
    props: [...row('trunk/2', 19, 20, 29, 38, 47, 56, 65, 74, 83, 92, 101), ...back('trunk/0', 19, 24.5, 33.5, 42.5, 51.5, 60.5, 69.5, 78.5, 87.5, 96.5), ...crown(3, 14, 24, 34, 44, 54, 64, 74, 84, 94, 104), ...row('fern', 19, 8, 107), ...row('ribbon/1', 19, 105), ...row('leaves', 19, 49, 87)],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    recalls: [{ x: 60.5, y: 19, talk: 'C4-memory-1' }],
    // Justo bajo el muro del final: tapa la salida entera. En medio de la sala se pasaba por arriba de un salto.
    thickets: [{ id: 'thicket.names', column: 112, floor: 19 }],
    hints: [{ x: 108, range: 6, text: 'hint.thicket', until: 'thicket.names' }],
    examine: [{ x: 92, y: 19, talk: 'C4-tomas-0', after: [{ when: ['roots.dead'], talk: 'C4-tomas' }] }],
    exits: [{ rect: [0, 15, 1, 4], to: 'b_hollow', spawn: 'top' }, { rect: [113, 15, 1, 4], to: 'b_spores', spawn: 'left' }],
    spawns: { left: [3, 19], right: [110, 19], beacon: [11, 19] },
  },
  {
    ...WOODS, id: 'b_spores', name: 'room.b_spores', width: 112, height: 30, map: [13.5, 2, 4, 1],
    solids: [[0, 24, 112, 6], ...ends(112, 24), [30, 19, 8, 5], [84, 17, 12, 7]],
    carve: [[42, 24, 10, 6], [66, 24, 14, 6]],
    spikes: [[42, 29, 10], [66, 29, 14]],
    platforms: [[56, 10, 8]],
    caps: [[26, 24, 560], [60, 24, 760]],
    rings: [[73, 13]],
    props: [...back('trunk/0', 24, 14, 60), ...back('trunk/1', 24, 34, 102), ...crown(5, 8, 20, 32, 46, 60, 74, 88, 102), ...row('fern', 24, 8, 55, 98), ...row('fern', 19, 36), ...row('ribbon/1', 24, 105)],
    enemies: [['spore', 22, 18], ['spore', 46, 18], ['bramble', 33, 19], ['spore', 72, 20], ['bramble', 91, 17], ['logworm', 104, 24]],
    pickups: [{ kind: 'item', id: 'card.3', x: 61.5, y: 10 }],
    exits: [{ rect: [0, 20, 1, 4], to: 'b_names', spawn: 'right' }, { rect: [111, 20, 1, 4], to: 'b_cabin', spawn: 'left' }],
    spawns: { left: [3, 24], right: [108.5, 24] },
  },
  {
    // La cabaña. Nadie pelea aquí.
    ...WOODS, id: 'b_cabin', name: 'room.b_cabin', width: 78, height: 23, map: [17.5, 2, 3, 1],
    solids: [[0, 19, 78, 4], ...ends(78, 19)],
    carve: [[56, 19, 5, 4]],
    props: [...back('trunk/1', 19, 18, 70), ...back('trunk/0', 19, 48), ...crown(4, 10, 22, 48, 62, 72), ...row('cabin', 19, 34), ...row('fern', 19, 24, 45, 66), ...row('ribbon/1', 19, 20, 52, 74), ...row('axestump', 19, 26.6), ...row('leaves', 19, 40)],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    exits: [
      { rect: [0, 15, 1, 4], to: 'b_spores', spawn: 'right' }, { rect: [77, 15, 1, 4], to: 'b_grave', spawn: 'left', requires: 'C4-cabin' },
      { rect: [30.7, 16, 2, 3], to: 'b_inside', spawn: 'door', door: true }, { rect: [56, 22, 5, 1], to: 'b_roots', spawn: 'top', by: 'down', requires: 'C4-grave' },
    ],
    spawns: { left: [3, 19], right: [74.5, 19], beacon: [11, 19], inside: [31.7, 19], hole: [54, 19] },
  },
  {
    ...WOODS, id: 'b_inside', name: 'room.b_cabin', theme: 'timber', backdrop: 'cabin', music: 'song', width: 42, height: 23, map: [18.5, 3, 1, 1],
    solids: [[0, 19, 42, 4], [0, 0, 42, 7], [0, 7, 1, 12], [41, 7, 1, 12]],
    props: [...row('doorframe', 19, 8), ...row('jars', 13, 16, 27), ...row('bed', 19, 34), ...row('ledgerdesk', 19, 22), ...row('oillamp', 8.9, 20, 30), ...row('ribbon/1', 19, 14), ...row('heater', 19, 28)],
    npcs: [{ id: 'miri', x: 25.4, y: 19, talk: 'C4-miri-grave-1', after: MIRI_LETTERS, requires: 'roots.dead', until: 'mill.fallen', faceLeft: true }],
    exits: [{ rect: [7, 16, 2, 3], to: 'b_cabin', spawn: 'inside', door: true }],
    spawns: { door: [8, 19] },
  },
  {
    ...WOODS, id: 'b_grave', name: 'room.b_grave', music: 'none', width: 50, height: 23, map: [20.5, 2, 2, 1],
    solids: [[0, 19, 50, 4], [0, 0, 1, 15], [49, 0, 1, 19]],
    props: [...back('trunk/0', 19, 10, 46), ...crown(3, 6, 46), ...row('elia', 19, 32), ...row('fence', 19, 32), ...row('fern', 19, 20, 43), ...row('leaves', 19, 26, 37)],
    pickups: [{ kind: 'item', id: 'card.5', x: 39, y: 19, needs: 'C4-grave' }],
    npcs: [{ id: 'miri', x: 31, y: 19, talk: 'C4-miri-grave-2', again: 'C4-miri-grave-3', after: MIRI_LETTERS, requires: 'C4-grave', until: 'roots.dead' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'b_cabin', spawn: 'right' }],
    spawns: { left: [3, 19] },
  },
  {
    // Bajo las raíces: penumbra y túneles que piden la Rodada.
    ...WOODS, id: 'b_roots', name: 'room.b_roots', backdrop: 'sluice', music: 'chamber', width: 104, height: 44, map: [17.5, 4, 4, 2], dark: true,
    solids: [[0, 38, 104, 6], [0, 0, 1, 44], [103, 0, 1, 34], [0, 0, 6, 2], [12, 0, 92, 5], [1, 14, 24, 2], [18, 5, 2, 8], [33, 14, 26, 2], [44, 16, 3, 9], [26, 25, 32, 2], [68, 5, 3, 19], [64, 24, 24, 2], [12, 25, 6, 13], [86, 26, 2, 11]],
    rings: [[29, 9], [62, 12], [96, 12]],
    props: [...row('fern', 14, 12, 50), ...row('fern', 25, 36), ...row('fern', 38, 24, 76), ...row('makerlamp', 14, 9), ...row('makerlamp', 25, 52), ...row('makerlamp', 38, 62, 98), ...row('ribbon/0', 38, 34)],
    enemies: [['bramble', 48, 14], ['logworm', 34, 25], ['spore', 60, 32], ['bramble', 80, 24], ['logworm', 70, 38]],
    pickups: [{ kind: 'gear', id: 'gear.roots', x: 6, y: 38 }, { kind: 'relic', id: 'relic.14', x: 84, y: 24 }],
    exits: [{ rect: [6, 0, 6, 1], to: 'b_cabin', spawn: 'hole', by: 'up' }, { rect: [103, 34, 1, 4], to: 'b_heart', spawn: 'left' }],
    spawns: { top: [9, 14], right: [100.5, 38] },
  },
  {
    // La sembradora trabaja al fondo. Los capullos cuelgan arriba.
    ...WOODS, id: 'b_heart', name: 'room.b_heart', music: 'chamber', width: 40, height: 23, autosave: true, map: [21.5, 5, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 40, 2], [0, 2, 1, 13], [39, 2, 1, 13]],
    platforms: [[3, 9, 7], [30, 9, 7]],
    rings: [[13, 6], [27, 6]],
    props: [...row('fern', 19, 4, 36)],
    npcs: [],
    exits: [{ rect: [0, 15, 1, 4], to: 'b_roots', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'k_gate', spawn: 'left', requires: 'roots.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
