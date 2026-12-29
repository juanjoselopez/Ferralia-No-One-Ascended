/**
 * Lo que hay que saber hacer para pasar a ciertas salas. Más allá no se puede ganar, ni volver, sin ese poder:
 * si alguien encuentra cómo saltarse el camino, la puerta no lo deja seguir, y si su partida ya quedó ahí, vuelve a un Faro.
 */
import type { Ability } from '../core/types';

export interface PassDef {
  room: string;
  /** Solo cuenta para estas llegadas: el otro extremo de una sala que se cruza con el poder. */
  spawns?: readonly string[];
  asks: readonly Ability[];
  /** Sala con Faro desde donde se llega a pie a lo que falta. */
  back: string;
  /**
   * Es la sala de un jefe que no se puede vencer sin ese poder. Ahí sí se entra: la pelea avisa qué falta de principio a fin.
   * Son los sucesos de la pelea, que se olvidan para que al volver con el poder empiece de cero, con sus escenas.
   */
  fight?: readonly string[];
}

/** Sala donde se aprende cada poder que piden las puertas. */
export const TAUGHT: Partial<Record<Ability, string>> = {
  charge: 'g_focus', recall: 'g_signal', boots: 'f_bridge', frost: 'w_frost', hook: 'm_deck', swap: 'st_grano', wind: 'b_heart', drill: 'q_office', chime: 'i_choir', phase: 'bo_volta', sprint: 'so_remache',
};

export const PASSES: readonly PassDef[] = [
  { room: 'g_sunken', spawns: ['beacon', 'right'], asks: ['recall'], back: 'g_inn' },
  { room: 'g_well', asks: ['charge', 'recall'], back: 'g_inn', fight: ['breaker.2', 'breaker.3', 'C2-04', 'C2-04-two', 'C2-04-three'] },
  { room: 't_facade', asks: ['boots'], back: 'f_dorm' },
  { room: 'c_marks', asks: ['frost'], back: 'w_frost' },
  { room: 'h_hall', asks: ['frost'], back: 'w_frost' },
  { room: 'v_hall', asks: ['wind'], back: 'b_cabin' },
  { room: 'v_dome', asks: ['wind'], back: 'b_cabin', fight: ['cardo.2', 'cardo.3', 'C4-cardo', 'C4-cardo-two', 'C4-cardo-three'] },
  { room: 'z_lift', asks: ['drill'], back: 'q_foot', fight: ['varga.2', 'varga.3', 'C5-varga', 'C5-varga-two', 'C5-varga-three'] },
  { room: 'tu_door', asks: ['chime'], back: 'i_crack' },
  { room: 'ja_ring', asks: ['phase'], back: 'bo_core' },
  { room: 'di_slip', asks: ['sprint'], back: 'so_tower' },
];

/** Jefes que se pueden vencer sin este poder, pero cuestan mucho más. Por el suceso que deja la pelea. */
export const EASIER: Readonly<Record<string, Ability>> = {
  'gully.beaten': 'frost', 'corwen.beaten': 'frost', 'ines2.dead': 'wind', 'roots.dead': 'hook', 'grit.beaten': 'chime', 'kade.beaten': 'phase', 'harrow.2': 'sprint', 'air.dead': 'swap',
};

/** Poderes que se aprenden justo después de vencer a alguien: quien cerró el juego en medio de esa charla los recibe al volver. */
export const OWED: readonly { after: string; ability: Ability }[] = [
  { after: 'order.dead', ability: 'counter' },
  { after: 'hackett.dead', ability: 'hook' },
  { after: 'roots.dead', ability: 'wind' },
];
