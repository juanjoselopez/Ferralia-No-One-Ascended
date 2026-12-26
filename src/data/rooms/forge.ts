/** Fundición Crisol, parte 2.2: la entrada, los Hornos y las Cadenas. Todo va de oeste a este. */
import type { PropDef, RoomDef, TileRect } from '../../core/types';

const FORGE = { theme: 'forge', backdrop: 'forge', music: 'forge' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

/** Sala con techo, suelo en la fila 19 con roca profunda y salidas a ambos lados. */
const hall = (width: number, ceiling = 4): TileRect[] => [[0, 19, width, 11], [0, 0, width, ceiling], [0, 0, 1, 15], [width - 1, 0, 1, 15]];

const ENTRANCE: RoomDef[] = [
  {
    ...FORGE, id: 'f_gate', name: 'room.f_gate', width: 46, height: 23, map: [0, 5, 2, 1],
    solids: [[0, 19, 46, 4], [0, 0, 46, 9], [0, 9, 1, 6], [45, 9, 1, 6]],
    props: [...row('sign', 19, 8), ...row('crate', 19, 33), ...row('barrel', 19, 36)],
    exits: [{ rect: [0, 15, 1, 4], to: 'g_gate', spawn: 'right' }, { rect: [45, 15, 1, 4], to: 'f_yard', spawn: 'left' }],
    spawns: { left: [3, 19], right: [42.5, 19] },
  },
  {
    // La repisa del engranaje queda a dos saltos: se ve ahora y se alcanza con las Botas.
    ...FORGE, id: 'f_yard', name: 'room.f_yard', width: 96, height: 28, map: [2, 5, 3.5, 1],
    solids: [[0, 24, 96, 4], [0, 0, 96, 3], [0, 3, 1, 17], [95, 3, 1, 17], [28, 21, 8, 3], [48, 21, 10, 3], [62, 8, 24, 2], [80, 3, 1, 1], [85, 3, 1, 5]],
    // Un hueco en el altillo: diecisiete baldosas para tomar carrera.
    bulkheads: [{ id: 'bulk.yard', column: 80, floor: 8 }],
    platforms: [[53, 16, 6], [46, 18, 4]],
    props: [...row('hull', 24, 19), ...row('mold', 24, 40, 74, 80), ...row('crate', 21, 31), ...row('mold', 21, 54), ...row('barrel', 24, 88)],
    npcs: [{ id: 'worker', x: 12, y: 24, talk: 'C2-ship', again: 'C2-ship-2', until: 'crisol.fallen' }],
    enemies: [['slag', 42, 24], ['tallyman', 66, 24], ['slag', 84, 24]],
    pickups: [{ kind: 'gear', id: 'gear.yard', x: 68, y: 8 }, { kind: 'gear', id: 'gear.freight', x: 83, y: 8 }],
    exits: [{ rect: [0, 20, 1, 4], to: 'f_gate', spawn: 'right' }, { rect: [95, 20, 1, 4], to: 'f_dorm', spawn: 'left' }],
    spawns: { left: [3, 24], right: [92.5, 24] },
  },
  {
    // Refugio de la fábrica. Arriba a la derecha, la escalera de la Torre pide las Botas.
    ...FORGE, id: 'f_dorm', name: 'room.f_dorm', music: 'inn', width: 84, height: 32, map: [5.5, 5, 3, 1],
    // Capítulo 10: una reja sin argolla, y un bulto adentro.
    grates: [{ column: 69, floor: 14 }],
    parcels: [[73, 14]],
    platforms: [[65, 14, 4], [61, 18, 3]],
    pickups: [{ kind: 'core', id: 'core.bunk', x: 75.6, y: 14 }],
    solids: [[69, 14, 9, 1], [69, 9, 9, 1], [77, 10, 1, 4], [0, 28, 84, 4], [0, 0, 84, 6], [0, 6, 1, 18], [83, 6, 1, 11], [83, 21, 1, 3], [66, 21, 17, 2]],
    props: [
      ...row('bunk', 28, 8, 24, 44, 64), ...row('tally', 26.4, 13.5), ...row('bench', 28, 34, 50), ...row('barrel', 28, 18), ...row('table', 28, 38),
      ...row('ladder', 28, 74), ...row('ladder', 26, 74), ...row('drain', 25, 74), ...row('bedroll', 28, 57),
    ],
    lanterns: [[2, 30, 14, 7], [30, 64, 13, 9]],
    npcs: [
      { id: 'nadia', x: 19.5, y: 28, talk: 'C2-nadia-1', again: 'C2-nadia-2', after: [{ when: ['C2-nadia-1', 'count.plate.3'], talk: 'C2-nadia-done', once: true }, { when: ['C2-nadia-done'], talk: 'C2-nadia-3' }], until: 'crisol.fallen' },
      { id: 'bruno', x: 36, y: 28, talk: 'C2-bruno-4', after: [{ when: ['brakk.dead'], talk: 'C2-bruno-6' }], until: 'crisol.fallen' },
      { id: 'worker', x: 48, y: 28, talk: 'C2-tools', after: [{ when: ['colada.dead'], talk: 'C2-tools-2' }], until: 'crisol.fallen', faceLeft: true },
      { id: 'brakk', x: 61, y: 28, talk: 'C2-brakk-1', requires: 'brakk.dead', until: 'crisol.fallen', faceLeft: true },
    ],
    examine: [{ x: 13.5, y: 28, talk: 'C2-board' }],
    beacon: { x: 29, y: 28, spawn: 'beacon' },
    exits: [
      { rect: [0, 24, 1, 4], to: 'f_yard', spawn: 'right' }, { rect: [83, 24, 1, 4], to: 'f_first', spawn: 'left' },
      { rect: [73, 25, 2, 3], to: 'f_bridge', spawn: 'hatch', door: true, by: 'up', requires: 'brakk.dead' }, { rect: [83, 17, 1, 4], to: 't_facade', spawn: 'left', needs: 'can.boots' },
    ],
    spawns: { left: [3, 28], right: [80.5, 28], beacon: [29, 28], bridge: [74, 28], tower: [80.5, 21] },
  },
];

const FURNACES: RoomDef[] = [
  {
    ...FORGE, id: 'f_first', name: 'room.f_first', width: 102, height: 30, map: [8.5, 5, 3.5, 1],
    solids: hall(102), carve: [[17, 19, 12, 11], [46, 19, 27, 11]],
    molten: [{ x: 17, w: 12, low: 21 }, { x: 46, w: 27, low: 25, high: 20, ms: 7400 }],
    platforms: [[21, 17, 4], [49, 22, 4], [58, 22, 4], [67, 22, 4]],
    props: [...row('furnace', 19, 8, 38, 92), ...row('mold', 19, 80)],
    enemies: [['slag', 34, 19], ['slag', 84, 19]],
    hints: [{ x: 41, range: 4, text: 'hint.molten', until: 'crisol.fallen' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'f_dorm', spawn: 'right' }, { rect: [101, 15, 1, 4], to: 'f_valves', spawn: 'left' }],
    spawns: { left: [3, 19], right: [98.5, 19] },
  },
  {
    // El último foso, frío y en lo más bajo, deja ver una galería en su pared.
    ...FORGE, id: 'f_valves', name: 'room.f_valves', width: 110, height: 32, map: [12, 5, 4, 1],
    solids: [...hall(110), [0, 30, 110, 2]], carve: [[16, 19, 15, 13], [42, 19, 30, 13], [82, 19, 12, 13], [94, 23, 6, 4]],
    molten: [{ x: 16, w: 15, low: 20, valve: [12.5, 16.4] }, { x: 42, w: 30, low: 21.5, valve: [38.5, 16.4] }, { x: 82, w: 12, low: 27, high: 20, ms: 6800, valve: [79, 16.4] }],
    props: [...row('furnace', 19, 7), ...row('pipe', 19, 35, 76), ...row('mold', 19, 103)],
    enemies: [['slag', 35, 19], ['slag', 76, 19]],
    pickups: [{ kind: 'gear', id: 'gear.valves', x: 98, y: 27 }],
    hints: [{ x: 11, range: 5, text: 'hint.valve', until: 'crisol.fallen' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'f_first', spawn: 'right' }, { rect: [109, 15, 1, 4], to: 'f_bellows', spawn: 'left' }],
    spawns: { left: [3, 19], right: [106.5, 19] },
  },
  {
    ...FORGE, id: 'f_bellows', name: 'room.f_bellows', width: 112, height: 30, map: [16, 5, 4, 1],
    solids: [...hall(112), [94, 14, 8, 2], [31, 9, 11, 1], [41, 4, 1, 5], [35, 4, 1, 1]], carve: [[20, 19, 6, 11], [52, 19, 27, 11]],
    molten: [{ x: 20, w: 6, low: 21 }, { x: 52, w: 27, low: 25, high: 20.5, ms: 7000 }],
    turbines: [{ id: 'bellows.fan', x: 33, y: 6.4, gate: [35, 9] }],
    platforms: [[27, 14, 4], [55, 18, 4], [64, 18, 4], [73, 18, 3], [87, 16, 4]],
    props: [...row('furnace', 19, 10, 44), ...row('mold', 19, 106)],
    enemies: [['bellows', 35, 19], ['slag', 46, 19], ['bellows', 85, 19]],
    pickups: [{ kind: 'item', id: 'plate.1', x: 98, y: 14 }, { kind: 'gear', id: 'gear.bellows', x: 38.6, y: 9 }],
    beacon: { x: 102.6, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'f_valves', spawn: 'right' }, { rect: [111, 15, 1, 4], to: 'f_sluice', spawn: 'left' }],
    spawns: { left: [3, 19], right: [108.5, 19], beacon: [102.6, 19] },
  },
  {
    // Subida en zigzag. Los yunques caen sobre quien se detiene debajo, y después sirven de escalón.
    ...FORGE, id: 'f_sluice', name: 'room.f_sluice', width: 40, height: 58, map: [20, 4, 2, 2],
    solids: [[0, 50, 9, 8], [0, 0, 1, 46], [39, 0, 1, 8], [39, 12, 1, 46], [28, 12, 12, 2], [0, 0, 40, 4], [1, 20, 6, 2], [1, 13, 6, 3], [9, 57, 30, 1]],
    molten: [{ x: 9, w: 30, low: 55, high: 52, ms: 8200 }],
    platforms: [[11, 47, 5], [19, 44, 5], [27, 41, 5], [19, 38, 5], [11, 35, 5], [3, 32, 5], [11, 29, 5], [19, 26, 5], [27, 23, 5], [19, 20, 5], [11, 17, 5], [19, 14, 5]],
    seals: [{ id: 'sluice.root', column: 6, floor: 20 }],
    props: [...row('mold', 12, 34), ...row('barrel', 50, 5)],
    enemies: [['anvil', 21.5, 32], ['bat', 30, 34], ['anvil', 13.5, 22], ['bat', 8, 26]],
    pickups: [{ kind: 'gear', id: 'gear.sluice', x: 3, y: 20 }],
    exits: [{ rect: [0, 46, 1, 4], to: 'f_bellows', spawn: 'right' }, { rect: [39, 8, 1, 4], to: 'f_pit', spawn: 'left' }],
    spawns: { left: [3, 50], right: [36.5, 12] },
  },
  {
    ...FORGE, id: 'f_pit', name: 'room.f_pit', width: 40, height: 23, autosave: true, map: [22, 4, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19], [0, 0, 40, 2]],
    carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    platforms: [[13, 15, 4], [24, 15, 4]],
    exits: [{ rect: [0, 15, 1, 4], to: 'f_sluice', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'f_embers', spawn: 'left', requires: 'colada.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    ...FORGE, id: 'f_embers', name: 'room.f_embers', music: 'chamber', width: 48, height: 23, map: [24, 4, 2, 1],
    solids: [[0, 19, 48, 4], [0, 0, 48, 5], [0, 5, 1, 10], [47, 5, 1, 10], [27, 5, 1, 10]],
    seals: [{ id: 'embers.root', column: 27, floor: 19 }],
    props: [...row('rubble', 19, 8, 21), ...row('furnace', 19, 16)],
    beacon: { x: 38, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'f_pit', spawn: 'right' }, { rect: [47, 15, 1, 4], to: 'f_hooks', spawn: 'left' }],
    spawns: { left: [3, 19], right: [44.5, 19], beacon: [38, 19] },
  },
];

