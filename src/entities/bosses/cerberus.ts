/**
 * Cancerbero-1, el primero de su modelo. Tres cabezas y un turno que no terminó: una mira lo que se mueve, otra la luz y otra oye.
 * En seco hay que golpear cuando ninguna está atenta. Después se rompe una cañería, y resulta que nadie le enseñó a nadar.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { Wave } from '../../systems/sirens';
import { approach } from '../actor';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = [142, 230] as const;
/** Qué despierta a cada cabeza, y cuánto tarda en olvidarlo. */
const SENSE = { movePx: 70, forgetMs: 1300, guard: [1, 0.62, 0.3, 0] } as const;
const HEADS = [{ x: 34, y: 60 }, { x: 44, y: 78 }, { x: 18, y: 96 }] as const;
/** Contra la pared no hay pelea: si arrinconó a alguien, da unos pasos atrás. */
const YIELD = { edgePx: 7 * TILE, nearPx: 130, speed: 92, ms: 950 } as const;
const PROWL = { speed: 52, ms: 1300, calmMs: 1700, nearPx: 90 } as const;
const POUNCE = { warnMs: 520, vx: 300, vy: -330, ms: 780, restMs: 560 } as const;
const BEAM = { warnMs: 700, ms: 620, reachPx: 330, halfPx: 11 } as const;
const BARK = { warnMs: 560, reach: 190, push: 340, px: 96, restMs: 420 } as const;
/** Inundado: patalea a media agua. */
const FLOAT = { y: 11.6 * TILE, speed: 46, ms: 1500, under: 1.5, over: 0.4 } as const;
const SNAP = { warnMs: 480, ms: 360, px: 70, drop: 190 } as const;

type Sense = 0 | 1 | 2;

export class Cerberus extends Boss {
  readonly title = 'boss.cerberus';
  get rounds(): readonly [number, number] {
    return [this.phase, 2];
  }
  private readonly heads: Phaser.GameObjects.Image[];
  private readonly alert = [0, 0, 0];
  private waves: Wave[] = [];
  private readonly rings: Phaser.GameObjects.Graphics;
  private bark = false;
  private turn = 0;

  constructor(game: GameScene, x: number, private readonly floor: number, readonly phase: 0 | 1) {
    super(game, x, floor, 'hound/idle/0', { w: 104, h: 62, feet: 114 }, HP[phase]);
    this.loop('hound/idle');
    this.heads = HEADS.map((_, k) => game.add.image(x, floor, ATLAS, `hound/head${k}/look/0`).setDepth(DEPTH.enemy + (k === 2 ? -0.1 : 0.1)));
    this.rings = game.add.graphics().setDepth(DEPTH.front);
    const place = (): void => this.mount();
    game.events.on('postupdate', place);
    this.once('destroy', () => {
      game.events.off('postupdate', place);
      this.heads.forEach((head) => head.destroy());
      this.rings.destroy();
    });
  }

  begin(): void {
    if (this.phase) this.paddle();
    else this.prowl();
  }

  /** Las cabezas van por su lado, pero no se despegan. */
  private mount(): void {
    if (!this.active) return;
    const { now } = this.game.time;
    const nod = this.anims.currentAnim?.key === 'hound/crouch' ? 8 : 0;
    this.heads.forEach((head, k) => {
      const spot = HEADS[k] ?? HEADS[0];
      const awake = (this.alert[k] ?? 0) > 0;
      head.setPosition(this.x + this.facing * (spot.x + Math.sin(now / 700 + k * 2) * 1.5), this.y - spot.y + nod + Math.sin(now / 480 + k * 1.7) * 2);
      head.setFlipX(this.facing < 0).setAngle(awake ? 0 : Math.sin(now / 900 + k * 2) * 7).setAlpha(this.alpha);
      head.setFrame(`hound/head${k}/${this.bark ? 'bark' : awake ? 'alert' : 'look'}/0`);
      if (this.isTinted) head.setTint(this.tintTopLeft).setTintMode(this.tintMode);
      else head.clearTint();
    });
  }

