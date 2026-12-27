/** Cambios del mundo que alteran cómo se ve, o cómo es, más de una zona. */
import { state } from './state';
import type { Backdrop, EnemyKind, MusicId, NpcDef, RoomDef, TileRect, WaterDef } from './types';

/** Suceso tras el cual ya no hay metal líquido en Crisol. */
export const COLD_FLAG = 'crisol.fallen';
/** El río vuelve a correr, desde la represa hasta el Canal negro. */
export const RIVER_FLAG = 'river.free';
/** Puerto Salvia tiene luz propia. */
export const LIGHT_FLAG = 'C3-mateo-3';

/** El Aserradero quedó bajo su propia cosecha. */
export const MILL_FLAG = 'mill.fallen';

/** Mediodía tiene noche. */
export const NIGHT_FLAG = 'C8-12';
/** No hubo botadura: los cascos se quedan y la Grada se queda sin cuenta regresiva. */
export const STAY_FLAG = 'harrow.dead';
/** Sin el humo de ocho chimeneas se ve una estrella. */
export const STAR_FLAG = 'C9-17';

const NIGHT_TINT = 0x7884b4;

/** La noche en que nadie duerme en la Grada. */
const eve = (): boolean => state.has('C9-ines') && !state.has(STAY_FLAG);

/** Cómo quedó cada lugar después de algo. Si dos cosas cambiaron el mismo, cada una pone sus capas. */
const FACES: readonly { when: string | (() => boolean); of: Backdrop; now: string }[] = [
  { when: COLD_FLAG, of: 'glass', now: 'glassfallen' },
  { when: COLD_FLAG, of: 'forge', now: 'forgecold' },
  { when: RIVER_FLAG, of: 'river', now: 'riverfree' },
  { when: RIVER_FLAG, of: 'harbor', now: 'harborfree' },
  { when: LIGHT_FLAG, of: 'harbor', now: 'harborlit' },
  { when: MILL_FLAG, of: 'stumps', now: 'stumpsfree' },
  { when: 'pit.closed', of: 'candle', now: 'candlenight' },
  { when: 'pit.closed', of: 'town', now: 'townclear' },
  { when: 'pit.closed', of: 'burn', now: 'burnout' },
  { when: 'pit.closed', of: 'tar', now: 'tarquiet' },
  { when: 'pit.closed', of: 'tank', now: 'tankquiet' },
  { when: NIGHT_FLAG, of: 'noon', now: 'noonnight' },
  { when: eve, of: 'stand', now: 'standeve' },
  { when: STAY_FLAG, of: 'stand', now: 'standafter' },
  // Hasta que se apagan las ocho fábricas, en la cúpula de la Linterna solo se ve humo.
  { when: () => !state.has(STAR_FLAG), of: 'dome', now: 'smoky' },
  { when: STAR_FLAG, of: 'dome', now: 'starry' },
];

/** Lugares que son otro con algo distinto: la misma cubierta, pero ya en el agua. */
const SAME: Partial<Record<Backdrop, Backdrop>> = { afloat: 'flag' };

/** El lugar y, después, lo que la historia le cambió. */
export const facesOf = (backdrop: Backdrop): string[] => [...(SAME[backdrop] ? [SAME[backdrop]] : []), backdrop, ...FACES.filter(({ when, of }) => of === backdrop && (typeof when === 'string' ? state.has(when) : when())).map(({ now }) => now)];

/** La Refinería agotó lo que le quedaba en las tuberías. */
export const PIT_FLAG = 'pit.closed';

/** Enemigos que solo vivían en el barro. */
const MUD_DWELLERS: readonly EnemyKind[] = ['lamprey'];

/** Objetos que cambian de dibujo tras un suceso. */
const LOOKS: readonly { flag: string; frames: ReadonlyMap<string, string> }[] = [
  { flag: COLD_FLAG, frames: new Map([['prop/furnace', 'prop/furnace/cold']]) },
  { flag: RIVER_FLAG, frames: new Map([['prop/fountain', 'prop/fountain/on']]) },
  { flag: MILL_FLAG, frames: new Map([['prop/ribbon/0', 'prop/ribbon/1']]) },
  { flag: 'pit.closed', frames: new Map([['prop/eternal', 'prop/eternal/off']]) },
  { flag: 'mabel.dead', frames: new Map([['prop/billboard', 'prop/billboard/blank']]) },
  { flag: 'C4-after', frames: new Map([['prop/daysboard/0', 'prop/daysboard/1']]) },
  { flag: 'C6-bell-end', frames: new Map([['prop/soup', 'prop/bundle']]) },
  { flag: NIGHT_FLAG, frames: new Map([['prop/noonlamp/1', 'prop/noonlamp/0'], ['prop/noonclock/0', 'prop/noonclock/1']]) },
  { flag: 'C8-13', frames: new Map([['prop/turnboard/0', 'prop/turnboard/1']]) },
  { flag: STAY_FLAG, frames: new Map([['prop/countdown/0', 'prop/countdown/1']]) },
  { flag: 'C9-08', frames: new Map([['prop/cannontarp/0', 'prop/cannontarp/1']]) },
  { flag: 'C7-10', frames: new Map([['prop/stillcolumn/1', 'prop/stillcolumn/0']]) },
  { flag: LIGHT_FLAG, frames: new Map([['prop/lamp/off', 'prop/lamp/on'], ...[0, 1, 2].map((i) => [`prop/salvia/${i}`, `prop/salvialit/${i}`] as const)]) },
];

