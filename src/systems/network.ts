/** Red de Señales: qué Faros conoce Rook y a cuáles puede viajar. Cómo se elige uno está en `ui/travel.ts`. */
import { state } from '../core/state';
import type { RoomDef } from '../core/types';
import { withinReach } from '../core/world';
import { BIOMES } from '../data/biomes';

/** Suceso que une los Faros. */
export const NETWORK = 'C3-beacons';

/** Faros conocidos adonde se puede ir, sin contar el de ahora. */
export const reachable = (current: string): RoomDef[] =>
  BIOMES.flatMap(({ rooms }) => rooms).filter((room) => room.beacon && room.id !== current && state.data.visited.includes(room.id) && withinReach(room.id));

/** Hay adónde viajar desde aquí. */
export const canTravel = (current: string): boolean => state.has(NETWORK) && reachable(current).length > 0;