  override tick(dt: number): void {
    super.tick(dt);
    this.rings.clear();
    if (!this.active || this.hp <= 0) return;
    this.waves = this.waves.filter((wave) => wave.tick(dt, this.rings));
    if (this.game.player.frozen) return;
    this.sense(dt);
  }

  private sense(dt: number): void {
    const { player, lamp, combat, noise } = this.game;
    const { velocity } = player.body;
    const seen = [Math.hypot(velocity.x, velocity.y) > SENSE.movePx, lamp.shining || combat.shots.tracers.length > 0, noise.calm <= 0 || player.wrench.busy];
    seen.forEach((now, k) => (this.alert[k] = now ? SENSE.forgetMs : Math.max(0, (this.alert[k] ?? 0) - dt)));
  }

  private get awake(): Sense[] {
    return ([0, 1, 2] as const).filter((k) => (this.alert[k] ?? 0) > 0);
  }

  // ------------------------------------------------------------- en seco

  private prowl(): void {
    this.bark = false;
    this.setAngle(0);
    const calm = !this.awake.length;
    this.perform(() => {
      const { player } = this.game;
      const dx = player.x - this.x;
      // Si nada le llama la atención, camina hacia donde estaba mirando.
      if (this.awake.length) this.face(dx);
      else if (this.body.blocked.left || this.body.blocked.right) this.face(-this.facing);
      this.body.setVelocityX(Math.abs(dx) > PROWL.nearPx || !this.awake.length ? this.facing * PROWL.speed : 0);
      this.loop(Math.abs(this.body.velocity.x) > 5 ? 'hound/walk' : 'hound/idle');
      if (this.time > 0) return;
      const { awake } = this;
      const pick = awake[this.turn++ % Math.max(1, awake.length)];
      if (pick === undefined) return this.prowl();
      this.body.setVelocityX(0);
      this.face(dx);
      if (pick === 0) return this.pounce();
      if (pick === 1) return this.beam();
      this.howl();
    }, calm ? PROWL.calmMs : PROWL.ms);
  }

  /** Después de cada ataque vuelve a caminar, o deja salir a quien quedó contra la pared. */
  private settle(): void {
    const { player, room } = this.game;
    const cornered = Math.min(player.x, room.widthPx - player.x) < YIELD.edgePx && Math.abs(player.x - this.x) < YIELD.nearPx;
    if (!cornered) return this.prowl();
    const away = Math.sign(this.x - player.x) || -this.facing;
    this.face(-away);
    this.perform(() => {
      this.body.setVelocityX(away * YIELD.speed);
      if (this.time <= 0) this.prowl();
    }, YIELD.ms, 'hound/walk');
  }

