/** Torre de Dirección: se sube por fuera, se cruza en silencio y se baja corriendo. */
import type { PropDef, RoomDef } from '../../core/types';

const OFFICE = { theme: 'office', backdrop: 'office', music: 'office' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const TOWER_ROOMS: RoomDef[] = [
  {
    // Tramos de dos saltos y una corriente de aire caliente a media altura.
    id: 't_facade', name: 'room.t_facade', theme: 'forge', backdrop: 'mirrors', music: 'office', width: 50, height: 78, map: [8.5, 2, 2, 3],
    solids: [[0, 72, 50, 6], [24, 8, 26, 64], [0, 40, 1, 28]],
    carve: [[24, 50, 13, 4]],
    vaults: [{ id: 'vault.facade', column: 31, floor: 54 }],
    panes: [{ id: 'facade.pane', column: 24, floor: 54 }],
    platforms: [[14, 66, 8], [5, 60, 6], [15, 54, 9], [5, 48, 6], [14, 42, 8], [1, 42, 5], [6, 36, 6], [15, 22, 7], [5, 16, 6], [14, 12, 7]],
    drafts: [[9, 36, 19]],
    props: [...row('pipe', 72, 12), ...row('crate', 72, 18), ...row('vent', 36, 9)],
    enemies: [['scout', 12, 56], ['scout', 10, 44], ['bellows', 20.4, 42], ['scout', 18, 28], ['anvil', 18, 6]],
    pickups: [{ kind: 'gear', id: 'gear.facade', x: 28.5, y: 54 }, { kind: 'item', id: 'plate.3', x: 3, y: 42 }, { kind: 'core', id: 'core.facade', x: 35, y: 54 }],
    exits: [{ rect: [0, 68, 1, 4], to: 'f_dorm', spawn: 'tower' }, { rect: [49, 0, 1, 8], to: 't_archive', spawn: 'left' }],
    spawns: { left: [3, 72], top: [46.5, 8] },
  },
  {
    ...OFFICE, id: 't_archive', name: 'room.t_archive', width: 78, height: 23, map: [10.5, 2, 3, 1],
    // Capítulo 10: la argolla está del otro lado de los barrotes.
    grates: [{ id: 'grate.cabinet', column: 12, floor: 12, tug: [17, 9] }],
    platforms: [[8, 12, 4], [4, 16, 3]],
    solids: [[12, 12, 9, 1], [12, 7, 9, 1], [20, 8, 1, 4], [0, 19, 78, 4], [0, 0, 78, 4], [0, 4, 1, 11], [77, 4, 1, 11], [25, 16, 6, 3], [45, 15, 6, 4], [55, 12, 9, 1]],
    props: [...row('plant', 19, 7, 22, 70), ...row('files', 19, 13, 36, 39, 55), ...row('files', 16, 26.6), ...row('desk', 19, 62)],
    enemies: [['tallyman', 34, 19], ['welder', 58, 19], ['helio', 72, 19]],
    pickups: [{ kind: 'core', id: 'core.cabinet', x: 18.6, y: 12 }, { kind: 'item', id: 'report.1', x: 29.4, y: 16 }, { kind: 'relic', id: 'relic.8', x: 60, y: 12 }],
    exits: [{ rect: [0, 15, 1, 4], to: 't_facade', spawn: 'top' }, { rect: [77, 15, 1, 4], to: 't_hall', spawn: 'left' }],
    spawns: { left: [3, 19], right: [74.5, 19] },
  },
  {
    ...OFFICE, id: 't_hall', name: 'room.t_hall', width: 104, height: 23, map: [13.5, 2, 4, 1],
    solids: [[0, 19, 104, 4], [0, 0, 104, 6], [0, 6, 1, 9], [103, 6, 1, 9], [18, 6, 1, 9], [46, 6, 1, 9], [58, 6, 1, 9], [90, 6, 1, 9]],
    // Sobre las alarmas quedó un tablero muerto: revive con una tormenta.
    carve: [[59, 1, 4, 5], [63, 1, 12, 4]],
    circuits: [{ id: 'siren.circuit', column: 66, floor: 5, nodes: [[61, 16.6], [61, 10], [64.6, 2.4]] }],
    platforms: [[30, 15, 5], [70, 15, 8]],
    props: [...row('plant', 19, 10, 52, 97), ...row('files', 19, 50, 55), ...row('desk', 19, 30, 80)],
    pickups: [{ kind: 'item', id: 'report.2', x: 53, y: 19 }, { kind: 'core', id: 'core.siren', x: 72, y: 5 }],
    hints: [{ x: 52, range: 4, text: 'hint.alarm' }],
    exits: [{ rect: [0, 15, 1, 4], to: 't_archive', spawn: 'right' }, { rect: [103, 15, 1, 4], to: 't_lobby', spawn: 'left' }],
    spawns: { left: [3, 19], right: [100.5, 19] },
  },
  {
    ...OFFICE, id: 't_lobby', name: 'room.t_lobby', width: 42, height: 23, map: [17.5, 2, 2, 1],
    solids: [[0, 19, 42, 4], [0, 0, 42, 7], [0, 7, 1, 8], [41, 7, 1, 8]],
    props: [...row('bench', 19, 20, 24), ...row('plant', 19, 16.5, 35), ...row('desk', 19, 30)],
    pickups: [{ kind: 'item', id: 'report.3', x: 33.2, y: 19 }],
    beacon: { x: 11, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 't_hall', spawn: 'right' }, { rect: [41, 15, 1, 4], to: 't_office', spawn: 'left' }],
    spawns: { left: [3, 19], right: [38.5, 19], beacon: [11, 19] },
  },
  {
    // Bajo la alfombra está el horno: en la segunda etapa el suelo cae y queda el metal.
    ...OFFICE, id: 't_office', name: 'room.t_office', width: 40, height: 28, autosave: true, map: [19.5, 2, 2, 1],
    solids: [[0, 19, 40, 9], [0, 0, 1, 19], [39, 0, 1, 19]],
    carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    platforms: [[7, 16, 5], [18, 13, 4], [28, 16, 5]],
    molten: [{ x: 5, w: 30, low: 25 }],
    exits: [{ rect: [0, 15, 1, 4], to: 't_lobby', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'f_escape', spawn: 'left', requires: 'ossia.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    theme: 'forge', backdrop: 'forge', music: 'chase', id: 'f_escape', name: 'room.f_escape', width: 176, height: 23, autosave: true, map: [21.5, 2, 5, 1],
    solids: [[0, 19, 176, 4], [0, 0, 176, 4], [0, 4, 1, 11], [175, 4, 1, 11], [26, 17, 4, 2], [72, 16, 6, 3], [106, 17, 4, 2], [146, 17, 4, 2]],
    carve: [[52, 19, 6, 4], [96, 19, 7, 4], [134, 19, 6, 4]],
    spikes: [[52, 22, 6], [96, 22, 7], [134, 22, 6]],
    presses: [[64, 19, 13, 2100, 0], [116, 19, 13, 2100, 500], [156, 19, 13, 1900, 900]],
    props: [...row('rubble', 19, 16, 48, 90, 142), ...row('mold', 19, 34, 128)],
    exits: [{ rect: [0, 15, 1, 4], to: 't_office', spawn: 'right' }, { rect: [175, 15, 1, 4], to: 'f_gate', spawn: 'right', requires: 'crisol.fallen' }],
    spawns: { left: [3, 19] },
  },
];
