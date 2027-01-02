/**
 * El Rompecaravanas: tres fases y una habilidad en cada una. Bajo el suelo se le esquiva y se planea;
 * de frente solo cede ante el Disparo cargado; sin suelo, el Recuerdo sostiene a Rook y a él lo confunde.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { Rect, TileRect } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { lacking } from '../../rush/run';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 72;
const PHASES = 3;
const FEET = 114;
/** Suelo que se pierde en la última fase. */
export const LOST_FLOOR: TileRect = [6, 19, 27, 4];
const SIDES = [5, 35] as const;
/** Altura del rayo: se esquiva sobre las repisas. */
const BEAM_PX = 56;
const CHARGE_MS = 2100;
/** Lo que queda abierto cuando le aciertan en la boca. */
const CHOKED_MS = 2000;
/** Sin las habilidades de su pelea: cuánto entra mientras junta el rayo, y cuánto queda abierto después de cada misil. */
const SOFT = 0.5;
const WINDED_MS = 1700;
/**
 * Furia: lo que hace al recuperar el aire, antes de volver a esconderse y a ofrecer la boca. Así no se lo atraganta una y otra vez.
 * Olas por el suelo, que se saltan, y piedras con aviso alrededor de Rook: se esquiva entero sin habilidades.
 */
const FURY = { warnMs: 620, ms: 2100, waves: 2, waveMs: 760, rocks: 4, rockMs: 300, spreadPx: 84 } as const;

export class Breaker extends Boss {
  readonly title = 'boss.breaker';
  readonly marks = [2 / 3, 1 / 3];
  onPhase?: (phase: number) => void;
  private phase_: number;
  private readonly floor: number;
  private readonly body_: Phaser.GameObjects.Sprite;
  private readonly beam: Phaser.GameObjects.Rectangle;
  private open = false;
  private charging = false;
  private depth_ = 0;
  private fired = 0;
  private winded = 0;

  constructor(game: GameScene, x: number, y: number, phase = 1) {
    super(game, x, y, 'breaker/idle/0', { w: 92, h: 84, feet: FEET }, HP);
    this.hp = (HP / PHASES) * (PHASES + 1 - phase);
    this.phase_ = phase;
    this.floor = y;
    this.touchDamage = 0;
    this.body.setAllowGravity(false);
    // Emerge por detrás del suelo.
    this.setDepth(DEPTH.tiles - 1);
    this.body_ = game.add.sprite(x, y, ATLAS, 'breaker/body/0').setDepth(DEPTH.tiles - 2);
    this.beam = game.add.rectangle(0, 0, 10, 30, 0xfff0b0).setOrigin(0, 1).setDepth(DEPTH.fx).setVisible(false);
    this.once('destroy', () => (this.body_.destroy(), this.beam.destroy()));
    this.sink(1);
  }

  /** 0 fuera, 1 enterrado. */
  private sink(depth: number): void {
    this.depth_ = depth;
    this.body.reset(this.x, this.floor + depth * 130);
    this.body_.setPosition(this.x - this.facing * 8, this.y + 14);
  }

