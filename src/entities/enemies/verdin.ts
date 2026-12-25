/** Lo que anda por La Linde y los Invernaderos: Frascos que caminan, Mutantes de a dos y Fumigadores. */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import { LIQUIDS } from '../../config/liquids';
import type { Liquid } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { panned } from '../../systems/hearing';
import { Fume } from '../../systems/mixture';
import { Enemy, type Hit, type HitResult } from '../enemy';

// ------------------------------------------------------------- Frasco

const VIAL = { speed: 46, seePx: 170, nearPx: 84, warnMs: 380, hop: 165, up: -255, restMs: 900 } as const;

/** Un envase sin etiqueta. Lo que lleva se nota por el color y por el dibujo, y se derrama donde lo rompan. */
export class Vial extends Enemy {
  override readonly acidproof = true;
  private readonly liquid: Liquid;
  private mode: 'walk' | 'warn' | 'hop' = 'walk';
  private clock = 0;

  constructor(game: GameScene, x: number, y: number) {
    const liquid = LIQUIDS[Math.floor(x / TILE) % LIQUIDS.length] ?? 'green';
    super(game, x, y, `vial-${liquid}/run/0`, { w: 20, h: 32, feet: 42 }, 7);
    this.liquid = liquid;
    this.touchDamage = liquid === 'white' ? 0 : 1;
    this.loop(`vial-${liquid}/run`);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const dx = this.game.player.x - this.x;
    if (this.mode === 'warn') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'hop';
      this.clock = VIAL.restMs;
      this.body.setVelocity(this.facing * VIAL.hop, VIAL.up);
      this.loop(`vial-${this.liquid}/hop`);
      audio.sfx('jump', panned(this.game, this.x, this.y, 0.5));
      return;
    }
    if (this.mode === 'hop') {
      if (!this.grounded || this.clock > VIAL.restMs - 160) return;
      this.mode = 'walk';
      this.loop(`vial-${this.liquid}/run`);
    }
    this.face(Math.abs(dx) < VIAL.seePx ? dx : this.facing);
    if (Math.abs(dx) < VIAL.nearPx && this.clock <= 0 && this.grounded) {
      this.mode = 'warn';
      this.clock = VIAL.warnMs;
      return this.loop(`vial-${this.liquid}/warn`);
    }
    if (!this.canStep() || this.body.blocked.left || this.body.blocked.right) this.face(-this.facing);
    this.body.setVelocityX(this.canStep() ? this.facing * VIAL.speed : 0);
  }

  protected override die(): void {
    if (!this.active) return;
    const { game, x, y, liquid } = this;
    audio.sfx('glint', panned(game, x, y));
    super.die();
    game.spills.pour(liquid, x, y - 4);
  }
}

// ------------------------------------------------------ Mutante doble

const TWIN = { speed: 96, nearPx: 46, warnMs: 360, lungeMs: 420, lunge: 240, restMs: 700, downMs: 4600, pullMs: 950, spacePx: 96 } as const;

