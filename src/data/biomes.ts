/**
 * Biomas del mundo. Cada uno reúne sus salas; el mapa, los secretos y los totales salen de aquí.
 * Para sumar un complejo basta con crear su archivo en `rooms/` y agregarlo a esta lista.
 * El diseño de los ocho complejos está en docs/BIOMAS.md.
 */
import type { RoomDef } from '../core/types';
import type { TextKey } from '../i18n';
import { CALM_ROOMS, STILL_ROOMS } from './rooms/calm';
import { CAGE_ROOMS, CROWN_ROOMS } from './rooms/cage';
import { CHASE_ROOMS } from './rooms/chase';
import { CHAIN_ROOMS, FURNACE_ROOMS } from './rooms/forge';
import { DROWNED_ROOMS, GALLERY_ROOMS } from './rooms/gallery';
import { ASCENT_ROOMS, SUPPLY_ROOMS } from './rooms/ascent';
import { AVENUE_ROOMS, PLAZA_ROOMS } from './rooms/avenue';
import { BILGE_ROOMS, TWEEN_ROOMS } from './rooms/bilge';
import { BOOK_ROOMS, DECK_ROOMS } from './rooms/books';
import { DRY_ROOMS } from './rooms/drydock';
import { FLAG_ROOMS } from './rooms/flagship';
import { HULL_ROOMS } from './rooms/hulls';
import { SCHOOL_ROOMS, SHELTER_ROOMS } from './rooms/school';
import { ARCHIVE_ROOMS, LAST_ROOMS, SILO_ROOMS } from './rooms/silo';
import { STAND_ROOMS, STRAND_ROOMS } from './rooms/strand';
import { WELD_ROOMS } from './rooms/weldshop';
import { GEODE_ROOMS } from './rooms/geode';
import { POST_ROOMS } from './rooms/posts';
import { STORE_ROOMS } from './rooms/store';
import { GARDEN_ROOMS, HALL_ROOMS, KITCHEN_ROOMS, LIBRARY_ROOMS, RIDE_ROOMS, SALON_ROOMS } from './rooms/aurelia';
import { AFTER_ROOMS, CORE_ROOMS, CREDIT_ROOMS, NURSERY_ROOMS, SENATE_ROOMS, UNLIT_ROOMS } from './rooms/enough';
import { GLASS_ROOMS } from './rooms/glass';
import { HOTHOUSE_ROOMS } from './rooms/hothouse';
import { KILN_ROOMS, MANOR_ROOMS } from './rooms/kilns';
import { AVERAGE_ROOMS, VERGE_ROOMS } from './rooms/marsh';
import { LAB_ROOMS } from './rooms/mixing';
import { MIRROR_ROOMS } from './rooms/mirrors';
import { NINE_ROOMS } from './rooms/nine';
import { HUSH_ROOMS, PIT_EDGE_ROOMS } from './rooms/quarry';
import { RIVER_ROOMS } from './rooms/riverbed';
import { RUIN_ROOMS } from './rooms/ruins';
import { SALVIA_ROOMS } from './rooms/salvia';
import { SHAFT_ROOMS } from './rooms/shafts';
import { CREST_ROOMS, SLUICE_ROOMS } from './rooms/sluice';
import { COIL_ROOMS, GRID_ROOMS } from './rooms/substation';
import { MILL_ROOMS } from './rooms/sawmill';
import { KNOT_ROOMS, STUMP_ROOMS } from './rooms/stumps';
import { LINE_ROOMS, NOON_ROOMS } from './rooms/tendido';
import { TOWER_ROOMS } from './rooms/tower';
import { TANK_ROOMS } from './rooms/tanks';
import { TAR_ROOMS } from './rooms/tar';
import { FLARE_ROOMS, PIT_ROOMS } from './rooms/pit';
import { VEIN_ROOMS } from './rooms/vein';
import { WARD_ROOMS } from './rooms/ward';
import { TOWN_ROOMS } from './rooms/town';
import { TRENCH_ROOMS } from './rooms/trench';
import { UNDERCITY_ROOMS } from './rooms/undercity';
import { WOODS_ROOMS } from './rooms/woods';

