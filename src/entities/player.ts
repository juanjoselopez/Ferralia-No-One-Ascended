/** Rook: movimiento, guantelete e Impulso. El muro y la picada están en aerial.ts; la llave, en wrench.ts. */
import muzzleMap from '../assets/bronya-muzzles.json';
import { audio } from '../audio/engine';
import { type Element, PANIC } from '../config/ailments';
import { DEPTH, TILE } from '../config/display';
import { CALM } from '../config/liquids';
import { BALLAST, CARRY } from '../config/hull';
import { BOOTS, HOOK, NOISE, RECALL, ROOK } from '../config/physics';
import { playlog } from '../core/playlog';
import { settings, state } from '../core/state';
import { rush } from '../rush/run';
import { MELEE, RANGED, type WeaponId, WEAPONS } from '../data/skills';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import { Actor, approach, PERSON_FEET, PERSON_HEIGHT } from './actor';
import { Aerial } from './aerial';
import { CableRide } from './cable';
import { Cannon } from './cannon';
import { Gauntlet } from './gauntlet';
import { Hook } from './hook';
import { Lance } from './lance';
import { Roll } from './roll';
import { Shackle } from './shackle';
import { Spiral } from './spiral';
import { Pigtails } from './pigtails';
import { Scarf } from './scarf';
import { Sprint } from './sprint';
import { Swim } from './swim';
import { Wade } from './wade';
import { Wrench } from './wrench';

const GHOST_EVERY_MS = 35;
/** Lo que ocupa Rook de pie. */
const [BODY_W, BODY_H] = [14, 34];
/** Cuánto se aparta de las púas el último lugar firme. */
const SAFE_GAP_PX = 20;
/** Parte de la velocidad que queda bajo una red. */
const SNARED = 0.25;
/** Un par de cuadros. */
const BORNE_MS = 45;
/** Desde qué empuje se nota que algo lo arrastra, y cada cuánto levanta polvo. */
const SLIDE = { leastPx: 18, dustMs: 170 } as const;
const STRUGGLE_MS = 260;
/** Paso tranquilo de las cinemáticas, y cuánto puede durar como mucho. */
const WALK_TO = { speed: 118, longestMs: 2400 } as const;
/** Al caer: lo que tarda en volver la imagen, y dónde espera Eco. */
const RETURN = { fadeMs: 380, ecoPx: 34 } as const;

/** Boca del cañón al apuntar hacia arriba: cuánto adelante del cuerpo y a qué altura. */
const ROOK_MUZZLE = [2, 40] as const;
const BRONYA_MUZZLE = muzzleMap['bronya/shootup/0'] as [number, number];

export class Player extends Actor {
  /** Mientras hay diálogo o cinemática, Rook no responde. */
  frozen = false;
  /** Último lugar firme, para volver tras caer a un pozo. */
  readonly safe = { x: 0, y: 0 };
  /** Desde qué altura viene cayendo. */
  private peak = 0;
  /** Lo usa quien lleva algo que se puede derramar. */
  onHurt?: () => void;

  /** Una cinemática lo lleva caminando. */
  private led = false;
  /** Pose que pidió una cinemática. Vale hasta que Rook vuelve a responder. */
  private posed = '';
  /** Dirección en que camina solo al entrar o salir de una sala. */
  private stroll: { direction: 1 | -1; until: number } | null = null;
  private coyote = 0;
  private jumpBuffer = 0;
  private dashTime = 0;
  private dashCooldown = 0;
  airDashUsed = false;
  airJumpUsed = false;
  /** Lo que le queda de estar bajo una red o en un abrazo. Golpear lo acorta y el Impulso lo rompe. */
  snare = 0;
  /** Lo que le queda de estar bajo el calmante: camina despacio. */
  drowsy = 0;
  /** En qué momento desvió el último golpe; con la Guardia, lo que venía volando vuelve. */
  parried = -1;
  /** Mareo por esporas: se invierten izquierda y derecha. */
  dizzy = 0;
  /** Ráfaga que lo empuja; quien sopla la renueva en cada cuadro. */
  wind = 0;
  /** Camina por el techo. */
  private upsideDown = false;
  private hurtTime = 0;
  private invulnerable = 0;
  private ghostTime = 0;
  private dropTime = 0;
  private wasGrounded = true;
  private assistShield = true;
  private readonly aerial: Aerial;
  readonly wrench: Wrench;
  private readonly gauntlet: Gauntlet;
  private readonly lance: Lance;
  readonly roll: Roll;
  readonly hook: Hook;
  readonly shackle: Shackle;
  readonly cable: CableRide;
  readonly wade: Wade;
  readonly swim: Swim;
  readonly spiral: Spiral;
  readonly cannon: Cannon;
  readonly sprint: Sprint;
  /** Velocidad de lo que pisa ahora o pisaba hace un instante: al saltar, se la lleva. */
  private carried = { x: 0, left: 0 };
  /** Lo que empuja en este cuadro sin que Rook camine: viento, marea o un barco inclinado. */
  private pushed = 0;
  private nextDust = 0;
  private borneUntil = 0;
  /** Quien juega está pidiendo caminar. */
  private trying = false;
  private slipping = false;
  /** Algo lo lleva colgado: dónde, y cuántas veces forcejeó. */
  held?: { x: number; y: number; tugs: number } | undefined;
  /** Cuánto lleva pulsada la Chispa; al sostenerla, Eco recuerda. */
  private sparkHeld = 0;