  begin(): void {
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false);
    this.next();
  }

  private next(): void {
    this.open = this.charging = false;
    this.beam.setVisible(false);
    if (this.phase_ === 1) this.hunt();
    else if (this.phase_ === 2) this.peek();
    else this.loom();
  }

  /** Mueve la cabeza entre dos profundidades. */
  private glide(to: number, ms: number, then: () => void, animation = 'breaker/idle'): void {
    const from = this.depth_;
    this.perform(() => {
      const k = Math.min(1, 1 - this.time / ms);
      this.sink(from + (to - from) * k);
      if (this.time <= 0) then();
    }, ms, animation);
  }

  // ------------------------------------------------------ 1: bajo el suelo

  private hunt(): void {
    this.sink(1);
    this.perform(() => {
      const { player, room, fx } = this.game;
      const goal = Math.min(room.widthPx - 5 * TILE, Math.max(5 * TILE, player.x));
      this.x += Math.max(-4.4, Math.min(4.4, goal - this.x));
      if (Math.random() < 0.25) fx.puff(this.x + (Math.random() - 0.5) * 50, this.floor - 4, 0.9);
      if (this.time > 0) return;
      audio.sfx('warn');
      fx.shake(5, 480);
      this.perform(() => {
        if (Math.random() < 0.5) fx.puff(this.x + (Math.random() - 0.5) * 70, this.floor - 4, 1.4);
        if (this.time <= 0) this.erupt();
      }, 560);
    }, 1500);
  }

  private erupt(): void {
    const { combat, fx } = this.game;
    audio.sfx('boom');
    fx.shake(9, 260);
    this.face(this.towardsPlayer());
    combat.hazards.strike({ x: this.x - 42, y: this.floor - 116, w: 84, h: 116 }, this.x);
    for (const side of [-1, 1] as const) combat.hazards.wave(this.x + side * 48, this.floor, side);
    this.glide(0, 170, () => {
      this.open = true;
      this.perform(() => {
        if (this.time > 0) return;
        this.open = false;
        this.glide(1, 420, () => this.next());
      }, 2100, 'breaker/idle');
    }, 'breaker/roar');
  }

  // ------------------------------------------------------- 2: el cañón

  private peek(): void {
    const { player, room } = this.game;
    this.sink(1);
    this.x = (player.x < room.widthPx / 2 ? SIDES[1] : SIDES[0]) * TILE;
    this.face(player.x - this.x);
    audio.sfx('warn');
    this.glide(0, 480, () => {
      this.charging = true;
      this.perform(() => {
        if (Math.random() < 0.2) this.game.fx.spark(this.x + this.facing * 30, this.y - 56);
        if (this.time <= 0) this.blast();
      }, CHARGE_MS, 'breaker/charge');
    });
  }

  private blast(): void {
    this.charging = false;
    audio.sfx('missile');
    this.game.fx.shake(8, 420);
    const from = this.x + this.facing * 40;
    const width = this.facing > 0 ? this.game.room.widthPx - from : from;
    this.beam.setPosition(this.facing > 0 ? from : 0, this.floor).setDisplaySize(width, BEAM_PX).setVisible(true).setAlpha(0.85);
    this.perform(() => {
      this.beam.setAlpha(0.6 + Math.random() * 0.4);
      this.game.combat.hazards.strike({ x: this.beam.x, y: this.floor - BEAM_PX, w: width, h: BEAM_PX }, this.x);
      if (this.time > 0) return;
      this.beam.setVisible(false);
      this.glide(1, 520, () => this.next());
    }, 430, 'breaker/roar');
  }

  /** Un Disparo cargado en la boca lo deja abierto. */
  private choke(): void {
    this.charging = false;
    this.open = true;
    this.game.fx.boom(this.x + this.facing * 34, this.y - 56, 1.8);
    this.game.fx.shake(7, 240);
    audio.sfx('boom');
    this.perform(() => {
      if (this.time > 0) return;
      this.open = false;
      this.rage();
    }, CHOKED_MS, 'breaker/lost');
  }

  /** Se saca el golpe de encima con un ataque a toda la arena, y recién después vuelve bajo el suelo. */
  private rage(): void {
    audio.sfx('warn');
    this.flash(160);
    this.game.fx.shake(6, FURY.warnMs);
    // Con la boca cerrada: abierta se confundiría con el rayo, que es cuando sí se le puede acertar.
    this.perform(() => this.time <= 0 && this.fury(), FURY.warnMs, 'breaker/idle');
  }

  private fury(): void {
    const { combat, fx, player, room } = this.game;
    let waves = 0;
    let rocks = 0;
    audio.sfx('boom');
    this.perform(() => {
      const spent = FURY.ms - this.time;
      if (waves < FURY.waves && spent >= waves * FURY.waveMs) {
        waves++;
        fx.shake(8, 220);
        combat.hazards.wave(this.x + this.facing * 52, this.floor, this.facing);
      }
      if (rocks < FURY.rocks && spent >= rocks * FURY.rockMs) {
        // La primera va a donde está Rook; las demás, a un lado y al otro, dejando lugar entre marca y marca.
        const side = (rocks % 2 ? 1 : -1) * Math.ceil(rocks / 2);
        const goal = player.x + side * FURY.spreadPx;
        combat.hazards.missile(this.x, this.y - 100, Math.min(room.widthPx - 2 * TILE, Math.max(2 * TILE, goal)));
        rocks++;
      }
      if (this.time <= 0) this.glide(1, 460, () => this.next());
    }, FURY.ms, 'breaker/roar');
  }

  // --------------------------------------------------------- 3: la orden

  private loom(): void {
    this.x = 19.5 * TILE;
    this.sink(1);
    this.setDepth(DEPTH.enemy - 1);
    this.glide(0.12, 700, () => this.strikeLoop(), 'breaker/roar');
  }

  private strikeLoop(): void {
    this.fired = 0;
    this.perform((dt) => {
      const { recall, player, combat } = this.game;
      this.face(player.x - this.x);
      this.winded = Math.max(0, this.winded - dt);
      if (this.winded) return;
      this.open = recall.active;
      this.loop(recall.active ? 'breaker/lost' : 'breaker/roar');
      // Mientras ve el pasado, no sabe a quién apuntar.
      if (recall.active) {
        this.time = Math.max(this.time, 900);
        return;
      }
      if (this.time > 0) return;
      this.fired++;
      this.time = 1250;
      if (this.fired % 3 === 0) {
        if (lacking('recall')) this.tire();
        return combat.hazards.missile(this.x, this.y - 100, player.x);
      }
      audio.sfx('shoot');
      const angle = Math.atan2(player.y - 18 - (this.y - 56), player.x - this.x);
      for (const turn of [-0.22, 0, 0.22]) combat.hazards.spit(this.x + this.facing * 30, this.y - 56, Math.cos(angle + turn) * 190, Math.sin(angle + turn) * 190, true);
    }, 1200, 'breaker/roar');
  }

  /** Boss rush sin el Recuerdo: el misil lo deja sin aire, y ahí se le entra. */
  private tire(): void {
    this.winded = this.time = WINDED_MS;
    this.open = true;
    this.loop('breaker/lost');
  }

  // --------------------------------------------------------------- golpes

  override shock(): void {
    this.flash(120);
  }

  override hitbox(): Rect {
    return this.depth_ > 0.7 ? { x: this.x, y: this.floor + 400, w: 1, h: 1 } : super.hitbox();
  }

  override takeHit(hit: Hit): HitResult {
    const opened = this.charging && hit.charged === true;
    // Boss rush sin el Disparo cargado: mientras junta el rayo, cualquier golpe le entra a medias.
    const soft = this.charging && !opened && lacking('charge');
    if (!this.open && !opened && !soft) return 'blocked';
    const least = (HP / PHASES) * (PHASES - this.phase_);
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage * (soft ? SOFT : 1), this.hp - least) });
    if (this.hp > least || !least) {
      if (opened) this.choke();
      return result;
    }
    this.phase_++;
    this.open = this.charging = false;
    this.game.combat.hazards.clear();
    this.game.fx.boom(this.x, this.y - 50, 2.4);
    this.game.fx.shake(10, 500);
    audio.sfx('boom');
    this.glide(1, 600, () => {
      this.onPhase?.(this.phase_);
      this.perform(() => this.time <= 0 && this.next(), 900);
    }, 'breaker/lost');
    return result;
  }
}
