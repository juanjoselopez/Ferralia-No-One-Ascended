/** Enemigos de la Cantera que se guían por el oído, o que hacen ruido por otros: Topo ciego, Gólem de veta y Prospector. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { NOISE } from '../../config/physics';
import { ATLAS } from '../../core/assets';
import { listen } from '../../core/listen';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import type { Hittable } from '../../systems/combat';
import { panned } from '../../systems/hearing';
import type { Ear, Sound } from '../../systems/noise';
import { Enemy, type Hit, type HitResult } from '../enemy';

// --------------------------------------------------------- Topo ciego

const MOLE = { speed: 168, stepPx: 44, startMs: 260, sniffMs: 1300, bitePx: 34, warnMs: 380, reachPx: 38, restMs: 640, high: 84 } as const;

/** No ve nada. Corre hacia el último ruido y muerde lo que haya ahí. */
export class Mole extends Enemy implements Ear {
  private mode: 'rest' | 'start' | 'run' | 'sniff' | 'bite' = 'rest';
  private clock = 0;
  private goal = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'mole/idle/0', { w: 26, h: 22, feet: 34 }, 9);
    this.touchDamage = 0;
    this.loop('mole/idle');
    this.once('destroy', game.noise.add(this));
  }

  hear({ x, y }: Sound): void {
    if (this.mode === 'bite' || Math.abs(y - this.y) > MOLE.high) return;
    this.goal = x;
    if (this.mode === 'run') return;
    this.mode = 'start';
    this.clock = MOLE.startMs;
    this.face(x - this.x);
    this.loop('mole/listen');
    this.body.setVelocityX(0);
    audio.sfx('squeak', panned(this.game, this.x, this.y));
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const { player } = this.game;
    const dx = player.x - this.x;
    const close = Math.abs(player.y - this.y) < 40;
    // De muy cerca, también oye los pasos.
    if (this.mode === 'rest' && close && Math.abs(dx) < MOLE.stepPx && Math.abs(player.body.velocity.x) > 40) return this.hear({ x: player.x, y: player.y, power: 0 });
    if ((this.mode === 'run' || this.mode === 'sniff') && close && Math.abs(dx) < MOLE.bitePx) return this.lunge(dx);
    if (this.mode === 'start' && this.clock <= 0) {
      this.mode = 'run';
      this.loop('mole/run');
    }
    if (this.mode === 'run') return this.chase();
    this.body.setVelocityX(0);
    if (this.mode === 'bite') return this.bite();
    if (this.mode === 'sniff' && this.clock <= 0) {
      this.mode = 'rest';
      this.loop('mole/idle');
    }
  }

  private chase(): void {
    const far = this.goal - this.x;
    this.face(far);
    this.touchDamage = 1;
    if (Math.abs(far) > 12 && this.canStep() && !this.body.blocked.left && !this.body.blocked.right) {
      this.body.setVelocityX(this.facing * MOLE.speed);
      return;
    }
    this.mode = 'sniff';
    this.touchDamage = 0;
    this.clock = MOLE.sniffMs;
    this.loop('mole/listen');
  }

  private lunge(dx: number): void {
    this.mode = 'bite';
    this.touchDamage = 0;
    this.clock = MOLE.warnMs;
    this.face(dx);
    this.loop('mole/bite');
    audio.sfx('warn', panned(this.game, this.x, this.y));
  }

  private bite(): void {
    if (this.clock > 0) return;
    if (this.touchDamage === 0 && this.clock > -40) {
      this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - MOLE.reachPx, y: this.y - 30, w: MOLE.reachPx, h: 30 }, this.x);
      audio.sfx('slash');
    }
    if (this.clock > -MOLE.restMs) return;
    this.mode = 'sniff';
    this.clock = MOLE.sniffMs;
    this.loop('mole/listen');
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(hit);
    if (this.active) this.hear({ x: hit.x, y: this.y, power: 0 });
    return result;
  }
}

// ----------------------------------------------------- Gólem de veta

const GOLEM = { armor: 2, most: 4, gatherPx: 120, throwMs: 2600, warnMs: 620, rangePx: 240, speed: 30, grow: 0.09 } as const;

