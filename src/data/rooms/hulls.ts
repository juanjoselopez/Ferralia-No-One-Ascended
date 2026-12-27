/** Los Cuatro cascos, capítulo 9.2: el mismo barco cuatro veces. En el segundo falta algo; en el tercero sobra; en el cuarto hay alguien. */
import type { PropDef, RoomDef } from '../../core/types';
import type { TextKey } from '../../i18n';

const HULL = { theme: 'hull', backdrop: 'hull' } as const;

const row = (frame: string, y: number, ...columns: number[]): PropDef[] => columns.map((x) => ({ frame: `prop/${frame}`, x, y }));

/** Dónde está la manija que abre el camarote en cada casco. */
export const HULL_SWITCH = { x: 50, y: 10.2 } as const;
/** Columna y suelo de la compuerta del camarote. */
export const CABIN_GATE = [60, 22] as const;

type Extra = Partial<Pick<RoomDef, 'solids'>> & Pick<RoomDef, 'platforms' | 'rings' | 'turrets' | 'bulkheads' | 'enemies' | 'npcs' | 'pickups' | 'examine' | 'hints'>;

const SHELL: NonNullable<RoomDef['solids']> = [[0, 22, 84, 6], [0, 0, 84, 4], [0, 4, 1, 18], [83, 4, 1, 18], [22, 13, 34, 1], [60, 4, 1, 14]];

/** Un casco. Todo lo que no está en `extra` es idéntico en los cuatro. */
const hull = (n: 1 | 2 | 3 | 4, name: TextKey, extra: Extra): RoomDef => ({
  ...HULL, id: `cu_${n}`, name, music: (['hull', 'hull2', 'hull3', 'hull4'] as const)[n - 1] ?? 'hull', width: 84, height: 28, map: [2.5 + (n - 1) * 3.6, 3.1, 3, 1],
  ...extra,
  solids: extra.solids ?? SHELL,
  props: [...row('door', 22, 6), ...row('barrel', 22, 16, 44), ...row('cargo/0', 22, 30), ...row('captainbed', 22, 77), ...row(`cityflag/${n - 1}`, 22, 64), ...row('recorder/0', 22, 69.4), ...row('lamp/on', 22, 38), ...row('cargo/1', 13, 40)],
  exits: [{ rect: [5, 19, 2, 3], to: 'cu_quay', spawn: `ship${n}`, door: true }],
  spawns: { door: [6, 22] },
});

