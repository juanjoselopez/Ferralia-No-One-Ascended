/**
 * Niveles de las armas. Cada arma sube con lo que vence y cada nivel desbloquea una técnica.
 * El Disparo cargado y los poderes de Eco no están aquí: se consiguen en la historia.
 * La experiencia que pide cada nivel sigue el ritmo de una partida real: más o menos una técnica por capítulo,
 * y las últimas recién en el 11 o el 12. Los tres primeros niveles llegan rápido, cada uno un poco más lento que el anterior.
 */
import type { Ability, EnemyKind } from '../core/types';
import type { TextKey } from '../i18n';

export type MeleeId = 'wrench' | 'lance' | 'maul';
export type RangedId = 'gauntlet' | 'saw' | 'rail';
export type WeaponId = MeleeId | RangedId;
/** Las dos manos de Rook, en el orden en que se recorren. */
export const MELEE: readonly MeleeId[] = ['wrench', 'lance', 'maul'];
export const RANGED: readonly RangedId[] = ['gauntlet', 'saw', 'rail'];
export type SkillId = 'combo2' | 'spin' | 'finisher' | 'thrust' | 'quake' | 'temper' | 'rapid' | 'pierce' | 'heavyshot' | 'quickcharge' | 'burst' | 'grain' | 'scatter' | 'blindside' | 'tracer' | 'muffle' | 'reply'
  | 'sweep' | 'stoke' | 'skewer' | 'trail' | 'contagion' | 'waves' | 'firm' | 'bell' | 'meteor' | 'epicenter' | 'hover' | 'teeth' | 'twin' | 'seeker' | 'orbit'
  | 'dose' | 'oven' | 'aftershock' | 'tag' | 'splash'
  | 'ground' | 'fuse' | 'discharge' | 'rebound' | 'dynamo'
  | 'lever' | 'harpoon' | 'anchor' | 'recoil' | 'propeller' | 'loader' | 'tremor' | 'backshot' | 'pair' | 'kick'
  | 'bloom' | 'comma' | 'service' | 'quorum';

export interface SkillDef {
  id: SkillId;
  /** Experiencia total que pide. */
  xp: number;
  name: TextKey;
  text: TextKey;
  /** No se aprende peleando: la deja un guardián de la casa Vantorre. */
  gift?: string;
  /** Poder que hace falta tener antes: sin él, el arma se queda a las puertas de este nivel. */
  needs?: Ability;
}

