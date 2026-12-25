/** Enemigos de la represa: una anguila que electrifica, una medusa con aire de más, una tortuga con volante y un traje vacío. */
import { audio } from '../../audio/engine';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { Enemy, type Hit, type HitResult } from '../enemy';

const ZAP = { nearPx: 96, warnMs: 560, ms: 620, restMs: 1700, speed: 70, reachPx: 62 } as const;

/** Anguila de cobre: nada de lado a lado y electrifica el agua a su alrededor. Fuera del agua no alcanza. */
export class Eel extends Enemy {
  override readonly aquatic: boolean = true;
  private mode: 'swim' | 'warn' | 'zap' = 'swim';
  private time: number = ZAP.restMs;
  private readonly home: number;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'eel/swim/0', { w: 48, h: 14, feet: 24 }, 5);
    this.home = x;
    this.body.setAllowGravity(false);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player, water, fx, combat } = this.game;
    const basin = water?.at(this.x, this.y) ?? water?.basins.find((item) => item.covers(this.x));
    if (basin) this.body.setVelocityY((Math.min(basin.surface + 22, this.game.room.heightPx) - this.y) * 2.4);
    if (this.mode === 'swim') {
      this.loop('eel/swim');
      const ahead = this.x + this.facing * 34;
      if (this.body.blocked.left || this.body.blocked.right || !basin?.covers(ahead) || Math.abs(this.x - this.home) > 150) this.face(Math.abs(this.x - this.home) > 150 ? this.home - this.x : -this.facing);
      this.body.setVelocityX(this.facing * ZAP.speed);
      const near = Math.abs(player.x - this.x) < ZAP.nearPx && Math.abs(player.y - this.y) < 60;
      if (near && this.time <= 0) this.set('warn', ZAP.warnMs);
      return;
    }
    this.body.setVelocityX(0);
    if (this.mode === 'warn') {
      this.setTint(Math.floor(this.time / 60) % 2 ? 0xbffbff : 0xffffff);
      if (this.time > 0) return;
      this.clearTint();
      audio.sfx('spark');
      this.set('zap', ZAP.ms);
      return;
    }
    this.loop('eel/zap');
    if (Math.random() < 0.5) fx.spark(this.x + (Math.random() - 0.5) * ZAP.reachPx * 2, (basin?.surface ?? this.y) + Math.random() * 18);
    // Solo alcanza a quien está en el agua.
    if (player.wade.medium === 'water') combat.hazards.strike({ x: this.x - ZAP.reachPx, y: this.y - 34, w: ZAP.reachPx * 2, h: 60 }, this.x);
    if (this.time <= 0) this.set('swim', ZAP.restMs);
  }

  private set(mode: Eel['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    if (mode === 'warn') audio.sfx('warn');
  }
}

const SWELL = { nearPx: 58, warnMs: 700, radiusPx: 44, lift: -430 } as const;

/** Medusa de presión: se hincha y estalla en burbujas que lanzan a Rook hacia arriba. */
export class Jelly extends Enemy {
  override readonly aquatic: boolean = true;
  private clock = Math.random() * 2000;
  private swell = 0;
  private readonly home: { x: number; y: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'jelly/idle/0', { w: 24, h: 24, feet: 34 }, 3);
    this.body.setAllowGravity(false);
    this.home = { x, y };
  }

  protected act(dt: number): void {
    this.clock += dt;
    const { player } = this.game;
    if (this.swell > 0) {
      this.swell -= dt;
      this.body.setVelocity(0, -10);
      this.loop('jelly/swell');
      if (this.swell <= 0) this.burst();
      return;
    }
    this.loop('jelly/idle');
    this.body.setVelocity((this.home.x + Math.sin(this.clock / 1300) * 20 - this.x) * 1.4, (this.home.y + Math.sin(this.clock / 700) * 12 - this.y) * 2);
    if (Math.hypot(player.x - this.x, player.y - 18 - this.y) > SWELL.nearPx) return;
    this.swell = SWELL.warnMs;
    audio.sfx('warn');
  }

  /** Hiere a quien está pegado; a quien está encima lo sube. */
  private burst(): void {
    const { player, combat, fx } = this.game;
    audio.sfx('bubble');
    audio.sfx('splash');
    for (let i = 0; i < 8; i++) fx.puff(this.x + Math.cos(i * 0.8) * 26, this.y - 16 + Math.sin(i * 0.8) * 22, 0.9);
    const dx = Math.abs(player.x - this.x);
    const above = player.y < this.y - 6;
    if (above && dx < SWELL.radiusPx && this.y - player.y < 70) player.leap(-SWELL.lift);
    else combat.hazards.strike(around(this.x, this.y - 16, SWELL.radiusPx * 0.7), this.x);
    this.lastHit = 'melee';
    this.die();
  }

  override takeHit(hit: Hit): HitResult {
    // Pisarla en picada la hace estallar bajo los pies: así se usa de trampolín.
    if (hit.kind === 'dive' && this.swell <= 0) {
      this.swell = 1;
      return 'hurt';
    }
    return super.takeHit(hit);
  }
}

const SPIN = { nearPx: 190, warnMs: 480, ms: 1500, speed: 215, restMs: 900, flippedMs: 2600 } as const;

