/**
 * Quién tiene una misión que dar y a quién le debemos algo. Sale de los mismos datos que usan los diálogos y las misiones,
 * así que un personaje nuevo no necesita anotarse en ningún lado para llevar su marca, en la sala y en el mapa.
 */
import { state } from '../core/state';
import type { NpcDef, RoomDef } from '../core/types';
import { isPresent } from '../core/world';
import { type QuestDef, QUESTS } from '../data/quests';
import { questStatus, questStep } from './progress';

/**
 * `offer`: hablarle empieza una misión. `ready`: hablarle la hace avanzar o la cierra.
 * `waiting`: ya se la aceptamos y todavía falta hacer lo que pidió.
 */
export type QuestMark = 'offer' | 'ready' | 'waiting';

type Speaker = Pick<NpcDef, 'talk' | 'after' | 'again'>;

/** Qué conversación toca ahora con alguien, según lo ya ocurrido. */
export function nextTalk({ talk, after = [], again }: Speaker): string {
  const ready = after.filter(({ when, unless }) => !(unless && state.has(unless)) && when.every((fact) => state.done(fact)));
  const later = ready.find((entry) => entry.once && !state.has(entry.talk)) ?? ready.filter((entry) => !entry.once).pop();
  return later?.talk ?? (again && state.has(talk) ? again : talk);
}

const says = ({ talk, after = [], again }: Speaker, id: string): boolean => talk === id || again === id || after.some((entry) => entry.talk === id);

/** La misión se la dio esta persona, o es a ella a quien hay que volver. */
const owns = (who: Speaker, { start, steps }: QuestDef): boolean => says(who, start) || says(who, steps.at(-1)?.done ?? start);

/** Lo que una persona tiene para nosotros. Lo que se puede hacer ya va antes que lo pendiente. */
export function markOf(who: Speaker): QuestMark | undefined {
  const next = nextTalk(who);
  const active = QUESTS.filter((quest) => questStatus(quest) === 'active');
  if (active.some((quest) => questStep(quest)?.done === next)) return 'ready';
  if (!state.has(next) && QUESTS.some((quest) => quest.start === next && questStatus(quest) === 'hidden')) return 'offer';
  return active.some((quest) => quest.kind === 'side' && owns(who, quest)) ? 'waiting' : undefined;
}

/** Las marcas de quienes están hoy en una sala, con su columna. Varios con lo mismo cuentan una vez. */
export function marksIn({ npcs = [] }: RoomDef): { x: number; mark: QuestMark }[] {
  const found = new Map<QuestMark, number>();
  for (const npc of npcs.filter(isPresent)) {
    const mark = markOf(npc);
    if (mark && !found.has(mark)) found.set(mark, npc.x);
  }
  return [...found].map(([mark, x]) => ({ x, mark }));
}
