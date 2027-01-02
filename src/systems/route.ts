/** Camino hacia el objetivo de una misión: qué sala sigue y hacia qué punto de esta sala ir. */
import { state } from '../core/state';
import type { EnemyKind, ExitDef, RoomDef } from '../core/types';
import { GOALS, type Place, THREADS } from '../data/goals';
import { type QuestDef, QUESTS } from '../data/quests';
import { getRoom, ROOMS } from '../data/rooms';
import { isPresent, lingers } from '../core/world';
import { NETWORK } from './network';
import { questStatus, questStep } from './progress';

/** Dónde está quien busca, en baldosas. */
export interface Seeker {
  room: string;
  x: number;
  y: number;
  /** Lleva un balde de agua. */
  carrying?: boolean;
  /** Salas donde ya no queda a quién vencer hasta que se vuelva a entrar. */
  cleared?: string;
}

export interface Guide {
  /** Hacia dónde ir en esta sala, en baldosas; `y` es la altura del pecho de Rook. */
  x: number;
  y: number;
  /** El punto es el objetivo mismo, una salida a pie, una puerta o un Faro. */
  via: 'goal' | 'side' | 'door' | 'beacon';
  /** Sala donde está el objetivo y cuántas faltan. */
  room: string;
  rooms: number;
  /** Sala siguiente; falta si el objetivo está en esta. */
  next?: string;
  /** Faro al que conviene viajar. */
  travel?: string;
}

/** Altura del pecho sobre el suelo, en baldosas. */
const CHEST = 1.5;
/** Peso de cada sala al elegir camino. Un paso cerrado solo se propone si no hay otro. */
const COST = { room: 1, unknown: 0.3, beacon: 2.5, shut: 100, perTile: 0.002 } as const;

/** Misión que sigue la brújula: la elegida o, si no hay, la principal en curso. */
export function followedQuest(): QuestDef | undefined {
  const active = QUESTS.filter((quest) => questStatus(quest) === 'active' && questStep(quest));
  return active.find((quest) => quest.id === state.data.tracked) ?? active.filter((quest) => quest.trunk).at(-1);
}

/** Hecho que se busca ahora y la sala donde suele estar. */
export function currentGoal(): { fact: string; room?: string; quest?: QuestDef } | undefined {
  const quest = followedQuest();
  const step = quest && questStep(quest);
  if (quest && step) return { fact: step.done, room: step.room, quest };
  const thread = THREADS.find(({ after, next }) => state.has(after) && !state.has(next));
  return thread && { fact: thread.next };
}

/** Lo que los datos de las salas ya dicen: objetos, placas, enemigos, vecinos, cosas que se examinan y recuerdos. */
function placesInRooms(fact: string): Place[] {
  const [form = '', name = ''] = fact.split('.');
  const says = ({ talk, again, after }: { talk: string; again?: string; after?: readonly { talk: string }[] }) => talk === fact || again === fact || Boolean(after?.some((item) => item.talk === fact));
  return [...ROOMS.values()].flatMap(({ id: room, pickups = [], plates = [], enemies = [], npcs = [], examine = [], recalls = [] }) => {
    const found: { x: number; y: number }[] = [
      ...[...pickups, ...plates.map(({ id, x, floor }) => ({ id, x, y: floor }))].filter(({ id }) => (id === fact || (form === 'count' && id.startsWith(`${name}.`))) && !state.data.pickups.includes(id)),
      ...npcs.filter((npc) => says(npc) && isPresent(npc)),
      ...examine.filter(says),
      ...recalls.filter(({ talk }) => talk === fact),
    ];
    const prey = form === 'kill' && lingers(name as EnemyKind) ? enemies.find(([kind]) => kind === name) : undefined;
    if (prey) found.push({ x: prey[1], y: prey[2] });
    return found.map(({ x, y }) => ({ room, x, y }));
  });
}

/** Todos los lugares donde el hecho puede ocurrir ahora. */
export function placesOf(fact: string, { carrying = false, cleared }: Partial<Seeker> = {}): Place[] {
  const listed = GOALS[fact]?.filter((place) => !(place.until && state.done(place.until)) && (!place.needs || state.done(place.needs)) && (place.carrying ?? carrying) === carrying);
  return (listed ?? placesInRooms(fact)).filter(({ room }) => room !== cleared);
}