/** Vacío de fábrica: dos orillas y nada debajo. */
const CHAINS: RoomDef[] = [
  {
    ...FORGE, id: 'f_hooks', name: 'room.f_hooks', width: 112, height: 28, map: [26, 4, 4, 1],
    solids: [[0, 19, 14, 9], [49, 19, 9, 9], [96, 19, 16, 9], [0, 0, 112, 3], [0, 3, 1, 12], [111, 3, 1, 12], [49, 3, 1, 6], [57, 3, 1, 6], [49, 9, 3, 1], [55, 9, 3, 1]],
    lids: [{ id: 'lid.hooks', strip: [52, 9, 3] }],
    platforms: [[51, 14, 5]],
    chains: [{ from: [15, 19], to: [47, 19], gap: 8, speed: 62 }, { from: [59, 18], to: [95, 18], gap: 9, speed: -58 }],
    props: [...row('mold', 19, 8, 54), ...row('crate', 19, 106)],
    enemies: [['slag', 55, 19], ['scout', 78, 9], ['slag', 102, 19]],
    pickups: [{ kind: 'gear', id: 'gear.hooks', x: 50.6, y: 9 }, { kind: 'item', id: 'part.1', x: 52, y: 19, needs: 'C3-mateo-1' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'f_embers', spawn: 'right' }, { rect: [111, 15, 1, 4], to: 'f_reverse', spawn: 'left' }],
    spawns: { left: [3, 19], right: [108.5, 19] },
  },
  {
    // Las dos cadenas vienen en contra y demasiado rápido: hay que invertirlas.
    ...FORGE, id: 'f_reverse', name: 'room.f_reverse', width: 108, height: 28, map: [30, 4, 4, 1],
    solids: [[0, 19, 14, 9], [55, 19, 10, 9], [92, 19, 16, 9], [0, 0, 108, 3], [0, 3, 1, 12], [107, 3, 1, 12]],
    levers: [{ id: 'one', x: 9, y: 19 }, { id: 'two', x: 60, y: 19 }],
    chains: [{ from: [15, 19], to: [54, 19], gap: 7.8, speed: -128, lever: 'one' }, { from: [66, 18], to: [91, 18], gap: 8.3, speed: -128, lever: 'two' }],
    props: [...row('mold', 19, 102)],
    enemies: [['scout', 36, 9], ['scout', 74, 8], ['bellows', 103.5, 19]],
    pickups: [{ kind: 'item', id: 'part.2', x: 57, y: 19, needs: 'C3-mateo-1' }],
    hints: [{ x: 9, range: 5, text: 'hint.lever' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'f_hooks', spawn: 'right' }, { rect: [107, 15, 1, 4], to: 'f_press', spawn: 'left' }],
    spawns: { left: [3, 19], right: [104.5, 19] },
  },
  {
    ...FORGE, id: 'f_press', name: 'room.f_press', width: 102, height: 23, map: [34, 4, 3.5, 1],
    solids: [[0, 19, 102, 4], [0, 0, 102, 6], [0, 6, 1, 9], [101, 6, 1, 9], [47, 6, 1, 9], [77, 6, 1, 9]],
    presses: [[16, 19, 13, 2700, 0], [23, 19, 13, 2700, 700], [30, 19, 13, 2700, 1400], [37, 19, 13, 2700, 2100], [85, 19, 13, 2300, 0], [92, 19, 13, 2300, 1100]],
    props: [...row('mold', 19, 8, 56, 70)],
    enemies: [['anvil', 63, 10]],
    pickups: [{ kind: 'item', id: 'plate.2', x: 33.5, y: 19 }, { kind: 'item', id: 'part.3', x: 73, y: 19, needs: 'C3-mateo-1' }],
    beacon: { x: 97, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'f_reverse', spawn: 'right' }, { rect: [101, 15, 1, 4], to: 'f_lift', spawn: 'left' }],
    spawns: { left: [3, 19], right: [98.5, 19], beacon: [97, 19] },
  },
  {
    ...FORGE, id: 'f_lift', name: 'room.f_lift', width: 40, height: 62, map: [37.5, 3, 2, 2],
    solids: [[0, 54, 15, 8], [0, 0, 40, 4], [0, 4, 1, 46], [39, 4, 1, 8], [39, 16, 1, 46], [26, 16, 14, 2], [1, 30, 10, 2]],
    levers: [{ id: 'lift', x: 10, y: 54 }],
    chains: [{ from: [19, 11], to: [19, 59], gap: 12, speed: 62, lever: 'lift' }],
    props: [...row('crate', 54, 5), ...row('mold', 16, 34)],
    enemies: [['bat', 32, 26]],
    pickups: [{ kind: 'gear', id: 'gear.lift', x: 4, y: 30 }],
    exits: [{ rect: [0, 50, 1, 4], to: 'f_press', spawn: 'right' }, { rect: [39, 12, 1, 4], to: 'f_bridge', spawn: 'left' }],
    spawns: { left: [3, 54], right: [36.5, 16] },
  },
  {
    ...FORGE, id: 'f_bridge', name: 'room.f_bridge', width: 40, height: 23, autosave: true, map: [39.5, 3, 2, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19]],
    carve: [[0, 15, 1, 4]],
    platforms: [[8, 15, 4], [28, 15, 4]],
    props: [...row('hatch', 19, 34)],
    exits: [{ rect: [0, 15, 1, 4], to: 'f_lift', spawn: 'right' }, { rect: [33, 16, 2, 3], to: 'f_dorm', spawn: 'bridge', door: true, by: 'down', requires: 'brakk.dead' }],
    spawns: { left: [3, 19], hatch: [34, 19] },
  },
];

export const FURNACE_ROOMS: RoomDef[] = [...ENTRANCE, ...FURNACES];
export const CHAIN_ROOMS: RoomDef[] = CHAINS;
