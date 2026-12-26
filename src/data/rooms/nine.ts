/** Oído Nueve, capítulo 6.2: una estación hecha para escuchar a quienes cavaban del otro lado. */
import type { PropDef, RoomDef } from '../../core/types';

const POST = { theme: 'listen', backdrop: 'listen', music: 'listen', quiet: true, dark: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const NINE_ROOMS: RoomDef[] = [
  {
    // La primera puerta que pide silencio.
    ...POST, id: 'tu_door', name: 'room.tu_door', width: 74, height: 23, map: [21.5, 3, 2.5, 1],
    solids: [[0, 19, 74, 4], [0, 0, 74, 5], [0, 5, 1, 10], [73, 5, 1, 10], [44, 5, 1, 10]],
    props: [...row('pipe/v', 15, 18), ...row('listendesk', 19, 28), ...row('listendesk', 19, 58), ...row('pillar', 19, 66)],
    hushes: [{ id: 'hush.door', column: 44, floor: 19, x: 39 }],
    hints: [{ x: 38, range: 6, text: 'hint.hush', until: 'hush.door' }],
    beacon: { x: 10, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'i_post', spawn: 'right' }, { rect: [73, 15, 1, 4], to: 'tu_hall', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [10, 19], right: [70.5, 19] },
  },
  {
    // Oyentes de frente, y bocinas que llevan el ruido a sus espaldas.
    ...POST, id: 'tu_hall', name: 'room.tu_hall', width: 112, height: 28, map: [24, 3, 4, 1],
    solids: [[0, 22, 112, 6], [0, 0, 112, 5], [0, 5, 1, 13], [111, 5, 1, 13], [52, 12, 23, 1], [68, 5, 1, 3], [74, 5, 1, 7]],
    bulkheads: [{ id: 'bulk.hall', column: 68, floor: 12 }],
    platforms: [[46, 17, 5]],
    props: [...row('listendesk', 22, 8), ...row('pillar', 22, 58, 104), ...row('listendesk', 12, 58)],
    horns: [[[24, 22], [44, 22]], [[70, 22], [94, 22]]],
    enemies: [['listener', 37, 22], ['listener', 86, 22], ['mole', 62, 22]],
    pickups: [{ kind: 'gear', id: 'gear.hall', x: 64, y: 12 }, { kind: 'gear', id: 'gear.mezzanine', x: 71.6, y: 12 }],
    hints: [{ x: 21, range: 6, text: 'hint.horn' }],
    exits: [{ rect: [0, 18, 1, 4], to: 'tu_door', spawn: 'right' }, { rect: [111, 18, 1, 4], to: 'tu_beds', spawn: 'left' }],
    spawns: { left: [3, 22], right: [108.5, 22] },
  },
  {
    // Dormían por turnos, con la oreja contra la pared.
    ...POST, id: 'tu_beds', name: 'room.tu_beds', width: 96, height: 23, map: [28, 3, 3.5, 1],
    solids: [[0, 19, 96, 4], [0, 0, 96, 6], [0, 6, 1, 9], [95, 6, 1, 9], [82, 6, 1, 9]],
    props: [...row('makerbunk', 19, 12, 18, 24, 34, 58, 64, 70), ...row('listendesk', 19, 46)],
    hushes: [{ id: 'hush.beds', column: 82, floor: 19, x: 77 }],
    enemies: [['mole', 30, 19], ['listener', 52, 19], ['mole', 66, 19]],
    pickups: [{ kind: 'item', id: 'hinge.3', x: 89, y: 19 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'tu_hall', spawn: 'right' }, { rect: [95, 15, 1, 4], to: 'tu_wall', spawn: 'left' }],
    spawns: { left: [3, 19], right: [92.5, 19] },
  },
  {
    // Nadie ataca aquí. Solo hay una pared.
    ...POST, id: 'tu_wall', name: 'room.tu_wall', width: 76, height: 23, map: [31.5, 3, 3, 1], music: 'none',
    solids: [[0, 19, 76, 4], [0, 0, 76, 6], [0, 6, 1, 9], [75, 6, 1, 9]],
    props: [...row('makerbunk', 19, 12), ...row('earwall', 19, 38), ...row('sockchair', 19, 32).map((prop) => ({ ...prop, frame: 'prop/chair' })), ...row('listendesk', 19, 62)],
    pickups: [{ kind: 'relic', id: 'relic.21', x: 46, y: 19 }],
    exits: [{ rect: [0, 15, 1, 4], to: 'tu_beds', spawn: 'right' }, { rect: [75, 15, 1, 4], to: 'tu_hunt', spawn: 'left' }],
    spawns: { left: [3, 19], right: [72.5, 19] },
  },
  {
    // Algo cava al lado y va hacia cualquier ruido: conviene que el ruido esté en otra parte.
    ...POST, id: 'tu_hunt', name: 'room.tu_hunt', width: 132, height: 26, map: [34.5, 3, 4.5, 1],
    solids: [[0, 19, 132, 7], [0, 0, 132, 5], [0, 5, 1, 10], [131, 5, 1, 10], [34, 13, 10, 1], [74, 12, 18, 1], [86, 5, 1, 3], [91, 5, 1, 7]],
    platforms: [[29, 16, 4], [69, 15, 4]],
    props: [...row('pillar', 19, 18, 54, 96), ...row('listendesk', 19, 62), ...row('makerbunk', 19, 108)],
    horns: [[[48, 19], [90, 19]]],
    enemies: [['mole', 58, 19], ['listener', 100, 19]],
    blastdoors: [{ id: 'blast.hunt', column: 86, floor: 12 }],
    pickups: [{ kind: 'gear', id: 'gear.hunt', x: 82, y: 12 }, { kind: 'core', id: 'core.deaf', x: 89, y: 12 }],
    hints: [{ x: 26, range: 8, text: 'hint.lure' }],
    beacon: { x: 122, y: 19, spawn: 'beacon' },
    exits: [{ rect: [0, 15, 1, 4], to: 'tu_wall', spawn: 'right' }, { rect: [131, 15, 1, 4], to: 'tu_core', spawn: 'left' }],
    spawns: { left: [3, 19], beacon: [122, 19], right: [128.5, 19] },
  },
  {
    ...POST, id: 'tu_core', name: 'room.tu_core', width: 40, height: 23, map: [39, 3, 1.5, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 40, 5], [0, 5, 1, 10], [39, 5, 1, 10]],
    exits: [{ rect: [0, 15, 1, 4], to: 'tu_hunt', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'ba_lift', spawn: 'left', requires: 'awoken.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
