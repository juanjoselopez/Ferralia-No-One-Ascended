import type { RoomDef } from '../../core/types';
import { BIOMES } from '../biomes';

export const ROOMS: ReadonlyMap<string, RoomDef> = new Map(BIOMES.flatMap((biome) => biome.rooms.map((room) => [room.id, room] as const)));

export function getRoom(id: string): RoomDef {
  const room = ROOMS.get(id);
  if (!room) throw new Error(`No existe la sala «${id}»`);
  return room;
}
