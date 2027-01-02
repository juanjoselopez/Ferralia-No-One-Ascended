/**
 * Campo de Espejos, al norte del Parador. Se recorre de oeste a este, con Miri.
 * Los rayos hieren y abren puertas; al final espera el Disparo cargado.
 */
import type { PropDef, RoomDef } from '../../core/types';

const BASE = { theme: 'glass', backdrop: 'mirrors', music: 'mirrors', escort: true } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

export const MIRROR_ROOMS: RoomDef[] = [
  {
    // Se llega subiendo con el Manto; el hueco del oeste baja de vuelta al Parador.
    ...BASE, sun: true, id: 'g_rim', name: 'room.g_rim', width: 74, height: 23, map: [31, 2, 3, 1],
    solids: [[0, 19, 74, 4]],
    carve: [[3, 19, 4, 4]],
    awnings: [[16, 14, 7], [40, 14, 6], [60, 14, 6]],
    props: [...row('panel', 19, 29, 36, 50, 57, 69), ...row('shards', 19, 47, 66)],
    enemies: [['mirrorer', 58, 19], ['moth', 46, 9], ['mirrorer', 38, 19]],
    beacon: { x: 20, y: 19, spawn: 'beacon' },
    exits: [{ rect: [3, 22, 4, 1], to: 'g_inn', spawn: 'north', by: 'down' }, { rect: [73, 0, 1, 19], to: 'g_field', spawn: 'left' }],
    spawns: { bottom: [11, 19], beacon: [20, 19], right: [71, 19] },
  },
  {
    // Dos acertijos: primero un espejo, después dos en cadena.
    ...BASE, id: 'g_field', name: 'room.g_field', width: 104, height: 26, map: [34, 2, 3, 1],
    solids: [[0, 22, 104, 4], [40, 0, 1, 18], [76, 0, 1, 18], [21, 19, 4, 3], [44, 19, 3, 3], [57, 19, 3, 3], [93, 12, 6, 2]],
    platforms: [[22, 16, 4], [27, 13, 6], [47, 17, 6], [61, 17, 6]],
    light: {
      emitters: [[13, 10, 'right'], [50, 3, 'down']],
      mirrors: [[30, 10, 1], [50, 14, 1], [64, 14, 1]],
      cells: [{ id: 'field.1', x: 30, y: 20.5, gate: [40, 22] }, { id: 'field.2', x: 64, y: 20.5, gate: [76, 22] }],
    },
    drafts: [[84, 22, 6]],
    props: [...row('panel', 22, 6, 36, 72, 81, 101), ...row('shards', 22, 17, 88)],
    enemies: [['moth', 20, 6], ['moth', 56, 6], ['mirrorer', 71, 22], ['mirrorer', 90, 22], ['moth', 88, 8]],
    pickups: [{ kind: 'gear', id: 'gear.field', x: 96, y: 12 }, { kind: 'item', id: 'badge.3', x: 63.5, y: 17 }],
    hints: [{ x: 26, range: 5, text: 'hint.mirror' }, { x: 46, range: 4, text: 'hint.beam' }],
    exits: [{ rect: [0, 0, 1, 22], to: 'g_rim', spawn: 'right' }, { rect: [103, 0, 1, 22], to: 'g_relay', spawn: 'left' }],
    spawns: { left: [3, 22], right: [101, 22] },
  },
  {
    // La consola queda lejos de la puerta: alguien sostiene y alguien corre. Del otro lado, la pesa de `src/story/relay.ts`.
    ...BASE, theme: 'maker', id: 'g_relay', name: 'room.g_relay', width: 88, height: 23, map: [37, 2, 2.5, 1],
    solids: [[0, 19, 88, 4], [0, 0, 88, 4], [68, 0, 1, 15], [25, 17, 3, 2], [37, 16, 3, 3], [45, 17, 3, 2], [76, 11, 12, 2], [86, 4, 2, 7], [76, 4, 1, 3], [87, 13, 1, 2]],
    relays: [{ id: 'mirror.relay', column: 76, floor: 11, from: [82, 17.6], direction: -1 }],
    platforms: [[71, 15, 4]],
    pickups: [{ kind: 'core', id: 'core.relay', x: 83, y: 11 }],
    hints: [{ x: 78, range: 3, text: 'hint.relay' }],
    carve: [[57, 19, 4, 4]],
    spikes: [[57, 22, 4]],
    light: {
      emitters: [[30, 5, 'down']],
      mirrors: [[30, 9, 1]],
      cells: [{ id: 'relay.open', x: 66, y: 9, gate: [68, 19], hold: true }],
      asked: { mirror: 0, x: 13, y: 19, ms: 9000 },
    },
    props: [...row('pillar', 19, 20, 44, 82), ...row('panel', 19, 76), ...row('crate', 19, 34)],
    enemies: [['moth', 52, 11], ['mirrorer', 79, 19]],
    exits: [{ rect: [0, 0, 1, 19], to: 'g_field', spawn: 'right' }, { rect: [87, 15, 1, 4], to: 'g_tower', spawn: 'left', requires: 'relay.open' }],
    spawns: { left: [3, 19], right: [85, 19] },
  },
  {
    // Subida por aire caliente entre heliógrafos.
    ...BASE, sun: true, id: 'g_tower', name: 'room.g_tower', width: 44, height: 60, map: [39.5, 1, 1.5, 2],
    solids: [[0, 56, 44, 4], [0, 0, 2, 52], [42, 14, 2, 42], [14, 42, 9, 2], [33, 33, 9, 2], [2, 26, 13, 2], [34, 14, 10, 2], [7, 12, 5, 2]],
    platforms: [[25, 39, 4], [30, 36, 4], [28, 30, 4], [20, 28, 5]],
    drafts: [[8, 56, 39], [23, 42, 8]],
    props: [...row('panel', 56, 20, 30), ...row('shards', 56, 26), ...row('panel', 42, 18), ...row('brokenmirror', 26, 12)],
    enemies: [['helio', 38, 33], ['helio', 6, 26], ['moth', 28, 46], ['moth', 18, 18], ['mirrorer', 30, 56]],
    pickups: [{ kind: 'gear', id: 'gear.tower', x: 9.5, y: 12 }, { kind: 'item', id: 'item.mirror', x: 39, y: 56 }],
    exits: [{ rect: [0, 52, 1, 4], to: 'g_relay', spawn: 'right' }, { rect: [43, 0, 1, 14], to: 'g_control', spawn: 'left' }],
    spawns: { left: [3, 56], right: [41, 14] },
  },
  {
    ...BASE, theme: 'maker', id: 'g_control', name: 'room.g_control', music: 'chamber', width: 66, height: 23, map: [41, 1, 2, 1],
    solids: [[0, 19, 66, 4], [0, 0, 66, 4], [54, 8, 8, 1], [0, 4, 2, 7], [2, 9, 12, 2], [13, 4, 1, 1]],
    relays: [{ id: 'mirror.control', column: 13, floor: 9, from: [33.4, 17.6], direction: -1 }],
    platforms: [[16, 14, 4]],
    hints: [{ x: 26, range: 3, text: 'hint.relay' }],
    glints: [[44, 15, 3], [49, 11, 3]],
    props: [...row('pillar', 19, 14, 46, 60), ...row('map', 14, 28), ...row('table', 19, 28), ...row('console', 19, 35, 39), ...row('board', 15, 52)],
    beacon: { x: 9, y: 19, spawn: 'beacon' },
    pickups: [{ kind: 'relic', id: 'relic.5', x: 53, y: 19 }, { kind: 'core', id: 'core.control', x: 4, y: 9 }, { kind: 'gear', id: 'gear.glass', x: 59.5, y: 8 }],
    exits: [{ rect: [0, 0, 1, 19], to: 'g_tower', spawn: 'right' }, { rect: [65, 0, 1, 19], to: 'g_lens', spawn: 'left' }],
    spawns: { left: [3, 19], right: [63, 19], beacon: [9, 19] },
  },
  {
    ...BASE, id: 'g_lens', name: 'room.g_lens', width: 40, height: 23, autosave: true, map: [43, 1, 1.5, 1],
    solids: [[0, 19, 40, 4], [0, 0, 1, 19], [39, 0, 1, 19], [0, 0, 40, 3]],
    carve: [[0, 15, 1, 4], [39, 15, 1, 4]],
    exits: [{ rect: [0, 15, 1, 4], to: 'g_control', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'g_focus', spawn: 'left', requires: 'master.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
  {
    ...BASE, theme: 'maker', id: 'g_focus', name: 'room.g_focus', music: 'miri', width: 56, height: 23, map: [44.5, 1, 1.5, 1],
    solids: [[0, 19, 56, 4], [0, 0, 56, 4], [32, 0, 1, 15], [55, 0, 1, 23]],
    carve: [[46, 19, 5, 4]],
    panes: [{ id: 'focus.pane', column: 32, floor: 19 }],
    props: [...row('pillar', 19, 10, 26), ...row('panel', 19, 40)],
    hints: [{ x: 27, range: 5, text: 'hint.charge' }],
    exits: [{ rect: [0, 0, 1, 19], to: 'g_lens', spawn: 'right' }, { rect: [46, 22, 5, 1], to: 'g_inn', spawn: 'north', by: 'down' }],
    spawns: { left: [3, 19] },
  },
];
