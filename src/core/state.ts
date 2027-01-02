/**
 * Estado de la partida y guardado.
 * Es la única fuente de verdad: las salas se reconstruyen a partir de aquí.
 */
import { AILMENTS, type Ailment } from '../config/ailments';
import { ROOK } from '../config/physics';
import type { PlayLog } from './playlog';
import { MELEE, type MeleeId, RANGED, type RangedId, type SkillDef, type SkillId, WEAPONS, type WeaponId } from '../data/skills';
import type { Affliction } from '../systems/ailments';
import type { Ability } from './types';

const SAVE_KEY = 'ferralia.save';
const SETTINGS_KEY = 'ferralia.settings';
const SAVE_VERSION = 1;
export const GEARS_PER_LIFE = 4;
export type PickupKind = 'gear' | 'relic' | 'item' | 'core';

/** Lo que se lleva de algo que se cuenta, y lo que se pide. */
export interface Tally { have: number; need: number }

export interface Checkpoint {
  room: string;
  spawn: string;
}

/** Chips de Eco, en el orden en que aparecen y se recorren. */
export const CHIPS = ['ember', 'frost', 'wind', 'storm'] as const;
export type Chip = (typeof CHIPS)[number];

/** Entre qué sucesos Eco está apagado. */
const ECO_OFF = [{ from: 'C8-lend', until: 'C8-wake' }, { from: 'C10-lock', until: 'C11-eco' }] as const;
/** Dónde se guarda si el Cañón Hacedor tiene su carga. */
const SHELL = 'shell';
/** Cuántas veces se disparó. Quien ya tenía el Cañón antes de que se contara no lleva la cuenta. */
const SHOTS = 'shells.fired';

/** Lo que se puede embargar: cualquier poder y las dos armas de siempre. */
export type Seizable = Ability | 'wrench' | 'gauntlet';

interface SaveData {
  bronya?: boolean,
  /** Modo difícil, elegido al empezar. */
  hard?: boolean;
  version: number;
  checkpoint: Checkpoint;
  /** Último Faro donde se descansó. El punto de control también avanza solo, al entrar donde un jefe. */
  beacon?: Checkpoint;
  hp: number;
  maxHp: number;
  abilities: Ability[];
  /** Lo que le quitaron a Rook: lo sabe hacer, pero hoy no puede. */
  seized: Seizable[];
  /** Hechos ocurridos: escenas vistas, puertas abiertas, decisiones. */
  flags: string[];
  visited: string[];
  /** Engranajes, reliquias y otros objetos únicos ya recogidos. */
  pickups: string[];
  /** Experiencia de cada arma. */
  xp: Record<WeaponId, number>;
  /** Enemigos vencidos, por tipo. */
  kills: Record<string, number>;
  /** Lo que lleva en cada mano; sin elegir, la Llave y el Guantelete. */
  melee?: MeleeId;
  ranged?: RangedId;
  /** Chip con que Eco pelea, si tiene más de uno. */
  chip?: Chip;
  /** Misión elegida para la brújula; sin ella, sigue la principal. */
  tracked?: string;
  /** Vínculo con Miri, de 0 a 100. */
  bond: number;
  /** Lugar donde quedó cada cosa que se puede mover, como las grúas. */
  dials: Record<string, number>;
  /** Cómo se veía cada lugar la última vez que Rook estuvo ahí: si cambió, lo ve cambiar. */
  sights: Record<string, string>;
  /** Consejos que ya se leyeron, para quien quiere verlos una sola vez. */
  tips?: string[];
  log: PlayLog;
}

function freshSave(): SaveData {
  return {
    version: SAVE_VERSION,
    checkpoint: { room: 'dump', spawn: 'start' },
    hp: ROOK.startHp,
    maxHp: ROOK.startHp,
    abilities: [],
    seized: [],
    flags: [],
    visited: [],
    pickups: [],
    xp: { wrench: 0, lance: 0, maul: 0, gauntlet: 0, saw: 0, rail: 0 },
    kills: {},
    bond: 20,
    dials: {},
    sights: {},
    tips: [],
    log: { rooms: {}, shots: 0, swings: 0 },
  };
}

/** Cuántos consejos se muestran, en el orden en que se ofrecen. */
export const HINT_MODES = ['always', 'once', 'never'] as const;
export type HintMode = (typeof HINT_MODES)[number];

export interface Settings {
  lang: 'es' | 'en';
  music: number;
  sfx: number;
  /** Reduce temblor y destellos. */
  calm: boolean;
  /** Modo asistido: Rook recibe daño la mitad de las veces. */
  assist: boolean;
  /** Muestra los dibujos con el acabado original en vez del nuevo. */
  classicArt: boolean;
  /** Toca la música original, de ondas de chip. */
  classicMusic: boolean;
  /** Terror suave: más claro, más lento y sin sonidos bruscos. */
  soft: boolean;
  /** Finales vistos, en orden. La portada cambia con el último. */
  seen: readonly ('rust' | 'dawn')[];
  /** Brújula de misiones: una flecha hacia el objetivo. */
  compass: boolean;
  hints: HintMode;
}