/** Dos mitades que se turnan para atacar. Si cae una, la otra deja todo para levantarla. */
export class Twin extends Enemy {
  private mate?: Twin | undefined;
  private mode: 'chase' | 'warn' | 'lunge' | 'rest' | 'down' | 'pull' = 'chase';
  private clock = 0;
  private skin = 'twin';
  private readonly full: number;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'twin/idle/0', { w: 24, h: 40, feet: 52 }, 13);
    this.full = this.hp;
    // Se reconoce con la otra mitad: la más cercana que todavía esté sola.
    const mate = game.combat.enemies.filter((enemy): enemy is Twin => enemy instanceof Twin && enemy.active && !enemy.mate).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (mate && Math.abs(mate.x - x) < 12 * TILE) {
      this.mate = mate;
      mate.mate = this;
      this.skin = 'twin2';
      this.mode = 'rest';
      this.clock = TWIN.restMs;
    }
    this.loop(`${this.skin}/idle`);
  }

  get downed(): boolean {
    return this.mode === 'down';
  }

  private get partner(): Twin | undefined {
    return this.mate?.active ? this.mate : undefined;
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const { partner } = this;
    if (this.mode === 'down') {
      this.body.setVelocityX(0);
      if (this.clock <= 0 || !partner) this.finish();
      return;
    }
    if (partner?.downed && this.mode !== 'pull') return this.rescue(partner);
    if (this.mode === 'pull') return this.lift(partner);
    const dx = this.game.player.x - this.x;
    if (this.mode === 'warn' || this.mode === 'lunge') {
      if (this.mode === 'warn') this.body.setVelocityX(0);
      if (this.clock > 0) return;
      if (this.mode === 'lunge') return this.rest();
      this.mode = 'lunge';
      this.clock = TWIN.lungeMs;
      this.body.setVelocity(this.facing * TWIN.lunge, -90);
      return this.loop(`${this.skin}/lunge`);
    }
    this.face(dx);
    // Mientras una ataca, la otra espera su turno a un costado.
    const waiting = this.mode === 'rest' || partner?.mode === 'warn' || partner?.mode === 'lunge';
    if (this.mode === 'rest' && this.clock <= 0) this.mode = 'chase';
    const far = Math.abs(dx);
    const wish = waiting ? (far < TWIN.spacePx ? -this.facing : 0) : far > TWIN.nearPx - 8 ? this.facing : 0;
    const steps = wish && this.game.isFirmGround(this.x + wish * 18, this.y);
    this.body.setVelocityX(steps ? wish * TWIN.speed * (waiting ? 0.6 : 1) : 0);
    this.loop(steps ? `${this.skin}/run` : `${this.skin}/idle`);
    if (waiting || far > TWIN.nearPx || Math.abs(this.game.player.y - this.y) > 50) return;
    this.mode = 'warn';
    this.clock = TWIN.warnMs;
    this.loop(`${this.skin}/warn`);
    audio.sfx('warn');
  }

  private rest(): void {
    this.mode = 'rest';
    this.clock = TWIN.restMs;
    this.loop(`${this.skin}/idle`);
  }

  private rescue(partner: Twin): void {
    const dx = partner.x - this.x;
    this.face(dx);
    this.touchDamage = 0;
    if (Math.abs(dx) > 26) {
      this.body.setVelocityX(this.canStep() ? this.facing * TWIN.speed * 1.25 : 0);
      return this.loop(`${this.skin}/run`);
    }
    this.mode = 'pull';
    this.clock = TWIN.pullMs;
    this.body.setVelocityX(0);
    this.loop(`${this.skin}/pull`);
  }

  private lift(partner?: Twin): void {
    this.body.setVelocityX(0);
    if (partner?.downed && this.clock > 0) return;
    if (partner?.downed) partner.rise();
    this.touchDamage = 1;
    this.rest();
  }

  private rise(): void {
    this.hp = Math.ceil(this.full / 2);
    this.touchDamage = 1;
    this.game.fx.puff(this.x, this.y - 14, 1);
    audio.sfx('form', panned(this.game, this.x, this.y));
    this.rest();
  }

  override takeHit(hit: Hit): HitResult {
    if (this.mode === 'pull') this.rest();
    return super.takeHit(hit);
  }

  /** Cae, y espera. Solo se va si la otra también cayó. */
  protected override die(): void {
    if (!this.active) return;
    const { partner } = this;
    if (!partner || this.mode === 'down') return this.finish();
    if (partner.downed) {
      partner.finish();
      return this.finish();
    }
    this.mode = 'down';
    this.clock = TWIN.downMs;
    this.touchDamage = 0;
    this.stunned = 0;
    this.burning.stop();
    this.venom.stop();
    this.hp = 5;
    this.loop(`${this.skin}/down`);
    this.game.fx.puff(this.x, this.y - 10, 0.9);
    audio.sfx('dissolve', panned(this.game, this.x, this.y));
  }

  private finish(): void {
    if (this.mate) this.mate.mate = undefined;
    this.mate = undefined;
    super.die();
  }
}

// --------------------------------------------------------- Fumigador

const SPRAYER = { speed: 34, seePx: 230, keepPx: 96, warnMs: 560, sprayMs: 760, restMs: 1500 } as const;

/** Suelta una nube baja que avanza delante de él. A los suyos no les hace nada. */
export class Sprayer extends Enemy {
  override readonly acidproof = true;
  private mode: 'walk' | 'warn' | 'spray' = 'walk';
  private clock: number = SPRAYER.restMs / 2;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'sprayer/idle/0', { w: 26, h: 48, feet: 60 }, 17);
    this.loop('sprayer/idle');
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const dx = this.game.player.x - this.x;
    if (this.mode === 'walk') {
      this.face(dx);
      const far = Math.abs(dx);
      const wish = far > SPRAYER.seePx ? 0 : far > SPRAYER.keepPx ? this.facing : far < SPRAYER.keepPx * 0.6 ? -this.facing : 0;
      const steps = wish !== 0 && this.game.isFirmGround(this.x + wish * 20, this.y);
      this.body.setVelocityX(steps ? wish * SPRAYER.speed : 0);
      this.loop(steps ? 'sprayer/run' : 'sprayer/idle');
      if (this.clock > 0 || far > SPRAYER.seePx || Math.abs(this.game.player.y - this.y) > 90) return;
      this.mode = 'warn';
      this.clock = SPRAYER.warnMs;
      this.body.setVelocityX(0);
      audio.sfx('warn');
      return this.loop('sprayer/warn');
    }
    this.body.setVelocityX(0);
    if (this.clock > 0) return;
    if (this.mode === 'warn') {
      this.mode = 'spray';
      this.clock = SPRAYER.sprayMs;
      this.loop('sprayer/spray');
      audio.sfx('gust', panned(this.game, this.x, this.y));
      return this.game.spills.grow(new Fume(this.game, this.x + this.facing * 40, this.y, this.facing * 1.5, undefined, true));
    }
    this.mode = 'walk';
    this.clock = SPRAYER.restMs;
  }

  /** El tanque de la espalda no aguanta: de atrás duele el doble, y se derrama. */
  override takeHit(hit: Hit): HitResult {
    const behind = (hit.x - this.x) * this.facing < 0;
    if (behind && hit.heavy) this.game.spills.pour('green', this.x - this.facing * 20, this.y - 4);
    return super.takeHit(behind ? { ...hit, damage: hit.damage * 2 } : hit);
  }
}
