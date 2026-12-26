/**
 * Embargo: una marca de tiza apaga un poder por un rato. Vuelve sola, al golpear a quien la puso o al mojarse.
 * Lo que se pierde de verdad, hasta encontrarlo en un estante, es `state.seized`.
 */
import { audio } from '../audio/engine';
import { EMBARGO } from '../config/ledger';
import { state } from '../core/state';
import type { Ability } from '../core/types';
import { ABILITY_TEXT } from '../data/abilities';
import type { Enemy } from '../entities/enemy';
import { t } from '../i18n';
import type { GameScene } from '../scenes/game';

/** Lo que se nota perder. Nada que deje a alguien encerrado: la cadena, el Canje y Eco no se marcan. */
const WORTH: readonly Ability[] = ['dash', 'boots', 'charge', 'grip', 'hook', 'lance', 'sprint', 'rail', 'hammer', 'disc', 'mines', 'dive', 'phase'];

/** Cuánto más rápido se va una marca bajo la lluvia. */
const RAIN_PACE = 2.5;

interface Mark {
  ability: Ability;
  /** Quien la puso y la vida que tenía: si baja, devuelve lo que se llevó. */
  owner?: Enemy | undefined;
  hp: number;
}

export class Embargo {
  private marks: Mark[] = [];

  constructor(private readonly game: GameScene) {
    state.marks.clear();
  }

  /** Apaga un poder al azar entre los que tiene. Devuelve cuál, o nada si no había qué quitar. */
  mark(owner?: Enemy, ms: number = EMBARGO.ms): Ability | undefined {
    const left = WORTH.filter((ability) => state.can(ability));
    const ability = left[Math.floor(Math.random() * left.length)];
    if (!ability || this.marks.length >= EMBARGO.most) return undefined;
    state.marks.set(ability, ms);
    this.marks.push({ ability, owner, hp: owner?.hp ?? 0 });
    audio.sfx('stamp');
    this.game.ui.toast('ui.embargo', ` ${t(ABILITY_TEXT[ability].name)}`);
    this.game.player.shed();
    return ability;
  }

  /** Borra la tiza. Sin argumento, toda. */
  clear(which: (mark: Mark) => boolean = () => true): void {
    const gone = this.marks.filter(which);
    if (!gone.length) return;
    this.marks = this.marks.filter((mark) => !gone.includes(mark));
    gone.forEach(({ ability }) => state.marks.delete(ability));
    audio.sfx('pickup');
    this.game.fx.levelUp(this.game.player);
  }

  /** Alguien todavía tiene lo que le quitó a Rook. */
  holds(owner: Enemy): boolean {
    return this.marks.some((mark) => mark.owner === owner);
  }

  get count(): number {
    return this.marks.length;
  }

  tick(dt: number): void {
    if (!this.marks.length) return;
    const { player, water, room: { def } } = this.game;
    // La lluvia no la borra de golpe: la apura.
    const pace = def.rain ? RAIN_PACE : 1;
    const wet = state.ailments.wet.left > 0 || Boolean(water?.at(player.x, player.y - 12));
    this.clear(({ owner, hp }) => wet || (owner !== undefined && (!owner.active || owner.hp < hp)));
    for (const { ability } of [...this.marks]) {
      const left = (state.marks.get(ability) ?? 0) - dt * pace;
      if (left > 0) state.marks.set(ability, left);
      else this.clear((mark) => mark.ability === ability);
    }
  }
}
