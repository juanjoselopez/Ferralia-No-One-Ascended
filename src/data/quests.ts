/**
 * Misiones. Se describen con hechos ya registrados en la partida, así que avanzan solas:
 * una misión empieza cuando ocurre `start` y termina cuando se cumplen todos sus pasos.
 * docs/MISIONES.md las explica para quien lee; ambos deben coincidir.
 */
import type { Ability } from '../core/types';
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
  reward?: { xp?: Partial<Record<WeaponId, number>>; bond?: number; ability?: Ability };
  /** Conversación al completarla. */
  talk?: string;
  /** Hilo principal del capítulo: lo que sigue la brújula si no se elige otra misión. */
  trunk?: boolean;
  /** Hecho que la cierra sin cumplirla. */
  lost?: string;
}

export const QUESTS: readonly QuestDef[] = [
  {
    id: 'festival', kind: 'main', trunk: true, name: 'quest.festival', start: 'P-01',
    steps: [
      { done: 'sink.gate', text: 'quest.festival.1', room: 'sink' },
      { done: 'P-03-speech', text: 'quest.festival.2', room: 'plaza' },
      { done: 'P-05-view', text: 'quest.festival.3', room: 'roofs' },
    ],
    reward: { xp: { wrench: 3 } },
  },
  {
    id: 'escape', kind: 'main', trunk: true, name: 'quest.escape', start: 'P-06',
    steps: [
      { done: 'market.hacked', text: 'quest.escape.1', room: 'market' },
      { done: 'P-08', text: 'quest.escape.2', room: 'watch' },
      { done: 'garm.fell', text: 'quest.escape.3', room: 'dock' },
    ],
    reward: { xp: { gauntlet: 4 } },
  },
  {
    id: 'return', kind: 'main', trunk: true, name: 'quest.return', start: 'garm.fell',
    steps: [
      { done: 'chamber.gate', text: 'quest.return.1', room: 'chamber' },
      { done: 'P-10-memory-3', text: 'quest.return.2', room: 'shaft' },
      { done: 'garm.dead', text: 'quest.return.3', room: 'dockfire' },
      { done: 'prologue.done', text: 'quest.return.4', room: 'abyss' },
    ],
    reward: { xp: { wrench: 6, gauntlet: 6 } },
  },
  {
    id: 'water', kind: 'main', trunk: true, name: 'quest.water', start: 'prologue.done',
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
    id: 'road', kind: 'main', trunk: true, name: 'quest.road', start: 'C2-01',
    steps: [
      { done: 'C2-inn', text: 'quest.road.1', room: 'g_inn' },
      { done: 'C2-wall', text: 'quest.road.2', room: 'g_wall' },
      { done: 'caravan.dead', text: 'quest.road.3', room: 'g_pass' },
      { done: 'mantle.got', text: 'quest.road.4', room: 'g_shrine' },
      { done: 'C2-back', text: 'quest.road.5', room: 'g_inn' },
      { done: 'mirrors.done', text: 'quest.road.6', room: 'g_focus' },
      { done: 'order.dead', text: 'quest.road.7', room: 'g_command' },
      { done: 'breaker.dead', text: 'quest.road.8', room: 'g_well' },
      { done: 'crisol.gate', text: 'quest.road.9', room: 'g_gate' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 15 } },
  },
  {
    id: 'prints', kind: 'main', name: 'quest.prints', start: 'C2-wall',
    steps: [
      { done: 'C2-memory-1', text: 'quest.prints.1', room: 'g_camp' },
      { done: 'C2-miri-wall', text: 'quest.prints.2', room: 'lantern' },
      { done: 'C2-trench', text: 'quest.prints.3', room: 'g_command' },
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
  {
    id: 'badges', kind: 'side', name: 'quest.badges', start: 'C2-dunia-3',
    steps: [
      { done: 'count.badge.3', text: 'quest.badges.1', room: 'g_sap' },
      { done: 'C2-dunia-5', text: 'quest.badges.2', room: 'g_inn' },
    ],
    reward: { xp: { wrench: 18, gauntlet: 18 } },
  },
  {
    id: 'cover', kind: 'side', name: 'quest.cover', start: 'C2-recall-2',
    steps: [
      { done: 'C2-recall-wall', text: 'quest.cover.1', room: 'g_wall' },
      { done: 'C2-sera-4', text: 'quest.cover.2', room: 'g_inn' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 15 } },
  },
  {
    id: 'mirror', kind: 'side', name: 'quest.mirror', start: 'C2-tula-mirror-1',
    steps: [
      { done: 'item.mirror', text: 'quest.mirror.1', room: 'g_tower' },
      { done: 'C2-tula-mirror-2', text: 'quest.mirror.2', room: 'u_camp' },
    ],
    reward: { ability: 'ricochet' },
  },
  {
    id: 'other', kind: 'side', name: 'quest.other', start: 'C2-recall-2',
    steps: [{ done: 'C2-other', text: 'quest.other.1', room: 'g_gallery' }],
    reward: { xp: { gauntlet: 25 } },
  },
  {
    id: 'bread', kind: 'side', name: 'quest.bread', start: 'C2-pip-bread-1',
    steps: [
      { done: 'C2-bread-2', text: 'quest.bread.1', room: 'g_inn' },
      { done: 'C2-bread-3', text: 'quest.bread.2', room: 'plaza' },
      { done: 'C2-pip-bread-4', text: 'quest.bread.3', room: 'lantern' },
    ],
    reward: { xp: { wrench: 15 }, bond: 3 },
  },
  {
    id: 'furnace', kind: 'main', trunk: true, name: 'quest.furnace', start: 'crisol.gate',
    steps: [
      { done: 'C2-dorm', text: 'quest.furnace.1', room: 'f_dorm' },
      { done: 'colada.dead', text: 'quest.furnace.2', room: 'f_pit' },
      { done: 'brakk.dead', text: 'quest.furnace.3', room: 'f_bridge' },
      { done: 'C2-archive', text: 'quest.furnace.4', room: 't_facade' },
      { done: 'ossia.dead', text: 'quest.furnace.5', room: 't_office' },
      { done: 'crisol.fallen', text: 'quest.furnace.6', room: 'f_escape' },
      { done: 'C2-15', text: 'quest.furnace.7', room: 'lantern' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 25 }, bond: 4 },
  },
  {
    id: 'shift', kind: 'side', name: 'quest.shift', start: 'C2-nadia-1',
    steps: [
      { done: 'count.plate.3', text: 'quest.shift.1', room: 'f_bellows' },
      { done: 'C2-nadia-done', text: 'quest.shift.2', room: 'f_dorm' },
    ],
    reward: { xp: { wrench: 20, gauntlet: 20 } },
  },
  {
    id: 'nobody', kind: 'side', name: 'quest.nobody', start: 'C2-13',
    steps: [{ done: 'saved.all', text: 'quest.nobody.1', room: 'f_escape' }],
    reward: { xp: { wrench: 25, gauntlet: 25 }, bond: 5 },
    lost: 'saved.some',
  },
  {
    id: 'numbers', kind: 'side', name: 'quest.numbers', start: 'C2-archive',
    steps: [
      { done: 'count.report.3', text: 'quest.numbers.1', room: 't_archive' },
      { done: 'C2-numbers', text: 'quest.numbers.2', room: 'lantern' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 15 }, bond: 5 },
  },
  {
    id: 'river', kind: 'main', trunk: true, name: 'quest.river', start: 'C2-15',
    steps: [
      { done: 'C3-01', text: 'quest.river.1', room: 'g_inn' },
      { done: 'C3-lock', text: 'quest.river.2', room: 'u_lock' },
      { done: 'C3-quay', text: 'quest.river.3', room: 'r_dredge' },
      { done: 'ines.dead', text: 'quest.river.4', room: 's_roofs' },
      { done: 'C3-05', text: 'quest.river.5', room: 's_square' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 25 }, bond: 4 },
  },
  {
    id: 'slow', kind: 'main', trunk: true, name: 'quest.slow', start: 'C3-05',
    steps: [
      { done: 'C3-intake', text: 'quest.slow.1', room: 'w_intake' },
      { done: 'drain.dead', text: 'quest.slow.2', room: 'w_drain' },
      { done: 'gully.dead', text: 'quest.slow.3', room: 'c_basin' },
      { done: 'corwen.dead', text: 'quest.slow.4', room: 'h_hall' },
      { done: 'river.free', text: 'quest.slow.5', room: 'h_wall' },
      { done: 'C3-11', text: 'quest.slow.6', room: 'u_canal' },
    ],
    reward: { xp: { wrench: 30, gauntlet: 30 }, bond: 6 },
  },
  {
    id: 'letter', kind: 'main', name: 'quest.letter', start: 'C3-05',
    steps: [
      { done: 'C3-marks', text: 'quest.letter.1', room: 'c_marks' },
      { done: 'count.mark.6', text: 'quest.letter.2', room: 'h_ledger' },
      { done: 'C3-letter', text: 'quest.letter.3', room: 's_square' },
    ],
    reward: { xp: { wrench: 20, gauntlet: 20 }, bond: 6 },
  },
  {
    id: 'buckets', kind: 'side', name: 'quest.buckets', start: 'C3-celia-1',
    steps: [
      { done: 'buckets.all', text: 'quest.buckets.1', room: 's_stairs' },
      { done: 'C3-celia-3', text: 'quest.buckets.2', room: 's_square' },
    ],
    reward: { xp: { wrench: 20, gauntlet: 10 } },
  },
  {
    id: 'leaks', kind: 'side', name: 'quest.leaks', start: 'C3-leak',
    steps: [
      { done: 'leaks.open', text: 'quest.leaks.1', room: 'w_stacks' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 25 } },
  },
  {
    id: 'guild', kind: 'side', name: 'quest.guild', start: 'C3-mateo-1',
    steps: [
      { done: 'count.part.3', text: 'quest.guild.1', room: 'f_hooks' },
      { done: 'C3-mateo-3', text: 'quest.guild.2', room: 's_pump' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 25 } },
  },
  {
    id: 'names', kind: 'side', name: 'quest.names', start: 'C3-tobias-1',
    steps: [
      { done: 'count.name.2', text: 'quest.names.1', room: 'r_wreck' },
      { done: 'C3-recall-nico', text: 'quest.names.2', room: 'r_nets' },
      { done: 'C3-tobias-4', text: 'quest.names.3', room: 'r_crosses' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 25 } },
  },
  {
    id: 'eels', kind: 'side', name: 'quest.eels', start: 'C3-ramona-1',
    steps: [
      { done: 'kill.eel.8', text: 'quest.eels.1', room: 'w_glass' },
      { done: 'C3-ramona-3', text: 'quest.eels.2', room: 's_square' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 25 } },
  },
  {
    id: 'nela', kind: 'side', name: 'quest.nela', start: 'C3-pip-1',
    steps: [
      { done: 'C3-ramona-nela', text: 'quest.nela.1', room: 's_square' },
      { done: 'C3-pip-2', text: 'quest.nela.2', room: 'lantern' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 15 } },
  },
  {
    id: 'bath', kind: 'side', name: 'quest.bath', start: 'C3-moss-1',
    steps: [
      { done: 'C3-moss-2', text: 'quest.bath.1', room: 'u_canal' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 15 } },
  },
  {
    id: 'account', kind: 'side', name: 'quest.account', start: 'item.ledger',
    steps: [
      { done: 'C3-account-1', text: 'quest.account.1', room: 's_square' },
    ],
    reward: { xp: { wrench: 15, gauntlet: 15 }, bond: 3 },
  },
  {
    id: 'source', kind: 'main', trunk: true, name: 'quest.source', start: 'ch3.done',
    steps: [
      { done: 'C4-01', text: 'quest.source.1', room: 'lantern' },
      { done: 'C4-03', text: 'quest.source.2', room: 's_quay' },
      { done: 'carcoma.dead', text: 'quest.source.3', room: 'l_den' },
      { done: 'C4-nudo', text: 'quest.source.4', room: 'n_square' },
      { done: 'C4-ledger', text: 'quest.source.5', room: 'm_office' },
      { done: 'hackett.dead', text: 'quest.source.6', room: 'm_deck' },
    ],
    reward: { xp: { wrench: 30, gauntlet: 30 }, bond: 5 },
  },
  {
    id: 'last', kind: 'main', trunk: true, name: 'quest.last', start: 'hackett.dead',
    steps: [
      { done: 'C4-cabin', text: 'quest.last.1', room: 'b_cabin' },
      { done: 'C4-grave', text: 'quest.last.2', room: 'b_grave' },
      { done: 'roots.dead', text: 'quest.last.3', room: 'b_heart' },
      { done: 'ines2.dead', text: 'quest.last.4', room: 'k_roof' },
      { done: 'cardo.dead', text: 'quest.last.5', room: 'v_dome' },
      { done: 'mill.fallen', text: 'quest.last.6', room: 'm_run' },
      { done: 'C4-end', text: 'quest.last.7', room: 'lantern' },
    ],
    reward: { xp: { wrench: 35, gauntlet: 35 }, bond: 6 },
  },
  {
    id: 'night', kind: 'main', trunk: true, name: 'quest.night', start: 'ch4.done',
    steps: [
      { done: 'C5-01', text: 'quest.night.1', room: 'lantern' },
      { done: 'C5-03', text: 'quest.night.2', room: 'dock' },
      { done: 'nodder.dead', text: 'quest.night.3', room: 'p_nod' },
      { done: 'C5-04', text: 'quest.night.4', room: 'e_pier' },
      { done: 'C5-05', text: 'quest.night.5', room: 'o_gate' },
      { done: 'C5-06', text: 'quest.night.6', room: 'o_beacon' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 25 } },
  },
  {
    id: 'absent', kind: 'main', trunk: true, name: 'quest.absent', start: 'C5-06',
    steps: [
      { done: 'C5-07', text: 'quest.absent.1', room: 'a_door' },
      { done: 'C5-08', text: 'quest.absent.2', room: 'a_lit' },
      { done: 'leak.dead', text: 'quest.absent.3', room: 'a_leak' },
      { done: 'C5-09', text: 'quest.absent.4', room: 'o_gate' },
      { done: 'mabel.dead', text: 'quest.absent.5', room: 'q_office' },
      { done: 'varga.dead', text: 'quest.absent.6', room: 'z_lift' },
      { done: 'C5-10', text: 'quest.absent.7', room: 'z_exit' },
      { done: 'C5-12', text: 'quest.absent.8', room: 'lantern' },
    ],
    reward: { xp: { wrench: 40, gauntlet: 40 }, bond: 8 },
  },
  {
    id: 'hush', kind: 'main', trunk: true, name: 'quest.hush', start: 'ch5.done',
    steps: [
      { done: 'C6-01', text: 'quest.hush.1', room: 'lantern' },
      { done: 'C6-02', text: 'quest.hush.2', room: 'u_camp' },
      { done: 'C6-04', text: 'quest.hush.3', room: 'y_square' },
      { done: 'heap.dead', text: 'quest.hush.4', room: 'x_heap' },
      { done: 'grit.dead', text: 'quest.hush.5', room: 'i_post' },
    ],
    reward: { xp: { wrench: 45, gauntlet: 45 }, bond: 5 },
  },
  {
    id: 'listen', kind: 'main', trunk: true, name: 'quest.listen', start: 'grit.dead',
    steps: [
      { done: 'C6-08', text: 'quest.listen.1', room: 'tu_door' },
      { done: 'awoken.dead', text: 'quest.listen.2', room: 'tu_core' },
      { done: 'basalto.dead', text: 'quest.listen.3', room: 'ba_office' },
      { done: 'vein.out', text: 'quest.listen.4', room: 'ba_beam' },
      { done: 'C6-bell-end', text: 'quest.listen.5', room: 'y_bell' },
      { done: 'C6-count-3', text: 'quest.listen.6', room: 'u_camp' },
      { done: 'C6-13', text: 'quest.listen.7', room: 'lantern' },
    ],
    reward: { xp: { wrench: 50, gauntlet: 50 }, bond: 8 },
  },
  {
    id: 'unlabeled', kind: 'main', trunk: true, name: 'quest.unlabeled', start: 'ch6.done',
    steps: [
      { done: 'C7-01', text: 'quest.unlabeled.1', room: 'lantern' },
      { done: 'C7-02', text: 'quest.unlabeled.2', room: 's_quay' },
      { done: 'C7-03', text: 'quest.unlabeled.3', room: 'pr_square' },
      { done: 'C7-04', text: 'quest.unlabeled.4', room: 'pr_ward' },
      { done: 'culture.dead', text: 'quest.unlabeled.5', room: 'in_vat' },
      { done: 'fango.dead', text: 'quest.unlabeled.6', room: 'me_lab' },
    ],
    reward: { xp: { wrench: 45, gauntlet: 45 }, bond: 4 },
  },
  {
    id: 'tenten', kind: 'main', trunk: true, name: 'quest.tenten', start: 'fango.dead',
    steps: [
      { done: 'C7-07', text: 'quest.tenten.1', room: 'ca_hall' },
      { done: 'nine.dead', text: 'quest.tenten.2', room: 'ca_mirror' },
      { done: 'C7-08', text: 'quest.tenten.3', room: 'ca_rows' },
      { done: 'C7-09', text: 'quest.tenten.4', room: 'de_base' },
      { done: 'lucanne.dead', text: 'quest.tenten.5', room: 'de_top' },
      { done: 'C7-10', text: 'quest.tenten.6', room: 'de_control' },
      { done: 'C7-11', text: 'quest.tenten.7', room: 'pr_square' },
      { done: 'C7-13', text: 'quest.tenten.8', room: 'lantern' },
    ],
    reward: { xp: { wrench: 55, gauntlet: 55 }, bond: 9 },
  },
  {
    id: 'linetwo', kind: 'main', trunk: true, name: 'quest.linetwo', start: 'ch7.done',
    steps: [
      { done: 'C8-01', text: 'quest.linetwo.1', room: 'lantern' },
      { done: 'C8-02', text: 'quest.linetwo.2', room: 'roofs' },
      { done: 'C8-03', text: 'quest.linetwo.3', room: 'mi_square' },
      { done: 'C8-04', text: 'quest.linetwo.4', room: 'mi_ward' },
      { done: 'C8-05', text: 'quest.linetwo.5', room: 'mi_boiler' },
      { done: 'C8-memory-3', text: 'quest.linetwo.6', room: 'su_board' },
      { done: 'switcher.dead', text: 'quest.linetwo.7', room: 'su_breaker' },
      { done: 'volta.dead', text: 'quest.linetwo.8', room: 'bo_volta' },
    ],
    reward: { xp: { wrench: 50, gauntlet: 50 }, bond: 5 },
  },
  {
    id: 'goodnight', kind: 'main', trunk: true, name: 'quest.goodnight', start: 'volta.dead',
    steps: [
      { done: 'C8-08', text: 'quest.goodnight.1', room: 'ja_ring' },
      { done: 'C8-wake', text: 'quest.goodnight.2', room: 'ja_thunder' },
      { done: 'C8-10', text: 'quest.goodnight.3', room: 'co_office' },
      { done: 'kade.dead', text: 'quest.goodnight.4', room: 'co_kade' },
      { done: 'C8-12', text: 'quest.goodnight.5', room: 'mi_square' },
      { done: 'C8-13', text: 'quest.goodnight.6', room: 'mi_boiler' },
      { done: 'C8-14', text: 'quest.goodnight.7', room: 'lantern' },
    ],
    reward: { xp: { wrench: 60, gauntlet: 60 }, bond: 9 },
  },
  {
    id: 'onepiece', kind: 'main', trunk: true, name: 'quest.onepiece', start: 'ch8.done',
    steps: [
      { done: 'C9-01', text: 'quest.onepiece.0', room: 'lantern' },
      { done: 'C9-02', text: 'quest.onepiece.1', room: 's_quay' },
      { done: 'hulk.dead', text: 'quest.onepiece.2', room: 'va_hull' },
      { done: 'C9-memory', text: 'quest.onepiece.3', room: 'va_bunks' },
      { done: 'C9-06', text: 'quest.onepiece.4', room: 'gr_stand' },
      { done: 'C9-ines', text: 'quest.onepiece.5', room: 'gr_mess' },
      { done: 'C9-08', text: 'quest.onepiece.6', room: 'di_tarp' },
      { done: 'C9-ask', text: 'quest.onepiece.7', room: 'so_remache' },
    ],
    reward: { xp: { wrench: 55, gauntlet: 55 }, bond: 5 },
  },
  {
    id: 'eight', kind: 'main', trunk: true, name: 'quest.eight', start: 'C9-ask',
    steps: [
      { done: 'C9-rec-1', text: 'quest.eight.1', room: 'cu_1' },
      { done: 'C9-rec-2', text: 'quest.eight.2', room: 'cu_2' },
      { done: 'C9-rec-3', text: 'quest.eight.3', room: 'cu_3' },
      { done: 'C9-rec-4', text: 'quest.eight.4', room: 'cu_4' },
      { done: 'C9-buyers-end', text: 'quest.eight.5', room: 'cu_deck' },
      { done: 'harrow.1', text: 'quest.eight.6', room: 'al_deck' },
      { done: 'harrow.dead', text: 'quest.eight.7', room: 'al_deck' },
      { done: 'C9-15', text: 'quest.eight.8', room: 'gr_stand' },
      { done: 'C9-18', text: 'quest.eight.9', room: 'lantern' },
    ],
    reward: { xp: { wrench: 65, gauntlet: 65 }, bond: 10 },
  },
  // Capítulo 10
  {
    id: 'whatsleft', kind: 'main', trunk: true, name: 'quest.whatsleft', start: 'ch9.done',
    steps: [
      { done: 'C10-01', text: 'quest.whatsleft.0', room: 'lantern' },
      { done: 'C10-taken', text: 'quest.whatsleft.1', room: 'po_last' },
      { done: 'C10-07-door', text: 'quest.whatsleft.2', room: 'bi_cell' },
      { done: 'C10-wash', text: 'quest.whatsleft.3', room: 'bi_sump' },
      { done: 'C10-shelf-1', text: 'quest.whatsleft.4', room: 'bi_shelf' },
      { done: 'C10-water-end', text: 'quest.whatsleft.5', room: 'bi_tank' },
      { done: 'C10-count', text: 'quest.whatsleft.6', room: 'en_hall' },
      { done: 'C10-eco', text: 'quest.whatsleft.7', room: 'st_shelf' },
      { done: 'C10-grain-end', text: 'quest.whatsleft.8', room: 'st_grano' },
    ],
    reward: { xp: { wrench: 60, gauntlet: 60 } },
  },
  {
    id: 'settled', kind: 'main', trunk: true, name: 'quest.settled', start: 'C10-grain-end',
    steps: [
      { done: 'C10-letters-end', text: 'quest.settled.1', room: 'bk_tinta' },
      { done: 'C10-air-end', text: 'quest.settled.2', room: 'bk_aire' },
      { done: 'C10-aboard', text: 'quest.settled.3', room: 'dk_boats' },
      { done: 'auditor.dead', text: 'quest.settled.4', room: 'dk_bow' },
      { done: 'C10-settled', text: 'quest.settled.5', room: 'dk_bow' },
    ],
    reward: { xp: { wrench: 80, gauntlet: 80 }, bond: 10 },
  },
  {
    id: 'masks', kind: 'side', name: 'quest.masks', start: 'count.token.1',
    steps: [
      { done: 'C10-tank-name', text: 'quest.masks.1', room: 'bi_tank' },
      { done: 'C10-grain-name', text: 'quest.masks.2', room: 'st_grano' },
      { done: 'C10-air-name', text: 'quest.masks.3', room: 'bk_aire' },
    ],
    reward: { xp: { wrench: 50, gauntlet: 50 } },
  },
  {
    id: 'aboard', kind: 'side', name: 'quest.aboard', start: 'C10-girl-1',
    steps: [
      { done: 'count.wonder.3', text: 'quest.aboard.1', room: 'st_silo' },
      { done: 'C10-girl-5', text: 'quest.aboard.2', room: 'en_hall' },
    ],
    reward: { xp: { wrench: 40, gauntlet: 40 } },
  },
  {
    id: 'picks', kind: 'side', name: 'quest.picks', start: 'C10-nemesio-1',
    steps: [
      { done: 'count.pick.3', text: 'quest.picks.1', room: 'st_beds' },
      { done: 'C10-nemesio-3', text: 'quest.picks.2', room: 'en_galley' },
    ],
    reward: { xp: { wrench: 50, gauntlet: 20 } },
  },
  {
    id: 'hat', kind: 'side', name: 'quest.hat', start: 'C10-baltasar-1',
    steps: [
      { done: 'item.oldhat', text: 'quest.hat.1', room: 'bk_vault' },
      { done: 'C10-baltasar-3', text: 'quest.hat.2', room: 'en_galley' },
    ],
    reward: { xp: { wrench: 20, gauntlet: 45 } },
  },
  {
    id: 'latemail', kind: 'side', name: 'quest.latemail', start: 'count.late.1',
    steps: [
      { done: 'count.late.6', text: 'quest.latemail.1', room: 'bi_sump' },
      { done: 'C10-pip-mail', text: 'quest.latemail.2', room: 'lantern' },
    ],
    reward: { xp: { wrench: 40, gauntlet: 40 }, bond: 4 },
  },
  {
    id: 'owners', kind: 'side', name: 'quest.owners', start: 'count.back.1',
    steps: [
      { done: 'count.back.6', text: 'quest.owners.0', room: 'st_gate' },
      { done: 'C10-back-1', text: 'quest.owners.1', room: 'plaza' },
      { done: 'C10-back-2', text: 'quest.owners.2', room: 's_stairs' },
      { done: 'C10-back-3', text: 'quest.owners.3', room: 'g_inn' },
      { done: 'C10-back-4', text: 'quest.owners.4', room: 'n_square' },
      { done: 'C10-back-5', text: 'quest.owners.5', room: 'e_pier' },
      { done: 'C10-back-6', text: 'quest.owners.6', room: 's_square' },
    ],
    reward: { xp: { wrench: 60, gauntlet: 60 }, bond: 6 },
  },
  {
    id: 'cannons', kind: 'side', name: 'quest.cannons', start: 'C9-cannon-1',
    steps: [
      { done: 'C9-cannon-5', text: 'quest.cannons.1', room: 'gr_stand' },
      { done: 'gift.1', text: 'quest.cannons.2', room: 'y_bell' },
      { done: 'gift.2', text: 'quest.cannons.3', room: 'mi_square' },
      { done: 'gift.3', text: 'quest.cannons.4', room: 'g_inn' },
      { done: 'gift.4', text: 'quest.cannons.5', room: 'plaza' },
      { done: 'C9-cannon-end', text: 'quest.cannons.6', room: 'gr_stand' },
    ],
    reward: { xp: { wrench: 90, gauntlet: 90 }, bond: 8 },
  },
  {
    id: 'bottles', kind: 'side', name: 'quest.bottles', start: 'count.bottle.1',
    steps: [
      { done: 'C9-bottles-end', text: 'quest.bottles.1', room: 'va_shore' },
    ],
    reward: { xp: { wrench: 50, gauntlet: 50 }, bond: 6 },
  },
  {
    id: 'onflag', kind: 'side', name: 'quest.onflag', start: 'C9-yara-1',
    steps: [
      { done: 'count.drawing.8', text: 'quest.onflag.1', room: 'di_crane' },
      { done: 'C9-yara-3', text: 'quest.onflag.2', room: 'gr_stand' },
    ],
    reward: { xp: { wrench: 55, gauntlet: 55 }, bond: 4 },
  },
  {
    id: 'tester', kind: 'side', name: 'quest.tester', start: 'C9-nilo-1',
    steps: [
      { done: 'C9-float', text: 'quest.tester.1', room: 'gr_pool' },
      { done: 'C9-nilo-3', text: 'quest.tester.2', room: 'gr_pool' },
    ],
    reward: { xp: { wrench: 40, gauntlet: 40 } },
  },
  {
    id: 'captains', kind: 'side', name: 'quest.captains', start: 'C9-marga-1',
    steps: [
      { done: 'kill.captain.8', text: 'quest.captains.1', room: 'cu_quay' },
      { done: 'C9-marga-3', text: 'quest.captains.2', room: 'gr_loft' },
    ],
    reward: { xp: { wrench: 60, gauntlet: 40 } },
  },
  {
    id: 'loose', kind: 'side', name: 'quest.loose', start: 'C9-barnaby-1',
    steps: [
      { done: 'count.stroke.3', text: 'quest.loose.1', room: 'di_stack' },
      { done: 'C9-barnaby-3', text: 'quest.loose.2', room: 'lantern' },
    ],
    reward: { xp: { wrench: 45, gauntlet: 45 }, bond: 5 },
  },
  {
    id: 'stray', kind: 'side', name: 'quest.stray', start: 'C8-pip-1',
    steps: [
      { done: 'count.stray.6', text: 'quest.stray.1', room: 'te_lines' },
      { done: 'C8-pip-3', text: 'quest.stray.2', room: 'mi_boiler' },
    ],
    reward: { xp: { wrench: 45, gauntlet: 45 }, bond: 5 },
  },
  {
    id: 'nap', kind: 'side', name: 'quest.nap', start: 'C8-casimiro-1',
    steps: [
      { done: 'count.blind.3', text: 'quest.nap.1', room: 'mi_yard' },
      { done: 'C8-casimiro-3', text: 'quest.nap.2', room: 'mi_square' },
    ],
    reward: { xp: { wrench: 40, gauntlet: 40 } },
  },
  {
    id: 'toll', kind: 'side', name: 'quest.toll', start: 'C8-dominga-1',
    steps: [
      { done: 'kill.toll.8', text: 'quest.toll.1', room: 'mi_yard' },
      { done: 'C8-dominga-3', text: 'quest.toll.2', room: 'mi_square' },
    ],
    reward: { xp: { gauntlet: 55 } },
  },
  {
    id: 'perch', kind: 'side', name: 'quest.perch', start: 'C8-abel-1',
    steps: [
      { done: 'C8-perch', text: 'quest.perch.1', room: 'ja_ring' },
      { done: 'C8-abel-3', text: 'quest.perch.2', room: 'mi_square' },
    ],
    reward: { xp: { wrench: 45, gauntlet: 35 } },
  },
  {
    id: 'hands', kind: 'side', name: 'quest.hands', start: 'C8-salas-1',
    steps: [
      { done: 'count.hand.2', text: 'quest.hands.1', room: 'su_shaft' },
      { done: 'C8-salas-3', text: 'quest.hands.2', room: 'mi_ward' },
    ],
    reward: { xp: { wrench: 45, gauntlet: 45 } },
  },
  {
    id: 'shifts', kind: 'side', name: 'quest.shifts', start: 'C8-turn-1',
    steps: [
      { done: 'C8-turn-barnaby', text: 'quest.shifts.1', room: 'lantern' },
      { done: 'C8-turn-rufina', text: 'quest.shifts.2', room: 'n_square' },
      { done: 'C8-turn-bruno', text: 'quest.shifts.3', room: 'g_inn' },
      { done: 'C8-turn-candida', text: 'quest.shifts.4', room: 'e_pier' },
      { done: 'C8-turn-remedios', text: 'quest.shifts.5', room: 'pr_square' },
      { done: 'C8-turn-3', text: 'quest.shifts.6', room: 'mi_boiler' },
    ],
    reward: { xp: { wrench: 70, gauntlet: 70 }, bond: 8 },
  },
  {
    id: 'sleeve', kind: 'side', name: 'quest.sleeve', start: 'C7-remedios-1',
    steps: [
      { done: 'count.sleeve.6', text: 'quest.sleeve.1', room: 'li_field' },
      { done: 'C7-remedios-3', text: 'quest.sleeve.2', room: 'pr_ward' },
    ],
    reward: { xp: { wrench: 45, gauntlet: 45 }, bond: 6 },
  },
  {
    id: 'platypus', kind: 'side', name: 'quest.platypus', start: 'C7-nico-1',
    steps: [
      { done: 'C7-table', text: 'quest.platypus.1', room: 'me_store' },
      { done: 'C7-nico-3', text: 'quest.platypus.2', room: 'pr_square' },
    ],
    reward: { xp: { wrench: 30, gauntlet: 30 }, bond: 5 },
  },
  {
    id: 'reports', kind: 'side', name: 'quest.reports', start: 'C7-lucanne-1',
    steps: [
      { done: 'count.receipt.4', text: 'quest.reports.1', room: 'ca_hall' },
      { done: 'C7-lucanne-3', text: 'quest.reports.2', room: 'de_control' },
    ],
    reward: { xp: { wrench: 50, gauntlet: 50 }, bond: 4 },
  },
  {
    id: 'vials', kind: 'side', name: 'quest.vials', start: 'C7-sloth-1',
    steps: [
      { done: 'kill.vial.10', text: 'quest.vials.1', room: 'li_road' },
      { done: 'C7-sloth-3', text: 'quest.vials.2', room: 'pr_square' },
    ],
    reward: { xp: { wrench: 30, gauntlet: 30 } },
  },
  {
    id: 'naming', kind: 'side', name: 'quest.naming', start: 'C7-11',
    steps: [{ done: 'C7-nine-1', text: 'quest.naming.1', room: 'pr_square' }],
    reward: { xp: { wrench: 25, gauntlet: 25 }, bond: 3 },
  },
  {
    id: 'line2', kind: 'side', name: 'quest.line2', start: 'C7-pip-1',
    steps: [
      { done: 'item.order', text: 'quest.line2.1', room: 'me_store' },
      { done: 'C7-pip-2', text: 'quest.line2.2', room: 'lantern' },
    ],
    reward: { xp: { wrench: 35, gauntlet: 35 }, bond: 4 },
  },
  {
    id: 'signs', kind: 'side', name: 'quest.signs', start: 'C6-timo-1',
    steps: [
      { done: 'count.sign.4', text: 'quest.signs.1', room: 'x_props' },
      { done: 'C6-timo-3', text: 'quest.signs.2', room: 'y_square' },
    ],
    reward: { xp: { wrench: 30, gauntlet: 30 }, bond: 5 },
  },
  {
    id: 'telltales', kind: 'side', name: 'quest.telltales', start: 'C6-grit-1',
    steps: [
      { done: 'count.telltale.5', text: 'quest.telltales.1', room: 'x_props' },
      { done: 'C6-grit-3', text: 'quest.telltales.2', room: 'i_post' },
    ],
    reward: { xp: { wrench: 45, gauntlet: 45 }, bond: 5 },
  },
  {
    id: 'stone', kind: 'side', name: 'quest.stone', start: 'C6-pico-1',
    steps: [
      { done: 'item.shard', text: 'quest.stone.1', room: 'i_echo' },
      { done: 'C6-pico-3', text: 'quest.stone.2', room: 'n_square' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 30 }, bond: 4 },
  },
  {
    id: 'bats', kind: 'side', name: 'quest.bats', start: 'C6-rocco-1',
    steps: [
      { done: 'kill.echobat.8', text: 'quest.bats.1', room: 'i_echo' },
      { done: 'C6-rocco-3', text: 'quest.bats.2', room: 'j_gate' },
    ],
    reward: { xp: { wrench: 45 } },
  },
  {
    id: 'felt', kind: 'side', name: 'quest.felt', start: 'C6-wheels',
    steps: [
      { done: 'C6-vera-nela', text: 'quest.felt.1', room: 'y_square' },
      { done: 'C6-pip-1', text: 'quest.felt.2', room: 'lantern' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 25 }, bond: 4 },
  },
  {
    id: 'doors', kind: 'side', name: 'quest.doors', start: 'C6-celia-1', lost: 'C6-12',
    steps: [
      { done: 'count.hinge.3', text: 'quest.doors.1', room: 'j_terrace' },
      { done: 'C6-celia-3', text: 'quest.doors.2', room: 's_square' },
    ],
    reward: { xp: { wrench: 30, gauntlet: 30 }, bond: 4 },
  },
  {
    id: 'lamps', kind: 'side', name: 'quest.lamps', start: 'C5-candida-1',
    steps: [
      { done: 'count.tag.8', text: 'quest.lamps.1', room: 'a_lockers' },
      { done: 'C5-candida-3', text: 'quest.lamps.2', room: 'e_pier' },
    ],
    reward: { xp: { wrench: 35, gauntlet: 35 }, bond: 6 },
  },
  {
    id: 'jar', kind: 'side', name: 'quest.jar', start: 'C5-tita-1',
    steps: [
      { done: 'item.night', text: 'quest.jar.1', room: 'a_back' },
      { done: 'C5-tita-3', text: 'quest.jar.2', room: 'e_pier' },
    ],
    reward: { xp: { wrench: 20, gauntlet: 25 }, bond: 3 },
  },
  {
    id: 'dinner', kind: 'side', name: 'quest.dinner', start: 'C5-gaspar-1',
    steps: [
      { done: 'count.crumb.3', text: 'quest.dinner.1', room: 'e_homes' },
      { done: 'C5-gaspar-3', text: 'quest.dinner.2', room: 'e_pier' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 20 } },
  },
  {
    id: 'lampers', kind: 'side', name: 'quest.lampers', start: 'C5-barnaby-1',
    steps: [
      { done: 'kill.lamper.6', text: 'quest.lampers.1', room: 'o_soot' },
      { done: 'C5-barnaby-3', text: 'quest.lampers.2', room: 'lantern' },
    ],
    reward: { xp: { gauntlet: 40 } },
  },
  {
    id: 'nela5', kind: 'side', name: 'quest.nela5', start: 'C5-nela',
    steps: [{ done: 'C5-pip-1', text: 'quest.nela5.1', room: 'lantern' }],
    reward: { xp: { wrench: 25 }, bond: 3 },
  },
  {
    id: 'goodmorning', kind: 'main', trunk: true, name: 'quest.goodmorning', start: 'ch10.done',
    steps: [
      { done: 'C11-eco', text: 'quest.goodmorning.1', room: 'sc_class' },
      { done: 'C11-suit', text: 'quest.goodmorning.2', room: 'sc_exit' },
      { done: 'C11-queue', text: 'quest.goodmorning.3', room: 'rf_queue' },
      { done: 'C11-sentinel-end', text: 'quest.goodmorning.4', room: 'rf_sentinel' },
      { done: 'C11-choir-end', text: 'quest.goodmorning.5', room: 'pz_choir' },
    ],
    reward: { xp: { wrench: 50, gauntlet: 50 } },
  },
  {
    id: 'noneascended', kind: 'main', trunk: true, name: 'quest.noneascended', start: 'C11-choir-end',
    steps: [
      { done: 'C11-gate', text: 'quest.noneascended.1', room: 'as_gate' },
      { done: 'C11-diver-end', text: 'quest.noneascended.2', room: 'as_diver' },
      { done: 'C11-cerberus-end', text: 'quest.noneascended.3', room: 're_cerberus' },
      { done: 'C11-shaft', text: 'quest.noneascended.4', room: 'si_shaft' },
      { done: 'C11-argument-end', text: 'quest.noneascended.5', room: 'si_last' },
      { done: 'C11-05', text: 'quest.noneascended.6', room: 'ar_sibyl' },
      { done: 'C11-08', text: 'quest.noneascended.7', room: 'up_run' },
    ],
    reward: { xp: { wrench: 60, gauntlet: 60 }, bond: 5 },
  },
  {
    id: 'nights', kind: 'side', name: 'quest.nights', start: 'C11-nights',
    steps: [{ done: 'nights.all', text: 'quest.nights.1', room: 'sc_play' }],
    reward: { xp: { wrench: 30, gauntlet: 30 }, bond: 6 },
  },
  {
    id: 'rollcall', kind: 'side', name: 'quest.rollcall', start: 'C11-tags-1',
    steps: [{ done: 'count.tag11.30', text: 'quest.rollcall.1', room: 'sc_play' }, { done: 'C11-tags-end', text: 'quest.rollcall.2', room: 'sc_class' }],
    reward: { xp: { wrench: 40, gauntlet: 40 } },
  },
  {
    id: 'onemore', kind: 'side', name: 'quest.onemore', start: 'tomas.1',
    steps: [{ done: 'count.tomas.5', text: 'quest.onemore.1', room: 'sc_exit' }],
    reward: { xp: { wrench: 30, gauntlet: 40 } },
  },
  {
    id: 'eachlight', kind: 'side', name: 'quest.eachlight', start: 'C11-lamps-1',
    steps: [{ done: 'C11-lamps-2', text: 'quest.eachlight.1', room: 'av_lamps' }],
    reward: { xp: { wrench: 25, gauntlet: 25 } },
  },
  {
    id: 'above', kind: 'side', name: 'quest.above', start: 'ch11.done',
    steps: [{ done: 'C11-paint-1', text: 'quest.above.1', room: 'dump' }],
    reward: { xp: { wrench: 20, gauntlet: 20 }, bond: 3 },
  },
  {
    id: 'nextboard', kind: 'side', name: 'quest.nextboard', start: 'C5-leak-end',
    steps: [{ done: 'C5-nadia-1', text: 'quest.nextboard.1', room: 'g_inn' }],
    reward: { xp: { wrench: 25, gauntlet: 25 }, bond: 4 },
  },
  {
    id: 'ribbons', kind: 'main', name: 'quest.ribbons', start: 'C4-ribbon',
    steps: [
      { done: 'count.card.5', text: 'quest.ribbons.1', room: 'b_spores' },
      { done: 'C4-cards', text: 'quest.ribbons.2', room: 'b_cabin' },
    ],
    reward: { xp: { wrench: 20, gauntlet: 20 }, bond: 8 },
  },
  {
    id: 'seeds', kind: 'side', name: 'quest.seeds', start: 'C4-yema-1',
    steps: [
      { done: 'count.seed.4', text: 'quest.seeds.1', room: 'l_stumps' },
      { done: 'C4-yema-3', text: 'quest.seeds.2', room: 'n_square' },
    ],
    reward: { xp: { wrench: 20, gauntlet: 20 } },
  },
  {
    id: 'helmets', kind: 'side', name: 'quest.helmets', start: 'C4-tilo-1',
    steps: [
      { done: 'count.helmet.3', text: 'quest.helmets.1', room: 'm_belts' },
      { done: 'C4-tilo-3', text: 'quest.helmets.2', room: 'n_square' },
    ],
    reward: { xp: { wrench: 30, gauntlet: 15 } },
  },
  {
    id: 'planks', kind: 'side', name: 'quest.planks', start: 'C4-celia-1',
    steps: [
      { done: 'count.plank.3', text: 'quest.planks.1', room: 'l_slope' },
      { done: 'C4-celia-3', text: 'quest.planks.2', room: 's_square' },
    ],
    reward: { xp: { wrench: 25, gauntlet: 25 }, bond: 3 },
  },
  {
    id: 'tone', kind: 'side', name: 'quest.tone', start: 'C4-pico-1',
    steps: [
      { done: 'item.tone', text: 'quest.tone.1', room: 'v_gallery' },
      { done: 'C4-pico-3', text: 'quest.tone.2', room: 'n_square' },
    ],
    reward: { xp: { wrench: 20, gauntlet: 25 }, bond: 4 },
  },
  {
    id: 'saws', kind: 'side', name: 'quest.saws', start: 'C4-rufina-1',
    steps: [
      { done: 'kill.saw.8', text: 'quest.saws.1', room: 'l_stumps' },
      { done: 'C4-rufina-3', text: 'quest.saws.2', room: 'n_square' },
    ],
    reward: { xp: { wrench: 40 } },
  },
  {
    id: 'row', kind: 'side', name: 'quest.row', start: 'C4-eco-1',
    steps: [{ done: 'C4-tomas', text: 'quest.row.1', room: 'b_names' }],
    reward: { xp: { wrench: 15, gauntlet: 25 } },
  },
  {
    id: 'fourdoors', kind: 'main', trunk: true, name: 'quest.fourdoors', start: 'ch11.done',
    steps: [
      { done: 'C12-eve-2', text: 'quest.fourdoors.0', room: 'lantern' },
      { done: 'C12-ride', text: 'quest.fourdoors.1', room: 'fu_base' }, { done: 'C12-share', text: 'quest.fourdoors.2', room: 've_hall' },
      { done: 'hedge.dead', text: 'quest.fourdoors.3', room: 'hu_hedge' }, { done: 'index.dead', text: 'quest.fourdoors.4', room: 'lb_index' },
      { done: 'china.dead', text: 'quest.fourdoors.5', room: 'ck_china' }, { done: 'board.dead', text: 'quest.fourdoors.6', room: 'sn_board' },
    ],
    reward: { xp: { wrench: 40, gauntlet: 40 } },
  },
  {
    id: 'enough', kind: 'main', trunk: true, name: 'quest.enough', start: 'C12-open',
    steps: [
      { done: 'varro.dead', text: 'quest.enough.1', room: 'sv_office' }, { done: 'meridian.dead', text: 'quest.enough.2', room: 'nu_core' },
      { done: 'C12-04', text: 'quest.enough.3', room: 'os_hall' }, { done: 'C12-05', text: 'quest.enough.4', room: 'ds_office' },
    ],
    reward: { bond: 6 },
  },
  {
    id: 'spare', kind: 'main', name: 'quest.spare', start: 'C12-share',
    steps: [{ done: 'spare.all', text: 'quest.spare.1', room: 've_hall' }],
    reward: { xp: { wrench: 25, gauntlet: 25 } },
  },
  {
    id: 'envelopes', kind: 'side', name: 'quest.envelopes', start: 'count.envelope.1',
    steps: [{ done: 'count.envelope.4', text: 'quest.envelopes.1', room: 'hu_maze' }],
    reward: { xp: { wrench: 30, gauntlet: 30 } },
  },
  {
    id: 'soup', kind: 'side', name: 'quest.soup', start: 'C12-lid',
    steps: [{ done: 'count.euse.4', text: 'quest.soup.1', room: 'hu_dome' }, { done: 'C12-eusebio-4', text: 'quest.soup.2', room: 'ck_service' }],
    reward: { xp: { wrench: 30, gauntlet: 30 }, bond: 4 },
  },
  {
    id: 'perpetua', kind: 'side', name: 'quest.perpetua', start: 'C12-perpetua-1',
    steps: [{ done: 'C12-perpetua-3', text: 'quest.perpetua.1', room: 've_hall' }],
    reward: { bond: 4 },
  },
  {
    id: 'letterA', kind: 'side', name: 'quest.letterA', start: 'item.elia',
    steps: [{ done: 'C12-05-letter', text: 'quest.letterA.1', room: 'ds_office' }],
    reward: { bond: 4 },
  },
  {
    id: 'lastround', kind: 'side', name: 'quest.lastround', start: 'C12-again',
    steps: [{ done: 'last.all', text: 'quest.lastround.1', room: 'plaza' }],
    reward: { xp: { wrench: 60, gauntlet: 60 } },
  },
];
