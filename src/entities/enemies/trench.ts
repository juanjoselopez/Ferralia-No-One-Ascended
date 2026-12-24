/** Enemigos de la Zanja: máquinas que siguen cumpliendo un turno que terminó hace siglos. */
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { state } from '../../core/state';
import type { GameScene } from '../../scenes/game';
import { Enemy, type Hit, type HitResult } from '../enemy';

/** Cuánto atrás en el tiempo busca el Zapador a Rook. */
const MEMORY_MS = 620;

/** Zapador: cava hacia donde Rook estuvo hace un momento. Quedarse quieto es lo peor. */
export class Sapper extends Enemy {
  private mode: 'dig' | 'warn' | 'up' = 'dig';
  private time = 700;
  private clock = 0;
  private readonly trail: { at: number; x: number; y: number }[] = [];

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'sapper/dig/0', { w: 26, h: 38, feet: 48 }, 6);
    this.touchDamage = 0;
  }

  protected act(dt: number): void {
    this.clock += dt;
    this.time -= dt;
    const { player } = this.game;
    this.trail.push({ at: this.clock, x: player.x, y: player.y });
    while (this.trail.length > 1 && this.clock - (this.trail[0]?.at ?? 0) > MEMORY_MS) this.trail.shift();
    const past = this.trail[0] ?? { x: player.x, y: player.y };
    if (this.mode === 'dig') {
      this.loop('sapper/dig');
      const dx = past.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > 5 && this.canStep() ? Math.sign(dx) * 185 : 0);
      if (Math.random() < 0.12) this.game.fx.puff(this.x, this.y - 2, 0.5);
      if (this.time <= 0 && Math.abs(dx) < 14 && Math.abs(past.y - this.y) < 50) this.set('warn', 330);
    } else if (this.mode === 'warn') {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      audio.sfx('slash');
      this.game.fx.boom(this.x, this.y - 10, 0.7);
      this.game.combat.hazards.strike({ x: this.x - 17, y: this.y - 52, w: 34, h: 52 }, this.x);
      this.face(this.towardsPlayer());
      this.set('up', 1250);
    } else {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.set('dig', 700);
    }
  }

  private set(mode: Sapper['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    if (mode === 'warn') {
      audio.sfx('warn');
      this.game.fx.shake(2, 200);
    }
    this.loop(mode === 'up' ? 'sapper/up' : 'sapper/dig');
  }

  override shock(ms: number): void {
    super.shock(ms);
    this.set('up', ms);
  }

  override takeHit(hit: Hit): HitResult {
    // La picada lo saca de la tierra.
    if (this.mode !== 'up' && hit.kind === 'dive') this.set('up', 1250);
    return this.mode === 'up' ? super.takeHit(hit) : 'ignored';
  }
}

/** Centinela de saco: dispara desde cobertura. Se flanquea, o se rompe el saco desde arriba. */
export class Sentry extends Enemy {
  private mode: 'hide' | 'aim' | 'fire' = 'hide';
  private time = 900;
  private fired = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'sentry/idle/0', { w: 34, h: 38, feet: 51 }, 6);
    this.touchDamage = 0;
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.body.setVelocityX(0);
    if (this.mode === 'hide') {
      this.face(this.towardsPlayer());
      if (this.time <= 0 && Math.abs(this.game.player.y - this.y) < 70) {
        audio.sfx('warn');
        this.set('aim', 620);
      }
    } else if (this.mode === 'aim') {
      if (this.time <= 0) this.set('fire', 760);
    } else {
      const due = Math.floor((760 - this.time) / 230) + 1;
      if (due > this.fired && this.fired < 3) {
        this.fired++;
        audio.sfx('shoot');
        this.game.combat.hazards.spit(this.x + this.facing * 28, this.y - 26, this.facing * 235, 0, true);
      }
      if (this.time <= 0) this.set('hide', 1500);
    }
  }

  private set(mode: Sentry['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    this.fired = 0;
    this.loop({ hide: 'sentry/idle', aim: 'sentry/aim', fire: 'sentry/fire' }[mode]);
  }

  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (this.mode === 'hide' && front && hit.kind !== 'dive' && !hit.heavy) return 'blocked';
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocityX(0);
    return result;
  }
}

/** Descargas que hacen falta para devolverle la calma. */
const CALM_SPARKS = 3;

/** Eco Roto: repite el último ataque que recibió. Con tres Chispas recuerda quién era. */
export class BrokenEcho extends Enemy {
  private mode: 'float' | 'warn' | 'lunge' = 'float';
  private learned: 'melee' | 'shot' = 'melee';
  private time = 1300;
  private clock = 0;
  private sparks = 0;
  private readonly home: { x: number; y: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'broken/fly/0', { w: 22, h: 22, feet: 31 }, 8);
    this.body.setAllowGravity(false);
    this.home = { x, y };
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.clock += dt;
    const { player } = this.game;
    this.loop('broken/fly');
    if (this.mode === 'float') {
      const dx = player.x - this.x;
      this.face(dx);
      const drift = Math.abs(this.x - this.home.x) < 130 || Math.sign(this.home.x - this.x) === Math.sign(dx);
      this.body.setVelocity(Math.abs(dx) > 70 && drift ? Math.sign(dx) * 48 : 0, (this.home.y - this.y) * 2 + Math.sin(this.clock / 260) * 24);
      if (this.time <= 0 && Math.abs(dx) < 190) {
        audio.sfx('warn');
        this.flash(120);
        this.set('warn', 420);
      }
    } else if (this.mode === 'warn') {
      this.body.setVelocity(0, 0);
      if (this.time <= 0) this.repeat();
    } else if (this.time <= 0) this.set('float', 1700);
  }

  private repeat(): void {
    const { player, combat } = this.game;
    const [dx, dy] = [player.x - this.x, player.y - 18 - this.y];
    const far = Math.max(1, Math.hypot(dx, dy));
    if (this.learned === 'shot') {
      audio.sfx('shoot');
      for (const turn of [-0.2, 0, 0.2]) {
        const angle = Math.atan2(dy, dx) + turn;
        combat.hazards.spit(this.x, this.y, Math.cos(angle) * 210, Math.sin(angle) * 210, true);
      }
      return this.set('float', 1700);
    }
    audio.sfx('slash');
    this.body.setVelocity((dx / far) * 300, (dy / far) * 300);
    this.set('lunge', 480);
  }

  private set(mode: BrokenEcho['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
  }

  override takeHit(hit: Hit): HitResult {
    this.learned = hit.kind === 'shot' ? 'shot' : 'melee';
    return super.takeHit(hit);
  }

  override shock(ms: number): void {
    super.shock(ms);
    this.body.setVelocity(0, 0);
    this.sparks++;
    if (this.sparks >= CALM_SPARKS) this.calm();
  }

  /** Deja de pelear y sube a oscuras. */
  private calm(): void {
    const { game } = this;
    game.combat.retire(this);
    this.setDepth(DEPTH.npc);
    this.loop('broken/calm');
    audio.sfx('eco');
    game.fx.levelUp(game.player);
    const first = !state.has('other.calm');
    state.set('other.calm');
    game.tweens.add({ targets: this, y: this.y - 70, alpha: 0, delay: 1400, duration: 2200, onComplete: () => this.destroy() });
    if (first) void game.wait(500).then(() => game.talk('C2-other')).then(() => state.keep());
  }
}