  constructor(private readonly game: GameScene, x: number, y: number) {
    super(game, x, y, state.guest ? 'miri/idle/0' : state.data.bronya ? 'bronya/idle/0' : 'rook/idle/0', { w: BODY_W, h: BODY_H, feet: PERSON_FEET });
    this.setDepth(DEPTH.player);
    this.safe = { x, y };
    this.aerial = new Aerial(game, this);
    this.wrench = new Wrench(game, this);
    this.aerial.onDiveEnd = () => this.wrench.meteor();
    this.gauntlet = new Gauntlet(game, this);
    this.lance = new Lance(game, this);
    this.roll = new Roll(game, this);
    this.hook = new Hook(game, this);
    this.shackle = new Shackle(game, this);
    this.cable = new CableRide(game, this);
    this.wade = new Wade(game, this);
    this.swim = new Swim(game, this);
    this.spiral = new Spiral(game, this);
    this.cannon = new Cannon(game, this);
    this.sprint = new Sprint(game, this);
    new Scarf(this);
    new Pigtails(this);
  }

  get dashing(): boolean {
    return this.dashTime > 0;
  }

  /** Cruza rejas de energía y enemigos. */
  get phasing(): boolean {
    return this.dashing && state.can('phase');
  }

  /** Todavía no se repone de un golpe. */
  get reeling(): boolean {
    return this.hurtTime > 0;
  }

  /** Cabeza abajo, con los pies en el techo. El cuerpo no se mueve: cambia de lugar el dibujo. */
  invert(on: boolean): void {
    const up = PERSON_FEET - BODY_H;
    // Los pies del dibujo dado vuelta tienen que quedar donde empieza el cuerpo.
    const top = PERSON_HEIGHT - PERSON_FEET;
    this.setFlipY(on).setOrigin(0.5, (on ? top + BODY_H : PERSON_FEET) / PERSON_HEIGHT);
    this.body.setOffset((this.width - BODY_W) / 2, on ? top : up);
    this.upsideDown = on;
  }

  /** Protección breve después de rebotar contra algo. */
  shield(ms: number): void {
    this.invulnerable = Math.max(this.invulnerable, ms);
  }

  /** Le acaban de quitar algo: si lo estaba usando, se corta. */
  shed(): void {
    if (this.dashing && !state.can('dash')) this.endDash();
    if (!state.can('grip')) this.aerial.reset();
    if (!state.can('hook')) this.hook.cut();
    this.sprint.reset();
    this.gauntlet.reset();
  }

  /** Aparece en otro lado: sin envión, con los dos saltos y un instante de resguardo. */
  settle(ms: number): void {
    this.dashTime = 0;
    this.aerial.reset();
    this.hook.cut();
    this.sprint.reset();
    this.airDashUsed = this.airJumpUsed = false;
    this.body.setAllowGravity(true).setVelocity(0, 0);
    this.shield(ms);
  }

  /** Una caja o una plataforma lo sostiene: el contacto a veces se pierde un cuadro, y sin esto parecería que cae. */
  borne(): void {
    this.borneUntil = this.game.time.now + BORNE_MS;
  }

  override get grounded(): boolean {
    return super.grounded || (this.borneUntil > this.game.time.now && this.body.velocity.y >= 0);
  }