export interface BiomeDef {
  id: string;
  name: TextKey;
  /** Color de sus salas en el mapa. */
  color: number;
  rooms: readonly RoomDef[];
  /** Hoja del mapa donde se dibuja: cada región lejana tiene la suya. */
  sheet?: string;
}

const DEPTHS = ['chamber', 'shaft'];

export const BIOMES: readonly BiomeDef[] = [
  { id: 'cogsend', name: 'biome.cogsend', color: 0x8a5a6c, rooms: [...TOWN_ROOMS, ...CHASE_ROOMS, ...RUIN_ROOMS.filter((room) => !DEPTHS.includes(room.id))] },
  { id: 'depths', name: 'biome.depths', color: 0x4e8c88, rooms: RUIN_ROOMS.filter((room) => DEPTHS.includes(room.id)) },
  { id: 'undercity', name: 'biome.undercity', color: 0x5c7a4a, rooms: UNDERCITY_ROOMS },
  { id: 'glass', name: 'biome.glass', color: 0x4a8a92, rooms: GLASS_ROOMS, sheet: 'glass' },
  { id: 'mirrors', name: 'biome.mirrors', color: 0xa8864a, rooms: MIRROR_ROOMS, sheet: 'glass' },
  { id: 'trench', name: 'biome.trench', color: 0x4a6a54, rooms: TRENCH_ROOMS, sheet: 'glass' },
  { id: 'forge', name: 'biome.forge', color: 0x9a4a34, rooms: FURNACE_ROOMS, sheet: 'crisol' },
  { id: 'chains', name: 'biome.chains', color: 0x5a6288, rooms: CHAIN_ROOMS, sheet: 'crisol' },
  { id: 'tower', name: 'biome.tower', color: 0x6a4a7a, rooms: TOWER_ROOMS, sheet: 'crisol' },
  { id: 'river', name: 'biome.river', color: 0x9a6a48, rooms: RIVER_ROOMS, sheet: 'river' },
  { id: 'salvia', name: 'biome.salvia', color: 0x4a5e8a, rooms: SALVIA_ROOMS, sheet: 'river' },
  { id: 'gallery', name: 'biome.gallery', color: 0x3a7a94, rooms: GALLERY_ROOMS, sheet: 'dam' },
  { id: 'drowned', name: 'biome.drowned', color: 0x3a5e6e, rooms: DROWNED_ROOMS, sheet: 'dam' },
  { id: 'sluice', name: 'biome.sluice', color: 0x5a6e78, rooms: SLUICE_ROOMS, sheet: 'dam' },
  { id: 'crest', name: 'biome.crest', color: 0x7a7a9a, rooms: CREST_ROOMS, sheet: 'dam' },
  { id: 'stumps', name: 'biome.stumps', color: 0x8a7a5a, rooms: STUMP_ROOMS, sheet: 'stumps' },
  { id: 'knot', name: 'biome.knot', color: 0xa8744a, rooms: KNOT_ROOMS, sheet: 'stumps' },
  { id: 'mill', name: 'biome.mill', color: 0x7a5040, rooms: MILL_ROOMS, sheet: 'stumps' },
  { id: 'woods', name: 'biome.woods', color: 0x4a8a4a, rooms: WOODS_ROOMS, sheet: 'grove' },
  { id: 'kilns', name: 'biome.kilns', color: 0x9a4a3a, rooms: KILN_ROOMS, sheet: 'grove' },
  { id: 'manor', name: 'biome.manor', color: 0x7a3a4a, rooms: MANOR_ROOMS, sheet: 'grove' },
  { id: 'spill', name: 'biome.spill', color: 0x4a4068, rooms: TAR_ROOMS.filter(({ id }) => id.startsWith('p_')), sheet: 'spill' },
  { id: 'candle', name: 'biome.candle', color: 0xb87a3a, rooms: TAR_ROOMS.filter(({ id }) => id.startsWith('e_')), sheet: 'spill' },
  { id: 'tanks', name: 'biome.tanks', color: 0x5a7080, rooms: TANK_ROOMS, sheet: 'spill' },
  { id: 'ward', name: 'biome.ward', color: 0x3a5850, rooms: WARD_ROOMS, sheet: 'ward' },
  { id: 'flares', name: 'biome.flares', color: 0xa84a30, rooms: FLARE_ROOMS, sheet: 'pit' },
  { id: 'pit', name: 'biome.pit', color: 0x6a5048, rooms: PIT_ROOMS, sheet: 'pit' },
  { id: 'quarry', name: 'biome.quarry', color: 0xa88a5a, rooms: PIT_EDGE_ROOMS, sheet: 'quarry' },
  { id: 'hush', name: 'biome.hush', color: 0x5e8a80, rooms: HUSH_ROOMS, sheet: 'quarry' },
  { id: 'shafts', name: 'biome.shafts', color: 0x6a5444, rooms: SHAFT_ROOMS, sheet: 'quarry' },
  { id: 'geode', name: 'biome.geode', color: 0x5a4aa0, rooms: GEODE_ROOMS, sheet: 'geode' },
  { id: 'nine', name: 'biome.nine', color: 0x5a7264, rooms: NINE_ROOMS, sheet: 'geode' },
  { id: 'vein', name: 'biome.vein', color: 0x8a3a48, rooms: VEIN_ROOMS, sheet: 'vein' },
  { id: 'marsh', name: 'biome.marsh', color: 0x5a9aa8, rooms: VERGE_ROOMS, sheet: 'marsh' },
  { id: 'mean', name: 'biome.mean', color: 0x7a8a78, rooms: AVERAGE_ROOMS, sheet: 'marsh' },
  { id: 'hothouse', name: 'biome.hothouse', color: 0xb86a84, rooms: HOTHOUSE_ROOMS, sheet: 'verdin' },
  { id: 'lab', name: 'biome.lab', color: 0x4a8a84, rooms: LAB_ROOMS, sheet: 'verdin' },
  { id: 'calm', name: 'biome.calm', color: 0x9ab8b4, rooms: CALM_ROOMS, sheet: 'calm' },
  { id: 'still', name: 'biome.still', color: 0x8a6a94, rooms: STILL_ROOMS, sheet: 'calm' },
  { id: 'line', name: 'biome.line', color: 0x5a74a8, rooms: LINE_ROOMS, sheet: 'noon' },
  { id: 'noon', name: 'biome.noon', color: 0xe0c890, rooms: NOON_ROOMS, sheet: 'noon' },
  { id: 'grid', name: 'biome.grid', color: 0x7a98a8, rooms: GRID_ROOMS, sheet: 'noon' },
  { id: 'coil', name: 'biome.coil', color: 0x8a5aa8, rooms: COIL_ROOMS, sheet: 'storm' },
  { id: 'cage', name: 'biome.cage', color: 0x3e4a78, rooms: CAGE_ROOMS, sheet: 'storm' },
  { id: 'crown', name: 'biome.crown', color: 0xc87a50, rooms: CROWN_ROOMS, sheet: 'storm' },
  { id: 'strand', name: 'biome.strand', color: 0xa89a7a, rooms: STRAND_ROOMS, sheet: 'coast' },
  { id: 'stand', name: 'biome.stand', color: 0xc87a50, rooms: STAND_ROOMS, sheet: 'coast' },
  { id: 'dry', name: 'biome.dry', color: 0x5e6c78, rooms: DRY_ROOMS, sheet: 'coast' },
  { id: 'weld', name: 'biome.weld', color: 0x4a5a80, rooms: WELD_ROOMS, sheet: 'weld' },
  { id: 'hull', name: 'biome.hull', color: 0x5a8088, rooms: HULL_ROOMS, sheet: 'fleet' },
  { id: 'flag', name: 'biome.flag', color: 0xa85a5a, rooms: FLAG_ROOMS, sheet: 'fleet' },
  { id: 'posts', name: 'biome.posts', color: 0x5a6a8a, rooms: POST_ROOMS },
  { id: 'bilge', name: 'biome.bilge', color: 0x4a7a78, rooms: BILGE_ROOMS, sheet: 'hold' },
  { id: 'tween', name: 'biome.tween', color: 0xc08a50, rooms: TWEEN_ROOMS, sheet: 'hold' },
  { id: 'store', name: 'biome.store', color: 0x8a6a90, rooms: STORE_ROOMS, sheet: 'stock' },
  { id: 'books', name: 'biome.books', color: 0x6a9070, rooms: BOOK_ROOMS, sheet: 'ledger' },
  { id: 'deck', name: 'biome.deck', color: 0x6a7a9a, rooms: DECK_ROOMS, sheet: 'ledger' },
  { id: 'school', name: 'biome.school', color: 0xc89a5a, rooms: SCHOOL_ROOMS, sheet: 'sunken' },
  { id: 'avenue', name: 'biome.avenue', color: 0x3e7a94, rooms: AVENUE_ROOMS, sheet: 'sunken' },
  { id: 'shelter', name: 'biome.shelter', color: 0x8a6a5a, rooms: SHELTER_ROOMS, sheet: 'sunken' },
  { id: 'plaza', name: 'biome.plaza', color: 0x7a5a9a, rooms: PLAZA_ROOMS, sheet: 'sunken' },
  { id: 'ascent', name: 'biome.ascent', color: 0x4a6ab0, rooms: ASCENT_ROOMS, sheet: 'ascent' },
  { id: 'supply', name: 'biome.supply', color: 0x4a9088, rooms: SUPPLY_ROOMS, sheet: 'ascent' },
  { id: 'silo11', name: 'biome.silo', color: 0xa85040, rooms: SILO_ROOMS, sheet: 'ascent' },
  { id: 'archive', name: 'biome.archive', color: 0xc8b878, rooms: [...ARCHIVE_ROOMS, ...LAST_ROOMS], sheet: 'ascent' },
  { id: 'hall12', name: 'biome.hall12', color: 0xc8a05a, rooms: [...RIDE_ROOMS, ...HALL_ROOMS], sheet: 'aurelia' },
  { id: 'garden', name: 'biome.garden', color: 0x5a9a5a, rooms: GARDEN_ROOMS, sheet: 'aurelia' },
  { id: 'library', name: 'biome.library', color: 0x7a5a3a, rooms: LIBRARY_ROOMS, sheet: 'aurelia' },
  { id: 'kitchen', name: 'biome.kitchen', color: 0xb86a4a, rooms: KITCHEN_ROOMS, sheet: 'aurelia' },
  { id: 'salon', name: 'biome.salon', color: 0x8a5a9a, rooms: SALON_ROOMS, sheet: 'aurelia' },
  { id: 'nursery', name: 'biome.nursery', color: 0x4a5a8a, rooms: [...NURSERY_ROOMS, ...AFTER_ROOMS, ...CREDIT_ROOMS], sheet: 'aurelia2' },
  { id: 'senate', name: 'biome.senate', color: 0x8a4a4a, rooms: [...SENATE_ROOMS, ...CORE_ROOMS, ...UNLIT_ROOMS], sheet: 'aurelia2' },
];

export function biomeOf(roomId: string): BiomeDef | undefined {
  return BIOMES.find((biome) => biome.rooms.some((room) => room.id === roomId));
}

/** Secretos encontrados y totales de un bioma. */
export function secretsOf(biome: BiomeDef, found: readonly string[]): { found: number; total: number } {
  const ids = biome.rooms.flatMap((room) => (room.pickups ?? []).map((pickup) => pickup.id));
  return { found: ids.filter((id) => found.includes(id)).length, total: ids.length };
}
