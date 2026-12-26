/**
 * Los cuatro compradores. Pelean juntos contra Rook hasta que el tiro de uno le da a otro:
 * a la segunda, el herido cambia de enemigo. Cuatro barras chicas y una grande que las suma.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { GRAVITY } from '../../config/physics';
import { ATLAS } from '../../core/assets';
import { overlaps, type Rect } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { approach } from '../actor';
import { Boss } from '../boss';
import { Enemy, type Hit, type HitResult } from '../enemy';

export type BuyerId = 'ostrich' | 'gorilla' | 'toucan' | 'crab';

const HP = 208;
const TURN = { everyMs: 980, angryMs: 720 } as const;
/** Lo que duele el tiro de otro comprador, cuántos hacen falta para enojarse y cuánto dura el enojo. */
const QUARREL = { damage: 9, enough: 2, ms: 8500 } as const;
const BOX: Record<BuyerId, { w: number; h: number; feet: number }> = {
  ostrich: { w: 34, h: 76, feet: 115 }, gorilla: { w: 62, h: 74, feet: 98 }, toucan: { w: 34, h: 56, feet: 87 }, crab: { w: 62, h: 46, feet: 79 },
};
const SPEED: Record<BuyerId, number> = { ostrich: 74, gorilla: 46, toucan: 58, crab: 66 };
/** A qué distancia le gusta estar de quien pelea. */
const KEEP: Record<BuyerId, number> = { ostrich: 190, gorilla: 44, toucan: 150, crab: 110 };
const WARN: Record<BuyerId, number> = { ostrich: 620, gorilla: 620, toucan: 860, crab: 560 };
const GRAIN = { seconds: 0.95, radius: 30 } as const;
const PUNCH = { reachPx: 74, wavePx: 46 } as const;
const RAY = { halfPx: 6, ms: 260, farPx: 640 } as const;
const BUBBLE = { speed: 180, radius: 12, gapMs: 260, count: 2 } as const;

/** Alguien o algo a quien apuntar. */
interface Mark {
  readonly x: number;
  readonly y: number;
}

export class Buyer extends Enemy {
  override readonly scripted = true;
  /** Contra quién pelea: Rook, o quien le tiró dos veces. */
  rival?: Buyer | undefined;
  private anger = 0;
  private readonly stings = new Map<Buyer, number>();
  private mode: 'walk' | 'warn' | 'act' | 'down' = 'walk';
  private clock = 0;
  private aim = 0;
  private readonly art: Phaser.GameObjects.Graphics;
  readonly most: number;

  constructor(game: GameScene, readonly id: BuyerId, x: number, floor: number, hp: number, private readonly party: Buyers) {
    super(game, x, floor, `${id}/idle/0`, BOX[id], hp);
    this.most = hp;
    this.touchDamage = 0;
    if (id === 'crab') this.element = 'water';
    this.art = game.add.graphics().setDepth(DEPTH.fx);
    this.once('destroy', () => this.art.destroy());
    this.loop(`${id}/idle`);
  }

  get down(): boolean {
    return this.mode === 'down';
  }

  get ready(): boolean {
    return this.mode === 'walk' && this.stunned <= 0;
  }

  private get mark(): Mark {
    const foe = this.rival && !this.rival.down ? this.rival : undefined;
    return foe ? { x: foe.x, y: foe.middle.y } : { x: this.game.player.x, y: this.game.player.y - 18 };
  }

  /** Le toca: avisa y ataca. */
  strikeNow(): void {
    this.mode = 'warn';
    this.clock = WARN[this.id];
    this.face(this.mark.x - this.x);
    this.loop(`${this.id}/warn`);
    audio.sfx(this.id === 'toucan' ? 'glint' : 'grip');
  }