  /** Lo que se mueve bajo los pies avisa a qué velocidad va. */
  carry(x: number): void {
    this.carried = { x, left: CARRY.graceMs };
  }

  /** Con tres remaches encima, todo cuesta más. */
  private get laden(): boolean {
    return this.game.ailments.active('ballast');
  }

  /** Calambre: el cuerpo no responde por un momento. */
  seize(ms: number): void {
    this.hurtTime = Math.max(this.hurtTime, ms);
    this.aerial.reset();
    this.wrench.cancel();
    this.gauntlet.reset();
    this.lance.reset();
    this.cable.drop();
    this.sprint.reset();
    this.body.setAllowGravity(true).setVelocityX(0);
  }

  /** Atraviesa plataformas al bajar. */
  get dropping(): boolean {
    return this.dropTime > 0;
  }

  get vulnerable(): boolean {
    return this.invulnerable <= 0 && !this.aerial.shielded && !this.roll.shielded && !this.dashing && !this.frozen && !this.walking;
  }

  get walking(): boolean {
    return this.stroll !== null;
  }

  /** Entra a la sala caminando desde fuera de la pantalla. */
  walkIn(direction: 1 | -1, distance: number): void {
    this.body.reset(this.x - direction * distance, this.y);
    this.startStroll(direction, this.x + direction * distance);
  }

  /**
   * Camina hasta un punto durante una cinemática. Es la forma de mover a Rook a la vista de quien juega:
   * `body.reset` lo hace aparecer de golpe y solo sirve con el telón cerrado.
   */
  walkTo(x: number): Promise<void> {
    const far = Math.abs(x - this.x);
    if (far < 3) return Promise.resolve();
    this.led = true;
    this.posed = '';
    this.body.setVelocityX(0).setAccelerationX(0);
    this.face(x - this.x);
    return new Promise((resolve) => {
      this.scene.tweens.add({
        targets: this, x, duration: Math.min(WALK_TO.longestMs, (far / WALK_TO.speed) * 1000),
        onUpdate: () => this.loop(this.grounded ? 'rook/run' : 'rook/fall'),
        onComplete: () => {
          this.led = false;
          this.body.reset(x, this.y);
          this.loop('rook/idle');
          resolve();
        },
      });
    });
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
    input.mirrored = this.dizzy > 0 && !this.frozen;
    if (this.frozen) {
      this.hook.cut();
      this.shackle.cut();
      this.cable.drop();
      this.aerial.reset();
      this.body.setAccelerationX(0).setVelocityX(0);
      this.wrench.cancel();
      this.gauntlet.reset();
      this.lance.reset();
      this.dashTime = 0;
      this.roll.end();
      this.sprint.reset();
      this.held = undefined;
      this.wind = 0;
      this.spiral.reset();
      this.cannon.reset();
      this.body.setAllowGravity(!this.swim.hover());
      if (this.wade.medium === 'water') this.wade.tick(dt);
    } else if (this.held) {
      this.dangle(this.held);
    } else if (this.hurtTime <= 0 && this.roll.tick()) {
      this.gauntlet.reset();
    } else if (this.hurtTime <= 0 && this.cannon.tick(dt)) {
      this.gauntlet.reset();
      this.wrench.cancel();
    } else if (this.hurtTime <= 0) {
      this.swapArms();
      if (this.swim.tick(dt)) this.fightAfloat(dt);
      else this.walk(dt);
    }
    if (this.hurtTime > -ROOK.reelMs) this.stayInside();
    this.applyFall();
    this.trackGround();
    this.animate();
  }

