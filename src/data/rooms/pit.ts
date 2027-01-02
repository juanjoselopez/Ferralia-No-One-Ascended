/** Torres de quema y el Pozo, capítulo 5.2: primero demasiada luz, después todos los pisos hacia abajo. */
import type { PropDef, RoomDef } from '../../core/types';

const BURN = { theme: 'burn', backdrop: 'burn', music: 'burn', tar: true } as const;
const PIT = { theme: 'pit', backdrop: 'pit', music: 'pit', tar: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const FLARE_ROOMS: RoomDef[] = [
  {
    ...BURN, id: 'q_foot', name: 'room.q_foot', width: 60, height: 23, map: [1, 6, 3, 1],
    solids: [[0, 19, 60, 4], [0, 0, 1, 19], [59, 0, 1, 15]],
    props: [...row('liftdoor', 19, 6), ...row('sign/fire', 19, 24), ...row('drum', 19, 34, 35.6), ...row('lamp/on', 19, 12, 46), ...row('pipe', 19, 52)],
    flares: [[41, 19, 8, 3200, 0]],
    beacon: { x: 18, y: 19, spawn: 'beacon' },
    exits: [{ rect: [5, 16, 2, 3], to: 'o_gate', spawn: 'lift', door: true }, { rect: [59, 15, 1, 4], to: 'q_stairs', spawn: 'bottom' }],
    spawns: { lift: [6, 19], beacon: [18, 19], right: [56.5, 19] },
  },
  {
    // Escaleras de servicio: se sube cuando la llama descansa.
    ...BURN, id: 'q_stairs', name: 'room.q_stairs', width: 48, height: 60, map: [4, 4, 2, 3],
    // Dos chimeneas de fuego cruzan la torre entera: cada piso se parte donde pasan.
    solids: [[0, 56, 48, 4], [0, 0, 1, 52], [47, 12, 1, 48], [47, 0, 1, 8], [17, 47, 8, 1], [31, 47, 16, 1], [1, 38, 10, 1], [17, 38, 16, 1], [17, 29, 8, 1], [31, 29, 16, 1], [1, 20, 10, 1], [17, 20, 16, 1], [16, 12, 32, 1], [1, 11, 5, 1]],
    platforms: [[4, 51, 6], [38, 42, 6], [4, 33, 6], [38, 24, 6], [5, 16, 6]],
    flares: [[14, 56, 13, 3400, 0], [28, 56, 40, 3400, 0.5], [28, 38, 21, 3400, 0.25]],
    props: [...row('drum', 56, 30), ...row('pipe', 56, 40), ...row('sign/fire', 47, 43)],
    enemies: [['burner', 22, 34], ['torch', 6, 26], ['walker', 27, 20]],
    pickups: [{ kind: 'relic', id: 'relic.17', x: 3, y: 11 }],
    exits: [{ rect: [0, 52, 1, 4], to: 'q_foot', spawn: 'right' }, { rect: [47, 8, 1, 4], to: 'q_burn', spawn: 'left' }],
    spawns: { bottom: [3, 56], top: [44.5, 12] },
  },
  {
    // Pasarelas entre torres. Abajo no hay nada.
    ...BURN, id: 'q_burn', name: 'room.q_burn', width: 116, height: 26, map: [6, 4, 4, 1],
    solids: [[0, 19, 16, 7], [100, 19, 16, 7], [0, 0, 1, 15], [115, 0, 1, 15], [50, 19, 14, 7]],
    platforms: [[21, 18, 6], [32, 16, 6], [42, 18, 5], [69, 18, 5], [79, 16, 6], [90, 18, 6], [55, 9, 5]],
    flares: [[29.5, 26, 10, 3000, 0], [40, 26, 10, 3000, 0.5], [57, 19, 11, 3400, 0.2], [76.5, 26, 10, 3000, 0.1], [87.5, 26, 10, 3000, 0.6]],
    rings: [[49, 8]],
    props: [...row('drum', 19, 6, 108), ...row('sign/fire', 19, 12), ...row('lamp/on', 19, 104)],
    enemies: [['torch', 60, 12], ['burner', 84, 10], ['walker', 106, 19]],
    pickups: [{ kind: 'gear', id: 'gear.burn', x: 57.5, y: 9 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'q_stairs', spawn: 'top' }, { rect: [115, 15, 1, 4], to: 'q_walk', spawn: 'left' }],
    spawns: { left: [3, 19], right: [112.5, 19] },
  },
  {
    // De torre en torre con el Garfio, entre Quemadores.
    ...BURN, id: 'q_walk', name: 'room.q_walk', width: 112, height: 26, map: [10, 4, 4, 1],
    solids: [[0, 19, 18, 7], [40, 19, 12, 7], [76, 19, 12, 7], [98, 19, 14, 7], [0, 0, 1, 15], [111, 0, 1, 15]],
    rings: [[23, 10], [33, 10], [58, 10], [69, 10]],
    platforms: [[91, 17, 4]],
    flares: [[48, 19, 10, 3200, 0], [84, 19, 10, 3200, 0.5]],
    props: [...row('drum', 19, 8, 104), ...row('pipe', 19, 13, 107)],
    enemies: [['torch', 28, 15], ['torch', 63, 15], ['burner', 94, 12]],
    exits: [{ rect: [0, 15, 1, 4], to: 'q_burn', spawn: 'right' }, { rect: [111, 15, 1, 4], to: 'q_vents', spawn: 'bottom' }],
    spawns: { left: [3, 19], right: [108.5, 19] },
  },
  {
    // El aire caliente de la quema infla el Manto.
    ...BURN, id: 'q_vents', name: 'room.q_vents', width: 46, height: 60, map: [14, 2, 2, 3],
    solids: [[0, 56, 46, 4], [0, 0, 1, 52], [45, 12, 1, 48], [45, 0, 1, 8], [22, 41, 23, 1], [1, 27, 20, 1], [30, 12, 15, 1], [1, 15, 5, 1]],
    drafts: [[14, 56, 38], [33, 41, 24], [24, 27, 9]],
    platforms: [[26, 27, 5]],
    flares: [[38, 41, 33, 3000, 0], [10, 27, 19, 3000, 0.5]],
    rings: [[13, 14]],
    props: [...row('drum', 56, 34), ...row('pipe', 56, 26), ...row('lamp/on', 12, 40)],
    enemies: [['torch', 40, 50], ['burner', 12, 20], ['torch', 40, 20]],
    pickups: [{ kind: 'gear', id: 'gear.vents', x: 3, y: 15 }],
    exits: [{ rect: [0, 52, 1, 4], to: 'q_walk', spawn: 'right' }, { rect: [45, 8, 1, 4], to: 'q_office', spawn: 'left' }],
    spawns: { bottom: [3, 56], top: [42.5, 12] },
  },
  {
    ...BURN, id: 'q_office', name: 'room.q_office', width: 40, height: 23, map: [16, 2, 1.5, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    props: [...row('officewindow', 15, 20), ...row('desk', 19, 7), ...row('filecabinet', 19, 34)],
    exits: [{ rect: [0, 15, 1, 4], to: 'q_vents', spawn: 'top' }, { rect: [39, 15, 1, 4], to: 'z_mouth', spawn: 'left', requires: 'mabel.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];

export const PIT_ROOMS: RoomDef[] = [
  {
    // La boca del Pozo: tres suelos agrietados, uno debajo de otro.
    ...PIT, id: 'z_mouth', name: 'room.z_mouth', width: 56, height: 44, map: [17.5, 2, 2.5, 2],
    solids: [[0, 12, 56, 2], [0, 21, 56, 2], [0, 30, 56, 2], [0, 40, 56, 4], [0, 0, 1, 8], [0, 12, 1, 32], [55, 0, 1, 36]],
    carve: [[26, 12, 6, 2], [38, 21, 6, 2], [12, 30, 6, 2]],
    floors: [{ id: 'mouth.1', strip: [26, 12, 6] }, { id: 'mouth.2', strip: [38, 21, 6] }, { id: 'mouth.3', strip: [12, 30, 6] }],
    props: [...row('drum', 12, 10, 46), ...row('pipe', 21, 14), ...row('filecabinet', 30, 40), ...row('sign/drill', 12, 21), ...row('lamp/on', 40, 44)],
    enemies: [['walker', 16, 21], ['torch', 40, 28], ['tar', 34, 40]],
    hints: [{ x: 24, range: 6, rows: [4, 12], text: 'hint.drill', until: 'mouth.1' }],
    beacon: { x: 7, y: 12, spawn: 'beacon' },
    exits: [{ rect: [0, 8, 1, 4], to: 'q_office', spawn: 'right' }, { rect: [55, 36, 1, 4], to: 'z_offices', spawn: 'top' }],
    spawns: { left: [3, 12], beacon: [7, 12], bottom: [52.5, 40] },
  },
  {
    // En cada piso hay más de un suelo que ceder. No todos convienen.
    ...PIT, id: 'z_offices', name: 'room.z_offices', width: 48, height: 58, map: [20, 3, 2, 3],
    solids: [[0, 10, 48, 2], [0, 20, 48, 2], [0, 31, 48, 2], [0, 42, 48, 2], [0, 54, 48, 4], [0, 0, 1, 6], [0, 10, 1, 48], [47, 0, 1, 50], [23, 33, 1, 9]],
    carve: [[12, 10, 3, 2], [30, 10, 3, 2], [6, 20, 3, 2], [38, 20, 3, 2], [14, 31, 3, 2], [33, 31, 3, 2], [18, 42, 3, 2], [40, 42, 3, 2]],
    floors: [{ id: 'offices.1', strip: [12, 10, 3] }, { id: 'offices.2', strip: [30, 10, 3] }, { id: 'offices.3', strip: [6, 20, 3] }, { id: 'offices.4', strip: [38, 20, 3] }, { id: 'offices.5', strip: [14, 31, 3] }, { id: 'offices.6', strip: [33, 31, 3] }, { id: 'offices.7', strip: [18, 42, 3] }, { id: 'offices.8', strip: [40, 42, 3] }],
    spikes: [[34, 19, 4], [10, 30, 4]],
    gas: [{ rect: [24, 34, 14, 8] }],
    props: [...row('filecabinet', 10, 24), ...row('desk', 20, 22), ...row('filecabinet', 31, 26), ...row('desk', 42, 9), ...row('pipe', 54, 30)],
    enemies: [['walker', 18, 20], ['burner', 30, 27], ['tar', 8, 42], ['walker', 24, 54]],
    pickups: [{ kind: 'gear', id: 'gear.offices', x: 44, y: 42 }],
    exits: [{ rect: [0, 6, 1, 4], to: 'z_mouth', spawn: 'bottom' }, { rect: [47, 50, 1, 4], to: 'z_strata', spawn: 'top' }],
    spawns: { top: [3, 10], bottom: [44.5, 54] },
  },
  {
    // Capas: primero hormigón, después hueso de bosque.
    ...PIT, id: 'z_strata', name: 'room.z_strata', backdrop: 'rock', width: 48, height: 62, map: [22, 5, 2, 3],
    solids: [[0, 10, 48, 2], [0, 22, 48, 2], [0, 34, 48, 2], [0, 46, 48, 2], [0, 58, 48, 4], [0, 0, 1, 6], [0, 10, 1, 52], [47, 0, 1, 54]],
    carve: [[36, 10, 6, 2], [8, 22, 6, 2], [30, 34, 3, 2], [42, 34, 3, 2], [6, 46, 3, 2], [20, 46, 3, 2]],
    floors: [{ id: 'strata.1', strip: [36, 10, 6] }, { id: 'strata.2', strip: [8, 22, 6] }, { id: 'strata.3', strip: [30, 34, 3] }, { id: 'strata.4', strip: [42, 34, 3] }, { id: 'strata.5', strip: [6, 46, 3] }, { id: 'strata.6', strip: [20, 46, 3] }],
    flares: [[24, 22, 13, 3000, 0], [18, 34, 25, 3000, 0.4], [34, 46, 37, 2800, 0.2]],
    props: [...row('fossil/0', 22, 38), ...row('fossil/1', 34, 10), ...row('fossil/0', 46, 40), ...row('fossil/1', 58, 24), ...row('drum', 10, 14)],
    enemies: [['tar', 30, 22], ['torch', 20, 44], ['walker', 14, 46], ['tar', 34, 58]],
    pickups: [{ kind: 'relic', id: 'relic.18', x: 44, y: 46 }],
    exits: [{ rect: [0, 6, 1, 4], to: 'z_offices', spawn: 'bottom' }, { rect: [47, 54, 1, 4], to: 'z_rock', spawn: 'left' }],
    spawns: { top: [3, 10], bottom: [44.5, 58] },
  },
  {
    // La roca. Alguien estuvo aquí mucho antes, y no sacaba nada: medía.
    ...PIT, id: 'z_rock', name: 'room.z_rock', backdrop: 'rock', width: 86, height: 26, map: [24, 7, 3.5, 1], dark: true, music: 'chamber',
    solids: [[0, 19, 86, 7], [0, 0, 1, 15], [85, 0, 1, 15], [60, 8, 10, 1]], carve: [[30, 19, 12, 2]],
    mud: [[30, 19, 12]],
    glints: [[33, 15, 3], [48, 15, 3], [54, 11, 3]],
    props: [...row('fossil/0', 19, 14), ...row('makergauge', 19, 50), ...row('fossil/1', 19, 24, 66), ...row('pillar', 19, 58).map((prop) => ({ ...prop, alpha: 0.6 })), ...row('liftdoor', 19, 80)],
    enemies: [['lamper', 26, 11], ['tar', 62, 19]],
    pickups: [{ kind: 'gear', id: 'gear.rock', x: 66, y: 8 }],
    beacon: { x: 74, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'z_strata', spawn: 'bottom' }, { rect: [85, 15, 1, 4], to: 'z_lift', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [74, 19], right: [82.5, 19] },
  },
  {
    // La sala de juntas de Varga es un ascensor. Tres pisos, uno por fase.
    ...PIT, id: 'z_lift', name: 'room.z_lift', width: 40, height: 58, map: [27.5, 7, 1.5, 2], autosave: true,
    solids: [[0, 19, 40, 2], [0, 36, 40, 2], [0, 53, 40, 5], [0, 0, 1, 15], [0, 19, 1, 39], [39, 0, 1, 58]],
    carve: [[9, 19, 6, 2], [25, 19, 6, 2], [9, 36, 6, 2], [25, 36, 6, 2]],
    props: [{ frame: 'prop/boardtable', x: 20, y: 19 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'z_rock', spawn: 'right' }],
    spawns: { left: [3, 19], middle: [8, 36], low: [8, 53] },
  },
  {
    // La salida, a oscuras. En cada cruce alguien señala.
    ...PIT, id: 'z_exit', name: 'room.z_exit', width: 48, height: 64, map: [26, 4, 1.5, 3], dark: 'deep', music: 'song',
    solids: [[0, 60, 48, 4], [0, 0, 1, 64], [47, 12, 1, 52], [47, 0, 1, 8], [1, 51, 18, 1], [27, 51, 20, 1], [8, 42, 39, 1], [1, 33, 16, 1], [25, 33, 22, 1], [1, 23, 37, 1], [22, 12, 26, 1]],
    platforms: [[20, 55, 6], [3, 47, 4], [41, 47, 4], [18, 37, 6], [3, 28, 5], [40, 28, 5], [14, 18, 6]],
    props: [...row('pipe', 60, 12), ...row('fossil/1', 60, 36), ...row('filecabinet', 42, 30), ...row('desk', 23, 24), ...row('drum', 33, 40)],
    lamps: [{ x: 5, y: 56, on: true }],
    exits: [{ rect: [47, 8, 1, 4], to: 'e_pier', spawn: 'beacon' }],
    spawns: { bottom: [5, 60] },
  },
];
