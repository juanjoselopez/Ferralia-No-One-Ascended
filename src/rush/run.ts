/**
 * La partida del boss rush: qué se venció, qué se ganó y qué se ofrece ahora.
 * Se guarda aparte de la historia, con las mismas reglas: sola, después de cada combate y cada elección.
 * Solo conoce datos: lo usan los enemigos, las salas y las pantallas, y por eso no importa ninguna escena.
 */
import { type Chip, read, state, write } from '../core/state';
import type { Ability } from '../core/types';
import type { MeleeId, RangedId, WeaponId } from '../data/skills';
import { apply, describe, drawRewards, gearOf, missesFirst, type Reward, type RewardView } from './rewards';
import { EXTRAS, FINALS, type Rival, rivalOf } from './roster';

const RUN_KEY = 'ferralia.rush';
const RUN_VERSION = 1;
export const TOP_LEVEL = 3;
/** Trece jefes finales, tres veces cada uno, y seis lugares para los demás. */
export const EXTRA_FIGHTS = 6;
export const MOST_FIGHTS = FINALS.length * TOP_LEVEL + EXTRA_FIGHTS;
/** Cada cuántos combates ganados crece la vida de Rook. */
export const HEART_EVERY = 3;
/** Cartas de Miri que hacen falta para llamarla, y qué tan seguido queda una al ganar. */
export const MIRI_CARDS = 3;
const CARD_CHANCE = 0.34;
const CHOICES = 3;
/** Tuercas con que empieza una partida: los rivales de los últimos capítulos no dan tiempo a aprender con cinco. */
const START_HP = 8;
/** Mientras queden lugares, una de cada tantas tarjetas es de alguien que no cierra capítulo. */
const EXTRA_CHANCE = 0.4;

export interface Offer {
  rival: string;
  level: number;
  reward: Reward;
}

/** Lo que cambió al ganar: es lo que cuenta la pantalla de fin de combate. */
export interface Spoils {
  offer: Offer;
  /** El premio, contado como era antes de sumarlo. */
  prize: RewardView;
  ms: number;
  hits: number;
  heart: boolean;
  card: boolean;
  /** Miri ayudó en este combate. */
  helped: boolean;
}

export interface RunData {
  version: number;
  bronya: boolean;
  won: number;
  /** Combates contra quienes no cierran capítulo. */
  extras: number;
  /** Nivel más alto ya vencido de cada rival. */
  beaten: Record<string, number>;
  abilities: Ability[];
  xp: Record<WeaponId, number>;
  /** Técnicas que en la historia deja un guardián. */
  gifts: string[];
  maxHp: number;
  melee?: MeleeId | undefined;
  ranged?: RangedId | undefined;
  chip?: Chip | undefined;
  cards: number;
  offers: Offer[];
  ms: number;
}

const shuffled = <T>(items: readonly T[]): T[] => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
};

class Rush {
  data: RunData | undefined;
  /** El combate en curso. Fuera de un combate, el juego es el de siempre. */
  offer: Offer | undefined;
  /** Miri pelea en este combate. */
  helped = false;
  /** Ya pasó la apertura: las fases siguientes empiezan sin presentarse. */
  opened = false;
  /** El rival ya cayó: nada de lo que quede en el aire cuenta. */
  over = false;
  private began = 0;
  private hits = 0;

  get on(): boolean {
    return this.offer !== undefined;
  }

  get rival(): Rival | undefined {
    return this.offer && rivalOf(this.offer.rival);
  }

  /** De 1 a 3. */
  get level(): number {
    return this.offer?.level ?? 1;
  }

  hasSave(): boolean {
    return read<RunData>(RUN_KEY)?.version === RUN_VERSION;
  }

  start(bronya: boolean): void {
    this.offer = undefined;
    this.data = {
      version: RUN_VERSION, bronya, won: 0, extras: 0, beaten: {}, abilities: [], gifts: [], maxHp: START_HP, cards: 0, offers: [], ms: 0,
      xp: { wrench: 0, lance: 0, maul: 0, gauntlet: 0, saw: 0, rail: 0 },
    };
    this.deal();
    this.dress();
  }

  resume(): boolean {
    const saved = read<RunData>(RUN_KEY);
    if (saved?.version !== RUN_VERSION) return false;
    this.offer = undefined;
    this.data = saved;
    // Una partida de antes de que el Impulso saliera siempre reparte otra vez.
    if (!saved.offers.length || missesFirst(saved, saved.offers.map(({ reward }) => reward))) this.deal();
    this.dress();
    return true;
  }

  save(): void {
    if (this.data) write(RUN_KEY, this.data);
  }