/** Una salida puede depender de algo que aún no ocurre. */
export function isOpen({ requires, until }: ExitDef): boolean {
  return (!requires || state.has(requires)) && !(until && state.has(until));
}

/** Sala a la que de verdad lleva una salida: algunas cambian con la historia. */
export function leadsTo({ to }: ExitDef): string {
  const { becomes } = getRoom(to);
  return becomes && state.has(becomes.flag) ? becomes.room : to;
}

/** Ya no está ni va a volver a estar: el tren que se fue, la puerta que se tapió. */
const gone = ({ until }: ExitDef): boolean => Boolean(until && state.has(until));

export const passable = ({ requires, needs }: ExitDef): boolean => (!requires || state.has(requires)) && (!needs || state.done(needs));

interface Step { cost: number; rooms: number; first?: Pick<Guide, 'x' | 'y' | 'via' | 'next' | 'travel'> }

interface Edge { to: string; cost: number; first: NonNullable<Step['first']> }

function edgesOf(room: RoomDef): Edge[] {
  const exits = room.exits.filter((exit) => !gone(exit)).map((exit): Edge => {
    const [x, y, w, h] = exit.rect;
    const to = leadsTo(exit);
    const upright = exit.by && !exit.door;
    return {
      to, cost: COST.room + (state.data.visited.includes(to) ? 0 : COST.unknown) + (passable(exit) ? 0 : COST.shut),
      first: { x: x + w / 2, y: upright ? y + h / 2 : y + h - CHEST, via: exit.door ? 'door' : 'side', next: to },
    };
  });
  const { beacon } = room;
  if (!beacon || !state.has(NETWORK)) return exits;
  const far = [...ROOMS.values()].filter((other) => other.beacon && other.id !== room.id && state.data.visited.includes(other.id));
  return [...exits, ...far.map(({ id }): Edge => ({ to: id, cost: COST.beacon, first: { x: beacon.x, y: beacon.y - CHEST, via: 'beacon', next: id, travel: id } }))];
}

/** Camino más corto desde donde está Rook hasta el lugar más cercano de la lista. */
export function guideTo(places: readonly Place[], from: Seeker): Guide | undefined {
  const stride = (x: number, y: number) => (Math.abs(x - from.x) + Math.abs(y - from.y)) * COST.perTile;
  const known = new Map<string, Step>([[from.room, { cost: 0, rooms: 0 }]]);
  const settled = new Set<string>();
  const wanted = new Set(places.map(({ room }) => room));
  for (;;) {
    let here: string | undefined;
    for (const [id, step] of known) if (!settled.has(id) && (!here || step.cost < (known.get(here)?.cost ?? 0))) here = id;
    if (!here) return undefined;
    const step = known.get(here);
    if (!step) return undefined;
    if (wanted.has(here)) return arrive(here, step);
    settled.add(here);
    for (const edge of edgesOf(getRoom(here))) {
      const first = step.first ?? edge.first;
      const cost = step.cost + edge.cost + (step.first ? 0 : stride(first.x, first.y));
      if (cost < (known.get(edge.to)?.cost ?? Infinity)) known.set(edge.to, { cost, rooms: step.rooms + 1, first });
    }
  }

  function arrive(room: string, { first, rooms }: Step): Guide | undefined {
    if (first) return { ...first, room, rooms };
    const near = places.filter((place) => place.room === room).sort((a, b) => stride(a.x, a.y) - stride(b.x, b.y))[0];
    return near && { x: near.x, y: near.y - CHEST, via: 'goal', room, rooms };
  }
}

/** Lo que la brújula debe mostrar ahora mismo. */
export function seek(from: Seeker): Guide | undefined {
  const goal = currentGoal();
  if (!goal) return undefined;
  const places = placesOf(goal.fact, from);
  if (places.length) return guideTo(places, from);
  // Sin un lugar exacto queda la sala.
  if (!goal.room || goal.room === from.room) return undefined;
  const { width, height } = getRoom(goal.room);
  return guideTo([{ room: goal.room, x: width / 2, y: height / 2 }], from);
}
