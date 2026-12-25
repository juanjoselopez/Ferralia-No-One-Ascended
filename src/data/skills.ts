/**
 * Niveles de las armas. Cada arma sube con lo que vence y cada nivel desbloquea una técnica.
 * El Disparo cargado y los poderes de Eco no están aquí: se consiguen en la historia.
 */
import type { EnemyKind } from '../core/types';
import type { TextKey } from '../i18n';

export type WeaponId = 'wrench' | 'gauntlet';
export type SkillId = 'combo2' | 'spin' | 'finisher' | 'thrust' | 'quake' | 'temper' | 'rapid' | 'pierce' | 'heavyshot' | 'quickcharge' | 'burst' | 'grain' | 'scatter' | 'blindside' | 'tracer' | 'muffle' | 'reply';

export interface SkillDef {
  id: SkillId;
  /** Experiencia total que pide. */
  xp: number;
  name: TextKey;
  text: TextKey;
}

export interface WeaponDef {
  name: TextKey;
  text: TextKey;
  frame: string;
  /** El primer nivel es el arma tal cual; cada técnica suma uno. */
  skills: readonly SkillDef[];
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  wrench: {
    name: 'weapon.wrench', text: 'weapon.wrench.text', frame: 'item/wrench/0',
    skills: [
      { id: 'combo2', xp: 8, name: 'skill.combo2', text: 'skill.combo2.text' },
      { id: 'spin', xp: 25, name: 'skill.spin', text: 'skill.spin.text' },
      { id: 'finisher', xp: 60, name: 'skill.finisher', text: 'skill.finisher.text' },
      { id: 'thrust', xp: 110, name: 'skill.thrust', text: 'skill.thrust.text' },
      { id: 'quake', xp: 190, name: 'skill.quake', text: 'skill.quake.text' },
      { id: 'temper', xp: 320, name: 'skill.temper', text: 'skill.temper.text' },
      { id: 'grain', xp: 470, name: 'skill.grain', text: 'skill.grain.text' },
      { id: 'blindside', xp: 640, name: 'skill.blindside', text: 'skill.blindside.text' },
      { id: 'muffle', xp: 840, name: 'skill.muffle', text: 'skill.muffle.text' },
    ],
  },
  gauntlet: {
    name: 'weapon.gauntlet', text: 'weapon.gauntlet.text', frame: 'item/gauntlet/0',
    skills: [
      { id: 'rapid', xp: 15, name: 'skill.rapid', text: 'skill.rapid.text' },
      { id: 'pierce', xp: 65, name: 'skill.pierce', text: 'skill.pierce.text' },
      { id: 'heavyshot', xp: 160, name: 'skill.heavyshot', text: 'skill.heavyshot.text' },
      { id: 'quickcharge', xp: 270, name: 'skill.quickcharge', text: 'skill.quickcharge.text' },
      { id: 'burst', xp: 400, name: 'skill.burst', text: 'skill.burst.text' },
      { id: 'scatter', xp: 570, name: 'skill.scatter', text: 'skill.scatter.text' },
      { id: 'tracer', xp: 740, name: 'skill.tracer', text: 'skill.tracer.text' },
      { id: 'reply', xp: 940, name: 'skill.reply', text: 'skill.reply.text' },
    ],
  },
};

/** Experiencia que deja cada enemigo al arma que lo vence. */
export const ENEMY_XP: Record<EnemyKind, number> = {
  rat: 1, bat: 1, scout: 2, shield: 3, tallyman: 4, blob: 2, crawler: 2, meter: 3, collector: 4, scorpion: 3, roller: 3, vulture: 2, mirrorer: 4, moth: 1, helio: 3, sapper: 3, sentry: 3, broken: 4, slag: 3, bellows: 3, anvil: 4, welder: 5,
  lamprey: 3, net: 3, soldier: 5, eel: 4, jelly: 3, turtle: 5, suit: 5,
  saw: 4, feller: 5, logworm: 4, spore: 2, bramble: 4, soot: 4, pruner: 4,
  tar: 4, burner: 3, lamper: 4, walker: 3, torch: 5, absent: 6, dropper: 6, queue: 6,
  mole: 4, golem: 6, prospector: 5, echobat: 4, dangler: 4, listener: 6,
};

/** Lo que enseña un jefe. La reciben las dos armas. */
export const BOSS_XP = { minor: 10, major: 18 } as const;

export function levelOf(weapon: WeaponId, xp: number): number {
  return 1 + WEAPONS[weapon].skills.filter((skill) => xp >= skill.xp).length;
}