  /** Todo lo que se hace con los pies en el suelo, en el aire o a medio mojar. */
  private walk(dt: number): void {
    this.handleDash();
    if (this.roll.active) {
      // Empieza en este mismo cuadro.
    } else if (!this.dashing && this.cable.tick(dt)) {
      this.aerial.reset();
      this.wrench.cancel();
      this.gauntlet.tick(dt);
      this.handleEco(dt);
    } else if (this.hook.tick(dt)) {
      this.aerial.reset();
      this.wrench.cancel();
      this.gauntlet.tick(dt);
      this.handleEco(dt);
    } else if (this.dashing) {
      if (input.pressed('shoot') && state.can('disc') && this.game.disc.throw(this.x + this.facing * 14, this.y - 20, this.facing)) this.gauntlet.raise();
      if (this.wade.dashSpeed < Math.abs(this.body.velocity.x)) this.body.setVelocityX(this.facing * this.wade.dashSpeed);
      // La estocada alarga el Impulso lo que dura el golpe.
      this.dashTime = this.wrench.tickDash() || this.dashTime;
    } else {
      this.wade.tick(dt);
      this.sprint.tick(dt);
      this.handleRun(dt);
      this.sprint.ram();
      if (this.wade.medium === 'mud') this.aerial.reset();
      else if (this.aerial.tickGrip()) this.airDashUsed = this.airJumpUsed = false;
      if (!this.spiral.tick(dt)) this.handleJump();
      if (state.guest) return;
      this.handleDive();
      if (this.wade.medium === 'air') this.aerial.tickGlide();
      if (!this.aerial.diving) this.wrench.tick();
      if (this.lance.tick(dt)) this.gauntlet.raise();
      if (this.wrench.busy) this.gauntlet.lower();
      if (this.gauntlet.tick(dt)) this.wrench.cancel();
      this.handleEco(dt);
    }
  }

  /** Bajo el agua se pelea igual; lo que cambia es cómo se mueve. */
  private fightAfloat(dt: number): void {
    this.aerial.reset();
    this.hook.cut();
    this.cable.drop();
    this.sprint.reset();
    this.dashTime = 0;
    this.wrench.tick();
    if (this.lance.tick(dt)) this.gauntlet.raise();
    if (this.wrench.busy) this.gauntlet.lower();
    if (this.gauntlet.tick(dt)) this.wrench.cancel();
    this.handleEco(dt);
  }

  /** Colgado de algo que lo lleva: solo puede forcejear. Quien lo sostiene mira cuántas veces lo hizo. */
  private dangle(grip: { x: number; y: number; tugs: number }): void {
    this.hook.cut();
    this.cable.drop();
    this.aerial.reset();
    this.sprint.reset();
    this.dashTime = 0;
    this.body.reset(grip.x, grip.y);
    this.body.setAllowGravity(false);
    if (input.pressed('attack') || input.pressed('jump') || input.pressed('dash')) grip.tugs++;
  }

  /** Lo sueltan. */
  letGo(vx = 0): void {
    if (!this.held) return;
    this.held = undefined;
    this.body.setAllowGravity(true).setVelocity(vx, 0);
  }

  /** Cambia lo que lleva en la mano de golpear o en la de disparar. */
  private swapArms(): void {
    const next = <T extends WeaponId>(all: readonly T[], now: T): T => {
      const owned = all.filter((weapon) => state.owns(weapon));
      return owned[(owned.indexOf(now) + 1) % owned.length] ?? now;
    };
    const [melee, ranged] = [input.pressed('arm') ? next(MELEE, state.melee) : state.melee, input.pressed('gun') ? next(RANGED, state.ranged) : state.ranged];
    const changed = melee !== state.melee ? melee : ranged !== state.ranged ? ranged : undefined;
    if (!changed) return;
    Object.assign(state.data, { melee, ranged });
    this.gauntlet.reset();
    audio.sfx('select');
    this.game.ui.toast(WEAPONS[changed].name);
  }

  /** Un golpe junto a una puerta no cambia de sala: el retroceso se detiene antes de la salida. */
  private stayInside(): void {
    const { x: speed } = this.body.velocity;
    const edge = 1.5 * TILE + this.body.width;
    if ((this.x < edge && speed < 0) || (this.x > this.game.room.widthPx - edge && speed > 0)) this.body.setVelocityX(0).setAccelerationX(0);
  }

