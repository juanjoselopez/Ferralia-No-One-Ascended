/** Patio de tanques, capítulo 5.1: letreros impecables, gas por todos lados y un Faro que nunca contestó. */
import type { PropDef, RoomDef } from '../../core/types';

const YARD = { theme: 'tank', backdrop: 'tank', music: 'tank', tar: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const TANK_ROOMS: RoomDef[] = [
  {
    // La entrada: el cartel, la puerta tapiada y el ascensor de las torres. Todo se ve antes de poder usarse.
    ...YARD, id: 'o_gate', name: 'room.o_gate', width: 78, height: 24, map: [27, 4, 3, 1],
    solids: [[0, 19, 78, 5], [0, 0, 1, 15], [77, 0, 1, 3], [77, 7, 1, 8], [62, 7, 16, 1]],
    glints: [[55, 15, 3], [59, 11, 3]],
    props: [{ frame: 'prop/billboard', x: 37, y: 19 }, { frame: 'prop/wingdoor', x: 39, y: 19 }, ...row('liftdoor', 19, 54), ...row('drum', 19, 8, 9.6, 66), ...row('pipe', 19, 27, 70), ...row('sign/helmet', 19, 13), ...row('lamp/on', 19, 21, 49)],
    beacon: { x: 17, y: 19, spawn: 'beacon' },
    examine: [{ x: 32, y: 19, talk: 'C5-billboard' }],
    exits: [
      { rect: [0, 15, 1, 4], to: 'e_pier', spawn: 'right' }, { rect: [77, 15, 1, 4], to: 'o_rows', spawn: 'left' },
      { rect: [77, 3, 1, 4], to: 'o_beacon', spawn: 'high', needs: 'can.lamp' }, { rect: [38, 16, 2, 3], to: 'a_door', spawn: 'door', door: true, needs: 'can.lamp' },
      { rect: [53, 16, 2, 3], to: 'q_foot', spawn: 'lift', door: true, requires: 'C5-09' },
    ],
    spawns: { left: [3, 19], right: [74.5, 19], beacon: [17, 19], high: [74, 7], wing: [39, 19], lift: [54, 19] },
  },
  {
    // Hileras de tanques. Entre uno y otro se junta el gas.
    ...YARD, id: 'o_rows', name: 'room.o_rows', width: 108, height: 24, map: [30, 4, 4, 1],
    solids: [[0, 19, 108, 5], [0, 0, 1, 15], [107, 0, 1, 15], [18, 13, 10, 6], [42, 13, 10, 6], [72, 0, 1, 15], [92, 6, 8, 1]],
    platforms: [[14, 16, 4], [52, 16, 4]],
    rings: [[87, 8]],
    gas: [{ rect: [28, 10, 14, 9] }, { rect: [63, 14, 9, 5] }],
    boards: [{ id: 'rows.boards', column: 72, floor: 19 }],
    props: [{ frame: 'prop/tank', x: 23, y: 19, front: true }, { frame: 'prop/tank', x: 47, y: 19, front: true }, ...row('leak', 19, 35, 67), ...row('sign/gas', 19, 11), ...row('drum', 19, 58, 80), ...row('pipe', 19, 86, 102)],
    enemies: [['walker', 47, 13], ['burner', 34, 7], ['walker', 82, 19], ['tar', 94, 19]],
    pickups: [{ kind: 'gear', id: 'gear.rows', x: 96, y: 6 }],
    hints: [{ x: 56, range: 5, text: 'hint.gas2', until: 'rows.boards' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'o_gate', spawn: 'right' }, { rect: [107, 15, 1, 4], to: 'o_pipes', spawn: 'bottom' }],
    spawns: { left: [3, 19], right: [104.5, 19] },
  },
  {
    // Tuberías en zigzag, con fugas encendidas que respiran por turnos.
    ...YARD, id: 'o_pipes', name: 'room.o_pipes', width: 48, height: 60, map: [34, 2, 2, 3],
    solids: [[0, 56, 48, 4], [0, 0, 1, 52], [47, 12, 1, 48], [47, 0, 1, 8], [15, 47, 32, 2], [1, 38, 32, 2], [15, 29, 32, 2], [1, 20, 32, 2], [16, 12, 32, 2], [1, 9, 5, 1]],
    platforms: [[4, 51, 6], [38, 42, 6], [4, 33, 6], [38, 24, 6], [5, 16, 6]],
    flares: [[26, 47, 40, 3600, 0], [16, 38, 31, 3400, 0.5], [30, 29, 22, 3400, 0.2], [18, 20, 14, 3200, 0.7]],
    props: [...row('drum', 56, 24, 38), ...row('pipe', 47, 40), ...row('workbench', 20, 27), ...row('sign/fire', 47, 19), ...row('drum', 29, 42)],
    enemies: [['tar', 36, 47], ['walker', 8, 38], ['burner', 24, 24], ['lamper', 34, 8]],
    pickups: [{ kind: 'gear', id: 'gear.pipes', x: 3, y: 9 }],
    examine: [{ x: 27, y: 20, talk: 'C5-nela' }],
    hints: [{ x: 6, range: 6, rows: [44, 58], text: 'hint.flare' }],
    exits: [{ rect: [0, 52, 1, 4], to: 'o_rows', spawn: 'right' }, { rect: [47, 8, 1, 4], to: 'o_valves', spawn: 'left' }],
    spawns: { bottom: [3, 56], top: [44.5, 12] },
  },
  {
    // Primero una mecha de nubes; después, una bomba andante devuelta contra los tablones.
    ...YARD, id: 'o_valves', name: 'room.o_valves', width: 112, height: 24, map: [36, 2, 4, 1],
    solids: [[0, 19, 112, 5], [0, 0, 1, 15], [111, 0, 1, 15], [56, 0, 1, 15], [92, 0, 1, 15]],
    gas: [{ rect: [28, 15, 4, 4] }, { rect: [33, 15, 4, 4] }, { rect: [38, 15, 4, 4] }, { rect: [43, 15, 4, 4] }, { rect: [48, 13, 8, 6] }],
    boards: [{ id: 'valves.first', column: 56, floor: 19 }, { id: 'valves.second', column: 92, floor: 19 }],
    props: [...row('leak', 19, 30, 40, 52), ...row('drum', 19, 12, 14, 64), ...row('sign/gas', 19, 20), ...row('chute', 19, 79), ...row('pipe', 19, 102)],
    enemies: [['burner', 74, 12], ['tar', 100, 19]],
    hints: [{ x: 76, range: 6, text: 'hint.walker', until: 'valves.second' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'o_pipes', spawn: 'top' }, { rect: [111, 15, 1, 4], to: 'o_soot', spawn: 'left' }],
    spawns: { left: [3, 19], right: [108.5, 19] },
  },
  {
    // Hollín: las únicas luces son las que otros robaron.
    ...YARD, id: 'o_soot', name: 'room.o_soot', width: 94, height: 26, map: [40, 2, 3.5, 1], dark: true,
    solids: [[0, 19, 94, 7], [0, 0, 1, 15], [93, 0, 1, 15], [30, 15, 10, 4], [58, 14, 12, 5]], carve: [[44, 19, 10, 2]],
    mud: [[44, 19, 10]],
    props: [...row('deadlamp', 19, 12, 24, 78, 88), ...row('drum', 15, 35), ...row('pipe', 19, 18, 84), ...row('soothill', 19, 50, 74)],
    enemies: [['lamper', 26, 12], ['lamper', 50, 11], ['tar', 64, 14], ['lamper', 80, 11]],
    exits: [{ rect: [0, 15, 1, 4], to: 'o_valves', spawn: 'right' }, { rect: [93, 15, 1, 4], to: 'o_beacon', spawn: 'left' }],
    spawns: { left: [3, 19], right: [90.5, 19] },
  },
  {
    // El Faro que no contesta. Su lente es el Foco, y el Foco abre el atajo de vuelta.
    ...YARD, id: 'o_beacon', name: 'room.o_beacon', theme: 'maker', width: 60, height: 23, map: [43.5, 2, 2.5, 1], dark: true, music: 'none',
    solids: [[0, 19, 60, 4], [0, 7, 1, 8], [0, 0, 1, 3], [59, 0, 1, 23], [0, 7, 12, 1]],
    glints: [[21, 15, 3], [15, 11, 3]],
    props: [{ frame: 'prop/deadbeacon', x: 40, y: 19 }, ...row('pillar', 19, 32, 48).map((prop) => ({ ...prop, alpha: 0.6 })), ...row('soothill', 19, 28, 52)],
    hints: [{ x: 20, range: 8, text: 'hint.glint' }],
    exits: [{ rect: [0, 15, 1, 4], to: 'o_soot', spawn: 'right' }, { rect: [0, 3, 1, 4], to: 'o_gate', spawn: 'high' }],
    spawns: { left: [3, 19], high: [4, 7] },
  },
];