/** Un bicho que se viste de piedras. Los golpes livianos rebotan; cada derrumbe cercano le da otra. */
export class Golem extends Enemy {
  private armor: number = GOLEM.armor;
  private clock = 900;
  private winding = false;
  private readonly gather = (x: number, y: number): void => {
    if (!this.active || Math.hypot(x - this.x, y - this.y) > GOLEM.gatherPx || this.armor >= GOLEM.most) return;
    this.armor++;
    this.dress();
    audio.sfx('rubble', panned(this.game, this.x, this.y, 0.6));
  };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'golem/idle/0', { w: 30, h: 32, feet: 46 }, 8);
    this.dress();
    game.rubble.push(this.gather);
    this.once('destroy', () => game.rubble.splice(game.rubble.indexOf(this.gather), 1));
  }

  private dress(): void {
    this.setScale(0.9 + this.armor * GOLEM.grow);
    this.loop(this.armor ? 'golem/run' : 'golem/bare');
  }

  protected act(dt: number): void {
    const { player, combat } = this.game;
    const dx = player.x - this.x;
    this.clock -= dt;
    this.face(dx);
    if (this.winding) {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.winding = false;
      this.clock = GOLEM.throwMs;
      combat.hazards.stone(this.x + this.facing * 16, this.y - 34, player.x, player.y - 8);
      this.dress();
      return;
    }
    // Sin piedras, huye a buscar más.
    const way = this.armor ? this.facing : -this.facing;
    this.body.setVelocityX(this.game.isFirmGround(this.x + way * 24, this.y) ? way * GOLEM.speed * (this.armor ? 1 : 3) : 0);
    if (!this.armor || this.clock > 0 || Math.abs(dx) > GOLEM.rangePx || Math.abs(player.y - this.y) > 110) return;
    this.winding = true;
    this.clock = GOLEM.warnMs;
    this.loop('golem/throw');
    audio.sfx('warn', panned(this.game, this.x, this.y));
  }

  override takeHit(hit: Hit): HitResult {
    if (hit.rubble) return 'ignored';
    if (!this.armor) return super.takeHit(hit);
    if (!hit.heavy && hit.kind !== 'dive') return 'blocked';
    this.armor--;
    this.dress();
    this.lastHit = hit.kind;
    this.game.fx.puff(this.x, this.y - 24, 1.3);
    this.stunned = 260;
    return 'hurt';
  }
}

// -------------------------------------------------------- Prospector

const PROSPECTOR = { speed: 62, wantPx: 120, plantMs: 3600, bendMs: 520, nearPx: 46, warnMs: 480, reachPx: 48, restMs: 760 } as const;
const PING = { everyMs: 1500, lifeMs: 9000, most: 2 } as const;

/** Pico a distancia: desde dónde lo lanza, cada cuánto y cuánto tarda en ir y volver. */
const PICK = { nearPx: 84, farPx: 250, highPx: 120, everyMs: 3600, warnMs: 640, restMs: 700, flightMs: 1050, arcPx: 26 } as const;