  private countDown(dt: number): void {
    this.coyote -= dt;
    this.jumpBuffer -= dt;
    this.dashCooldown -= dt;
    this.wrench.countDown(dt);
    this.gauntlet.countDown(dt);
    this.snare -= dt;
    this.dizzy -= dt;
    this.drowsy -= dt;
    this.hook.countDown(dt);
    this.shackle.tick(dt);
    this.cable.countDown(dt);
    this.hurtTime -= dt;
    this.dropTime -= dt;
    this.carried.left -= dt;
    this.aerial.countDown(dt);
    this.spiral.countDown(dt);
    this.roll.countDown(dt);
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
        // Durante el Impulso no hay gravedad y nadie «pisa»: se mira si hay suelo justo debajo.
        if (this.grounded || this.game.isFirmGround(this.x, this.y + 3)) this.sprint.credit();
        this.body.setVelocityX(this.facing * this.sprint.speed);
      }
    }
  }

  private handleRun(dt: number): void {
    if (this.aerial.steering) return;
    const wish = Number(input.down('right')) - Number(input.down('left'));
    // Al golpear en el suelo se conserva la dirección para no fallar el golpe.
    if (!this.wrench.busy) this.face(wish);
    const { x: speed } = this.body.velocity;
    // El envión del Garfio no se pierde hasta pisar o cambiar de rumbo.
    if (this.hook.flung && !this.grounded && Math.abs(speed) > ROOK.runSpeed && wish * speed >= 0) {
      this.body.setVelocityX(approach(speed, Math.sign(speed) * ROOK.runSpeed, HOOK.drag * (dt / 1000)));
      return;
    }
    const accel = this.grounded ? ROOK.accelGround : ROOK.accelAir * (this.aerial.diving ? 0.5 : 1);
    this.trying = wish !== 0;
    if (this.laden) this.wind = 0;
    this.pushed = this.wind;
    this.body.setVelocityX(approach(this.body.velocity.x, wish * this.sprint.speed * this.wade.factor * (this.snare > 0 ? SNARED : 1) * (this.drowsy > 0 ? CALM.slow : 1) + this.wind, accel * (dt / 1000)));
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
    if (this.snare > 0) {
      if (input.pressed('attack') || input.pressed('jump')) this.snare -= STRUGGLE_MS;
      this.jumpBuffer = 0;
    }
    if (this.jumpBuffer > 0 && input.down('down') && this.grounded && this.game.onPlatform(this)) {
      this.jumpBuffer = 0;
      this.coyote = 0;
      this.dropTime = 220;
      return;
    }
    if (this.wade.afloat || this.sprint.skimming) this.coyote = ROOK.coyoteMs;
    if (this.jumpBuffer > 0 && this.coyote > 0) {
      if (this.wade.medium !== 'air' || this.sprint.skimming) this.body.setAllowGravity(true);
      this.jumpBuffer = 0;
      this.coyote = 0;
      this.body.setVelocityY(-ROOK.jumpSpeed * (this.laden ? BALLAST.jump : 1));
      this.launch();
      this.game.fx.puff(this.x, this.y - 2, 0.6);
      audio.sfx('jump');
    }
    if (this.jumpBuffer > 0 && this.aerial.wallJump()) this.jumpBuffer = 0;
    if (this.jumpBuffer > 0) this.boost();
    if (!this.aerial.bouncing && !this.aerial.gliding && !input.down('jump') && this.body.velocity.y < -ROOK.jumpSpeed * ROOK.jumpCut) {
      this.body.setVelocityY(-ROOK.jumpSpeed * ROOK.jumpCut);
    }
  }

  /** El envión: se lleva la velocidad de lo que pisaba. */
  launch(): void {
    const { x, left } = this.carried;
    if (left <= 0 || Math.abs(x) < 20) return;
    const speed = this.body.velocity.x + x * CARRY.factor;
    this.body.setVelocityX(Math.max(-CARRY.most, Math.min(CARRY.most, speed)));
    this.hook.flung = true;
  }

  /** Segundo salto. Casi en el suelo se guarda la orden para el salto normal. */
  private boost(): void {
    // Subiendo más rápido que un salto, el segundo solo frenaría: se guarda para después.
    if (this.body.velocity.y < -ROOK.jumpSpeed) return;
    if (!state.can('boots') || this.airJumpUsed || this.grounded || this.game.isFirmGround(this.x, this.y + BOOTS.landingPx)) return;
    this.jumpBuffer = 0;
    this.airJumpUsed = true;
    this.body.setVelocityY(-ROOK.jumpSpeed * BOOTS.factor * (this.laden ? BALLAST.jump : 1));
    this.game.fx.boost(this.x, this.y);
    audio.sfx('dash');
  }

  private endDash(): void {
    this.dashTime = 0;
    this.airDashUsed = false;
    this.body.setAllowGravity(true);
    this.body.setVelocityX(this.facing * ROOK.runSpeed);
  }

  private handleDash(): void {
    if (this.hook.asked(this.dashing)) {
      if (this.dashing) this.endDash();
      return;
    }
    if (!input.pressed('dash') || this.hook.active || !state.can('dash') || this.dashCooldown > 0 || this.airDashUsed) return;
    const wish = Number(input.down('right')) - Number(input.down('left'));
    if (this.roll.begin()) {
      this.face(wish);
      this.dashCooldown = ROOK.dashCooldownMs;
      this.wrench.cancel();
      return;
    }
    this.face(wish);
    // Desde un muro, el Impulso sale hacia el lado libre.
    if (this.aerial.grip) this.face(-this.aerial.grip);
    this.aerial.reset();
    this.snare = 0;
    this.dashTime = ROOK.dashMs;
    this.game.noise.make(this.x, this.y - 16, NOISE.dash);
    this.dashCooldown = ROOK.dashCooldownMs;
    this.airDashUsed = !this.grounded;
    this.wrench.cancel();
    this.body.setAllowGravity(false).setVelocity(this.facing * this.wade.dashSpeed, 0);
    audio.sfx('dash');
  }

  /** Tocar: Chispa, o Destello con el Foco encendido. Sostener: Recuerdo. Con abajo: cambiar de chip. Con arriba: Foco. */
  private handleEco(dt: number): void {
    const { eco, lamp } = this.game;
    if (input.pressed('spark')) {
      if (input.down('up') && state.can('lamp')) lamp.toggle();
      else if (!(input.down('down') && eco?.swapChip())) {
        if (lamp.on) lamp.burst();
        else eco?.spark();
      }
    }
    const before = this.sparkHeld;
    this.sparkHeld = input.down('spark') && !lamp.on ? before + dt : 0;
    if (state.can('recall') && before < RECALL.holdMs && this.sparkHeld >= RECALL.holdMs) this.game.eco?.recall();
  }

  /** Sube de un impulso que no se recorta al soltar el salto. */
  leap(speed: number): void {
    this.aerial.bouncing = true;
    this.coyote = 0;
    this.body.setVelocityY(-speed);
  }

  get gliding(): boolean {
    return this.aerial.gliding;
  }

  private applyFall(): void {
    if (this.dashing || this.spiral.active || this.hook.active || this.cable.active || this.upsideDown || this.aerial.diving || this.swim.active || this.wade.medium !== 'air') return;
    const falling = this.body.velocity.y > 0;
    this.body.setGravityY(falling ? (ROOK.fallGravityFactor * (this.laden ? BALLAST.fall : 1) - 1) * this.scene.physics.world.gravity.y : 0);
    if (this.body.velocity.y > ROOK.maxFallSpeed) this.body.setVelocityY(ROOK.maxFallSpeed);
  }

  private trackGround(): void {
    if (this.grounded && !this.wasGrounded) {
      this.game.fx.puff(this.x, this.y - 2, 0.5);
      audio.sfx('land');
      if (this.y - this.peak > NOISE.fallPx && !this.frozen) this.game.noise.make(this.x, this.y, NOISE.land);
    }
    // Planear o ir despacio no cuenta como caída.
    this.peak = this.grounded || this.gliding || this.body.velocity.y < 60 ? this.y : Math.min(this.peak, this.y);
    this.wasGrounded = this.grounded;
    // Al borde de las púas no: volver ahí con la dirección apretada sería caer otra vez.
    const thorny = [-SAFE_GAP_PX, 0, SAFE_GAP_PX].some((dx) => this.game.room.isSpike(this.x + dx, this.y - 4));
    // Lo que frena por debajo de la sala tampoco es suelo: quien cayó durante una escena volvería siempre ahí.
    if (this.grounded && this.y <= this.game.room.heightPx && this.hurtTime <= 0 && !thorny && this.game.isFirmGround(this.x, this.y) && !this.game.molten?.covers(this.x)) {
      this.safe.x = this.x;
      this.safe.y = this.y;
    }
  }

  private animate(): void {
    if (this.led) return;
    if (!this.frozen) this.posed = '';
    if (this.posed) return this.loop(this.posed);
    if (this.hurtTime > 0) return this.loop('rook/hurt');
    if (this.wrench.thrusting) return this.still(this.wrench.frame);
    if (this.roll.active || this.spiral.active) return this.loop('rook/roll');
    if (this.hook.active || this.cable.active) return this.loop('rook/swing');
    if (this.dashing || this.swim.dashing) return this.loop('rook/dash');
    if (this.aerial.diving) return this.loop(this.wrench.divePose);
    if (this.aerial.grip) return this.loop('rook/wall');
    if (this.wrench.busy) return this.still(this.wrench.frame);
    const { aiming, up } = this.gauntlet;
    if (this.gliding && !aiming) return this.loop('rook/glide');
    if (aiming && up) return this.loop('rook/shootup');
    if (this.upsideDown) return this.loop(Math.abs(this.body.velocity.x) > 12 ? 'rook/run' : 'rook/idle');
    if (!this.grounded) {
      if (!aiming && this.swim.active) return this.loop('rook/swim');
      if (!aiming && this.wade.medium === 'water' && this.body.velocity.y > -ROOK.jumpSpeed / 2) return this.loop('rook/swim');
      if (aiming) return this.loop('rook/airshoot');
      return this.loop(this.body.velocity.y < 0 ? 'rook/jump' : 'rook/fall');
    }
    this.anims.timeScale = this.sprint.running ? 1 + (this.sprint.speed / ROOK.runSpeed - 1) * 1.1 : 1;
    // Solo camina quien quiere caminar: si algo lo arrastra, resbala con los pies firmes.
    const moving = Math.abs(this.body.velocity.x) > 12;
    this.slipping = !this.trying && (Math.abs(this.pushed) > SLIDE.leastPx || (this.slipping && moving));
    if (this.slipping) return aiming ? this.loop('rook/shoot') : this.slide();
    // Al sostener disparo, la marcha armada no alterna con reposo entre tiros.
    const walkingAim = aiming || (state.data.bronya && !state.guest && input.down('shoot') && !input.down('down'));
    if (moving) return this.loop(walkingAim ? 'rook/runshoot' : 'rook/run');
    this.loop(aiming ? 'rook/shoot' : 'rook/idle');
  }

  /** Lo arrastran: se afirma con los brazos abiertos y levanta polvo del lado del que viene. */
  private slide(): void {
    this.loop('rook/brace');
    const { now } = this.game.time;
    if (now < this.nextDust) return;
    this.nextDust = now + SLIDE.dustMs;
    this.game.fx.puff(this.x - Math.sign(this.pushed) * 9, this.y - 2, 0.4);
  }

  /** Devuelve true si el golpe entró. `fromX` indica de dónde vino; `element`, qué estado puede dejar. */
  hurt(damage: number, fromX: number, parry = true, element?: Element): boolean {
    if (!this.vulnerable || state.data.hp <= 0 || (rush.on && rush.over)) return false;
    // A Miri nadie la lastima en su propia casa: solo se asusta.
    if (state.guest) damage = 0;
    if (parry && state.can('counter') && this.wrench.fresh) {
      this.invulnerable = ROOK.invulnerableMs / 2;
      this.parried = this.game.time.now;
      this.game.fx.levelUp(this);
      this.game.combat.hitStop(110);
      this.game.combat.riposte();
      audio.sfx('clank');
      return false;
    }
    // En modo asistido, uno de cada dos golpes no quita vida.
    if (settings.assist) this.assistShield = !this.assistShield;
    const { extra, fling } = this.game.ailments.impact(element);
    if (!settings.assist || this.assistShield) state.data.hp = this.fused(Math.max(this.game.spare ? 1 : 0, state.data.hp - damage - (damage ? extra : 0)));
    if (rush.on) rush.hurt();
    else playlog.hit(this.game.room.def.id);
    this.hook.cut();
    this.cable.drop();
    this.sprint.reset();
    this.invulnerable = ROOK.invulnerableMs;
    if (this.wrench.planted && !fling && state.data.hp > 0) {
      this.game.fx.shake(4, 140);
      audio.sfx('hurt');
      return true;
    }
    this.hurtTime = fling ? PANIC.lockMs : ROOK.hurtLockMs;
    this.wrench.cancel();
    this.gauntlet.reset();
    this.lance.reset();
    this.aerial.reset();
    this.onHurt?.();
    this.body.setAllowGravity(true);
    const away = this.x < fromX ? -1 : 1;
    // Con miedo, un golpe cualquiera manda a volar.
    if (fling) this.body.setVelocity(away * PANIC.x, PANIC.y);
    else this.body.setVelocity(away * 150, -190);
    this.stayInside();
    this.game.fx.shake(6, 180);
    this.game.combat.hitStop(80);
    audio.sfx('hurt');
    if (state.data.hp <= 0) this.game.onDeath();
    return true;
  }

  /** «Fusible»: con la Lanza en la mano, el golpe que acabaría con Rook la quema a ella. Una vez por descanso. */
  private fused(hp: number): number {
    if (hp > 0 || state.melee !== 'lance' || state.fuseBlown || !state.skill('fuse')) return hp;
    state.fuseBlown = true;
    this.game.fx.levelUp(this);
    this.game.volts.zap(this.x - 24, this.y - 60, this.x + 20, this.y, 1.6, 420);
    this.game.ui.toast('skill.fuse');
    audio.sfx('zap');
    return 1;
  }

  /** Vuelve al último lugar firme tras caer. En negro, y con la cámara y Eco ya en su sitio cuando vuelve la imagen. */
  returnToSafety(): void {
    const { main } = this.game.cameras;
    main.fadeIn(RETURN.fadeMs, 13, 10, 24).centerOn(this.safe.x, this.safe.y - main.followOffset.y);
    this.game.eco?.setPosition(this.safe.x - RETURN.ecoPx, this.safe.y - RETURN.ecoPx);
    this.body.reset(this.safe.x, this.safe.y);
    this.body.setAllowGravity(true);
    this.dashTime = 0;
    this.roll.end();
    this.sprint.reset();
    this.hook.cut();
    this.cable.drop();
    this.wade.medium = 'air';
    this.swim.reset();
    this.spiral.reset();
    this.aerial.reset();
    this.hurtTime = 120;
  }

  /** De dónde sale un tiro hacia arriba: la boca del cañón. Con una pared encima, se corre hacia adentro. */
  get overhead(): [number, number] {
    let [reach, rise]: readonly [number, number] = state.data.bronya && !state.guest ? BRONYA_MUZZLE : ROOK_MUZZLE;
    const { room } = this.game;
    const buried = (up: number): boolean => room.isSolid(this.x + this.facing * reach, this.y - up);
    // Bajo un techo sale de más abajo; con una pared delante, de más cerca.
    while (rise > ROOK_MUZZLE[1] && buried(rise) && !buried(ROOK_MUZZLE[1])) rise -= 3;
    while (reach > ROOK_MUZZLE[0] && (buried(rise) || buried(20))) reach -= 4;
    return [this.x + this.facing * reach, this.y - rise];
  }

  /** Con la apariencia secreta, cada pose tiene su par. Las armas y las cadenas tienen sus propios cuadros. */
  private dressed(key: string): string {
    const skin = state.guest ? 'miri' : state.data.bronya ? 'bronya' : undefined;
    if (!skin) return key;
    const twin = state.data.bronya && !state.guest && /^(spear|maul|chained)\//.test(key)
      ? `bronya/${key}`
      : key.replace(/^(rook|chained)\//, `${skin}/`);
    const known = (name: string): boolean => this.scene.anims.exists(name) || this.texture.has(name);
    // Quien no es Rook nunca se ve como Rook: si le falta una pose, se queda de pie.
    return [twin, twin.replace(/\d+$/, '0')].find(known) ?? (/\/\d+$/.test(key) ? `${skin}/idle/0` : `${skin}/idle`);
  }

  override loop(key: string): void {
    const dressed = this.dressed(key);
    const { anims } = this;
    const previous = anims.currentAnim?.key;
    const stride = (name: string | undefined): boolean => name === 'bronya/run' || name === 'bronya/runshoot';
    const same = previous !== dressed && stride(previous) && stride(dressed) && anims.isPlaying;
    // De caminar a caminar disparando sigue la misma zancada: el mismo cuadro y lo que ya llevaba en pantalla.
    const { currentFrame, accumulator, nextTick } = anims;
    super.loop(dressed);
    const twin = same && currentFrame ? anims.currentAnim?.frames[currentFrame.index - 1] : undefined;
    if (twin) {
      anims.setCurrentFrame(twin);
      Object.assign(anims, { accumulator, nextTick });
    }
  }

  private still(frame: string): void {
    this.anims.stop();
    this.setFrame(this.dressed(frame));
  }

  /** Pose fija para cinemáticas. */
  pose(key: string): void {
    this.posed = key;
    this.loop(key);
  }
}
