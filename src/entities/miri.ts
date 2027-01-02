/**
 * Miri acompaña a Rook corriendo y saltando. Esquiva a los enemigos de un salto.
 * La mochila propulsora es su último recurso: solo la enciende para no caer al vacío
 * o para llegar a un lugar que no alcanza saltando, y la apaga apenas tiene suelo.
 * En vuelo no va en línea recta: sigue un camino que rodea muros y repisas (systems/airway.ts).
 * En agua limpia flota y nada detrás de Rook (systems/buoyancy.ts).
 */
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { WATER } from '../config/physics';
import { miriLook } from '../core/world';
import type { GameScene } from '../scenes/game';
import { airway, type Point } from '../systems/airway';
import type { Basin } from '../systems/basin';
import { buoy } from '../systems/buoyancy';
import { Actor, approach, PERSON_FEET } from './actor';
import type { Enemy } from './enemy';

const FOLLOW_GAP = 34;
/** Con alguien más en la fila, Miri cierra la marcha. */
const REAR_GAP = 62;
const EDGE_PX = 16;
const RUN_SPEED = 168;
const JUMP_SPEED = 375;
/** Nado: velocidad sobre la corriente, cuánto corrige según la distancia, y con qué fuerza. */
const SWIM = { speed: 190, pull: 4, accel: 900 } as const;
/** Cuánto más arriba tiene que estar Rook, ya en seco, para que ella salga del agua de un salto, y a qué distancia lo intenta. */
const CLIMB_OUT = { upPx: 12, nearPx: 70 } as const;
const FLY_SPEED = 300;
/** Qué tan rápido corrige el rumbo en vuelo: más alto, más brusco. */
const FLY_STEER = 8;
const FLY_ABOVE_PX = 22;
/** Vuelo mínimo, para que la mochila no parpadee. */
const MIN_FLIGHT_MS = 220;
/** Altura máxima desde la que apaga la mochila y se deja caer. */
const DROP_PX = 72;
/** Cuánto más arriba que Rook puede bajarse: más alto sería volver a quedar en otro piso. */
const LEVEL_PX = 56;
/** Cuánto intenta llegar por su cuenta antes de usar la mochila. */
const STUCK_MS = 650;
/** Cada cuánto vuelve a pensar el camino mientras vuela, y a qué distancia da por pasado un punto. */
const THINK_MS = 320;
const WAYPOINT_PX = 14;
/** Sin camino posible, por ejemplo tras una compuerta, atraviesa las paredes después de este tiempo. */
const LOST_MS = 700;
const NEAR_PX = 120;
/** Un enemigo más cerca que esto la hace saltar. */
const DANGER_X = 58;
const DANGER_Y = 26;
/** Más lejos que esto, vuela y cruza paredes: nunca se queda atrás. */
const LEASH_PX = 330;
/** Probabilidad de reaccionar a tiempo ante cada enemigo. No es perfecta a propósito. */
const DODGE_CHANCE = 0.75;
/** Cuánto tarda en volver a fijarse en un enemigo que no vio venir. */
const DISTRACTED_MS = 2200;
/** Tras tantos saltos seguidos sobre lo mismo, despega. */
const HOPS = { most: 3, againMs: 1500 } as const;

export type MiriMode = 'follow' | 'stay' | 'hack' | 'lever';

export class Miri extends Actor {
  mode: MiriMode = 'follow';
  /** Alguien más chico va entre Rook y ella. */
  rear = false;
  /** Pose fija para cinemáticas, sin la ropa: «sit». Vacía, se mueve sola. */
  posed = '';
  /** Golpes recibidos durante la escolta. */
  hits = 0;
  private flying = false;
  private flight = 0;
  private stuck = 0;
  /** Lo que le falta recorrer por el aire, y cuándo lo vuelve a pensar. */
  private path: Point[] = [];
  private think = 0;
  /** Está en pleno salto de esquive. */
  private dodging = false;
  /** Saltos seguidos sobre el mismo estorbo, y cuándo fue el último. */
  private hops = 0;
  private hopped = 0;
  /** Hasta cuándo sigue a salvo tras aterrizar de un esquive. */
  private safeUntil = 0;
  /** Enemigos ya evaluados: hasta cuándo los ignora, o 0 si los vio venir. */
  private readonly noticed = new Map<Enemy, number>();
  private leaping = false;
  /** La lleva una escena: su propia conducta no puede cambiarle la animación, o se vería quieta mientras avanza. */
  private led = false;
  private recover = 0;
  /** Dónde se apoya Rook, o dónde se apoyó por última vez: ahí lo alcanza. */
  private readonly stand: Point = { x: 0, y: 0 };
  private trying = false;
  /** Va corriendo detrás de Rook. */
  private pacing = false;
  /** El agua donde flota, si está en una. */
  private pool: Basin | undefined;

