/** La Geoda, capítulo 6.1: la luz se vuelve sonido y el sonido, luz. */
import type { PropDef, RoomDef } from '../../core/types';

const GEODE = { theme: 'geode', backdrop: 'geode', music: 'geode', quiet: true, dark: 'dim' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const GEODE_ROOMS: RoomDef[] = [
  {
    // Después de horas callando, aquí conviene hacer ruido.
    ...GEODE, id: 'i_crack', name: 'room.i_crack', width: 80, height: 23, map: [1, 1, 3, 1],
    solids: [[0, 19, 80, 4], [0, 0, 80, 5], [0, 5, 1, 10], [79, 5, 1, 10]], carve: [[46, 19, 8, 4]],
    spikes: [[46, 22, 8]],
    chimes: [[21, 19], [33, 5], [43, 19], [57, 19], [68, 5]],
    enemies: [['echobat', 62, 11]],
    hints: [{ x: 18, range: 6, text: 'hint.crystal' }],
    beacon: { x: 9, y: 19, spawn: 'beacon' },
    props: [...row('crystalbed/0', 19, 28, 72), ...row('crystalbed/1', 19, 38, 64)],
    exits: [{ rect: [0, 15, 1, 4], to: 'x_heap', spawn: 'right' }, { rect: [79, 15, 1, 4], to: 'i_choir', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [9, 19], right: [76.5, 19] },
  },
  {
    // La primera compuerta se abre a golpes. La segunda, no: uno de sus cristales está demasiado alto.
    ...GEODE, id: 'i_choir', name: 'room.i_choir', width: 94, height: 28, map: [4, 1, 3.5, 1],
    solids: [[0, 22, 94, 6], [0, 0, 94, 4], [66, 4, 6, 6], [0, 4, 1, 14], [93, 4, 1, 14], [34, 4, 1, 14], [76, 4, 1, 14], [82, 12, 11, 1]],
    chimes: [[18, 22], [28, 22], [58, 22], [69, 10]],
    choirs: [{ id: 'choir.first', column: 34, floor: 22, notes: [0, 1] }, { id: 'choir.high', column: 76, floor: 22, notes: [2, 3] }],
    platforms: [[79, 17, 4]],
    pickups: [{ kind: 'gear', id: 'gear.choir', x: 90, y: 12 }],
    enemies: [['echobat', 64, 13], ['mole', 86, 22]],
    hints: [{ x: 24, range: 6, text: 'hint.choir', until: 'choir.first' }, { x: 64, range: 7, text: 'hint.chime', until: 'choir.high' }],
    props: [...row('crystalbed/0', 22, 9, 52), ...row('crystalbed/1', 22, 40, 88)],
    exits: [{ rect: [0, 18, 1, 4], to: 'i_crack', spawn: 'right' }, { rect: [93, 18, 1, 4], to: 'i_dark', spawn: 'left' }],
    spawns: { left: [3, 22], right: [90.5, 22] },
  },
  {
    // A oscuras: cada cristal que canta enseña el tramo siguiente, y despierta algo.
    ...GEODE, id: 'i_dark', name: 'room.i_dark', width: 114, height: 30, map: [7.5, 1, 4, 1], dark: 'deep',
    solids: [[0, 22, 24, 8], [34, 22, 14, 8], [60, 22, 16, 8], [90, 22, 24, 8], [24, 28, 66, 2], [0, 0, 114, 5], [0, 5, 1, 13], [113, 5, 1, 13], [64, 11, 9, 1]],
    spikes: [[24, 27, 10], [48, 27, 12], [76, 27, 14]],
    platforms: [[53, 20, 3], [81, 19, 4]],
    chimes: [[14, 22], [22, 22], [36, 22], [46, 22], [54.5, 20], [62, 22], [74, 22], [83, 19], [92, 22]],
    enemies: [['dangler', 40, 7.8], ['echobat', 55, 13], ['dangler', 68, 14.8], ['echobat', 86, 13], ['golem', 100, 22]],
    pickups: [{ kind: 'gear', id: 'gear.dark', x: 69, y: 11 }],
    props: [...row('crystalbed/1', 22, 7, 105), ...row('crystalbed/0', 22, 42, 69)],
    exits: [{ rect: [0, 18, 1, 4], to: 'i_choir', spawn: 'right' }, { rect: [113, 18, 1, 4], to: 'i_echo', spawn: 'left' }],
    spawns: { left: [3, 22], right: [110.5, 22] },
  },
  {
    // Una bandada que repite todo. Tres cristales lejos entre sí, y poco tiempo para que canten juntos.
    ...GEODE, id: 'i_echo', name: 'room.i_echo', width: 98, height: 34, map: [11.5, 1, 3.5, 1],
    solids: [[0, 28, 98, 6], [0, 0, 98, 4], [0, 4, 1, 20], [97, 4, 1, 20], [17, 4, 6, 10], [36, 20, 12, 1], [66, 14, 14, 1], [80, 4, 1, 6], [80, 14, 17, 1]],
    platforms: [[24, 24, 5], [30, 21, 4], [52, 18, 5], [59, 16, 4]],
    chimes: [[20, 14], [42, 20], [71, 14]],
    choirs: [{ id: 'choir.echo', column: 80, floor: 14, notes: [0, 1, 2] }],
    enemies: [['echobat', 26, 14], ['echobat', 42, 12], ['echobat', 58, 10], ['echobat', 72, 22], ['mole', 56, 28], ['prospector', 84, 28]],
    pickups: [{ kind: 'item', id: 'item.shard', x: 92, y: 14 }],
    hints: [{ x: 73, range: 5, rows: [5, 14], text: 'hint.choir', until: 'choir.echo' }],
    props: [...row('crystalbed/0', 28, 12, 70), ...row('crystalbed/1', 28, 48, 90)],
    exits: [{ rect: [0, 24, 1, 4], to: 'i_dark', spawn: 'right' }, { rect: [97, 24, 1, 4], to: 'i_song', spawn: 'left' }],
    spawns: { left: [3, 28], right: [94.5, 28] },
  },
  {
    // La puerta canta cinco notas y espera que se las devuelvan en orden.
    ...GEODE, id: 'i_song', name: 'room.i_song', width: 84, height: 30, map: [15, 1, 3, 1],
    solids: [[0, 26, 84, 4], [0, 0, 84, 4], [0, 4, 1, 18], [83, 4, 1, 18], [70, 4, 1, 18]],
    platforms: [[21, 19, 6], [45, 19, 6]],
    chimes: [[12, 26], [24, 19], [36, 26], [48, 19], [60, 26]],
    choirs: [{ id: 'choir.song', column: 70, floor: 26, notes: [2, 0, 3, 1, 4], ordered: true }],
    hints: [{ x: 30, range: 12, text: 'hint.song', until: 'choir.song' }],
    props: [...row('crystalbed/1', 26, 6, 42), ...row('crystalbed/0', 26, 54, 77)],
    exits: [{ rect: [0, 22, 1, 4], to: 'i_echo', spawn: 'right' }, { rect: [83, 22, 1, 4], to: 'i_well', spawn: 'top' }],
    spawns: { left: [3, 26], right: [80.5, 26] },
  },
  {
    // Bajada entre agujas. Los colgantes se confunden con cualquier cosa.
    ...GEODE, id: 'i_well', name: 'room.i_well', width: 48, height: 66, map: [18, 1, 2, 3],
    solids: [[0, 12, 20, 2], [30, 22, 18, 2], [0, 32, 20, 2], [30, 43, 18, 2], [0, 53, 18, 2], [0, 62, 48, 4], [0, 0, 1, 8], [0, 12, 1, 54], [47, 0, 1, 58], [0, 0, 48, 3]],
    platforms: [[22, 16, 4], [26, 19, 4], [24, 26, 4], [22, 29, 3], [22, 36, 4], [26, 40, 4], [24, 47, 4], [20, 50, 4], [22, 57, 5]],
    chimes: [[12, 12], [40, 22], [8, 32], [38, 43], [10, 53], [36, 62]],
    enemies: [['dangler', 36, 26.8], ['echobat', 24, 34], ['dangler', 8, 36.8], ['golem', 10, 32], ['echobat', 26, 53], ['dangler', 38, 47.8]],
    pickups: [{ kind: 'gear', id: 'gear.well', x: 4, y: 53 }],
    beacon: { x: 32, y: 62, spawn: 'beacon' },
    props: [...row('crystalbed/0', 12, 6), ...row('crystalbed/1', 22, 34), ...row('crystalbed/0', 43, 44), ...row('crystalbed/1', 62, 10)],
    exits: [{ rect: [0, 8, 1, 4], to: 'i_song', spawn: 'right' }, { rect: [47, 58, 1, 4], to: 'i_post', spawn: 'left' }],
    spawns: { top: [3, 12], beacon: [32, 62], bottom: [44.5, 62] },
  },
  {
    // Aquí se puede hablar: Grit conoce cada piedra de este techo.
    ...GEODE, id: 'i_post', name: 'room.i_post', width: 40, height: 23, map: [20, 3, 1.5, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 40, 5], [0, 5, 1, 10], [39, 5, 1, 10]],
    chimes: [[9, 19], [31, 19]],
    loose: [[14, 5, 12]],
    npcs: [{ id: 'grit', x: 12, y: 19, talk: 'C6-grit-1', again: 'C6-grit-2', after: [{ when: ['count.telltale.5', 'C6-grit-1'], talk: 'C6-grit-3', once: true }, { when: ['C6-grit-3'], talk: 'C6-grit-5' }], requires: 'grit.dead', until: 'basalto.dead' }],
    marks: [{ id: 'mark.post', column: 38, floor: 19 }],
    hints: [{ x: 32, range: 7, text: 'hint.seismic', until: 'mark.post' }],
    props: [...row('crystalbed/0', 19, 4), ...row('crystalbed/1', 19, 35)],
    exits: [{ rect: [0, 15, 1, 4], to: 'i_well', spawn: 'bottom' }, { rect: [39, 15, 1, 4], to: 'tu_door', spawn: 'left', requires: 'grit.dead' }],
    spawns: { left: [3, 19], right: [35, 19] },
  },
];