/** Tortuga válvula: gira dentro del caparazón. Boca arriba, no se levanta por un rato. */
export class ValveTurtle extends Enemy {
  override readonly aquatic: boolean = true;
  private mode: 'walk' | 'warn' | 'spin' | 'rest' | 'flipped' = 'walk';
  private time = 900;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'turtle/idle/0', { w: 38, h: 26, feet: 43 }, 12);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player, combat, fx } = this.game;
    if (this.mode === 'flipped') {
      this.loop('turtle/flipped');
      if (this.grounded) this.body.setVelocityX(0);
      if (this.time <= 0) this.set('walk', 700);
      return;
    }
    if (this.mode === 'walk') {
      this.loop('turtle/run');
      if (!this.canStep()) this.face(-this.facing);
      this.body.setVelocityX(this.facing * 30);
      if (this.time > 0 || Math.abs(player.x - this.x) > SPIN.nearPx || Math.abs(player.y - this.y) > 50) return;
      this.face(this.towardsPlayer());
      this.set('warn', SPIN.warnMs);
    } else if (this.mode === 'warn') {
      this.body.setVelocityX(0);
      this.setX(this.x + (Math.floor(this.time / 40) % 2 ? 1 : -1));
      if (this.time <= 0) this.set('spin', SPIN.ms);
    } else if (this.mode === 'spin') {
      this.loop('turtle/spin');
      if (this.body.blocked.left || this.body.blocked.right || !this.canStep()) {
        this.face(-this.facing);
        audio.sfx('clank');
        fx.puff(this.x, this.y - 6, 0.7);
      }
      this.body.setVelocityX(this.facing * SPIN.speed);
      combat.hazards.strike({ x: this.x - 19, y: this.y - 24, w: 38, h: 22 }, this.x - this.facing * 20);
      if (this.time <= 0) this.set('rest', SPIN.restMs);
    } else {
      this.loop('turtle/idle');
      this.body.setVelocityX(0);
      if (this.time <= 0) this.set('walk', 600);
    }
  }

  private set(mode: ValveTurtle['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    this.touchDamage = mode === 'flipped' ? 0 : 1;
    if (mode === 'warn') audio.sfx('warn');
  }

  override takeHit(hit: Hit): HitResult {
    if (hit.launch && this.mode !== 'flipped') {
      this.set('flipped', SPIN.flippedMs);
      this.body.setVelocityY(-260);
      audio.sfx('clank');
      return 'hurt';
    }
    // El caparazón solo cede ante los golpes pesados.
    if (this.mode !== 'flipped' && !hit.heavy && !hit.charged && hit.kind !== 'dive') return 'blocked';
    const result = super.takeHit(this.mode === 'flipped' ? { ...hit, damage: hit.damage + 2 } : hit);
    if (this.active && this.mode === 'flipped') this.stunned = 0;
    return result;
  }
}

const HUG = { reachPx: 34, warnMs: 480, ms: 1500, restMs: 1200, speed: 40 } as const;

/** Buzo sin aire: camina despacio y abraza. Bajo el Recuerdo se detiene: por un momento cree que volvió a casa. */
export class EmptySuit extends Enemy {
  override readonly aquatic: boolean = true;
  private mode: 'walk' | 'warn' | 'hug' | 'rest' = 'walk';
  private time = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'suit/idle/0', { w: 24, h: 46, feet: 62 }, 14);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player, recall } = this.game;
    this.touchDamage = 0;
    if (recall.active) {
      this.body.setVelocityX(0);
      this.loop('suit/idle');
      this.mode = 'rest';
      this.time = 400;
      return;
    }
    const distance = Math.abs(player.x - this.x);
    const level = Math.abs(player.y - this.y) < 36;
    if (this.mode === 'walk') {
      this.face(this.towardsPlayer());
      this.body.setVelocityX(distance > HUG.reachPx - 10 && this.canStep() ? this.facing * HUG.speed : 0);
      this.loop(this.body.velocity.x ? 'suit/run' : 'suit/idle');
      if (distance < HUG.reachPx && level) this.set('warn', HUG.warnMs);
      return;
    }
    this.body.setVelocityX(this.mode === 'warn' ? this.facing * 60 : 0);
    if (this.mode === 'warn') {
      this.loop('suit/hug');
      if (this.time > 0) return;
      if (distance < HUG.reachPx + 6 && level && player.vulnerable) {
        player.snare = HUG.ms;
        audio.sfx('grip');
        this.set('hug', HUG.ms);
      } else this.set('rest', HUG.restMs);
    } else if (this.mode === 'hug') {
      // Quien se suelta a tiempo no recibe daño.
      if (player.snare <= 0 || distance > HUG.reachPx + 20) return this.set('rest', HUG.restMs);
      if (this.time > 200) return;
      player.hurt(1, this.x);
      this.set('rest', HUG.restMs);
    } else {
      this.loop('suit/idle');
      if (this.time <= 0) this.set('walk', 0);
    }
  }

  private set(mode: EmptySuit['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    if (mode === 'warn') audio.sfx('warn');
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocityX(this.body.velocity.x * 0.3);
    return result;
  }
}