  constructor(private readonly game: GameScene, x: number, y: number) {
    super(game, x, y, 'miri/idle/0', { w: 14, h: 34, feet: PERSON_FEET });
    this.setDepth(DEPTH.miri);
    Object.assign(this.stand, { x: game.player.safe.x, y: game.player.safe.y });
  }

  /** Animación con la ropa que lleva hoy. */
  private look(action: string): string {
    return `${miriLook()}/${action}`;
  }

  tick(dt: number): void {
    if (this.leaping || this.led) return;
    this.soak(dt);
    if (this.posed) {
      this.body.setVelocityX(0);
      return this.loop(this.look(this.posed));
    }
    this.recover -= dt;
    if (this.recover > 0) return this.loop(this.look('scared'));
    if (this.mode === 'follow') return this.follow(dt);
    if (this.flying) this.land(this.game.footing.restBelow(this.x, this.y - 4));
    this.body.setVelocityX(0);
    if (this.pool && this.mode === 'stay') return this.loop(this.look('swim'));
    this.loop({ stay: this.look('idle'), hack: this.look('hack'), lever: this.look('lever') }[this.mode]);
  }

  /** Anota el suelo de Rook. Una pieza que sostiene vale tanto como una baldosa, aunque él no volvería ahí tras una caída. */
  private watch(): void {
    const { player: rook, footing } = this.game;
    if (rook.wade.medium === 'water') Object.assign(this.stand, { x: rook.x, y: footing.restBelow(rook.x, rook.y - 4) });
    else if (!rook.grounded) return;
    else Object.assign(this.stand, footing.under(rook) ? { x: rook.x, y: rook.y } : { x: rook.safe.x, y: rook.safe.y });
  }

  private follow(dt: number): void {
    this.watch();
    if (this.flying) return this.fly(dt);
    if (this.pool) return this.swim(this.pool, dt);
    // Sobre algo que se mueve, los pies a veces pierden el contacto un cuadro.
    if (!this.game.footing.steady(this) && !this.grounded) return this.airborne(dt);
    if (this.dodging && this.body.velocity.y >= 0) {
      this.dodging = false;
      this.safeUntil = this.scene.time.now + 200;
    }
    const rook = this.game.player;
    const dx = this.followX() - this.x;
    // Arranca cuando se queda atrás y para recién al llegar: con un solo límite, daba un paso y se detenía sin parar.
    const moving = Math.abs(dx) > (this.pacing ? 8 : 20);
    this.pacing = moving;
    const step = Math.sign(dx);

    const threat = this.threat();
    if (threat) return this.hopOver(threat);
    if (moving && this.overVoid(this.x + step * 16)) return this.takeOff();

    const wall = moving && (step > 0 ? this.body.blocked.right : this.body.blocked.left);
    // Rook está de pie en otro nivel, o hay una pared en medio.
    const apart = rook.grounded && (this.y - rook.y > 20 || (rook.y - this.y > 40 && !moving));
    this.trying = wall || apart;
    this.stuck = this.trying ? this.stuck + dt : 0;
    if (this.stuck > STUCK_MS || Math.abs(rook.x - this.x) > LEASH_PX) return this.takeOff();
    if (wall) this.body.setVelocityY(-JUMP_SPEED);

    // Aprieta el paso si se va quedando atrás.
    const hurry = 1 + Math.min(0.5, Math.max(0, Math.abs(dx) - 60) / 200);
    // Ya a su lado, corre a la par en vez de alcanzarlo y frenar.
    const beside = Math.abs(dx) < 40 && Math.abs(rook.body.velocity.x) > 60 && Math.sign(rook.body.velocity.x) === step;
    const pace = beside ? Math.min(RUN_SPEED, Math.abs(rook.body.velocity.x) + (Math.abs(dx) - 14) * 2) : RUN_SPEED * hurry;
    this.body.setVelocityX(moving ? step * pace : 0);
    this.face(moving ? dx : rook.x - this.x);
    this.loop(moving ? this.look('run') : this.look('idle'));
  }

