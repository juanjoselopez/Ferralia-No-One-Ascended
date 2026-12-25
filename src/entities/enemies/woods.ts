/** Enemigos del Bosque con Nombres, los Secaderos y la Casa Cardo. */
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { DIZZY_MS } from '../../config/physics';
import { ATLAS } from '../../core/assets';
import { state } from '../../core/state';
import { overlaps } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { Enemy, type Hit, type HitResult } from '../enemy';

const SPORE = { nearPx: 150, speed: 34, cloudMs: 1900, radius: 34 } as const;

/** Espora: flota hacia Rook. Al romperse deja una nube que marea. De lejos o con Viento, no molesta a nadie. */
export class Spore extends Enemy {
  override readonly flammable: boolean = true;
  private clock = Math.random() * 3000;
  private readonly home: { x: number; y: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'spore/idle/0', { w: 20, h: 20, feet: 30 }, 2);
    this.body.setAllowGravity(false);
    this.home = { x, y };
    this.touchDamage = 0;
  }

  protected act(dt: number): void {
    this.clock += dt;
    this.loop('spore/idle');
    const { player } = this.game;
    const near = Math.hypot(player.x - this.x, player.y - 20 - this.y) < SPORE.nearPx;
    const goal = near ? { x: player.x, y: player.y - 22 } : this.home;
    const far = Math.hypot(goal.x - this.x, goal.y - this.y) || 1;
    this.body.setVelocity(((goal.x - this.x) / far) * SPORE.speed, ((goal.y - this.y) / far) * SPORE.speed + Math.sin(this.clock / 420) * 16);
    if (overlaps(this.hitbox(), player.hitbox()) && player.vulnerable) {
      this.lastHit = 'melee';
      this.die();
    }
  }

  /** Soplada, se deshace sin dejar nube. */
  override blow(): void {
    this.lastHit = 'shot';
    super.die();
  }

  protected override die(): void {
    const { game, x, y } = this;
    super.die();
    const sprite = game.add.sprite(x, y - 10, ATLAS, 'fx/spores/0').setDepth(DEPTH.fx).play('fx/spores').setAlpha(0.8);
    let left: number = SPORE.cloudMs;
    game.combat.hazards.list.push({ sprite, light: true, tick: (dt) => {
      left -= dt;
      sprite.setAlpha(Math.min(0.8, left / 500)).setScale(1 + (1 - left / SPORE.cloudMs) * 0.25);
      if (left > 300 && game.player.vulnerable && overlaps(around(x, y - 10, SPORE.radius * 0.8), game.player.hitbox())) dazzle(game);
      return left > 0;
    } });
  }
}

/** Invierte los controles un momento, con estrellas sobre la cabeza. */
function dazzle(game: GameScene): void {
  const { player } = game;
  if (player.dizzy > 0) {
    player.dizzy = Math.max(player.dizzy, DIZZY_MS / 2);
    return;
  }
  player.dizzy = DIZZY_MS;
  audio.sfx('bubble');
  const stars = [0, 1, 2].map(() => game.add.image(0, 0, ATLAS, 'fx/star/0').setDepth(DEPTH.fx));
  const timer = game.time.addEvent({ delay: 16, loop: true, callback: () => {
    stars.forEach((star, i) => {
      const angle = game.time.now / 170 + (i * Math.PI * 2) / 3;
      star.setPosition(player.x + Math.cos(angle) * 14, player.y - 50 + Math.sin(angle) * 4);
    });
    if (player.dizzy > 0) return;
    stars.forEach((star) => star.destroy());
    timer.remove();
  } });
}

const THORNS = { nearPx: 54, farPx: 230, warnMs: 520, restMs: 2100, shots: 3, speed: 190 } as const;