export interface WeaponDef {
  name: TextKey;
  text: TextKey;
  frame: string;
  /** Poder que la entrega, y arma de la misma mano: recibe de las misiones lo mismo que ella. */
  needs?: Ability;
  pair?: WeaponId;
  /** El primer nivel es el arma tal cual; cada técnica suma uno. */
  skills: readonly SkillDef[];
}

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  wrench: {
    name: 'weapon.wrench', text: 'weapon.wrench.text', frame: 'item/wrench/0',
    skills: [
      { id: 'combo2', xp: 10, name: 'skill.combo2', text: 'skill.combo2.text' },
      { id: 'spin', xp: 60, name: 'skill.spin', text: 'skill.spin.text' },
      { id: 'finisher', xp: 150, name: 'skill.finisher', text: 'skill.finisher.text' },
      { id: 'thrust', xp: 330, name: 'skill.thrust', text: 'skill.thrust.text' },
      { id: 'quake', xp: 600, name: 'skill.quake', text: 'skill.quake.text' },
      { id: 'temper', xp: 920, name: 'skill.temper', text: 'skill.temper.text' },
      { id: 'grain', xp: 1300, name: 'skill.grain', text: 'skill.grain.text' },
      { id: 'blindside', xp: 1750, name: 'skill.blindside', text: 'skill.blindside.text' },
      { id: 'muffle', xp: 2280, name: 'skill.muffle', text: 'skill.muffle.text' },
      { id: 'dose', xp: 2900, name: 'skill.dose', text: 'skill.dose.text' },
      { id: 'ground', xp: 3680, name: 'skill.ground', text: 'skill.ground.text' },
      { id: 'lever', xp: 4600, name: 'skill.lever', text: 'skill.lever.text' },
      { id: 'bloom', xp: Infinity, gift: 'hedge.dead', name: 'skill.bloom', text: 'skill.bloom.text' },
    ],
  },
  lance: {
    name: 'weapon.lance', text: 'weapon.lance.text', frame: 'item/lance/0', needs: 'lance', pair: 'wrench',
    skills: [
      { id: 'sweep', xp: 40, name: 'skill.sweep', text: 'skill.sweep.text' },
      { id: 'stoke', xp: 140, name: 'skill.stoke', text: 'skill.stoke.text' },
      { id: 'skewer', xp: 350, name: 'skill.skewer', text: 'skill.skewer.text' },
      { id: 'trail', xp: 750, name: 'skill.trail', text: 'skill.trail.text' },
      { id: 'contagion', xp: 1200, name: 'skill.contagion', text: 'skill.contagion.text' },
      { id: 'oven', xp: 1800, name: 'skill.oven', text: 'skill.oven.text' },
      { id: 'fuse', xp: 2500, name: 'skill.fuse', text: 'skill.fuse.text' },
      { id: 'harpoon', xp: 3300, name: 'skill.harpoon', text: 'skill.harpoon.text' },
      { id: 'comma', xp: Infinity, gift: 'index.dead', name: 'skill.comma', text: 'skill.comma.text' },
    ],
  },
  maul: {
    name: 'weapon.maul', text: 'weapon.maul.text', frame: 'item/maul/0', needs: 'hammer', pair: 'wrench',
    skills: [
      { id: 'waves', xp: 40, name: 'skill.waves', text: 'skill.waves.text' },
      { id: 'firm', xp: 140, name: 'skill.firm', text: 'skill.firm.text' },
      { id: 'bell', xp: 350, name: 'skill.bell', text: 'skill.bell.text' },
      { id: 'meteor', xp: 750, name: 'skill.meteor', text: 'skill.meteor.text' },
      { id: 'epicenter', xp: 1200, name: 'skill.epicenter', text: 'skill.epicenter.text' },
      { id: 'aftershock', xp: 1700, name: 'skill.aftershock', text: 'skill.aftershock.text' },
      { id: 'discharge', xp: 2300, name: 'skill.discharge', text: 'skill.discharge.text' },
      { id: 'anchor', xp: 3000, name: 'skill.anchor', text: 'skill.anchor.text' },
      { id: 'service', xp: Infinity, gift: 'china.dead', name: 'skill.service', text: 'skill.service.text' },
    ],
  },
  gauntlet: {
    name: 'weapon.gauntlet', text: 'weapon.gauntlet.text', frame: 'item/gauntlet/0',
    skills: [
      { id: 'rapid', xp: 25, name: 'skill.rapid', text: 'skill.rapid.text' },
      { id: 'pierce', xp: 110, name: 'skill.pierce', text: 'skill.pierce.text' },
      { id: 'heavyshot', xp: 280, name: 'skill.heavyshot', text: 'skill.heavyshot.text' },
      { id: 'quickcharge', xp: 620, needs: 'charge', name: 'skill.quickcharge', text: 'skill.quickcharge.text' },
      { id: 'burst', xp: 1000, name: 'skill.burst', text: 'skill.burst.text' },
      { id: 'scatter', xp: 1450, name: 'skill.scatter', text: 'skill.scatter.text' },
      { id: 'tracer', xp: 2000, name: 'skill.tracer', text: 'skill.tracer.text' },
      { id: 'reply', xp: 2650, name: 'skill.reply', text: 'skill.reply.text' },
      { id: 'tag', xp: 3350, name: 'skill.tag', text: 'skill.tag.text' },
      { id: 'rebound', xp: 4200, needs: 'arc', name: 'skill.rebound', text: 'skill.rebound.text' },
      { id: 'recoil', xp: 5200, name: 'skill.recoil', text: 'skill.recoil.text' },
    ],
  },
  saw: {
    name: 'weapon.saw', text: 'weapon.saw.text', frame: 'item/saw/0', needs: 'disc', pair: 'gauntlet',
    skills: [
      { id: 'hover', xp: 40, name: 'skill.hover', text: 'skill.hover.text' },
      { id: 'teeth', xp: 140, name: 'skill.teeth', text: 'skill.teeth.text' },
      { id: 'twin', xp: 350, name: 'skill.twin', text: 'skill.twin.text' },
      { id: 'seeker', xp: 750, name: 'skill.seeker', text: 'skill.seeker.text' },
      { id: 'orbit', xp: 1200, name: 'skill.orbit', text: 'skill.orbit.text' },
      { id: 'splash', xp: 1800, name: 'skill.splash', text: 'skill.splash.text' },
      { id: 'dynamo', xp: 2500, name: 'skill.dynamo', text: 'skill.dynamo.text' },
      { id: 'propeller', xp: 3300, name: 'skill.propeller', text: 'skill.propeller.text' },
      { id: 'quorum', xp: Infinity, gift: 'board.dead', name: 'skill.quorum', text: 'skill.quorum.text' },
    ],
  },
  rail: {
    name: 'weapon.rail', text: 'weapon.rail.text', frame: 'item/rail/0', needs: 'rail', pair: 'gauntlet',
    skills: [
      { id: 'loader', xp: 50, name: 'skill.loader', text: 'skill.loader.text' },
      { id: 'tremor', xp: 200, name: 'skill.tremor', text: 'skill.tremor.text' },
      { id: 'backshot', xp: 480, name: 'skill.backshot', text: 'skill.backshot.text' },
      { id: 'pair', xp: 1050, name: 'skill.pair', text: 'skill.pair.text' },
      { id: 'kick', xp: 1650, name: 'skill.kick', text: 'skill.kick.text' },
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
  vial: 3, twin: 5, sprayer: 6, vine: 4, aseptic: 6, reagent: 5,
  rodman: 5, polar: 5, jumper: 5, shifter: 7, toll: 4, spool: 5,
  barnacle: 4, riveter: 5, captain: 8, marine: 3, plated: 8, claw: 5,
  marker: 6, taker: 6, abacus: 7, stamper: 7, weevil: 4, folder: 4,
  wire: 5, diver: 7, angler: 6, warder: 8, signal: 4, porter: 6,
  footman: 8, duster: 7, swan: 6, sitter: 8, cooker: 7, gilded: 11,
};

/** Lo que enseña un jefe. La reciben todas las armas que Rook tenga. */
export const BOSS_XP = { minor: 10, major: 18 } as const;

/** Lo que da un Núcleo Hacedor a cada arma: unos diez enemigos, para que valga la pena buscarlo. */
export const CORE_XP = 40;

/** Niveles que se ganan peleando; el último de cada arma lo deja un guardián y va aparte. */
export const earned = (weapon: WeaponId): readonly SkillDef[] => WEAPONS[weapon].skills.filter(({ gift }) => !gift);

export function levelOf(weapon: WeaponId, xp: number): number {
  return 1 + WEAPONS[weapon].skills.filter((skill) => xp >= skill.xp).length;
}