  /** En el agua flota. De pie donde da fondo, camina como en seco. */
  private soak(dt: number): void {
    const was = this.pool;
    const basin = this.flying ? undefined : this.game.water?.at(this.x, this.y - 6);
    this.pool = basin && this.grounded && this.y - basin.surface <= WATER.floatPx ? undefined : basin;
    if (this.pool) buoy(this, this.pool.surface, dt);
    else if (was && !this.flying) this.body.setAllowGravity(true);
    if (!was && this.pool) {
      audio.sfx('splash');
      this.game.fx.puff(this.x, this.y - 8, 1);
    }
  }

  /** Nada detrás de Rook: la corriente la lleva igual que a él. Para salir, salta; si no llega, usa la mochila. */
  private swim({ def: { flow = 0 } }: Basin, dt: number): void {
    const rook = this.game.player;
    const threat = this.threat();
    if (this.body.velocity.y >= 0) this.dodging = false;
    if (threat && !this.dodging) return this.hopOver(threat);
    const dx = this.followX() - this.x;
    const wet = rook.wade.medium === 'water';
    const out = !wet && this.y - this.stand.y > CLIMB_OUT.upPx;
    const wall = Math.abs(dx) > 8 && (dx > 0 ? this.body.blocked.right : this.body.blocked.left);
    this.trying = wall || (out && Math.abs(dx) < CLIMB_OUT.nearPx);
    this.stuck = this.trying ? this.stuck + dt : 0;
    if (this.stuck > STUCK_MS || Math.abs(rook.x - this.x) > LEASH_PX) return this.takeOff();
    if (this.trying && this.body.velocity.y > -WATER.rise) this.body.setVelocityY(-JUMP_SPEED);
    const wish = dx * SWIM.pull + (wet ? rook.body.velocity.x : 0);
    const goal = Math.max(flow - SWIM.speed, Math.min(flow + SWIM.speed, wish));
    this.body.setVelocityX(approach(this.body.velocity.x, goal, (SWIM.accel * dt) / 1000));
    this.face(Math.abs(dx) > 20 ? dx : rook.x - this.x);
    this.loop(this.look('swim'));
  }

  /** En pleno salto: conserva el impulso y solo enciende la mochila si abajo no hay nada. */
  private airborne(dt: number): void {
    // Los saltos contra una pared también cuentan como intento: si no, saltaría para siempre.
    if (this.trying) this.stuck += dt;
    const dx = this.followX() - this.x;
    if (!this.dodging) this.body.setVelocityX(Math.abs(dx) > 14 ? Math.sign(dx) * RUN_SPEED : 0);
    this.loop(this.body.velocity.y < 0 ? this.look('jump') : this.look('fall'));
    if (this.body.velocity.y > 40 && this.overVoid(this.x)) this.takeOff();
  }

  /**
   * Si el enemigo embiste, salta en su sitio y lo deja pasar por debajo.
   * Si solo estorba, lo cruza por encima, salvo que del otro lado no haya suelo.
   */
  private hopOver(threat: Enemy): void {
    const { now } = this.scene.time;
    this.hops = now - this.hopped < HOPS.againMs ? this.hops + 1 : 0;
    this.hopped = now;
    // Algo que no se mueve de abajo, como un Topo: en vez de rebotar sobre él, se va volando.
    if (this.hops >= HOPS.most) {
      this.hops = 0;
      return this.takeOff();
    }
    const side = Math.sign(threat.x - this.x) || 1;
    const charging = threat.body.velocity.x * -side > 60;
    const stay = charging || this.overVoid(this.x + side * 90);
    this.body.setVelocity(stay ? 0 : side * RUN_SPEED, -JUMP_SPEED);
    this.dodging = true;
    this.face(side);
    this.loop(this.look('jump'));
  }