  /** Le dio el tiro de otro. */
  sting(from: Buyer): void {
    if (this.down || from === this) return;
    const count = (this.stings.get(from) ?? 0) + 1;
    this.stings.set(from, count);
    this.flash();
    this.game.fx.boom(this.x, this.middle.y, 0.8);
    this.party.hurt(this, QUARREL.damage);
    if (this.down || count < QUARREL.enough) return;
    this.stings.clear();
    this.rival = from;
    this.anger = QUARREL.ms;
    this.party.quarrel(this, from);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.down) return 'ignored';
    this.lastHit = hit.kind;
    this.flash();
    this.party.hurt(this, hit.damage);
    if (!this.down && hit.heavy && this.mode === 'walk') this.body.setVelocityX(Math.sign(this.x - hit.x) * 150);
    return 'hurt';
  }

  fall(): void {
    this.mode = 'down';
    this.art.clear();
    this.body.setVelocityX(0);
    this.loop(`${this.id}/hurt`);
    this.setAlpha(0.8);
    audio.sfx('kill');
    // Queda en el suelo, no desaparece: la escena siguiente es con los cuatro.
    this.game.combat.retire(this);
  }

  protected act(): void {
    // Lo mueve `tick`: no se duerme aunque Rook esté lejos.
  }

  override tick(dt: number): void {
    if (this.game.player.frozen || this.down) return void this.body.setVelocityX(0);
    this.clock -= dt;
    this.anger -= dt;
    this.stunned -= dt;
    if (this.rival && (this.anger <= 0 || this.rival.down)) this.rival = undefined;
    const { mark } = this;
    if (this.mode === 'warn') {
      this.body.setVelocityX(0);
      if (this.id === 'toucan') this.sight(mark);
      if (this.clock > 0) return;
      this.mode = 'act';
      this.clock = 460;
      this.loop(`${this.id}/shoot`);
      return this.attack(mark);
    }
    if (this.mode === 'act') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.art.clear();
      this.mode = 'walk';
      return;
    }
    const dx = mark.x - this.x;
    this.face(dx);
    const off = Math.abs(dx) - KEEP[this.id];
    const crowd = this.party.crowding(this);
    const goal = Math.abs(off) > 18 ? Math.sign(off) * this.facing * SPEED[this.id] : crowd * 40;
    const edge = (this.x < 3 * TILE && goal < 0) || (this.x > 37 * TILE && goal > 0);
    this.body.setVelocityX(approach(this.body.velocity.x, edge ? 0 : goal, dt * 0.6));
    this.loop(Math.abs(this.body.velocity.x) > 14 ? `${this.id}/walk` : `${this.id}/idle`);
  }

  // ---------------------------------------------------------- ataques

  private attack(mark: Mark): void {
    if (this.id === 'ostrich') return this.mortar(mark);
    if (this.id === 'gorilla') return this.punch();
    if (this.id === 'toucan') return this.ray();
    for (let i = 0; i < BUBBLE.count; i++) this.game.time.delayedCall(i * BUBBLE.gapMs, () => this.active && !this.down && this.bubble());
  }

  /** Hiere a Rook y a cualquier otro comprador que esté en el medio. */
  private hurtAll(box: Rect, struck: Set<unknown>): boolean {
    const { hazards } = this.game.combat;
    let hit = hazards.strike(box, this.x, { element: this.element, might: 1 });
    for (const buyer of this.party.buyers) {
      if (buyer === this || buyer.down || struck.has(buyer) || !overlaps(box, buyer.hitbox())) continue;
      struck.add(buyer);
      buyer.sting(this);
      hit = true;
    }
    return hit;
  }

  /** Espiga: una bala de grano en arco. */
  private mortar(mark: Mark): void {
    const { game } = this;
    const [x, y] = [this.x + this.facing * 38, this.y - 66];
    const floor = game.room.supportBelow(mark.x, mark.y - 10);
    const sprite = game.add.sprite(x, y, ATLAS, 'fx/grain/0').setDepth(DEPTH.fx);
    const shadow = game.add.image(mark.x, floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setTint(0xffd07a);
    let [vx, vy] = [(mark.x - x) / GRAIN.seconds, (floor - y) / GRAIN.seconds - (GRAVITY * GRAIN.seconds) / 2];
    audio.sfx('boom');
    game.combat.hazards.list.push({ sprite, extra: shadow, heavy: true, tick: (dt) => {
      const s = dt / 1000;
      vy += GRAVITY * s;
      sprite.x += vx * s;
      sprite.y += vy * s;
      if (sprite.y < floor - 6) return true;
      vx = 0;
      game.fx.boom(sprite.x, sprite.y, 1.3);
      game.fx.shake(4, 130);
      audio.sfx('rubble');
      this.hurtAll(around(sprite.x, sprite.y - 6, GRAIN.radius), new Set());
      return false;
    } });
  }

  /** Veleta: dos puños al suelo. */
  private punch(): void {
    const { game } = this;
    game.fx.shake(6, 200);
    audio.sfx('quake');
    this.hurtAll({ x: this.x - PUNCH.reachPx, y: this.y - 50, w: PUNCH.reachPx * 2, h: 50 }, new Set());
    for (const side of [-1, 1] as const) game.combat.hazards.wave(this.x + side * PUNCH.wavePx, this.y, side);
  }

  /** Alto Vitral: la línea se ve antes que el rayo. */
  private sight(mark: Mark): void {
    const [x, y] = [this.x + this.facing * 26, this.y - 72];
    if (this.clock > 260) this.aim = Math.atan2(mark.y - y, mark.x - x);
    const blink = Math.floor(this.game.time.now / 70) % 2;
    this.art.clear().lineStyle(1, 0x8ae4f0, 0.4 + blink * 0.4).lineBetween(x, y, x + Math.cos(this.aim) * RAY.farPx, y + Math.sin(this.aim) * RAY.farPx);
  }

  private ray(): void {
    const { game } = this;
    const [x, y] = [this.x + this.facing * 26, this.y - 72];
    const struck = new Set<unknown>();
    this.art.clear();
    for (const [width, color] of [[12, 0xf0a8c8], [6, 0x8ae4f0], [2, 0xffffff]] as const) this.art.lineStyle(width, color, width > 8 ? 0.5 : 1).lineBetween(x, y, x + Math.cos(this.aim) * RAY.farPx, y + Math.sin(this.aim) * RAY.farPx);
    for (let far = 20; far < RAY.farPx; far += 14) this.hurtAll(around(x + Math.cos(this.aim) * far, y + Math.sin(this.aim) * far, RAY.halfPx), struck);
    audio.sfx('zap');
    game.time.delayedCall(RAY.ms, () => this.art.active && this.art.clear());
  }

  /** Puerto Salvia: burbujas de presión, a la altura del pecho. */
  private bubble(): void {
    const { game } = this;
    const way = this.facing;
    const sprite = game.add.sprite(this.x + way * 46, this.y - 34, ATLAS, 'fx/bubble/0').setDepth(DEPTH.fx);
    let far = 0;
    audio.sfx('bubble');
    game.combat.hazards.list.push({ sprite, light: true, tick: (dt) => {
      const step = (BUBBLE.speed * dt) / 1000;
      far += step;
      sprite.x += way * step;
      sprite.y += Math.sin(far / 22) * 0.6;
      if (!this.hurtAll(around(sprite.x, sprite.y, BUBBLE.radius), new Set()) && far < 560 && !game.room.isSolid(sprite.x, sprite.y)) return true;
      game.fx.puff(sprite.x, sprite.y, 1);
      return false;
    } });
  }
}