  /** Deja a Rook como está en esta partida, sano y sin nada de la historia. Nada de lo que siga toca su guardado. */
  dress(): void {
    const { data } = this;
    if (!data) return;
    const { bronya, abilities, xp, gifts, maxHp, melee, ranged, chip } = data;
    state.newGame();
    state.sandbox = true;
    Object.assign(state.data, { bronya, abilities: [...abilities, ...(this.rival?.lends ?? [])], xp: { ...xp }, maxHp, flags: gifts.map((id) => `gift.${id}`), ...(melee && { melee }), ...(ranged && { ranged }), ...(chip && { chip }) });
    state.healFully();
  }

  /** Vuelve al juego de siempre. La partida queda guardada. */
  leave(): void {
    this.offer = undefined;
    this.data = undefined;
    this.helped = false;
    state.sandbox = false;
    state.newGame();
  }

  // ------------------------------------------------------------ tarjetas

  /** Todavía puede aparecer. */
  private readonly open = (id: string): boolean => (this.data?.beaten[id] ?? 0) < TOP_LEVEL && (Boolean(rivalOf(id).final) || (this.data?.extras ?? 0) < EXTRA_FIGHTS);

  /** Reparte los próximos rivales, cada uno con un premio distinto. */
  private deal(last?: string): void {
    const { data } = this;
    if (!data) return;
    const finals = shuffled(FINALS.filter(({ id }) => this.open(id)));
    const extras = shuffled(EXTRAS.filter(({ id }) => this.open(id)));
    // Quien acaba de caer descansa, si hay de dónde elegir.
    if (finals.length + extras.length > CHOICES) finals.sort((a, b) => Number(a.id === last) - Number(b.id === last));
    const picks: Rival[] = [];
    while (picks.length < CHOICES && finals.length + extras.length) {
      // La última tarjeta es siempre de un jefe final si todavía no salió ninguno: sin ellos no se avanza.
      const due = picks.length === CHOICES - 1 && !picks.some(({ final }) => final);
      const pick = (extras.length && !due && (!finals.length || Math.random() < EXTRA_CHANCE) ? extras : finals).shift();
      if (pick) picks.push(pick);
    }
    // Mezclados: el Impulso puede tocar en cualquiera de las tarjetas.
    const rewards = shuffled(drawRewards(data, picks.length, this.open));
    data.offers = shuffled(picks).map(({ id }, i) => ({ rival: id, level: (data.beaten[id] ?? 0) + 1, reward: rewards[i] ?? { kind: 'heart' } }));
    this.save();
  }

  // ------------------------------------------------------------- combate

  /** Empieza el combate elegido. */
  engage(offer: Offer, helped: boolean): Rival {
    this.offer = offer;
    this.helped = helped;
    this.opened = false;
    this.over = false;
    this.hits = 0;
    this.dress();
    return rivalOf(offer.rival);
  }

  /** Se abrió la pelea: desde aquí corre el reloj. */
  begin(now: number): void {
    this.opened = true;
    this.began = now;
  }

  hurt(): void {
    this.hits++;
  }

  /** Anota la victoria, entrega el premio y reparte otra vez. */
  win(now: number): Spoils | undefined {
    const { data, offer } = this;
    if (!data || !offer) return undefined;
    const ms = now - this.began;
    const { melee, ranged, chip } = state.data;
    Object.assign(data, { melee, ranged, chip });
    data.won++;
    data.ms += ms;
    data.beaten[offer.rival] = rivalOf(offer.rival).final ? offer.level : TOP_LEVEL;
    if (!rivalOf(offer.rival).final) data.extras++;
    if (this.helped) data.cards -= MIRI_CARDS;
    const card = data.cards < MIRI_CARDS * 3 && Math.random() < CARD_CHANCE;
    if (card) data.cards++;
    const heart = data.won % HEART_EVERY === 0;
    if (heart) data.maxHp++;
    const prize = describe(data, offer.reward);
    apply(data, offer.reward);
    const spoils: Spoils = { offer, prize, ms, hits: this.hits, heart, card, helped: this.helped };
    this.offer = undefined;
    this.helped = false;
    if (this.complete) this.forget();
    else this.deal(offer.rival);
    return spoils;
  }

  /** Los dibujos de todo lo que se juntó. */
  gear(): string[] {
    return this.data ? gearOf(this.data) : [];
  }

  /** Todos los jefes finales cayeron en su nivel más alto. */
  get complete(): boolean {
    return FINALS.every(({ id }) => !this.open(id));
  }

  /** La partida terminó, ganada o perdida: ya no hay qué continuar. */
  forget(): void {
    write(RUN_KEY, null);
  }
}

export const rush = new Rush();

/** En este modo falta un poder con el que la historia cuenta: el jefe tiene que dejarse vencer de otra forma. */
export const lacking = (ability: Ability): boolean => rush.on && !state.can(ability);