  private overVoid(x: number): boolean {
    return this.game.footing.restBelow(x, this.y - 4) >= this.game.room.heightPx;
  }

  /**
   * Lugar detrás de Rook, dentro de la sala y con suelo. Si ahí solo hay vacío,
   * espera en el último lugar firme: así no despega una y otra vez junto a un borde.
   */
  private followX(): number {
    const rook = this.game.player;
    const behind = Math.min(this.game.room.widthPx - EDGE_PX, Math.max(EDGE_PX, rook.x - rook.facing * (this.rear ? REAR_GAP : FOLLOW_GAP)));
    const firm = (x: number) => Math.abs(this.game.footing.restBelow(x, this.stand.y - 4) - this.stand.y) < 8;
    return firm(behind) && firm(behind - 8) && firm(behind + 8) ? behind : this.stand.x;
  }

  /** Enemigo que está por alcanzarla. */
  private threat(): Enemy | undefined {
    return this.game.combat.enemies.find((enemy) =>
      enemy.active && this.sees(enemy) && enemy.body.velocity.x * Math.sign(enemy.x - this.x) < 20 && !enemy.scripted && Math.abs(enemy.x - this.x) < DANGER_X && Math.abs(enemy.y - this.y) < DANGER_Y);
  }

  /** Decide una vez por acercamiento si lo ve venir. */
  private sees(enemy: Enemy): boolean {
    const { now } = this.scene.time;
    if (Math.abs(enemy.x - this.x) > DANGER_X) {
      if ((this.noticed.get(enemy) ?? 0) < now) this.noticed.delete(enemy);
      return false;
    }
    if (!this.noticed.has(enemy)) this.noticed.set(enemy, Math.random() < DODGE_CHANCE ? 0 : now + DISTRACTED_MS);
    return (this.noticed.get(enemy) ?? 0) < now;
  }

  private takeOff(): void {
    this.flying = true;
    this.dodging = false;
    this.flight = 0;
    this.stuck = 0;
    this.trying = false;
    this.think = 0;
    this.body.setAllowGravity(false).setVelocityY(-150);
    this.game.fx.puff(this.x, this.y - 4, 0.8);
    audio.sfx('jet');
  }

  private fly(dt: number): void {
    this.flight += dt;
    const { room, footing, player: rook } = this.game;
    const goal = { x: this.followX(), y: Math.min(rook.y, this.stand.y) - FLY_ABOVE_PX };
    this.think -= dt;
    if (this.think <= 0) {
      this.think = THINK_MS;
      this.path = airway(this.game, this, goal);
    }
    while (this.path[0] && Math.hypot(this.path[0].x - this.x, this.path[0].y - this.y) < WAYPOINT_PX) this.path.shift();
    // Por un camino pensado no choca con nada: las esquinas no la traban.
    this.body.checkCollision.none = this.path.length > 0 || this.flight > LOST_MS;
    const next = this.path.length > 1 ? this.path[0] ?? goal : goal;
    const [dx, dy] = [next.x - this.x, next.y - this.y];
    const distance = Math.hypot(dx, dy) || 1;
    const left = this.path.reduce((sum, point, i, all) => sum + (i ? Math.hypot(point.x - (all[i - 1]?.x ?? 0), point.y - (all[i - 1]?.y ?? 0)) : 0), distance);

    const speed = Math.min(FLY_SPEED + Math.max(0, left - 120), left * 5);
    const blend = Math.min(1, (dt / 1000) * FLY_STEER);
    const { velocity } = this.body;
    this.body.setVelocity(velocity.x + ((dx / distance) * speed - velocity.x) * blend, velocity.y + ((dy / distance) * speed - velocity.y) * blend);
    this.face(Math.abs(dx) > 10 ? dx : rook.x - this.x);
    this.loop(this.look('flyidle'));

    // Apenas hay suelo útil debajo, apaga la mochila y cae.
    const support = footing.restBelow(this.x, this.y - 2);
    const level = support - this.stand.y;
    const useful = support < room.heightPx && support - this.y < DROP_PX && level < 24 && level > -LEVEL_PX;
    // Bajarse lejos de Rook, aunque sea a la misma altura, puede ser quedar del otro lado de un muro.
    const together = this.path.length > 0 || this.clearTo(goal);
    if (this.flight > MIN_FLIGHT_MS && useful && together && left < NEAR_PX && !room.isSolid(this.x, this.y - 8)) this.stopFlight();
  }