/** Tramos en que Miri camina con Rook fuera de Cogsend: desde qué suceso, hasta cuál y en qué salas. */
const VISITS: readonly { from: string; until: string; rooms: RegExp }[] = [
  { from: 'C2-north-go', until: 'mirrors.done', rooms: /^g_/ },
  { from: 'C4-02', until: 'C4-mill', rooms: /^([ln]_|m_gate)/ },
  { from: 'hackett.dead', until: 'C4-grave', rooms: /^b_/ },
  { from: 'C6-02', until: 'C6-04', rooms: /^(j_|y_square)/ },
  { from: 'C6-beam', until: 'C6-bell', rooms: /^ba_run/ },
  { from: 'C7-01', until: 'C7-04', rooms: /^(li_(?!hut)|pr_|s_quay)/ },
  { from: 'C7-09', until: 'C7-10', rooms: /^de_/ },
  { from: 'C8-lend', until: 'C8-10', rooms: /^(ja_|co_|mi_yard)/ },
  { from: 'C9-03', until: 'C9-06', rooms: /^(va_|gr_stand)/ },
  { from: 'C9-06', until: 'C9-ines', rooms: /^gr_(stand|mess|loft)/ },
  { from: 'C9-part-2', until: 'C9-buyers', rooms: /^(di_slip|cu_(?!deck))/ },
  { from: 'C10-go', until: 'C10-03', rooms: /^po_(first|slope|bridge)/ },
];

/** Salas de El Saldo. */
const SHIP = /^(bi|en|st|bk|dk|fo)_/;
/** La esclusa y todo lo que hay abajo. */
const SUNKEN = /^(fo|sc|av|rf|pz|as|re|si|ar)_/;

/** A bordo, los Faros solo llevan a otros Faros del barco; abajo, a los de abajo. Nadie sabe todavía que Rook está con vida. */
export const withinReach = (room: string): boolean => {
  if (!state.has('C10-taken') || state.has('ch11.done')) return true;
  return state.has('ch10.done') ? SUNKEN.test(room) : SHIP.test(room);
};

export const miriVisits = ({ id, escort = !id.startsWith('g_') }: RoomDef): boolean => escort && VISITS.some(({ from, until, rooms }) => rooms.test(id) && state.has(from) && !state.has(until));

/** Entre la quinta fila y la Linterna, Miri lleva puesta la bata 206. */
export const miriLook = (): 'miri' | 'gowned' => (state.has('C7-08') && !state.has('C7-12') ? 'gowned' : 'miri');

/** Tinte de la sala: el propio, o el de la noche si ya llegó. */
export const ambientOf = ({ id, ambient }: RoomDef): number | undefined =>
  ambient ?? ((/^mi_(square|yard)$/.test(id) && state.has(NIGHT_FLAG)) || (id === 'gr_stand' && eve()) ? NIGHT_TINT : undefined);

/** Música de la sala. En la Grada, después de la botadura, la misma melodía queda sin banda. */
export const tuneOf = ({ id, music }: RoomDef): MusicId => {
  if (music === 'stand' && state.has(STAY_FLAG)) return 'standafter';
  // Los créditos de Óxido no tienen el viaje: siguen con una sola voz.
  if (music === 'journey' && state.has('C12-rust')) return 'rust';
  // En la Linterna falta quien tarareaba.
  if (id === 'lantern' && state.has('C11-08') && !state.has('C12-home')) return 'none';
  // Con Eco despierto, a la caja de música de la escuela le aparecen las notas que faltaban.
  return music === 'school' && state.has('C11-eco') ? 'recess' : music;
};

/** Con el río de vuelta no queda barro donde esconderse. */
export const lingers = (kind: EnemyKind): boolean => !(MUD_DWELLERS.includes(kind) && state.has(RIVER_FLAG));

export const propLook = (frame: string): string => LOOKS.find(({ flag, frames }) => frames.has(frame) && state.has(flag))?.frames.get(frame) ?? frame;

/** Con la Quebrantadora apagada, en la Veta ya no se mueve nada. */
export const halted = ({ id }: RoomDef): boolean => id.startsWith('ba_') && state.has('basalto.dead');

/** El río limpió esta sala: lo que hacía daño ahora se puede nadar. */
const rinsed = (def: RoomDef): boolean => def.rinses === true && state.has(RIVER_FLAG);

/** Agua contaminada que queda en la sala. */
export const foulWater = (def: RoomDef): readonly TileRect[] => (rinsed(def) ? [] : (def.liquids ?? []));

/** Agua limpia de la sala, con la que trajo el río. */
export const cleanWater = (def: RoomDef): readonly WaterDef[] => [
  ...(def.water ?? []),
  ...(rinsed(def) ? (def.liquids ?? []).map(([x, y, w]): WaterDef => ({ x, w, level: y + 0.3 })) : []),
];

/** Si alguien está hoy en la sala: hay quien llega, quien se va y quien pasa un tiempo en otro lado. */
/** Se la llevaron a su propia casa. */
const GONE = { id: 'miri', from: 'C11-08', until: 'C12-home' } as const;

export const isPresent = ({ id, requires, until, away }: Pick<NpcDef, 'id' | 'requires' | 'until' | 'away'>): boolean =>
  !(id === GONE.id && state.has(GONE.from) && !state.has(GONE.until)) &&
  (!requires || state.has(requires)) && !(until && state.has(until)) && !away?.some(([from, to]) => state.has(from) && !state.has(to));