/** Quien lleva la cuenta: reparte los turnos y suma la vida. No se ve ni se le puede pegar. */
export class Buyers extends Boss {
  readonly title = 'boss.buyers';
  readonly buyers: Buyer[];
  /** La primera vez que dos se pelean entre ellos. */
  onQuarrel?: (who: Buyer, from: Buyer) => void;
  private turn = 0;

  constructor(game: GameScene, floor: number, spots: Record<BuyerId, number>) {
    super(game, 20 * TILE, -80, 'fx/dot/0', { w: 2, h: 2, feet: 2 }, HP);
    this.setVisible(false);
    this.body.setAllowGravity(false);
    this.touchDamage = 0;
    const share = this.maxHp / 4;
    this.buyers = (Object.keys(spots) as BuyerId[]).map((id) => {
      const buyer = new Buyer(game, id, spots[id] * TILE, floor, share, this);
      game.combat.add(buyer);
      game.collide(buyer);
      buyer.face(20 - spots[id]);
      return buyer;
    });
  }

  begin(): void {
    this.perform(() => {
      if (this.time > 0) return;
      const ready = this.buyers.filter((buyer) => !buyer.down && buyer.ready);
      const next = ready[this.turn++ % Math.max(1, ready.length)];
      next?.strikeNow();
      this.time = this.buyers.filter((buyer) => !buyer.down).length > 2 ? TURN.everyMs : TURN.angryMs;
    }, 700);
  }

  /** Descuenta de uno, y de la suma. */
  hurt(buyer: Buyer, damage: number): void {
    const taken = Math.min(buyer.hp, damage);
    buyer.hp -= taken;
    super.takeHit({ damage: taken, x: buyer.x, y: buyer.y, kind: 'shot' });
    if (buyer.hp <= 0) buyer.fall();
  }

  quarrel(who: Buyer, from: Buyer): void {
    audio.sfx('warn');
    this.onQuarrel?.(who, from);
    // El que tiró contesta: ya son dos menos contra Rook.
    if (!from.rival) from.rival = who;
  }

  /** Para que no se amontonen: hacia dónde correrse, de -1 a 1. */
  crowding(buyer: Buyer): number {
    const near = this.buyers.find((other) => other !== buyer && !other.down && Math.abs(other.x - buyer.x) < 46);
    return near ? Math.sign(buyer.x - near.x) || 1 : 0;
  }

  override takeHit(): HitResult {
    return 'ignored';
  }
}