export const HULL_ROOMS: RoomDef[] = [
  {
    // Cuatro proas iguales, y una quinta que tapa el sol.
    ...HULL, id: 'cu_quay', name: 'room.cu_quay', theme: 'dry', backdrop: 'dry', music: 'hull', width: 132, height: 30, map: [1, 2, 15, 1],
    solids: [[0, 24, 132, 6], [0, 0, 1, 20], [131, 0, 1, 20], [62, 14, 10, 1]],
    platforms: [[34, 18, 6], [55, 18, 5], [88, 18, 6], [97, 13, 6]],
    cranes: [{ id: 'crane.quay', size: [6, 4], spots: [[36, 20], [64, 20]], rail: 7, levers: [[33, 24], [73, 24]] }],
    turrets: [{ x: 94, floor: 24, direction: -1, ms: 3400, until: 'buyers.dead' }],
    props: [...row('door', 24, 24, 52, 80, 108), ...row('cityflag/0', 24, 20.6), ...row('cityflag/1', 24, 48.6), ...row('cityflag/2', 24, 76.6), ...row('cityflag/3', 24, 104.6), ...row('barrel', 24, 58, 116), ...row('crate', 24, 12)],
    beacon: { x: 8, y: 24, spawn: 'beacon' },
    enemies: [['captain', 44, 24], ['plated', 88, 24], ['captain', 118, 24]],
    pickups: [{ kind: 'item', id: 'bottle.6', x: 67, y: 14, talk: 'C9-bottle-6' }, { kind: 'item', id: 'drawing.6', x: 100, y: 13, talk: 'C9-drawing' }],
    exits: [
      { rect: [0, 20, 1, 4], to: 'di_slip', spawn: 'right' }, { rect: [23, 21, 2, 3], to: 'cu_1', spawn: 'door', door: true }, { rect: [51, 21, 2, 3], to: 'cu_2', spawn: 'door', door: true, requires: 'C9-rec-1' },
      { rect: [79, 21, 2, 3], to: 'cu_3', spawn: 'door', door: true, requires: 'C9-rec-2' }, { rect: [107, 21, 2, 3], to: 'cu_4', spawn: 'door', door: true, requires: 'C9-rec-3' }, { rect: [131, 20, 1, 4], to: 'cu_deck', spawn: 'left', requires: 'C9-rec-4' },
    ],
    spawns: { left: [3, 24], beacon: [8, 24], ship1: [24, 24], ship2: [52, 24], ship3: [80, 24], ship4: [108, 24], right: [128.5, 24] },
  },
  hull(1, 'room.cu_1', {
    platforms: [[12, 18, 5], [17, 13, 5]], enemies: [['captain', 34, 22], ['riveter', 44, 13]],
    hints: [{ x: 56, range: 4, text: 'hint.cabin', until: 'hull.1' }],
  }),
  // Aquí nadie puso la escalera.
  hull(2, 'room.cu_2', {
    rings: [[17, 9]], enemies: [['riveter', 28, 22], ['captain', 46, 22], ['riveter', 36, 13]],
    pickups: [{ kind: 'relic', id: 'relic.30', x: 25, y: 13 }],
  }),
  // Aquí alguien puso una torreta de más, y un mamparo que no estaba en el plano.
  hull(3, 'room.cu_3', {
    // El mamparo que sobra va del puente al techo.
    solids: [...SHELL, [46, 4, 1, 5]],
    platforms: [[12, 18, 5], [17, 13, 5]], turrets: [{ x: 53, floor: 13, direction: -1, ms: 3000 }], bulkheads: [{ id: 'bulk.hull3', column: 46, floor: 13 }], enemies: [['plated', 34, 22], ['captain', 50, 22]],
    pickups: [{ kind: 'item', id: 'drawing.7', x: 33, y: 13, talk: 'C9-drawing' }],
  }),
  // Aquí no hay enemigos. Hay uno que espera órdenes.
  hull(4, 'room.cu_4', {
    platforms: [[12, 18, 5], [17, 13, 5]],
    npcs: [{ id: 'marine', x: 35, y: 22, talk: 'C9-marine-1', after: [{ when: ['C9-marine-1'], talk: 'C9-marine-2' }], faceLeft: true }],
    pickups: [{ kind: 'item', id: 'bottle.5', x: 52, y: 22, talk: 'C9-bottle-5' }, { kind: 'item', id: 'stroke.3', x: 26, y: 13, talk: 'C9-stroke' }],
  }),
  {
    // Un pasillo de cubierta entre los cuatro barcos. Cuatro personas creyeron que estaban solas.
    ...HULL, id: 'cu_deck', name: 'room.cu_deck', theme: 'flag', backdrop: 'flag', music: 'dread', width: 40, height: 23, map: [16, 2, 2, 1], autosave: true,
    solids: [[0, 19, 40, 4], [0, 0, 1, 15], [39, 0, 1, 15]],
    platforms: [[6, 14, 6], [28, 14, 6], [17, 11, 6]],
    exits: [{ rect: [0, 15, 1, 4], to: 'cu_quay', spawn: 'right' }, { rect: [39, 15, 1, 4], to: 'al_ramp', spawn: 'left', requires: 'C9-buyers-end', until: 'harrow.dead' }],
    spawns: { left: [3, 19], right: [36.5, 19] },
  },
];