/** El almacenamiento puede fallar (modo privado, archivo local): el juego sigue sin él. */
export function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const healthy = (): Record<Ailment, Affliction> => Object.fromEntries(AILMENTS.map((kind) => [kind, { count: 0, gap: 0, fade: 0, left: 0, immune: 0, bites: 0 }])) as Record<Ailment, Affliction>;

class GameState {
  data: SaveData = freshSave();
  /** Quemadura, veneno y demás. Pasan de una sala a otra, pero no se guardan: descansar los quita. */
  ailments = healthy();
  /** Marcas de tiza: qué poder está apagado y cuánto le queda, en ms. No se guardan. */
  readonly marks = new Map<Ability, number>();
  /** Poderes que no funcionan en esta sala. */
  banned: readonly Ability[] = [];
  /** Repetición de una nota de prueba: se juega, pero no se guarda. */
  sandbox = false;
  /** Se juega con Miri: no pelea, y nada de lo que sabe Rook le sirve. */
  guest = false;
  /** «Fusible» ya se quemó desde el último descanso. */
  fuseBlown = false;

  hasSave(): boolean {
    return read<SaveData>(SAVE_KEY)?.version === SAVE_VERSION;
  }

  newGame(): void {
    this.marks.clear();
    this.data = freshSave();
    this.ailments = healthy();
  }

  load(): void {
    this.marks.clear();
    this.ailments = healthy();
    const saved = read<SaveData>(SAVE_KEY);
    this.data = saved?.version === SAVE_VERSION ? { ...freshSave(), ...saved, xp: { ...freshSave().xp, ...saved.xp } } : freshSave();
    // Una partida anterior puede traer más experiencia de la que sus poderes permiten.
    for (const weapon of Object.keys(WEAPONS) as WeaponId[]) this.gain(weapon, 0);
    // Antes las reliquias se guardaban aparte.
    for (const id of (saved as { relics?: string[] } | null)?.relics ?? []) this.collect(id, 'relic');
    // Quien terminó el prólogo antes de que existiera el capítulo 1 continúa ahí.
    if (this.has('prologue.done') && this.data.checkpoint.room === 'abyss') this.data.checkpoint = { room: 'u_gate', spawn: 'top' };
  }

  /** Guarda en un punto de control. Devuelve false si el navegador no lo permite. */
  save(checkpoint: Checkpoint): boolean {
    this.data.checkpoint = checkpoint;
    if (checkpoint.spawn === 'beacon') this.data.beacon = checkpoint;
    if (this.sandbox) return true;
    return write(SAVE_KEY, this.data);
  }

  /** Actualiza el guardado sin mover el punto de regreso. */
  keep(): void {
    if (!this.sandbox && this.hasSave()) write(SAVE_KEY, this.data);
  }

  has(flag: string): boolean {
    return this.data.flags.includes(flag);
  }

  /**
   * Un hecho cumplido, en cualquiera de sus formas: suceso u objeto recogido por su nombre,
   * «kill.tipo.n» para n enemigos vencidos, «count.prefijo.n» para n objetos de una serie y «can.poder» para lo aprendido.
   */
  done(fact: string): boolean {
    const [form, name = ''] = fact.split('.');
    const tally = this.tally(fact);
    if (tally) return tally.have >= tally.need;
    if (form === 'can') return this.can(name as Ability);
    return this.has(fact) || this.data.pickups.includes(fact);
  }

  /** Cuánto se lleva de un hecho que se cuenta: enemigos vencidos u objetos de una serie. */
  tally(fact: string): Tally | undefined {
    const [form, name = '', amount] = fact.split('.');
    const need = Number(amount);
    if (form === 'kill') return { have: this.data.kills[name] ?? 0, need };
    if (form === 'count') return { have: this.data.pickups.filter((id) => id.startsWith(`${name}.`)).length, need };
    return undefined;
  }

  skill(id: SkillId): boolean {
    return (Object.keys(WEAPONS) as WeaponId[]).some((weapon) => this.owns(weapon) && WEAPONS[weapon].skills.some((skill) => skill.id === id && (skill.gift ? this.has(skill.gift) || this.has(`gift.${skill.id}`) : this.data.xp[weapon] >= skill.xp)));
  }

  set(flag: string): void {
    if (!this.has(flag)) this.data.flags.push(flag);
  }

  /** Vuelve atrás: esto todavía no pasó. */
  forget(...flags: string[]): void {
    this.data.flags = this.data.flags.filter((flag) => !flags.includes(flag));
  }

  /** Miri camina con Rook: desde el callejón, salvo mientras están en lugares distintos. */
  get withMiri(): boolean {
    const apart = this.has('garm.fell') && !this.has('garm.dead');
    return this.has('alley.done') && !apart && !this.has('miri.base');
  }