/** Deja sonares que hacen ruido por él. De cerca, usa la pica. */
export class Prospector extends Enemy {
  private mode: 'walk' | 'plant' | 'swing' | 'throw' | 'rest' = 'walk';
  private clock = 1200;
  /** Lo que falta para poder lanzar el pico otra vez. */
  private reload = 1500;
  private pings = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'prospector/idle/0', { w: 20, h: 40, feet: 62 }, 14);
    this.touchDamage = 0;
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.reload -= dt;
    const { player } = this.game;
    const dx = player.x - this.x;
    if (this.mode === 'walk') return this.walk(dx, Math.abs(player.y - this.y) < 60);
    this.body.setVelocityX(0);
    if (this.clock > 0) return;
    if (this.mode === 'swing') {
      this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - PROSPECTOR.reachPx, y: this.y - 48, w: PROSPECTOR.reachPx, h: 48 }, this.x);
      audio.sfx('slashHeavy');
      this.turn('rest', PROSPECTOR.restMs, 'swing2');
      return;
    }
    if (this.mode === 'throw') {
      this.hurl();
      return this.turn('rest', PICK.restMs, 'swing2');
    }
    if (this.mode === 'plant') this.leave();
    this.turn('walk', PROSPECTOR.plantMs, 'run');
  }

  private turn(mode: Prospector['mode'], ms: number, pose: string): void {
    this.mode = mode;
    this.clock = ms;
    this.loop(`prospector/${pose}`);
  }

  private walk(dx: number, level: boolean): void {
    this.face(dx);
    if (level && Math.abs(dx) < PROSPECTOR.nearPx) {
      audio.sfx('warn');
      return this.turn('swing', PROSPECTOR.warnMs, 'swing');
    }
    // De lejos, o con una vagoneta o una cinta en medio, lanza el pico.
    if (this.reload <= 0 && Math.abs(dx) > PICK.nearPx && Math.abs(dx) < PICK.farPx && Math.abs(this.game.player.y - this.y) < PICK.highPx) {
      this.reload = PICK.everyMs;
      audio.sfx('warn');
      return this.turn('throw', PICK.warnMs, 'swing');
    }
    if (this.clock <= 0 && this.pings < PING.most) return this.turn('plant', PROSPECTOR.bendMs, 'plant');
    const away = Math.abs(dx) < PROSPECTOR.wantPx ? -this.facing : Math.abs(dx) > PROSPECTOR.wantPx + 70 ? this.facing : 0;
    const firm = away && this.game.isFirmGround(this.x + away * 18, this.y);
    this.body.setVelocityX(firm ? away * PROSPECTOR.speed : 0);
    this.loop(firm ? 'prospector/run' : 'prospector/idle');
  }

  /** El pico va girando en arco y vuelve a su mano con una soga. */
  private hurl(): void {
    const { game, facing } = this;
    const sprite = game.add.sprite(this.x + facing * 16, this.y - 34, ATLAS, 'fx/pick/0').setDepth(DEPTH.fx);
    const reach = Math.min(PICK.farPx, Math.abs(game.player.x - this.x) + 24);
    const { source } = game.combat.hazards;
    let k = 0;
    audio.sfx('slashHeavy');
    game.combat.hazards.list.push({ sprite, tick: (dt) => {
      k += dt / PICK.flightMs;
      const out = Math.sin(Math.min(1, k) * Math.PI);
      sprite.setPosition(this.x + facing * (16 + out * reach), this.y - 34 - out * PICK.arcPx + (k > 0.5 ? 10 : 0)).setAngle(k * 1080 * facing);
      game.combat.hazards.strike(around(sprite.x, sprite.y, 9), sprite.x - facing * 20, source);
      return k < 1 && this.active;
    } });
  }

  /** Sonar clavado en el suelo: suena hasta que alguien lo rompe. */
  private leave(): void {
    const { game } = this;
    this.pings++;
    const sprite = game.add.image(this.x + this.facing * 14, this.y + 1, ATLAS, 'fx/ping/0').setOrigin(0.5, 1).setDepth(DEPTH.item);
    let [life, next]: [number, number] = [PING.lifeMs, 500];
    const end = (): void => {
      if (!sprite.active) return;
      const index = game.combat.hittables.indexOf(target);
      if (index >= 0) game.combat.hittables.splice(index, 1);
      this.pings--;
      game.fx.puff(sprite.x, sprite.y - 6, 0.7);
      sprite.destroy();
    };
    const target: Hittable = { rect: { x: sprite.x - 8, y: sprite.y - 18, w: 16, h: 18 }, onHit: end };
    game.combat.hittables.push(target);
    listen(game, 'update', () => pulse(game, sprite, () => {
      const dt = game.game.loop.delta;
      life -= dt;
      next -= dt;
      if (life <= 0) return end();
      sprite.setFrame(next < 200 ? 'fx/ping/1' : 'fx/ping/0');
      if (next > 0) return;
      next = PING.everyMs;
      audio.sfx('ping', panned(game, sprite.x, sprite.y));
      game.noise.emit({ x: sprite.x, y: sprite.y - 8, power: NOISE.hit, harsh: true });
    }));
  }
}

function pulse(game: GameScene, sprite: Phaser.GameObjects.Image, run: () => void): void {
  if (sprite.active && !game.player.frozen) run();
}
