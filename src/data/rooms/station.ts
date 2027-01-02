/**
 * Segunda mitad del Subsuelo: donde vive gente y donde esperaron los Hacedores.
 * Estas salas separan a los jefes entre sí y dan tiempo a la historia.
 */
import type { PropDef, RoomDef } from '../../core/types';

const SEWER = { theme: 'sewer', backdrop: 'sewer', music: 'sewer' } as const;
const MAKER = { theme: 'maker', backdrop: 'chamber', music: 'chamber' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));
const back = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y, alpha: 0.65 }));

export const STATION_ROOMS: RoomDef[] = [
  {
    // Esclusas: se baja a pie, se cruza en balsa y se vuelve a subir con vapor.
    ...SEWER, id: 'u_lock', name: 'room.u_lock', width: 44, height: 44, map: [36, 4, 1.5, 2],
    solids: [[0, 0, 44, 4], [0, 0, 2, 44], [42, 0, 2, 44], [0, 40, 44, 4], [26, 13, 16, 2], [10, 22, 22, 2], [0, 26, 5, 2], [2, 10, 6, 1], [3, 4, 1, 2]],
    carve: [[0, 6, 2, 4], [42, 9, 2, 4], [0, 22, 2, 4], [13, 40, 17, 3]],
    liquids: [[13, 40, 17, 3]],
    rinses: true,
    seals: [{ id: 'seal.river', column: 3, floor: 10 }],
    platforms: [[14, 19, 5], [20, 16, 5], [2, 17, 7], [10, 13, 3]],
    vents: [[7.5, 40, 19.5]],
    rafts: [[15.6, 27.4, 39.6]],
    props: [...back('pipe/v', 13, 36), ...back('pipe/v', 36, 38), ...back('pipe/v', 22, 24), ...back('pipe/h', 32, 20), ...row('valve', 20.4, 13), ...row('barrel', 13, 39), ...row('drain', 34, 22)],
    enemies: [['meter', 16, 22], ['blob', 26, 22], ['crawler', 36, 17.6], ['blob', 36, 40]],
    pickups: [{ kind: 'gear', id: 'gear.lock', x: 3.4, y: 17 }, { kind: 'item', id: 'letter.1', x: 40, y: 40 }],
    hints: [{ x: 31, range: 4, rows: [28, 40], text: 'hint.raft' }, { x: 9, range: 4, rows: [20, 40], text: 'hint.steam' }],
    exits: [{ rect: [43, 9, 1, 4], to: 'u_canal', spawn: 'left' }, { rect: [0, 22, 1, 4], to: 'u_camp', spawn: 'right' }, { rect: [0, 6, 1, 4], to: 'r_lock', spawn: 'bottom', requires: 'C3-01' }],
    spawns: { right: [39.5, 13], left: [3, 26], river: [5.4, 10] },
  },
  {
    // Campamento: primer refugio, con quienes dejaron de subir a la fila.
    ...SEWER, id: 'u_camp', name: 'room.u_camp', music: 'miri', width: 72, height: 23, map: [33.5, 5, 2.5, 1],
    solids: [[0, 19, 72, 4], [0, 0, 72, 5], [0, 5, 1, 14], [71, 5, 1, 14], [50, 17, 8, 2]],
    carve: [[0, 15, 1, 4], [71, 15, 1, 4]],
    props: [
      ...back('pipe/h', 10, 14, 36, 62), ...back('pipe/v', 14, 26), ...row('bedroll', 19, 40, 45, 24), ...row('heater', 19, 34), ...row('bench', 19, 30), ...row('crate', 17, 56), ...row('barrel', 17, 51),
      ...row('stall', 19, 16), ...row('bunk', 19, 62), ...row('loot/2', 19, 21),
    ],
    lanterns: [[4, 26, 8, 7], [26, 50, 8, 8], [50, 69, 8, 6]],
    npcs: [
      {
        id: 'tula', x: 47.5, y: 19, talk: 'C1-tula-1', again: 'C1-tula-2', requires: 'C1-camp',
        after: [{ when: ['C1-tula-clock'], talk: 'C1-tula-3' }, { when: ['C1-tula-1', 'item.clock'], talk: 'C1-tula-clock', once: true }, { when: ['C1-plaza-lia', 'item.filter'], talk: 'C1-tula-water', once: true },
          { when: ['C2-01'], talk: 'C2-tula-mirror-1', once: true }, { when: ['C2-tula-mirror-1', 'item.mirror'], talk: 'C2-tula-mirror-2', once: true }, { when: ['C2-tula-mirror-2'], talk: 'C2-tula-mirror-3' }, { when: ['C3-11'], talk: 'C3-tula' }, { when: ['C6-count-3'], talk: 'C6-tula' }],
      },
      {
        id: 'moss', x: 27, y: 19, talk: 'C1-moss', again: 'C1-moss-2',
        after: [{ when: ['C1-moss', 'kill.blob.8'], talk: 'C1-moss-done', once: true }, { when: ['C1-moss-done'], talk: 'C1-moss-3' }, { when: ['C3-11'], talk: 'C3-moss-1', once: true }, { when: ['C3-moss-2'], talk: 'C3-moss-3' }, { when: ['C6-count-3'], talk: 'C6-moss' }],
      },
      {
        id: 'grit', x: 38, y: 19, talk: 'C6-grit-4', requires: 'C6-count-3', faceLeft: true,
        after: [{ when: ['C6-count-3'], talk: 'C6-grit-1', once: true }, { when: ['count.telltale.5', 'C6-grit-1'], talk: 'C6-grit-3', once: true }, { when: ['C6-grit-1'], talk: 'C6-grit-2' }, { when: ['C6-grit-3'], talk: 'C6-grit-4' }],
      },
    ],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    exits: [{ rect: [71, 15, 1, 4], to: 'u_lock', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'u_sump', spawn: 'right' }, { rect: [43, 16, 2, 3], to: 'j_crack', spawn: 'door', door: true, requires: 'C6-02' }],
    spawns: { right: [68.5, 19], left: [3, 19], beacon: [11, 19], hole: [44, 19] },
  },
  {
    // Estación de reparto: el nivel del agua baja marca a marca, igual que en los informes de Miri.
    ...MAKER, id: 'u_station', name: 'room.u_station', width: 122, height: 23, map: [26.5, 5, 3, 1],
    solids: [[99, 12, 9, 1], [99, 7, 9, 1], [107, 8, 1, 4], [0, 19, 122, 4], [0, 0, 122, 6], [0, 6, 1, 13], [121, 6, 1, 13], [56, 6, 2, 8]],
    carve: [[0, 15, 1, 4], [121, 15, 1, 4], [80, 19, 9, 4], [18, 19, 11, 4], [58, 1, 4, 5], [62, 1, 10, 4]],
    // Capítulo 10: la argolla está del otro lado de los barrotes.
    grates: [{ id: 'grate.turnstile', column: 99, floor: 12, tug: [104, 9] }],
    platforms: [[95, 12, 4], [91, 16, 3], [62, 15, 4]],
    // El desván del andén: la compuerta pide un arco que salte de terminal en terminal.
    bridges: [{ id: 'station.bridge', column: 64, floor: 5, nodes: [[61.8, 17.4], [60.6, 9.6], [63.4, 2.4]] }],
    spikes: [[80, 22, 9], [18, 22, 11]],
    props: [
      ...back('pillar', 19, 116, 94, 70, 38, 8), ...row('gauge/1', 19, 105), ...row('gauge/2', 19, 66), ...row('gauge/3', 19, 13), ...row('bench', 19, 110, 100, 95, 75, 61, 45, 35),
      ...row('mural/truth', 16.6, 50), ...row('drain', 13, 90, 78, 40, 28), ...row('barrel', 19, 92),
    ],
    enemies: [['rat', 98, 19], ['rat', 93, 19], ['bat', 84, 9], ['tallyman', 71, 19], ['rat', 60, 19], ['bat', 46, 9], ['collector', 38, 19], ['bat', 24, 9]],
    pickups: [{ kind: 'gear', id: 'gear.turnstile', x: 105.6, y: 12 }, { kind: 'core', id: 'core.loft', x: 69, y: 5 }],
    recalls: [{ x: 40, y: 19, talk: 'C2-recall-queue' }, { x: 40, y: 19, talk: 'C3-recall-station', needs: 'sound.got' }],
    runners: [[58, 19, -1, 9]],
    exits: [{ rect: [121, 15, 1, 4], to: 'u_junction', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'u_archive', spawn: 'right' }],
    spawns: { right: [118.5, 19], left: [3, 19] },
  },
  {
    // Archivo: se sube con un nodo que enciende plataformas por unos segundos.
    ...MAKER, id: 'u_archive', name: 'room.u_archive', width: 44, height: 36, map: [24.5, 4, 2, 2],
    solids: [[0, 0, 44, 5], [0, 0, 2, 36], [42, 0, 2, 36], [0, 32, 44, 4], [12, 23, 30, 2], [0, 13, 18, 2]],
    carve: [[42, 28, 2, 4], [0, 9, 2, 4]],
    platforms: [[4, 29, 5], [5, 26, 5]],
    props: [...row('archive', 32, 34, 28, 16, 22), ...row('archive', 23, 18, 24), ...back('pillar', 13, 7), ...row('bench', 32, 10)],
    enemies: [['rat', 20, 32], ['crawler', 24, 27.4], ['bat', 10, 19], ['bat', 30, 12]],
    pickups: [{ kind: 'relic', id: 'relic.3', x: 40, y: 23 }],
    hints: [{ x: 33, range: 4, rows: [14, 32], text: 'hint.light' }],
    exits: [{ rect: [43, 28, 1, 4], to: 'u_station', spawn: 'left' }, { rect: [0, 9, 1, 4], to: 'u_webs', spawn: 'right' }],
    spawns: { right: [39.5, 32], left: [4, 13] },
  },
  {
    // Túnel de hilos: anuncia a la Hilandera mucho antes de verla.
    ...SEWER, id: 'u_webs', name: 'room.u_webs', width: 92, height: 28, map: [22, 4, 2.5, 1],
    solids: [[0, 21, 92, 7], [0, 0, 92, 5], [0, 5, 1, 16], [91, 5, 1, 16], [14, 10, 8, 2], [22, 10, 1, 7]],
    carve: [[0, 17, 1, 4], [91, 17, 1, 4], [62, 21, 9, 4], [34, 21, 13, 4], [47, 22, 8, 3]],
    liquids: [[62, 21, 9, 4], [34, 21, 13, 4], [47, 22, 8, 3]],
    platforms: [[39, 18, 4]],
    props: [
      ...[4, 30, 50, 74].map((x): PropDef => ({ frame: 'prop/web', x: x + 2.6, y: 9.9, alpha: 0.8 })), ...[22, 45, 66, 88].map((x): PropDef => ({ frame: 'prop/web', x: x - 0.6, y: 9.9, alpha: 0.8, flip: true })),
      ...[80, 57, 31].map((x): PropDef => ({ frame: 'prop/cocoon', x, y: 12, alpha: 0.75 })), ...row('crate', 21, 86), ...row('heap/2', 21, 54), ...row('letter', 21, 27),
    ],
    enemies: [['crawler', 82, 7.6], ['crawler', 74, 7.6], ['rat', 58, 21], ['crawler', 53, 7.6], ['crawler', 41, 7.6], ['collector', 29, 21], ['crawler', 10, 7.6]],
    pickups: [{ kind: 'gear', id: 'gear.webs', x: 16, y: 10 }, { kind: 'gear', id: 'gear.webs.deep', x: 53, y: 25 }, { kind: 'item', id: 'letter.2', x: 5.5, y: 21 }],
    exits: [{ rect: [91, 17, 1, 4], to: 'u_archive', spawn: 'left' }, { rect: [0, 17, 1, 4], to: 'u_nest', spawn: 'right' }],
    spawns: { right: [88.5, 21], left: [3, 21] },
  },
  {
    // Capilla: sin enemigos. La puerta por la que «ascendieron» lleva un solo piso más arriba.
    ...MAKER, id: 'u_shrine', name: 'room.u_shrine', width: 58, height: 23, map: [16, 4, 1.5, 1],
    solids: [[0, 19, 58, 4], [0, 0, 58, 5], [0, 5, 1, 14], [57, 5, 1, 14], [22, 17, 16, 2], [45, 5, 1, 5], [52, 5, 1, 5], [49, 9, 3, 1], [1, 10, 14, 1], [10, 5, 1, 1]],
    lids: [{ id: 'lid.shrine', strip: [46, 9, 3] }],
    platforms: [[45, 14, 5], [17, 14, 4]],
    chimes: [[20, 5], [40, 5]],
    choirs: [{ id: 'choir.shrine', column: 10, floor: 10, notes: [0, 1] }],
    pickups: [{ kind: 'core', id: 'core.shrine', x: 50.5, y: 9 }, { kind: 'gear', id: 'gear.shrine', x: 4, y: 10 }],
    carve: [[0, 15, 1, 4], [57, 15, 1, 4]],
    props: [...back('pillar', 19, 50, 44, 16), ...row('elevator', 17, 30), ...row('altar', 17, 25.6), ...row('bench', 19, 42, 19), ...row('mural/myth', 16.6, 46)],
    lanterns: [[18, 42, 8, 9]],
    examine: [{ x: 25.6, y: 17, talk: 'C1-altar', after: [{ when: ['C1-olmo-doubt'], talk: 'C1-olmo-lamp', once: true }, { when: ['C1-olmo-lamp'], talk: 'C1-altar-2' }] }],
    beacon: { x: 9, y: 19, spawn: 'beacon' },
    recalls: [{ x: 25, y: 19, talk: 'C2-recall-lift' }],
    exits: [{ rect: [57, 15, 1, 4], to: 'u_pipes', spawn: 'left' }, { rect: [0, 15, 1, 4], to: 'u_works', spawn: 'right' }],
    spawns: { right: [54.5, 19], left: [3, 19], beacon: [9, 19] },
  },
  {
    // Bodega: emboscada por oleadas antes del salón de Rattigan.
    ...SEWER, id: 'u_vault', name: 'room.u_vault', width: 74, height: 30, map: [12, 5, 2, 1],
    solids: [[0, 25, 74, 5], [0, 0, 74, 5], [0, 5, 1, 20], [73, 5, 1, 20], [18, 5, 1, 16], [60, 5, 1, 16], [32, 13, 16, 2]],
    carve: [[0, 21, 1, 4], [73, 21, 1, 4]],
    vents: [[28, 25, 11]],
    platforms: [[49, 21, 5], [50, 17, 5]],
    props: [...row('loot/0', 25, 66, 40, 12), ...row('loot/1', 25, 54, 23), ...row('loot/2', 25, 34, 47), ...row('loot/1', 13, 37), ...row('loot/2', 13, 45), ...row('board', 21, 7), ...back('pipe/h', 9, 24, 54)],
    pickups: [{ kind: 'item', id: 'item.clock', x: 23.5, y: 25 }, { kind: 'item', id: 'item.filter', x: 41, y: 13 }],
    hints: [{ x: 30, range: 5, text: 'hint.steam' }],
    exits: [{ rect: [73, 21, 1, 4], to: 'u_works', spawn: 'left' }, { rect: [0, 21, 1, 4], to: 'u_throne', spawn: 'right' }],
    spawns: { right: [70.5, 25], left: [3, 25] },
  },
];
