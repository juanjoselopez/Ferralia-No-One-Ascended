/**
 * Dificultad que crece con Rook. Con pocas tuercas y armas nuevas, los jefes son los de siempre;
 * con mucha vida y técnicas aguantan más, descansan menos y pegan más fuerte. El modo asistido la apaga.
 */
import { MENACE } from '../config/physics';
import { settings, state } from '../core/state';
import { levelOf } from '../data/skills';
import { spam } from '../rush/pace';
import { rush } from '../rush/run';

const share = (value: number, [from, to]: readonly [number, number]): number => Math.max(0, Math.min(1, (value - from) / (to - from)));

/** De 0 a 1: cuánto creció Rook en vida y en armas. */
export function growth(): number {
  // En el boss rush la dificultad la pone el nivel del rival, no lo que creció Rook.
  if (settings.assist || rush.on) return 0;
  const { maxHp, xp } = state.data;
  const best = Math.max(levelOf('wrench', xp.wrench), levelOf('lance', xp.lance), levelOf('maul', xp.maul)) + Math.max(levelOf('gauntlet', xp.gauntlet), levelOf('saw', xp.saw), levelOf('rail', xp.rail));
  return (share(maxHp, MENACE.hearts) + share(best, MENACE.levels)) / 2;
}

/** Vida de un jefe para esta partida. */
export const toughness = (hp: number): number => Math.round(hp * (1 + MENACE.hp * growth()));

/** Cuánto más rápido corren las esperas de un jefe. */
export const haste = (): number => (rush.on ? spam() : 1 + MENACE.haste * growth());

/** Tuercas que quita un golpe. */
export function might(boss: boolean): number {
  if (settings.assist || rush.on) return 1;
  const { maxHp } = state.data;
  return 1 + (boss ? MENACE.boss : MENACE.foe).filter((hearts) => maxHp >= hearts).length;
}