/** Zarza: parece un arbusto. De lejos dispara espinas; de cerca se cierra. El fuego le puede. */
export class Bramble extends Enemy {
  override readonly flammable: boolean = true;
  private mode: 'hide' | 'warn' | 'shoot' | 'shut' = 'hide';
  private time = 600;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'bramble/hide/0', { w: 34, h: 26, feet: 38 }, 8);
    this.body.setImmovable(true);
    this.touchDamage = 0;
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.body.setVelocityX(0);
    const { player, combat } = this.game;
    const distance = Math.abs(player.x - this.x);
    const level = Math.abs(player.y - this.y) < 130;
    if (distance < THORNS.nearPx && level) {
      this.touchDamage = 1;
      this.mode = 'shut';
      this.loop('bramble/shut');
      this.time = 700;
      return;
    }
    this.touchDamage = 0;
    if (this.mode === 'shut' && this.time <= 0) this.set('hide', 400);
    else if (this.mode === 'hide') {
      this.loop('bramble/hide');
      if (this.time <= 0 && distance < THORNS.farPx && level) this.set('warn', THORNS.warnMs);
    } else if (this.mode === 'warn' && this.time <= 0) {
      const aim = Math.atan2(player.y - 22 - (this.y - 24), player.x - this.x);
      for (let i = 0; i < THORNS.shots; i++) {
        const angle = aim + (i - 1) * 0.24;
        combat.hazards.thorn(this.x, this.y - 24, Math.cos(angle) * THORNS.speed, Math.sin(angle) * THORNS.speed);
      }
      audio.sfx('missile');
      this.set('shoot', 380);
    } else if (this.mode === 'shoot' && this.time <= 0) this.set('hide', THORNS.restMs);
  }

  private set(mode: Bramble['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    if (mode === 'warn') audio.sfx('warn');
    this.loop(`bramble/${mode === 'shoot' ? 'open' : mode === 'warn' ? 'warn' : 'hide'}`);
  }

  /** La Brasa la consume. */
  override shock(ms: number): void {
    super.shock(ms);
    if (!state.can('ember')) return;
    this.lastHit = 'shot';
    this.game.fx.boom(this.x, this.y - 16, 0.8);
    this.die();
  }

  override takeHit(hit: Hit): HitResult {
    if (this.mode === 'shut' && !hit.heavy && !hit.charged && hit.kind !== 'dive') return 'blocked';
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocityX(0);
    return result;
  }
}

const GHOST = { speed: 46, lungeSpeed: 190, nearPx: 120, warnMs: 420, lungeMs: 420, restMs: 1500, openMs: 2400 } as const;

/** Hollín: humo con una brasa adentro. Los golpes lo atraviesan hasta que algo dispersa el humo. */
export class Soot extends Enemy {
  private open = 0;
  private time = 900;
  private mode: 'drift' | 'warn' | 'lunge' = 'drift';
  private aim = { x: 0, y: 0 };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'soot/idle/0', { w: 22, h: 24, feet: 40 }, 6);
    this.body.setAllowGravity(false);
  }

  protected act(dt: number): void {
    this.time -= dt;
    this.open -= dt;
    const { player } = this.game;
    // Cruzarlo con el Impulso también lo dispersa.
    if (player.dashing && overlaps(this.hitbox(), player.hitbox())) this.expose();
    this.touchDamage = this.open > 0 ? 0 : 1;
    this.loop(this.open > 0 ? 'soot/core' : this.mode === 'warn' ? 'soot/warn' : 'soot/idle');
    const [dx, dy] = [player.x - this.x, player.y - 14 - this.y];
    const far = Math.hypot(dx, dy) || 1;
    if (this.open > 0) return void this.body.setVelocity(-Math.sign(dx) * 20, Math.sin(this.game.time.now / 200) * 14);
    if (this.mode === 'drift') {
      this.body.setVelocity((dx / far) * GHOST.speed, (dy / far) * GHOST.speed + Math.sin(this.game.time.now / 300) * 12);
      if (far < GHOST.nearPx && this.time <= 0) {
        this.mode = 'warn';
        this.time = GHOST.warnMs;
        audio.sfx('warn');
      }
    } else if (this.mode === 'warn') {
      this.body.setVelocity(-(dx / far) * 30, 0);
      this.aim = { x: dx / far, y: dy / far };
      if (this.time <= 0) {
        this.mode = 'lunge';
        this.time = GHOST.lungeMs;
      }
    } else {
      this.body.setVelocity(this.aim.x * GHOST.lungeSpeed, this.aim.y * GHOST.lungeSpeed);
      if (this.time <= 0) {
        this.mode = 'drift';
        this.time = GHOST.restMs;
      }
    }
  }

  private expose(): void {
    if (this.open > 0) return;
    this.open = GHOST.openMs;
    this.mode = 'drift';
    this.game.fx.puff(this.x, this.y - 16, 2);
    audio.sfx('gust');
  }

  /** Eco usa el Viento aunque lleve otro chip. */
  override shock(ms: number): void {
    if (state.can('wind')) this.expose();
    else super.shock(ms / 3);
  }

  override blow(direction: 1 | -1): void {
    super.blow(direction);
    this.expose();
  }

  override takeHit(hit: Hit): HitResult {
    if (this.open <= 0 && !hit.charged) {
      this.game.fx.puff(this.x, this.y - 16, 1);
      return 'ignored';
    }
    return super.takeHit(hit);
  }
}

