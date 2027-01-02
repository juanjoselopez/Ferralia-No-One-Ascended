/**
 * Regiones: las zonas grandes del mundo, cada una con sus biomas. Ordenan la colección del cuaderno.
 * Un bioma nuevo se anota en la región que le toca; `tests/notebook.mjs` avisa si alguno quedó afuera.
 */
import type { RoomDef } from '../core/types';
import type { TextKey } from '../i18n';
import { biomeOf } from './biomes';
import type { CollectionDef } from './collection';
import { ROOMS } from './rooms';

export type RegionId = 'town' | 'undercity' | 'glass' | 'crisol' | 'river' | 'dam' | 'grove' | 'spill' | 'quarry' | 'verdin' | 'storm' | 'coast' | 'debt' | 'sunken' | 'aurelia';

export interface RegionDef {
  id: RegionId;
  name: TextKey;
  biomes: readonly string[];
  /** Capítulo cuyas conversaciones y grabaciones pertenecen a esta región, tal como empiezan sus nombres. */
  chapter?: string;
}

/** En el orden en que se recorren. */
export const REGIONS: readonly RegionDef[] = [
  { id: 'town', name: 'region.town', chapter: 'P', biomes: ['cogsend', 'depths', 'posts'] },
  { id: 'undercity', name: 'region.undercity', chapter: 'C1', biomes: ['undercity'] },
  { id: 'glass', name: 'region.glass', chapter: 'C2', biomes: ['glass', 'mirrors', 'trench'] },
  { id: 'crisol', name: 'region.crisol', biomes: ['forge', 'chains', 'tower'] },
  { id: 'river', name: 'region.river', biomes: ['river', 'salvia'] },
  { id: 'dam', name: 'region.dam', chapter: 'C3', biomes: ['gallery', 'drowned', 'sluice', 'crest'] },
  { id: 'grove', name: 'region.grove', chapter: 'C4', biomes: ['stumps', 'knot', 'mill', 'woods', 'kilns', 'manor'] },
  { id: 'spill', name: 'region.spill', chapter: 'C5', biomes: ['spill', 'candle', 'tanks', 'ward', 'flares', 'pit'] },
  { id: 'quarry', name: 'region.quarry', chapter: 'C6', biomes: ['quarry', 'hush', 'shafts', 'geode', 'nine', 'vein'] },
  { id: 'verdin', name: 'region.verdin', chapter: 'C7', biomes: ['marsh', 'mean', 'hothouse', 'lab', 'calm', 'still'] },
  { id: 'storm', name: 'region.storm', chapter: 'C8', biomes: ['line', 'noon', 'grid', 'coil', 'cage', 'crown'] },
  { id: 'coast', name: 'region.coast', chapter: 'C9', biomes: ['strand', 'stand', 'dry', 'weld', 'hull', 'flag'] },
  { id: 'debt', name: 'region.debt', chapter: 'C10', biomes: ['bilge', 'tween', 'store', 'books', 'deck'] },
  { id: 'sunken', name: 'region.sunken', chapter: 'C11', biomes: ['school', 'avenue', 'shelter', 'plaza', 'ascent', 'supply', 'silo11', 'archive'] },
  { id: 'aurelia', name: 'region.aurelia', chapter: 'C12', biomes: ['hall12', 'garden', 'library', 'kitchen', 'salon', 'nursery', 'senate'] },
];

export const regionOf = (roomId: string): RegionDef | undefined => {
  const biome = biomeOf(roomId)?.id;
  return REGIONS.find(({ biomes }) => biome !== undefined && biomes.includes(biome));
};

/** La sala guarda ese objeto, o alguien en ella lo entrega hablando. */
const holds = (id: string) => ({ pickups = [], plates = [], recalls = [], npcs = [], examine = [] }: RoomDef): boolean =>
  [...pickups, ...plates].some((thing) => thing.id === id)
  || [...recalls, ...npcs].some(({ talk }) => talk === id)
  || [...npcs, ...examine].some(({ talk, after }) => talk === id || after?.some((entry) => entry.talk === id));

const known = new Map<string, RegionDef | undefined>();

/**
 * Dónde se consigue una pieza de la colección. Sale de las salas; si la entrega la historia o aparece en varias regiones, decide su capítulo.
 * Lo que no se puede deducir lo dice la propia pieza con `region`.
 */
export function regionOfItem({ id, region }: CollectionDef): RegionDef | undefined {
  if (!known.has(id)) {
    const places = region ? [] : [...new Set([...ROOMS.values()].filter(holds(id)).map((room) => regionOf(room.id)))];
    const chapter = /^(P|C\d+)-/.exec(id)?.[1];
    known.set(id, places.length === 1 ? places[0] : REGIONS.find((item) => (region ? item.id === region : item.chapter === chapter)));
  }
  return known.get(id);
}
