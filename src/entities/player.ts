/** Rook: movimiento, guantelete e Impulso. El muro y la picada están en aerial.ts; la llave, en wrench.ts. */
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { BOOTS, RECALL, ROOK, WRENCH } from '../config/physics';
import { playlog } from '../core/playlog';
import { settings, state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import { Actor, approach, PERSON_FEET } from './actor';
import { Aerial } from './aerial';
import { Charge } from './charge';
import { Lance } from './lance';
import { Wrench } from './wrench';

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
  airDashUsed = false;
  airJumpUsed = false;
  /** Ráfaga que lo empuja; quien sopla la renueva en cada cuadro. */
  wind = 0;
  private shotCooldown = 0;
  private aimTime = 0;
  private aimUp = false;
  private hurtTime = 0;
  private invulnerable = 0;
  private ghostTime = 0;
  private dropTime = 0;
  private wasGrounded = true;
  private assistShield = true;
  private shots = 0;
  private readonly aerial: Aerial;
  private readonly wrench: Wrench;
  private readonly charge: Charge;
  private readonly lance: Lance;
  /** Cuánto lleva pulsada la Chispa; al sostenerla, Eco recuerda. */
  private sparkHeld = 0;

  constructor(private readonly game: GameScene, x: number, y: number) {
    super(game, x, y, 'rook/idle/0', { w: 14, h: 34, feet: PERSON_FEET });
    this.setDepth(DEPTH.player);
    this.safe = { x, y };
    this.aerial = new Aerial(game, this);
    this.wrench = new Wrench(game, this);
    this.charge = new Charge(game, this);
    this.lance = new Lance(game, this);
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
      this.wrench.cancel();
      this.charge.reset();
      this.lance.reset();
      this.dashTime = 0;
      this.body.setAllowGravity(true);
    } else if (this.hurtTime <= 0) {
      this.handleDash();
      if (this.dashing) {
        // La estocada alarga el Impulso lo que dura el golpe.
        if (this.wrench.tickDash()) this.dashTime = WRENCH.thrust.ms;
      } else {
        this.handleRun(dt);
        if (this.aerial.tickGrip()) this.airDashUsed = this.airJumpUsed = false;
        this.handleJump();
        this.handleDive();
        this.aerial.tickGlide();
        if (!this.aerial.diving) this.wrench.tick();
        if (this.lance.tick(dt)) this.aimTime = AIM_MS;
        if (this.wrench.busy) this.aimTime = 0;
        this.handleShoot(dt);
        this.handleEco(dt);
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
    this.wrench.countDown(dt);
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
    if (!this.wrench.busy) this.face(wish);
    const accel = this.grounded ? ROOK.accelGround : ROOK.accelAir * (this.aerial.diving ? 0.5 : 1);
    this.body.setVelocityX(approach(this.body.velocity.x, wish * ROOK.runSpeed + this.wind, accel * (dt / 1000)));
    this.wind = 0;
  }

  private handleDive(): void {
    const wasDiving = this.aerial.diving;
    if (this.aerial.tickDive()) this.airDashUsed = this.airJumpUsed = false;
    if (this.aerial.diving && !wasDiving) this.wrench.cancel();
  }

  private handleJump(): void {
    if (this.grounded) {
      this.coyote = ROOK.coyoteMs;
      this.airDashUsed = this.airJumpUsed = false;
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
    if (this.jumpBuffer > 0) this.boost();
    if (!this.aerial.bouncing && !this.aerial.gliding && !input.down('jump') && this.body.velocity.y < -ROOK.jumpSpeed * ROOK.jumpCut) {
      this.body.setVelocityY(-ROOK.jumpSpeed * ROOK.jumpCut);
    }
  }

  /** Segundo salto. Casi en el suelo se guarda la orden para el salto normal. */
  private boost(): void {
    if (!state.can('boots') || this.airJumpUsed || this.grounded || this.game.isFirmGround(this.x, this.y + BOOTS.landingPx)) return;
    this.jumpBuffer = 0;
    this.airJumpUsed = true;
    this.body.setVelocityY(-ROOK.jumpSpeed * BOOTS.factor);
    this.game.fx.boost(this.x, this.y);
    audio.sfx('dash');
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
    this.wrench.cancel();
    this.body.setAllowGravity(false).setVelocity(this.facing * ROOK.dashSpeed, 0);
    audio.sfx('dash');
  }

  /** Tocar: Chispa. Sostener: Recuerdo. */
  private handleEco(dt: number): void {
    if (input.pressed('spark')) this.game.eco?.spark();
    const before = this.sparkHeld;
    this.sparkHeld = input.down('spark') ? before + dt : 0;
    if (state.can('recall') && before < RECALL.holdMs && this.sparkHeld >= RECALL.holdMs) this.game.eco?.recall();
  }

  private handleShoot(dt: number): void {
    if (this.charge.tick(dt)) {
      this.aimTime = AIM_MS;
      this.wrench.cancel();
      this.aimUp = input.down('up');
      if (this.aimUp) this.game.combat.shootCharged(this.x + this.facing * 2, this.y - 40, 0, -1);
      else this.game.combat.shootCharged(this.x + this.facing * 16, this.y - 20, this.facing, 0);
      audio.sfx('missile');
      return;
    }
    if (!input.pressed('shoot') || this.shotCooldown > 0 || !this.game.combat.canShoot()) return;
    this.shotCooldown = state.skill('rapid') ? ROOK.rapidCooldownMs : ROOK.shotCooldownMs;
    playlog.shot();
    this.shots++;
    this.aimTime = AIM_MS;
    this.wrench.cancel();
    this.aimUp = input.down('up');
    const heavy = state.skill('heavyshot') && this.shots % ROOK.heavyShotEvery === 0;
    if (this.aimUp) this.game.combat.shoot(this.x + this.facing * 2, this.y - 40, 0, -1, heavy);
    else this.game.combat.shoot(this.x + this.facing * 16, this.y - 20, this.facing, 0, heavy);
    audio.sfx('shoot');
  }

  get gliding(): boolean {
    return this.aerial.gliding;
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
    if (this.grounded && this.hurtTime <= 0 && this.game.isFirmGround(this.x, this.y) && !this.game.molten?.covers(this.x)) {
      this.safe.x = this.x;
      this.safe.y = this.y;
    }
  }

  private animate(): void {
    if (this.hurtTime > 0) return this.loop('rook/hurt');
    if (this.wrench.thrusting) return this.loop(this.wrench.pose);
    if (this.dashing) return this.loop('rook/dash');
    if (this.aerial.diving) return this.loop('rook/dive');
    if (this.aerial.grip) return this.loop('rook/wall');
    if (this.wrench.busy) return this.loop(this.wrench.pose);
    const aiming = this.aimTime > 0;
    if (this.gliding && !aiming) return this.loop('rook/glide');
    if (aiming && this.aimUp) return this.loop('rook/shootup');
    if (!this.grounded) {
      if (aiming) return this.loop('rook/airshoot');
      return this.loop(this.body.velocity.y < 0 ? 'rook/jump' : 'rook/fall');
    }
    if (Math.abs(this.body.velocity.x) > 12) return this.loop(aiming ? 'rook/runshoot' : 'rook/run');
    this.loop(aiming ? 'rook/shoot' : 'rook/idle');
  }

  /** Devuelve true si el golpe entró. `fromX` indica de dónde vino. */
  hurt(damage: number, fromX: number, parry = true): boolean {
    if (!this.vulnerable || state.data.hp <= 0) return false;
    if (parry && state.can('counter') && this.wrench.fresh) {
      this.invulnerable = ROOK.invulnerableMs / 2;
      this.game.fx.levelUp(this);
      this.game.combat.hitStop(110);
      this.game.combat.riposte();
      audio.sfx('clank');
      return false;
    }
    // En modo asistido, uno de cada dos golpes no quita vida.
    if (settings.assist) this.assistShield = !this.assistShield;
    if (!settings.assist || this.assistShield) state.data.hp = Math.max(0, state.data.hp - damage);
    playlog.hit(this.game.room.def.id);
    this.invulnerable = ROOK.invulnerableMs;
    this.hurtTime = ROOK.hurtLockMs;
    this.wrench.cancel();
    this.charge.reset();
    this.lance.reset();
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