const SHEARS = { speed: 90, dropSpeed: 300, riseSpeed: 110, reachPx: 26, rangePx: 210, warnMs: 420, restMs: 1300, ropePx: 110 } as const;

/** Podadora: corre por el techo y baja a cortar. Si ve la soga del Garfio, va por ella. */
export class Pruner extends Enemy {
  private readonly home: { x: number; y: number };
  private mode: 'watch' | 'warn' | 'drop' | 'rise' = 'watch';
  private time = 800;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'pruner/idle/0', { w: 24, h: 26, feet: 38 }, 6);
    this.body.setAllowGravity(false);
    this.home = { x, y };
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player, room } = this.game;
    const swinging = player.hook.swinging && Math.hypot(player.x - this.x, player.y - 40 - this.y) < SHEARS.ropePx;
    if (swinging) {
      this.loop('pruner/cut');
      const [dx, dy] = [player.x - this.x, player.y - 46 - this.y];
      const far = Math.hypot(dx, dy) || 1;
      this.body.setVelocity((dx / far) * SHEARS.speed * 1.5, (dy / far) * SHEARS.speed * 1.5);
      if (far > 18) return;
      player.hook.cut();
      audio.sfx('slashHeavy');
      this.mode = 'rise';
      return;
    }
    if (this.mode === 'watch') {
      this.loop('pruner/idle');
      const goal = Math.max(this.home.x - SHEARS.rangePx, Math.min(this.home.x + SHEARS.rangePx, player.x));
      this.body.setVelocity(Math.sign(goal - this.x) * Math.min(SHEARS.speed, Math.abs(goal - this.x) * 3), (this.home.y - this.y) * 3);
      if (this.time > 0 || Math.abs(player.x - this.x) > SHEARS.reachPx || player.y < this.y || player.y - this.y > 190) return;
      this.mode = 'warn';
      this.time = SHEARS.warnMs;
      audio.sfx('warn');
    } else if (this.mode === 'warn') {
      this.loop('pruner/cut');
      this.body.setVelocity(0, -16);
      if (this.time <= 0) this.mode = 'drop';
    } else if (this.mode === 'drop') {
      this.body.setVelocity(0, SHEARS.dropSpeed);
      if (this.y - this.home.y < 200 && !room.isSolid(this.x, this.y + 8) && !this.body.blocked.down) return;
      audio.sfx('clank');
      this.game.fx.puff(this.x, this.y, 0.8);
      this.mode = 'rise';
      this.time = SHEARS.restMs;
      this.body.setVelocity(0, 0);
    } else {
      this.loop('pruner/idle');
      this.body.setVelocity((this.home.x - this.x) * 0.4, this.time > SHEARS.restMs - 420 ? 0 : -SHEARS.riseSpeed);
      if (this.y > this.home.y + 4) return;
      this.mode = 'watch';
      this.time = SHEARS.restMs;
    }
  }
}
