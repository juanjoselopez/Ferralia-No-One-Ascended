import type { RoomDef } from '../../core/types';
import { CHASE_ROOMS } from './chase';
import { RUIN_ROOMS } from './ruins';
import { TOWN_ROOMS } from './town';

export const ROOMS: ReadonlyMap<string, RoomDef> = new Map(
  [...TOWN_ROOMS, ...CHASE_ROOMS, ...RUIN_ROOMS].map((room) => [room.id, room]),
);

export function getRoom(id: string): RoomDef {
  const room = ROOMS.get(id);
  if (!room) throw new Error(`No existe la sala «${id}»`);
  return room;
}
