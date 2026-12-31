/** Premios del boss rush: un nivel para un arma, un arma o una habilidad. Cada tarjeta muestra uno distinto. */
import type { Ability } from '../core/types';
import { ABILITY_TEXT, TOOLS } from '../data/abilities';
import { type SkillDef, type WeaponId, WEAPONS } from '../data/skills';
import { t } from '../i18n';
import type { RunData } from './run';

export type Reward = { kind: 'ability' | 'weapon'; ability: Ability } | { kind: 'level'; weapon: WeaponId } | { kind: 'heart' };

/** Poderes que entregan un arma. */
const ARMS: Partial<Record<Ability, WeaponId>> = { lance: 'lance', hammer: 'maul', disc: 'saw', rail: 'rail' };
/** Lo que no sirve en una arena, lo que se presta y lo que ya viene con otra cosa. */
const LEFT_OUT: ReadonlySet<Ability> = new Set(['ricochet', 'sound', 'pack', 'suit', 'spiral']);
/** Poderes que solo funcionan si ya se tiene otro. */
const AFTER: Partial<Record<Ability, Ability>> = {
  recall: 'spark', lamp: 'spark', share: 'spark', ember: 'spark', frost: 'spark', wind: 'spark', storm: 'spark', drylight: 'lamp', chime: 'lamp',
  drill: 'dive', cell: 'charge', arc: 'charge', swap: 'shackle', sprint: 'dash', phase: 'dash', seismic: 'mines', mirror: 'counter',
};
/** Poderes que casi solo sirven contra alguien: se ofrecen mientras todavía pueda aparecer. */
const NICHE: Partial<Record<Ability, readonly string[]>> = {
  hook: ['mother'], shackle: ['aire', 'auditor', 'agua'], swap: ['aire', 'auditor'], chime: ['grit'], share: ['meridian', 'hedge', 'china', 'board'],
  fins: ['argument', 'sentinel', 'choir', 'tomas', 'cerberus'], drylight: ['argument', 'sentinel', 'cerberus'],
};
/** La primera habilidad: una de las tarjetas la ofrece siempre, hasta que Rook la consigue. */
const FIRST: Ability = 'dash';
/** Qué tan seguido sale cada clase de premio. */
const WEIGHT = { level: 5, ability: 5, weapon: 2 } as const;

const same = (a: Reward, b: Reward): boolean => JSON.stringify(a) === JSON.stringify(b);

/** La técnica que le toca a un arma, si no le falta el poder que usa. */
function nextSkill({ xp, gifts, abilities }: RunData, weapon: WeaponId): SkillDef | undefined {
  const next = WEAPONS[weapon].skills.find((skill) => (skill.gift ? !gifts.includes(skill.id) : xp[weapon] < skill.xp));
  return next?.needs && !abilities.includes(next.needs) ? undefined : next;
}

const owned = ({ abilities }: RunData): WeaponId[] => (Object.keys(WEAPONS) as WeaponId[]).filter((weapon) => {
  const { needs } = WEAPONS[weapon];
  return !needs || abilities.includes(needs);
});

/** Todo lo que hoy se puede ganar, por clase. */
function pool(data: RunData, open: (rival: string) => boolean): Record<keyof typeof WEIGHT, Reward[]> {
  const fresh = TOOLS.map(({ ability }) => ability).filter((ability) => {
    const { [ability]: before } = AFTER;
    const { [ability]: foes } = NICHE;
    return (!foes || foes.some(open)) && !data.abilities.includes(ability) && !LEFT_OUT.has(ability) && (!before || data.abilities.includes(before));
  });
  return {
    level: owned(data).filter((weapon) => nextSkill(data, weapon)).map((weapon) => ({ kind: 'level', weapon })),
    ability: fresh.filter((ability) => !ARMS[ability]).map((ability) => ({ kind: 'ability', ability })),
    weapon: fresh.filter((ability) => ARMS[ability]).map((ability) => ({ kind: 'weapon', ability })),
  };
}

/** Falta la primera habilidad y ninguna de estas tarjetas la ofrece. */
export const missesFirst = ({ abilities }: RunData, rewards: readonly Reward[]): boolean => !abilities.includes(FIRST) && !rewards.some((reward) => reward.kind === 'ability' && reward.ability === FIRST);

export function drawRewards(data: RunData, count: number, open: (rival: string) => boolean): Reward[] {
  const left = pool(data, open);
  const out: Reward[] = missesFirst(data, []) ? [{ kind: 'ability', ability: FIRST }] : [];
  while (out.length < count) {
    const kinds = (Object.keys(WEIGHT) as (keyof typeof WEIGHT)[]).filter((kind) => left[kind].length);
    if (!kinds.length) break;
    let roll = Math.random() * kinds.reduce((sum, kind) => sum + WEIGHT[kind], 0);
    const kind = kinds.find((one) => (roll -= WEIGHT[one]) < 0) ?? kinds[0];
    if (!kind) break;
    const [prize] = left[kind].splice(Math.floor(Math.random() * left[kind].length), 1);
    if (prize && !out.some((one) => same(one, prize))) out.push(prize);
  }
  while (out.length < count) out.push({ kind: 'heart' });
  return out;
}

/** Suma el premio a la partida. */
export function apply(data: RunData, reward: Reward): void {
  if (reward.kind === 'heart') return void data.maxHp++;
  if (reward.kind !== 'level') return void (data.abilities.includes(reward.ability) || data.abilities.push(reward.ability));
  const skill = nextSkill(data, reward.weapon);
  if (skill?.gift) data.gifts.push(skill.id);
  else if (skill) data.xp[reward.weapon] = skill.xp;
}

export interface RewardView {
  frame: string;
  /** Qué clase de premio es. */
  kind: string;
  name: string;
  text: string;
  /** Lo que cabe en una tarjeta: de una técnica, solo su arma y a qué nivel llega. */
  card: { kind: string; name: string };
}

/** Cómo se muestra un premio. Hay que pedirlo antes de sumarlo: después, el nivel que sigue ya es otro. */
export function describe(data: RunData, reward: Reward): RewardView {
  if (reward.kind === 'heart') {
    const card = { kind: t('rush.kind.heart'), name: t('rush.heart') };
    return { frame: 'item/heal/0', ...card, text: t('rush.heart.text'), card };
  }
  if (reward.kind === 'level') {
    const { name, frame, skills } = WEAPONS[reward.weapon];
    const skill = nextSkill(data, reward.weapon) ?? skills.at(-1);
    const level = `${t('status.level')} ${skill ? skills.indexOf(skill) + 2 : 1}`;
    return { frame, kind: `${t(name)} · ${level}`, name: skill ? t(skill.name) : '', text: skill ? t(skill.text) : '', card: { kind: level, name: t(name) } };
  }
  const arm = ARMS[reward.ability];
  const { name, text } = arm ? WEAPONS[arm] : ABILITY_TEXT[reward.ability];
  const tool = TOOLS.find(({ ability }) => ability === reward.ability);
  const card = { kind: t(arm ? 'rush.kind.weapon' : 'rush.kind.ability'), name: t(name) };
  return { frame: tool?.frame ?? 'item/gear/0', ...card, text: t(text), card };
}

/** Armas y habilidades de una partida, como dibujos. */
export const gearOf = (data: RunData): string[] => [
  WEAPONS.wrench.frame, WEAPONS.gauntlet.frame, ...TOOLS.filter(({ ability }) => data.abilities.includes(ability)).map(({ frame }) => frame),
];
