/**
 * Gully, supervisora de las Compuertas. Nada bajo la cuenca y sale girando por donde no se la espera.
 * El hielo sobre la salida la deja aturdida. A media vida sube el agua y embiste a ras de la superficie.
 */
import type { Element } from '../../config/ailments';
import * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { Rect } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import type { Basin } from '../../systems/basin';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 86;
/** Bordes de la cuenca, en columnas, y dónde se para en cada orilla. */
export const POOL = { left: 10, right: 30 } as const;
const BANKS = [5.5, 34.5] as const;
const LEAP_MS = 820;
const RIPPLE_MS = 780;
const STUN_MS = 2900;
/** Fila a la que sube el agua en la segunda mitad. */
const HIGH_ROW = 16;

export class Gully extends Boss {
  readonly title = 'boss.gully';
  override element: Element | undefined = 'water';
  readonly marks = [0.5];
  onHalf?: () => void;
  private halved = false;
  private under = false;
  private dazed = false;
  private turn = 0;
  private bank = 1;
  private readonly floor: number;

  constructor(game: GameScene, x: number, y: number, private readonly basins: readonly Basin[]) {
    super(game, x, y, 'gully/idle/0', { w: 20, h: 38, feet: 62 }, HP);
    this.floor = y;
    this.loop('gully/idle');
  }

  begin(): void {
    this.body.checkCollision.none = true;
    this.ashore();
  }

  private get surface(): number {
    return this.basins[1]?.surface ?? this.floor;
  }

  // ----------------------------------------------------------- en la orilla