  private pounce(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocity(Math.sign(dx) * Math.min(POUNCE.vx, Math.abs(dx) * 1.5 + 60), POUNCE.vy);
      audio.sfx('dash');
      this.perform(() => {
        if (this.time > 0 && !(this.body.blocked.down && this.time < POUNCE.ms - 120)) return;
        this.body.setVelocityX(0);
        this.game.fx.shake(6, 200);
        this.game.fx.puff(this.x + this.facing * 50, this.floor - 4, 1.4);
        audio.sfx('quake');
        this.perform(() => this.time <= 0 && this.settle(), POUNCE.restMs, 'hound/crouch');
      }, POUNCE.ms, 'hound/leap');
    }, POUNCE.warnMs, 'hound/crouch');
  }

  /** La del medio encandila: una franja de luz a la altura de donde se vio la última. */
  private beam(): void {
    audio.sfx('warn');
    const y = Math.max(this.floor - 96, Math.min(this.floor - 18, this.game.player.y - 20));
    this.perform(() => {
      const [x, side] = [this.x + this.facing * 60, this.facing];
      this.rings.lineStyle(1, 0xffe07a, 0.5 + 0.4 * Math.sin(this.time / 40)).lineBetween(x, y, x + side * BEAM.reachPx, y);
      if (this.time > 0) return;
      audio.sfx('burst');
      this.game.gloom?.flash(x + side * 90, y, 200, 420);
      this.perform(() => {
        const k = Math.max(0, this.time / BEAM.ms);
        for (const [size, color, alpha] of [[1.5, 0xffc060, 0.35], [1, 0xfff0b0, 0.8], [0.45, 0xffffff, 1]] as const) this.rings.fillStyle(color, alpha).fillRect(side > 0 ? x : x - BEAM.reachPx, y - BEAM.halfPx * size * k, BEAM.reachPx, BEAM.halfPx * 2 * size * k);
        if (k > 0.3) this.game.combat.hazards.strike({ x: side > 0 ? x : x - BEAM.reachPx, y: y - BEAM.halfPx, w: BEAM.reachPx, h: BEAM.halfPx * 2 }, this.x);
        if (this.time <= 0) this.settle();
      }, BEAM.ms, 'hound/idle');
    }, BEAM.warnMs, 'hound/idle');
  }

  /** La que oye, contesta. */
  private howl(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      this.bark = true;
      audio.sfx('roar');
      this.game.fx.shake(5, 300);
      if (this.phase) this.waves.push(new Wave(this.game, this.x + this.facing * 60, this.y - 70, BARK.reach + 60, BARK.push, 1));
      else {
        const [x, y] = [this.x + this.facing * 60, this.y - 60];
        const ring = this.game.add.circle(x, y, 16).setStrokeStyle(3, 0x7ac8ff).setDepth(DEPTH.fx);
        this.game.tweens.add({ targets: ring, radius: BARK.px, alpha: 0.2, duration: 300, onComplete: () => ring.destroy() });
        this.game.time.delayedCall(140, () => {
          if (this.active) this.game.combat.hazards.strike({ x: x - BARK.px, y: y - BARK.px * 0.7, w: BARK.px * 2, h: BARK.px * 1.5 }, this.x, { element: 'noise', might: 1 });
        });
      }
      this.perform(() => {
        if (this.time > 0) return;
        this.bark = false;
        if (this.phase) this.paddle();
        else this.settle();
      }, BARK.restMs, this.phase ? 'hound/paddle' : 'hound/idle');
    }, BARK.warnMs, this.phase ? 'hound/paddle' : 'hound/crouch');
  }

  // ----------------------------------------------------------- inundado

  private paddle(): void {
    this.bark = false;
    this.body.setAllowGravity(false);
    this.perform((dt) => {
      const { player, time } = this.game;
      const dx = player.x - this.x;
      if (Math.abs(dx) > 30) this.face(dx);
      const step = (200 * dt) / 1000;
      this.body.setVelocity(approach(this.body.velocity.x, Math.sign(dx) * FLOAT.speed, step), approach(this.body.velocity.y, (FLOAT.y + Math.sin(time.now / 420) * 14 - this.y) * 1.8, step * 2));
      this.setAngle(Math.sin(time.now / 380) * 5);
      if (this.time > 0) return;
      const under = Math.abs(dx) < 90 && player.y > this.y + 10;
      if (this.turn++ % 2 === 0 || !under) return this.howl();
      this.snap();
    }, FLOAT.ms, 'hound/paddle');
  }

  /** Se deja caer sobre lo que tenga debajo. */
  private snap(): void {
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocity(0, -20);
      if (this.time > 0) return;
      this.bark = true;
      this.perform(() => {
        this.body.setVelocity(0, SNAP.drop);
        this.game.combat.hazards.strike({ x: this.x - SNAP.px, y: this.y - 34, w: SNAP.px * 2, h: 46 }, this.x);
        if (this.time <= 0) this.paddle();
      }, SNAP.ms, 'hound/leap');
    }, SNAP.warnMs, 'hound/crouch');
  }

  /** En seco, cada cabeza atenta cubre una parte. En el agua, el lomo es de hierro y la panza no. */
  override takeHit(hit: Hit): HitResult {
    if (this.phase) {
      const { player } = this.game;
      const under = player.y - 20 > this.y - 30;
      return super.takeHit({ ...hit, damage: hit.damage * (under ? FLOAT.under : FLOAT.over) });
    }
    const guard = SENSE.guard[this.awake.length] ?? 0;
    if (!guard) {
      audio.sfx('clank');
      return 'blocked';
    }
    return super.takeHit({ ...hit, damage: hit.damage * guard * 1.35 });
  }
}
