/** Que nadie quede sin salida: a qué Faro se puede volver, y qué hacer si falta un poder para seguir. */
import { state } from '../core/state';
import type { Ability, RoomDef } from '../core/types';
import { OWED, PASSES, type PassDef } from '../data/passes';
import { getRoom, ROOMS } from '../data/rooms';
import { leadsTo, passable } from './route';

export interface Spot {
  room: string;
  spawn: string;
  /** Poder que falta, si por eso se vuelve atrás. */
  missing?: Ability;
}

/** Lo que cierra el paso. A la sala de un jefe se entra igual: ahí avisa la pelea. */
const passOf = ({ room, spawn }: Spot): PassDef | undefined =>
  PASSES.find((pass) => pass.room === room && !pass.fight && (!pass.spawns || pass.spawns.includes(spawn)) && Boolean(lacking(pass)));

/** Lo que falta aprender para llegar ahí, o nada. */
export const missingFor = (spot: Spot): Ability | undefined => {
  const pass = passOf(spot);
  return pass && lacking(pass);
};

/** El poder que pide la entrada a un lugar que no es la sala de un jefe, se tenga o no. */
export const askedBy = ({ room, spawn }: Spot): Ability | undefined =>
  PASSES.find((pass) => pass.room === room && !pass.fight && (!pass.spawns || pass.spawns.includes(spawn)))?.asks.at(-1);

const lacking = ({ asks }: PassDef): Ability | undefined => asks.find((ability) => !state.knows(ability));

/** El poder sin el cual no se puede vencer al jefe de esta sala, si falta. */
export function hopeless(room: string): Ability | undefined {
  const pass = PASSES.find((one) => one.room === room && one.fight);
  return pass && lacking(pass);
}

/** Al entrar donde un jefe: anota si falta el poder, y a quien vuelve ya con él le devuelve la pelea entera, desde la primera escena. */
export function renew(room: string): void {
  const fight = PASSES.find((one) => one.room === room)?.fight;
  if (!fight) return;
  const mark = `${room}.lacking`;
  if (hopeless(room)) return state.set(mark);
  if (state.has(mark)) state.forget(mark, ...fight);
}

const beaconOf = ({ id, beacon }: RoomDef): Spot | undefined => beacon && { room: id, spawn: beacon.spawn };

/** El mismo lugar o, si ahí faltaría un poder, el Faro desde donde se va a buscarlo. */
export function safeSpot(spot: Spot): Spot {
  const pass = passOf(spot);
  return (pass && retreat(pass)) ?? spot;
}

function retreat(pass: PassDef): Spot | undefined {
  const spot = beaconOf(getRoom(pass.back));
  const missing = lacking(pass);
  return spot && { ...spot, ...(missing && { missing }) };
}

/** Cuántas salas hay a pie de un lugar a otro sin cruzar nada cerrado; nada si no hay camino. */
export function walk(from: string, to: string): number | undefined {
  const steps = new Map([[from, 0]]);
  for (const [id, far] of steps) {
    if (id === to) return far;
    for (const exit of getRoom(id).exits) {
      const next = leadsTo(exit);
      if (passable(exit) && !steps.has(next) && !missingFor({ room: next, spawn: exit.spawn })) steps.set(next, far + 1);
    }
  }
  return undefined;
}

/**
 * Último Faro donde se descansó. Solo se ofrece si desde ahí se puede volver a pie hasta esta sala:
 * en una huida o a mitad de un viaje sin regreso, ir atrás cortaría la historia.
 */
export function lastBeacon(here: string): Spot | undefined {
  const { beacon, visited } = state.data;
  // Las partidas de antes no lo anotaban: vale el Faro conocido más cercano.
  const near = () => [...ROOMS.values()].filter((room) => room.beacon && visited.includes(room.id))
    .map((room) => ({ spot: beaconOf(room), far: walk(room.id, here) }))
    .filter(({ far }) => far !== undefined).sort((a, b) => (a.far ?? 0) - (b.far ?? 0))[0]?.spot;
  const spot = beacon ?? near();
  if (spot && passOf(spot)) return safeSpot(spot);
  // Quien está donde no debería tampoco tiene camino de vuelta.
  const strayed = PASSES.find((pass) => pass.room === here && !pass.spawns && lacking(pass));
  if (strayed) return retreat(strayed);
  return spot && walk(spot.room, here) !== undefined ? spot : undefined;
}

/** Al continuar una partida: entrega lo que quedó debiendo y devuelve el lugar por donde seguir. */
export function resumeSpot(): Spot {
  for (const { after, ability } of OWED) if (state.has(after)) state.learn(ability);
  return safeSpot(state.data.checkpoint);
}