  /** No hay un muro entre ella y ese punto. */
  private clearTo({ x, y }: Point): boolean {
    const steps = Math.ceil(Math.hypot(x - this.x, y - this.y) / 8);
    for (let i = 1; i < steps; i++) if (this.game.room.isSolid(this.x + ((x - this.x) * i) / steps, this.y - 16 + ((y - this.y) * i) / steps)) return false;
    return true;
  }

  private land(y: number): void {
    this.stopFlight();
    this.body.reset(this.x, Math.min(this.y, y));
  }

  private stopFlight(): void {
    this.flying = false;
    this.body.checkCollision.none = false;
    this.body.setAllowGravity(true);
  }

  /** Vuelo en arco hasta un punto exacto, para cinemáticas. */
  leapTo(x: number, y: number, ms = 420): Promise<void> {
    this.leaping = true;
    this.stopFlight();
    this.body.setEnable(false);
    this.face(x - this.x);
    const jet = Math.hypot(x - this.x, y - this.y) > 130;
    if (jet) audio.sfx('jet');
    const from = { x: this.x, y: this.y };
    const height = 46 + Math.max(0, from.y - y) * 0.4;
    return new Promise((resolve) => {
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          this.setPosition(from.x + (x - from.x) * k, from.y + (y - from.y) * k - Math.sin(k * Math.PI) * height);
          this.loop(jet ? this.look('flyidle') : k < 0.5 ? this.look('jump') : this.look('fall'));
        },
        onComplete: () => {
          this.body.setEnable(true);
          this.body.reset(x, y);
          this.leaping = false;
          resolve();
        },
      });
    });
  }

  /** Sale despedida de espaldas, sin mochila, y queda sentada donde cae. */
  async thrown(x: number, ms: number): Promise<void> {
    this.leaping = true;
    this.body.setEnable(false);
    this.loop(this.look('fall'));
    const { x: from, y: floor } = this;
    await new Promise<void>((resolve) => {
      this.scene.tweens.addCounter({
        from: 0, to: 1, duration: ms,
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          this.setPosition(from + (x - from) * k, floor - Math.sin(k * Math.PI) * 22);
        },
        onComplete: () => resolve(),
      });
    });
    this.body.setEnable(true);
    this.body.reset(x, floor);
    this.leaping = false;
    this.posed = 'sit';
    this.loop(this.look('sit'));
  }

  /** Entra a la sala detrás de Rook. */
  walkIn(x: number): void {
    this.leaping = true;
    this.body.setEnable(false);
    const { widthPx } = this.game.room;
    const from = x > widthPx / 2 ? widthPx + 24 : -24;
    this.setX(from);
    this.face(x - from);
    this.loop(this.look('run'));
    this.scene.tweens.add({
      targets: this, x, delay: 260, duration: (Math.abs(x - from) / RUN_SPEED) * 1000,
      onComplete: () => {
        this.body.setEnable(true);
        this.body.reset(x, this.y);
        this.leaping = false;
      },
    });
  }

  /** Camina hasta un punto durante una cinemática. */
  async runTo(x: number, speed = RUN_SPEED): Promise<void> {
    this.mode = 'stay';
    if (!this.grounded || this.flying) return this.leapTo(x, this.game.footing.restBelow(x, this.y - 4));
    this.face(x - this.x);
    const ms = (Math.abs(x - this.x) / speed) * 1000;
    this.recover = 0;
    this.led = true;
    this.loop(this.look('run'));
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({ targets: this, x, duration: ms, onComplete: () => resolve() });
    });
    this.led = false;
    this.body.reset(x, this.y);
    this.loop(this.look('idle'));
  }

  hurt(): void {
    // Un esquive a tiempo siempre cuenta, aunque caiga muy cerca.
    if (this.recover > 0 || this.leaping || this.flying || this.dodging || this.scene.time.now < this.safeUntil) return;
    this.hits++;
    this.recover = 1400;
    this.body.setVelocityX(0);
    this.flash();
  }
}
