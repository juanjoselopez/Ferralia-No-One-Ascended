/**
 * Misiones. Se describen con hechos ya registrados en la partida, así que avanzan solas:
 * una misión empieza cuando ocurre `start` y termina cuando se cumplen todos sus pasos.
 * docs/MISIONES.md las explica para quien lee; ambos deben coincidir.
 */
import type { TextKey } from '../i18n';
import type { WeaponId } from './skills';

export interface QuestStep {
  /** Hecho que lo completa. Admite «kill.tipo.n» y «count.prefijo.n»; ver `state.done`. */
  done: string;
  text: TextKey;
  /** Sala donde está el objetivo. */
  room: string;
}

export interface QuestDef {
  id: string;
  kind: 'main' | 'side';
  name: TextKey;
  /** Hecho que la inicia. */
  start: string;
  steps: readonly QuestStep[];
  reward?: { xp?: Partial<Record<WeaponId, number>>; bond?: number };
  /** Conversación al completarla. */
  talk?: string;
}

export const QUESTS: readonly QuestDef[] = [
  {
    id: 'festival', kind: 'main', name: 'quest.festival', start: 'P-01',
    steps: [
      { done: 'sink.gate', text: 'quest.festival.1', room: 'sink' },
      { done: 'P-03-speech', text: 'quest.festival.2', room: 'plaza' },
      { done: 'P-05-view', text: 'quest.festival.3', room: 'roofs' },
    ],
    reward: { xp: { wrench: 3 } },
  },
  {
    id: 'escape', kind: 'main', name: 'quest.escape', start: 'P-06',
    steps: [
      { done: 'market.hacked', text: 'quest.escape.1', room: 'market' },
      { done: 'P-08', text: 'quest.escape.2', room: 'watch' },
      { done: 'garm.fell', text: 'quest.escape.3', room: 'dock' },
    ],
    reward: { xp: { gauntlet: 4 } },
  },
  {
    id: 'return', kind: 'main', name: 'quest.return', start: 'garm.fell',
    steps: [
      { done: 'chamber.gate', text: 'quest.return.1', room: 'chamber' },
      { done: 'P-10-memory-3', text: 'quest.return.2', room: 'shaft' },
      { done: 'garm.dead', text: 'quest.return.3', room: 'dockfire' },
      { done: 'prologue.done', text: 'quest.return.4', room: 'abyss' },
    ],
    reward: { xp: { wrench: 6, gauntlet: 6 } },
  },
  {
    id: 'water', kind: 'main', name: 'quest.water', start: 'prologue.done',
    steps: [
      { done: 'C1-camp', text: 'quest.water.1', room: 'u_camp' },
      { done: 'stagnant.dead', text: 'quest.water.2', room: 'u_sump' },
      { done: 'C1-03', text: 'quest.water.3', room: 'u_nest' },
      { done: 'vault.clear', text: 'quest.water.4', room: 'u_vault' },
      { done: 'rattigan.dead', text: 'quest.water.5', room: 'u_throne' },
      { done: 'ch1.done', text: 'quest.water.6', room: 'lantern' },
    ],
    reward: { xp: { wrench: 10, gauntlet: 10 } },
  },
  {
    id: 'line', kind: 'main', name: 'quest.line', start: 'C1-station',
    steps: [
      { done: 'C1-gauge-3', text: 'quest.line.1', room: 'u_station' },
      { done: 'C1-memory-2', text: 'quest.line.2', room: 'u_archive' },
      { done: 'C1-memory-3', text: 'quest.line.3', room: 'u_shrine' },
      { done: 'C1-06', text: 'quest.line.4', room: 'lantern' },
    ],
    reward: { bond: 3 },
  },
  {
    id: 'clock', kind: 'side', name: 'quest.clock', start: 'C1-tula-1',
    steps: [
      { done: 'item.clock', text: 'quest.clock.1', room: 'u_vault' },
      { done: 'C1-tula-clock', text: 'quest.clock.2', room: 'u_camp' },
    ],
    reward: { xp: { wrench: 15 } },
  },
  {
    id: 'plague', kind: 'side', name: 'quest.plague', start: 'C1-moss',
    steps: [
      { done: 'kill.blob.8', text: 'quest.plague.1', room: 'u_canal' },
      { done: 'C1-moss-done', text: 'quest.plague.2', room: 'u_camp' },
    ],
    reward: { xp: { wrench: 8, gauntlet: 12 } },
  },
  {
    id: 'mail', kind: 'side', name: 'quest.mail', start: 'C1-03',
    steps: [
      { done: 'letter.1', text: 'quest.mail.1', room: 'u_lock' },
      { done: 'letter.2', text: 'quest.mail.2', room: 'u_webs' },
      { done: 'letter.3', text: 'quest.mail.3', room: 'market' },
      { done: 'C1-pip-letters', text: 'quest.mail.4', room: 'lantern' },
    ],
    reward: { xp: { wrench: 10, gauntlet: 15 } },
  },
  {
    id: 'glass', kind: 'side', name: 'quest.glass', start: 'C1-plaza-lia',
    steps: [
      { done: 'item.filter', text: 'quest.glass.1', room: 'u_vault' },
      { done: 'C1-tula-water', text: 'quest.glass.2', room: 'u_camp' },
      { done: 'C1-lia-water', text: 'quest.glass.3', room: 'plaza' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 10 }, bond: 5 },
  },
  {
    id: 'doubt', kind: 'side', name: 'quest.doubt', start: 'C1-memory-2',
    steps: [
      { done: 'C1-olmo-doubt', text: 'quest.doubt.1', room: 'plaza' },
      { done: 'C1-olmo-lamp', text: 'quest.doubt.2', room: 'u_shrine' },
      { done: 'C1-olmo-3', text: 'quest.doubt.3', room: 'plaza' },
    ],
    reward: { xp: { wrench: 12, gauntlet: 12 } },
  },
  {
    id: 'voices', kind: 'side', name: 'quest.voices', start: 'P-10-exit',
    steps: [
      { done: 'P-10-memory-1', text: 'quest.voices.1', room: 'chamber' },
      { done: 'P-10-memory-2', text: 'quest.voices.2', room: 'shaft' },
      { done: 'C1-memory-1', text: 'quest.voices.3', room: 'u_station' },
      { done: 'C1-memory-2', text: 'quest.voices.4', room: 'u_archive' },
      { done: 'C1-memory-3', text: 'quest.voices.5', room: 'u_shrine' },
    ],
    reward: { xp: { gauntlet: 15 } },
    talk: 'C1-eco-voices',
  },
  {
    // El último paso se cumple en el Campo de Espejos, que todavía no está construido.
    id: 'road', kind: 'main', name: 'quest.road', start: 'C2-01',
    steps: [
      { done: 'C2-inn', text: 'quest.road.1', room: 'g_inn' },
      { done: 'C2-wall', text: 'quest.road.2', room: 'g_wall' },
      { done: 'caravan.dead', text: 'quest.road.3', room: 'g_pass' },
      { done: 'mantle.got', text: 'quest.road.4', room: 'g_shrine' },
      { done: 'C2-back', text: 'quest.road.5', room: 'g_inn' },
      { done: 'crisol.gate', text: 'quest.road.6', room: 'g_inn' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 15 } },
  },
  {
    // Sigue en la Zanja, con el Recuerdo de Eco.
    id: 'prints', kind: 'main', name: 'quest.prints', start: 'C2-wall',
    steps: [
      { done: 'C2-memory-1', text: 'quest.prints.1', room: 'g_camp' },
      { done: 'C2-miri-wall', text: 'quest.prints.2', room: 'lantern' },
      { done: 'C2-trench', text: 'quest.prints.3', room: 'g_inn' },
    ],
    reward: { bond: 4 },
  },
  {
    id: 'shade', kind: 'side', name: 'quest.shade', start: 'C2-bruno-1',
    steps: [
      { done: 'count.cloth.3', text: 'quest.shade.1', room: 'g_tracks' },
      { done: 'C2-bruno-done', text: 'quest.shade.2', room: 'g_inn' },
    ],
    reward: { xp: { wrench: 12, gauntlet: 12 } },
  },
  {
    id: 'tails', kind: 'side', name: 'quest.tails', start: 'C2-dunia-1',
    steps: [
      { done: 'kill.scorpion.10', text: 'quest.tails.1', room: 'g_dunes' },
      { done: 'C2-dunia-hunt', text: 'quest.tails.2', room: 'g_inn' },
    ],
    reward: { xp: { wrench: 20 } },
  },
];