  can(ability: Ability): boolean {
    return this.knows(ability) && !this.isSeized(ability) && !this.marks.has(ability) && !this.banned.includes(ability);
  }

  /** Lo aprendió alguna vez, aunque hoy se lo hayan quitado. */
  knows(ability: Ability): boolean {
    return this.data.abilities.includes(ability);
  }

  isSeized(thing: Seizable): boolean {
    return this.guest || this.data.seized.includes(thing);
  }

  /** Quita cosas hasta que alguien las devuelva. */
  seize(things: readonly Seizable[]): void {
    this.data.seized = [...new Set([...this.data.seized, ...things])];
  }

  restore(things: readonly Seizable[]): void {
    this.data.seized = this.data.seized.filter((thing) => !things.includes(thing));
  }

  /** Eco prestó su carga: está apagado y no acompaña. */
  get ecoSleeps(): boolean {
    return ECO_OFF.some(({ from, until }) => this.has(from) && !this.has(until)) || this.isSeized('spark');
  }

  /** Chip activo de Eco, o nada si aún no tiene ninguno. */
  get chip(): Chip | undefined {
    const { chip } = this.data;
    return chip && this.can(chip) ? chip : this.chips[0];
  }

  get chips(): Chip[] {
    return CHIPS.filter((chip) => this.can(chip));
  }

  learn(ability: Ability): void {
    if (this.knows(ability)) return;
    this.data.abilities.push(ability);
    if (ability === 'cannon') this.data.dials[SHOTS] = 0;
  }

  /** Técnica que un arma no puede alcanzar todavía, porque falta el poder que usa. */
  gate(weapon: WeaponId): SkillDef | undefined {
    return WEAPONS[weapon].skills.find(({ needs }) => needs && !this.knows(needs));
  }

  /** Suma experiencia a un arma, sin pasar del nivel que sus poderes permiten. */
  gain(weapon: WeaponId, amount: number): void {
    this.data.xp[weapon] = Math.min(this.data.xp[weapon] + amount, (this.gate(weapon)?.xp ?? Infinity) - 1);
  }

  owns(weapon: WeaponId): boolean {
    const { needs } = WEAPONS[weapon];
    return !(weapon === 'wrench' || weapon === 'gauntlet' ? this.isSeized(weapon) : false) && (!needs || this.can(needs));
  }

  /** Armas que Rook ya tiene. */
  get weapons(): WeaponId[] {
    return [...MELEE, ...RANGED].filter((weapon) => this.owns(weapon));
  }

  /** Lo que lleva en la mano de golpear y en la de disparar. */
  get melee(): MeleeId {
    const { melee } = this.data;
    return melee && this.owns(melee) ? melee : 'wrench';
  }

  get ranged(): RangedId {
    const { ranged } = this.data;
    return ranged && this.owns(ranged) ? ranged : 'gauntlet';
  }

  visit(room: string): void {
    if (!this.data.visited.includes(room)) this.data.visited.push(room);
  }

  addBond(amount: number): void {
    this.data.bond = Math.min(100, Math.max(0, this.data.bond + amount));
  }

  /** Registra un objeto único. Cada cuatro engranajes suman un punto de vida. */
  collect(id: string, kind: PickupKind): { extraLife: boolean } {
    if (this.data.pickups.includes(id)) return { extraLife: false };
    this.data.pickups.push(id);
    if (kind !== 'gear') return { extraLife: false };
    const extraLife = this.gears % GEARS_PER_LIFE === 0;
    if (extraLife) this.data.maxHp++;
    return { extraLife };
  }

  get gears(): number {
    return this.data.pickups.filter((id) => id.startsWith('gear.')).length;
  }

  /** El Cañón lleva una sola carga, y la repone cada Faro. */
  get loaded(): boolean {
    return this.can('cannon') && (this.data.dials[SHELL] ?? 1) > 0;
  }

  /** Disparos del Cañón, o nada si no se sabe. */
  get shells(): number | undefined {
    return this.data.dials[SHOTS];
  }

  fireShell(): void {
    this.data.dials[SHELL] = 0;
    this.data.dials[SHOTS] = (this.data.dials[SHOTS] ?? 0) + 1;
  }

  healFully(): void {
    this.data.dials[SHELL] = 1;
    this.data.hp = this.data.maxHp;
    this.fuseBlown = false;
    this.ailments = healthy();
  }
}

export const state = new GameState();

export const settings: Settings = {
  lang: 'es',
  music: 0.6,
  sfx: 0.8,
  calm: false,
  assist: false,
  classicArt: false,
  classicMusic: false,
  soft: false,
  compass: false,
  hints: 'always',
  seen: [],
  ...read<Partial<Settings>>(SETTINGS_KEY),
};

export function saveSettings(): void {
  write(SETTINGS_KEY, settings);
}