  /** En tierra ataca una vez, descansa y vuelve al agua. */
  private ashore(): void {
    this.under = false;
    this.setVisible(true).setAngle(0);
    this.body.setAllowGravity(false);
    this.body.reset(this.x, this.floor);
    this.turn++;
    this.face(this.towardsPlayer());
    const waves = this.turn % 2 === 1;
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      if (waves) this.slap();
      else this.slide();
    }, this.halved ? 420 : 560, 'gully/wind');
  }

  /** Coletazo: una ola que corre por el suelo y otra gota que cae en arco. */
  private slap(): void {
    const { combat, player, fx } = this.game;
    audio.sfx('splash');
    fx.shake(4, 140);
    combat.hazards.wave(this.x + this.facing * 20, this.floor, this.facing);
    for (const off of this.halved ? [-40, 10, 60] : [0, 50]) combat.hazards.glob(this.x, this.y - 30, player.x + off, player.y - 6);
    this.rest(this.halved ? 900 : 1250);
  }

  /** Se tira de panza por la orilla hasta el agua. */
  private slide(): void {
    const inward = this.bank === 0 ? 1 : -1;
    this.face(inward);
    audio.sfx('dash');
    this.perform(() => {
      this.body.setVelocityX(inward * 300);
      this.game.combat.hazards.strike({ x: this.x - 16, y: this.y - 22, w: 32, h: 20 }, this.x - inward * 20);
      const wet = inward > 0 ? this.x > (POOL.left + 1.5) * TILE : this.x < (POOL.right - 1.5) * TILE;
      if (this.time > 0 && !wet) return;
      this.submerge();
    }, 460, 'gully/stab');
  }

  private rest(ms: number): void {
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.enter();
    }, ms, 'gully/tired');
  }

  private enter(): void {
    const goal = (this.bank === 0 ? POOL.left + 2.5 : POOL.right - 2.5) * TILE;
    this.arc(goal, this.surface + 26, 460, 46, () => this.submerge());
  }

  /** Vuelo en arco, hecha una bola. */
  private arc(x: number, y: number, ms: number, height: number, land: () => void, strike = false): void {
    const from = { x: this.x, y: this.y };
    this.face(x - from.x);
    audio.sfx('jump');
    this.perform(() => {
      const k = Math.min(1, 1 - this.time / ms);
      this.body.reset(from.x + (x - from.x) * k, from.y + (y - from.y) * k - Math.sin(k * Math.PI) * height);
      if (strike) this.game.combat.hazards.strike({ x: this.x - 13, y: this.y - 24, w: 26, h: 24 }, this.x);
      if (this.time <= 0) land();
    }, ms, 'gully/roll');
  }

  // ---------------------------------------------------------- bajo el agua

  private submerge(): void {
    this.under = true;
    this.touchDamage = 0;
    audio.sfx('splash');
    this.game.fx.puff(this.x, this.surface - 4, 1.6);
    this.setVisible(false);
    this.body.setVelocity(0, 0);
    if (this.halved && this.turn % 3 === 2) return this.surge();
    this.prowl();
  }

  /** Nada hacia donde está Rook; la espuma avisa por dónde sale. */
  private prowl(): void {
    const { player, fx } = this.game;
    const goal = Phaser.Math.Clamp(player.x, (POOL.left + 2) * TILE, (POOL.right - 2) * TILE);
    const from = this.x;
    let warned = false;
    const total = 500 + RIPPLE_MS;
    this.perform(() => {
      const past = total - this.time;
      const x = from + (goal - from) * Math.min(1, past / 500);
      this.body.reset(x, this.surface + 40);
      if (Math.random() < (past > 500 ? 0.5 : 0.25)) fx.puff(x + (Math.random() - 0.5) * 22, this.surface - 2, past > 500 ? 1 : 0.6);
      if (past > 500 && !warned) {
        warned = true;
        audio.sfx('warn');
      }
      if (this.time <= 0) this.emerge(goal);
    }, total);
  }

  private emerge(x: number): void {
    const { water, player, fx } = this.game;
    this.setVisible(true);
    this.under = false;
    if (water?.iceOver(x)) {
      water.shatter(x);
      return this.stun(x);
    }
    this.touchDamage = 1;
    fx.puff(x, this.surface - 6, 1.8);
    this.body.reset(x, this.surface + 10);
    this.bank = player.x < 20 * TILE ? 0 : 1;
    this.arc((BANKS[this.bank] ?? 34) * TILE, this.floor, LEAP_MS, 108, () => {
      this.touchDamage = 0;
      this.game.fx.shake(3, 100);
      this.ashore();
    }, true);
  }

  /** Dio con la cabeza en el hielo. */
  private stun(x: number): void {
    this.dazed = true;
    this.touchDamage = 0;
    audio.sfx('clank');
    this.game.fx.shake(6, 200);
    this.perform(() => {
      this.body.reset(x, this.surface + 14 + Math.sin(this.time / 160) * 2);
      if (Math.random() < 0.08) this.game.fx.spark(x, this.y - 44);
      if (this.time > 0) return;
      this.dazed = false;
      this.submerge();
    }, STUN_MS, 'gully/tired');
  }

  /** Sube el nivel de toda la sala y embiste de lado a lado por la superficie. */
  private surge(): void {
    this.flood(HIGH_ROW);
    let passes = 3;
    let side = this.x < 20 * TILE ? 0 : 1;
    const dash = (): void => {
      const [from, to] = side ? [37 * TILE, 3 * TILE] : [3 * TILE, 37 * TILE];
      side = 1 - side;
      audio.sfx('warn');
      this.perform(() => {
        this.body.reset(from, this.surface + 40);
        if (Math.random() < 0.6) this.game.fx.puff(from, this.surface - 2, 1);
        if (this.time > 0) return;
        this.setVisible(true);
        this.under = false;
        this.touchDamage = 1;
        this.face(to - from);
        this.perform(() => {
          const k = 1 - this.time / 1250;
          const x = from + (to - from) * k;
          this.body.reset(x, this.surface + 12);
          if (Math.random() < 0.5) this.game.fx.puff(x - this.facing * 16, this.surface, 0.8);
          if (this.game.water?.iceOver(x)) {
            this.game.water.shatter(x);
            return this.stun(x);
          }
          if (this.time > 0) return;
          this.touchDamage = 0;
          this.under = true;
          this.setVisible(false);
          passes--;
          if (passes > 0) return dash();
          this.flood(null);
          this.prowl();
        }, 1250, 'gully/roll');
      }, 850);
    };
    this.perform(() => this.time <= 0 && dash(), 900);
  }

  /** `null` devuelve cada estanque a su nivel. */
  private flood(row: number | null): void {
    this.basins.forEach((basin) => basin.setLevel(row ?? basin.def.level));
  }

  /** Deja de pelear y vuelve a tierra; lo usa la rendición. */
  yield(): void {
    this.flood(null);
    super.takeHit({ damage: this.hp, x: this.x, y: this.y, kind: 'melee' });
  }

  override shock(): void {
    this.flash(120);
  }

  override hitbox(): Rect {
    return this.under ? { x: this.x, y: this.floor + 900, w: 1, h: 1 } : super.hitbox();
  }

  override takeHit(hit: Hit): HitResult {
    if (this.under) return 'ignored';
    const result = super.takeHit(this.dazed ? { ...hit, damage: Math.round(hit.damage * 1.5) } : hit);
    if (this.hp <= 0) this.flood(null);
    if (!this.halved && this.vigor <= 0.5 && this.hp > 0) {
      this.halved = true;
      this.onHalf?.();
    }
    return result;
  }

  /** Al terminar siempre se la encuentra de pie en una orilla. */
  get shore(): number {
    return BANKS[this.game.player.x < 20 * TILE ? 0 : 1] ?? 34.5;
  }
}
