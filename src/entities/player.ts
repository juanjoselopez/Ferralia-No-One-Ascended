/** Rook: movimiento, llave de chatarra, guantelete e Impulso. El muro y la picada están en aerial.ts. */
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { ROOK } from '../config/physics';
import { playlog } from '../core/playlog';
import { settings, state } from '../core/state';
import type { Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import { Actor, approach, PERSON_FEET } from './actor';
import { Aerial } from './aerial';

const GHOST_EVERY_MS = 35;
/** Tiempo que Rook mantiene el brazo extendido tras disparar. */
const AIM_MS = 260;

export class Player extends Actor {
  /** Mientras hay diálogo o cinemática, Rook no responde. */
  frozen = false;
  /** Último lugar firme, para volver tras caer a un pozo. */
  readonly safe = { x: 0, y: 0 };

  /** Dirección en que camina solo al entrar o salir de una sala. */
  private stroll: { direction: 1 | -1; until: number } | null = null;
  private coyote = 0;
  private jumpBuffer = 0;
  private dashTime = 0;
  private dashCooldown = 0;
  private airDashUsed = false;
  private attackTime = 0;
  private attackUp = false;
  private swing = 0;
  private shotCooldown = 0;
  private aimTime = 0;
  private aimUp = false;
  private hurtTime = 0;
  private invulnerable = 0;
  private ghostTime = 0;
  private dropTime = 0;
  private wasGrounded = true;
  private assistShield = true;
  private readonly aerial: Aerial;

  constructor(private readonly game: GameScene, x: number, y: number) {
    super(game, x, y, 'rook/idle/0', { w: 14, h: 34, feet: PERSON_FEET });
    this.setDepth(DEPTH.player);
    this.safe = { x, y };
    this.aerial = new Aerial(game, this);
  }

  get dashing(): boolean {
    return this.dashTime > 0;
  }

  /** Atraviesa plataformas al bajar. */
  get dropping(): boolean {
    return this.dropTime > 0;
  }

  get vulnerable(): boolean {
    return this.invulnerable <= 0 && !this.aerial.shielded && !this.dashing && !this.frozen && !this.walking;
  }

  get walking(): boolean {
    return this.stroll !== null;
  }

  /** Entra a la sala caminando desde fuera de la pantalla. */
  walkIn(direction: 1 | -1, distance: number): void {
    this.body.reset(this.x - direction * distance, this.y);
    this.startStroll(direction, this.x + direction * distance);
  }

  walkOut(direction: 1 | -1): void {
    this.startStroll(direction, direction * 1e6);
  }

  private startStroll(direction: 1 | -1, until: number): void {
    // Fuera de la sala no hay suelo: camina sin gravedad ni bordes.
    this.stroll = { direction, until };
    this.face(direction);
    this.setCollideWorldBounds(false);
    this.body.setAllowGravity(false).setVelocity(direction * ROOK.runSpeed, 0);
    this.loop('rook/run');
  }

  private tickStroll(direction: 1 | -1, until: number): void {
    this.body.setVelocity(direction * ROOK.runSpeed, 0);
    if ((until - this.x) * direction > 0) return;
    this.stroll = null;
    this.body.setAllowGravity(true);
    this.setCollideWorldBounds(true);
  }

  tick(dt: number): void {
    if (this.stroll) return this.tickStroll(this.stroll.direction, this.stroll.until);
    this.countDown(dt);
    if (this.frozen) {
      this.aerial.reset();
      this.body.setAccelerationX(0).setVelocityX(0);
      this.attackTime = 0;
      this.dashTime = 0;
      this.body.setAllowGravity(true);
    } else if (this.hurtTime <= 0) {
      this.handleDash();
      if (!this.dashing) {
        this.handleRun(dt);
        if (this.aerial.tickGrip()) this.airDashUsed = false;
        this.handleJump();
        this.handleDive();
        this.handleAttack();
        this.handleShoot();
        if (input.pressed('spark')) this.game.eco?.spark();
      }
    }
    this.applyFall();
    this.trackGround();
    this.animate();
  }

  private countDown(dt: number): void {
    this.coyote -= dt;
    this.jumpBuffer -= dt;
    this.dashCooldown -= dt;
    this.attackTime -= dt;
    this.shotCooldown -= dt;
    this.aimTime -= dt;
    this.hurtTime -= dt;
    this.dropTime -= dt;
    this.aerial.countDown(dt);
    if (this.invulnerable > 0) {
      this.invulnerable -= dt;
      this.setAlpha(this.invulnerable > 0 && Math.floor(this.invulnerable / 70) % 2 ? 0.35 : 1);
    }
    if (this.dashTime > 0) {
      this.dashTime -= dt;
      this.ghostTime -= dt;
      if (this.ghostTime <= 0) {
        this.ghostTime = GHOST_EVERY_MS;
        this.game.fx.ghost(this);
      }
      if (this.dashTime <= 0) {
        this.body.setAllowGravity(true);
        this.body.setVelocityX(this.facing * ROOK.runSpeed);
      }
    }
  }

  private handleRun(dt: number): void {
    if (this.aerial.steering) return;
    const wish = Number(input.down('right')) - Number(input.down('left'));
    // Al golpear en el suelo se conserva la dirección para no fallar el golpe.
    if (this.attackTime <= 0) this.face(wish);
    const accel = this.grounded ? ROOK.accelGround : ROOK.accelAir * (this.aerial.diving ? 0.5 : 1);
    this.body.setVelocityX(approach(this.body.velocity.x, wish * ROOK.runSpeed, accel * (dt / 1000)));
  }

  private handleDive(): void {
    const wasDiving = this.aerial.diving;
    if (this.aerial.tickDive()) this.airDashUsed = false;
    if (this.aerial.diving && !wasDiving) this.attackTime = 0;
  }

  private handleJump(): void {
    if (this.grounded) {
      this.coyote = ROOK.coyoteMs;
      this.airDashUsed = false;
    }
    if (input.pressed('jump')) this.jumpBuffer = ROOK.jumpBufferMs;
    if (this.jumpBuffer > 0 && input.down('down') && this.grounded && this.game.onPlatform(this)) {
      this.jumpBuffer = 0;
      this.coyote = 0;
      this.dropTime = 220;
      return;
    }
    if (this.jumpBuffer > 0 && this.coyote > 0) {
      this.jumpBuffer = 0;
      this.coyote = 0;
      this.body.setVelocityY(-ROOK.jumpSpeed);
      this.game.fx.puff(this.x, this.y - 2, 0.6);
      audio.sfx('jump');
    }
    if (this.jumpBuffer > 0 && this.aerial.wallJump()) this.jumpBuffer = 0;
    if (!this.aerial.bouncing && !input.down('jump') && this.body.velocity.y < -ROOK.jumpSpeed * ROOK.jumpCut) {
      this.body.setVelocityY(-ROOK.jumpSpeed * ROOK.jumpCut);
    }
  }

  private handleDash(): void {
    if (!input.pressed('dash') || !state.can('dash') || this.dashCooldown > 0 || this.airDashUsed) return;
    const wish = Number(input.down('right')) - Number(input.down('left'));
    this.face(wish);
    // Desde un muro, el Impulso sale hacia el lado libre.
    if (this.aerial.grip) this.face(-this.aerial.grip);
    this.aerial.reset();
    this.dashTime = ROOK.dashMs;
    this.dashCooldown = ROOK.dashCooldownMs;
    this.airDashUsed = !this.grounded;
    this.attackTime = 0;
    this.body.setAllowGravity(false).setVelocity(this.facing * ROOK.dashSpeed, 0);
    audio.sfx('dash');
  }

  private handleAttack(): void {
    if (this.aerial.diving) return;
    if (input.pressed('attack') && this.attackTime <= 0) {
      this.attackTime = ROOK.attackMs;
      this.attackUp = input.down('up');
      this.aimTime = 0;
      this.swing++;
      playlog.swing();
      this.anims.stop();
      this.game.fx.slash(this, this.attackUp);
      audio.sfx('slash');
    }
    const elapsed = ROOK.attackMs - this.attackTime;
    if (this.attackTime > 0 && elapsed >= ROOK.attackActiveFromMs && elapsed <= ROOK.attackActiveToMs) {
      this.game.combat.melee(this.meleeRect(), this, this.swing);
    }
  }

  private meleeRect(): Rect {
    if (this.attackUp) return { x: this.x - 24, y: this.y - 76, w: 48, h: 46 };
    return { x: this.facing > 0 ? this.x - 4 : this.x - 40, y: this.y - 46, w: 44, h: 46 };
  }

  private handleShoot(): void {
    if (!input.pressed('shoot') || this.shotCooldown > 0 || !this.game.combat.canShoot()) return;
    this.shotCooldown = ROOK.shotCooldownMs;
    playlog.shot();
    this.aimTime = AIM_MS;
    this.attackTime = 0;
    this.aimUp = input.down('up');
    if (this.aimUp) this.game.combat.shoot(this.x + this.facing * 2, this.y - 40, 0, -1);
    else this.game.combat.shoot(this.x + this.facing * 16, this.y - 20, this.facing, 0);
    audio.sfx('shoot');
  }

  private applyFall(): void {
    if (this.dashing || this.aerial.diving) return;
    const falling = this.body.velocity.y > 0;
    this.body.setGravityY(falling ? (ROOK.fallGravityFactor - 1) * this.scene.physics.world.gravity.y : 0);
    if (this.body.velocity.y > ROOK.maxFallSpeed) this.body.setVelocityY(ROOK.maxFallSpeed);
  }

  private trackGround(): void {
    if (this.grounded && !this.wasGrounded) {
      this.game.fx.puff(this.x, this.y - 2, 0.5);
      audio.sfx('land');
    }
    this.wasGrounded = this.grounded;
    if (this.grounded && this.hurtTime <= 0 && this.game.isFirmGround(this.x, this.y)) {
      this.safe.x = this.x;
      this.safe.y = this.y;
    }
  }

  private animate(): void {
    if (this.hurtTime > 0) return this.loop('rook/hurt');
    if (this.dashing) return this.loop('rook/dash');
    if (this.aerial.diving) return this.loop('rook/dive');
    if (this.aerial.grip) return this.loop('rook/wall');
    if (this.attackTime > 0) return this.loop(this.attackUp ? 'rook/upslash' : 'rook/slash');
    const aiming = this.aimTime > 0;
    if (aiming && this.aimUp) return this.loop('rook/shootup');
    if (!this.grounded) {
      if (aiming) return this.loop('rook/airshoot');
      return this.loop(this.body.velocity.y < 0 ? 'rook/jump' : 'rook/fall');
    }
    if (Math.abs(this.body.velocity.x) > 12) return this.loop(aiming ? 'rook/runshoot' : 'rook/run');
    this.loop(aiming ? 'rook/shoot' : 'rook/idle');
  }

  /** Devuelve true si el golpe entró. `fromX` indica de dónde vino. */
  hurt(damage: number, fromX: number): boolean {
    if (!this.vulnerable || state.data.hp <= 0) return false;
    // En modo asistido, uno de cada dos golpes no quita vida.
    if (settings.assist) this.assistShield = !this.assistShield;
    if (!settings.assist || this.assistShield) state.data.hp = Math.max(0, state.data.hp - damage);
    playlog.hit(this.game.room.def.id);
    this.invulnerable = ROOK.invulnerableMs;
    this.hurtTime = ROOK.hurtLockMs;
    this.attackTime = 0;
    this.aerial.reset();
    this.body.setVelocity(this.x < fromX ? -150 : 150, -190);
    this.game.fx.shake(6, 180);
    this.game.combat.hitStop(80);
    audio.sfx('hurt');
    if (state.data.hp <= 0) this.game.onDeath();
    return true;
  }

  /** Vuelve al último lugar firme tras caer. */
  returnToSafety(): void {
    this.body.reset(this.safe.x, this.safe.y);
    this.body.setAllowGravity(true);
    this.dashTime = 0;
    this.aerial.reset();
    this.hurtTime = 120;
  }

  /** Pose fija para cinemáticas. */
  pose(key: string): void {
    this.anims.play(key, true);
  }
}
