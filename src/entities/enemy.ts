/** Contrato común de los enemigos y los cuatro primeros tipos. */
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import type { EnemyKind } from '../core/types';
import type { GameScene } from '../scenes/game';
import { Actor, approach, type BodyBox, PERSON_FEET } from './actor';

export interface Hit {
  damage: number;
  /** De dónde viene el golpe. */
  x: number;
  y: number;
  kind: 'melee' | 'shot';
}

export type HitResult = 'hurt' | 'blocked' | 'ignored';

/** Distancia a la que un enemigo se activa. */
const WAKE_RADIUS = 300;

export abstract class Enemy extends Actor {
  touchDamage = 1;
  /** Los jefes participan en cinemáticas y no se congelan con ellas. */
  readonly scripted: boolean = false;
  protected stunned = 0;

  constructor(protected readonly game: GameScene, x: number, y: number, frame: string, box: BodyBox, public hp: number) {
    super(game, x, y, frame, box);
    this.setDepth(DEPTH.enemy);
  }

  protected abstract act(dt: number): void;

  tick(dt: number): void {
    this.stunned -= dt;
    if (this.stunned > 0 || this.game.player.frozen) return;
    if (Math.abs(this.game.player.x - this.x) > WAKE_RADIUS) {
      this.body.setVelocityX(0);
      return;
    }
    this.act(dt);
  }

  takeHit(hit: Hit): HitResult {
    this.hp -= hit.damage;
    this.flash();
    this.stunned = 160;
    this.body.setVelocityX((this.x < hit.x ? -1 : 1) * (hit.kind === 'melee' ? 170 : 60));
    if (this.hp <= 0) this.die();
    return 'hurt';
  }

  /** La Chispa de Eco lo deja inmóvil un momento; el escudo también cae. */
  shock(ms: number): void {
    this.stunned = ms;
    this.body.setVelocityX(0);
    this.flash(160);
  }

  protected die(): void {
    audio.sfx('kill');
    this.game.fx.boom(this.x, this.body.center.y, 0.9);
    this.game.combat.onKill(this);
    this.destroy();
  }

  protected towardsPlayer(): 1 | -1 {
    return this.game.player.x > this.x ? 1 : -1;
  }

  /** Hay suelo firme un paso más adelante. */
  protected canStep(): boolean {
    return this.game.isFirmGround(this.x + this.facing * (this.body.width / 2 + 6), this.y);
  }
}

/** Rata de chatarra: patrulla y embiste al ver a Rook. */
class Rat extends Enemy {
  private charge = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'rat/run/0', { w: 28, h: 18, feet: 29 }, 3);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.charge -= dt;
    const rook = this.game.player;
    const sees = Math.abs(rook.x - this.x) < 130 && Math.abs(rook.y - this.y) < 40;
    if (sees && this.charge < -700) {
      this.face(this.towardsPlayer());
      this.charge = 650;
      this.body.setVelocityY(-120);
    }
    if (this.grounded && (this.body.blocked.left || this.body.blocked.right || !this.canStep())) this.face(-this.facing);
    this.body.setVelocityX(this.facing * (this.charge > 0 ? 135 : 45));
    this.loop('rat/run');
    this.anims.timeScale = this.charge > 0 ? 2 : 1;
  }
}

/** Vuela en su sitio y cae en picada. Lo comparten el murciélago y el dron explorador. */
class Diver extends Enemy {
  private readonly home: { x: number; y: number };
  private clock = Math.random() * 1000;
  private mode: 'hover' | 'warn' | 'dive' | 'rise' = 'hover';
  private modeTime = 0;

  constructor(game: GameScene, x: number, y: number, private readonly look: 'bat' | 'scout', hp: number) {
    super(game, x, y, `${look}/fly/0`, look === 'bat' ? { w: 18, h: 18, feet: 28 } : { w: 22, h: 22, feet: 31 }, hp);
    this.body.setAllowGravity(false);
    this.home = { x, y };
  }

  protected act(dt: number): void {
    this.clock += dt;
    this.modeTime -= dt;
    const rook = this.game.player;
    this[this.mode](rook.x, rook.y - 18);
    this.loop(this.mode === 'dive' && this.look === 'bat' ? 'bat/dive' : `${this.look}/fly`);
  }

  private set(mode: Diver['mode'], ms: number): void {
    this.mode = mode;
    this.modeTime = ms;
  }

  private hover(px: number, py: number): void {
    this.face(px - this.x);
    // Se acerca despacio, sin alejarse demasiado de su lugar.
    const targetX = this.home.x + Math.max(-90, Math.min(90, px - this.home.x));
    this.body.setVelocity((targetX - this.x) * 0.7, (this.home.y + Math.sin(this.clock / 260) * 9 - this.y) * 3);
    if (this.modeTime < -900 && Math.abs(px - this.x) < 110 && py > this.y) {
      this.set('warn', 420);
      audio.sfx('warn');
    }
  }

  private warn(px: number): void {
    this.face(px - this.x);
    this.body.setVelocity(0, -26);
    this.setTint(Math.floor(this.modeTime / 70) % 2 ? 0xff9090 : 0xffffff);
    if (this.modeTime > 0) return;
    this.clearTint();
    const { player } = this.game;
    const dx = player.x - this.x;
    const dy = player.y - 14 - this.y;
    const length = Math.hypot(dx, dy) || 1;
    this.body.setVelocity((dx / length) * 235, (dy / length) * 235);
    this.set('dive', 750);
  }

  private dive(): void {
    if (this.modeTime <= 0 || this.body.blocked.down || this.body.blocked.left || this.body.blocked.right) this.set('rise', 900);
  }

  private rise(): void {
    this.body.setVelocity((this.home.x - this.x) * 1.2, (this.home.y - this.y) * 2);
    if (this.modeTime <= 0) this.set('hover', 0);
  }
}

/** Dron escudo: solo se le hace daño por la espalda o desde arriba. */
class ShieldDrone extends Enemy {
  private turning = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'shield/roll/0', { w: 26, h: 38, feet: 46 }, 5);
    this.face(-1);
  }

  protected act(dt: number): void {
    const want = this.towardsPlayer();
    if (want !== this.facing) {
      // Gira con lentitud: ese retraso es la ventana para golpearlo.
      this.turning += dt;
      this.body.setVelocityX(approach(this.body.velocity.x, 0, dt));
      if (this.turning > 850) {
        this.face(want);
        this.turning = 0;
      }
      return;
    }
    this.turning = 0;
    this.body.setVelocityX(this.canStep() ? this.facing * 52 : 0);
    this.loop('shield/roll');
  }

  override takeHit(hit: Hit): HitResult {
    const fromFront = Math.sign(hit.x - this.x) === this.facing;
    const fromAbove = hit.y < this.body.y - 4;
    if (fromFront && !fromAbove && this.stunned <= 200) {
      this.body.setVelocityX(-this.facing * 70);
      this.stunned = 90;
      return 'blocked';
    }
    return super.takeHit(hit);
  }
}

/** Tasador: guarda distancia y lanza tiza explosiva. */
class Tallyman extends Enemy {
  private cooldown = 900;
  private windup = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'tallyman/idle/0', { w: 16, h: 36, feet: PERSON_FEET }, 7);
    this.face(-1);
  }

  protected act(dt: number): void {
    const { player } = this.game;
    const distance = Math.abs(player.x - this.x);
    if (this.windup > 0) {
      this.windup -= dt;
      this.body.setVelocityX(0);
      if (this.windup <= 0) this.game.combat.lob(this.x + this.facing * 12, this.y - 34, player.x, player.y);
      return;
    }
    this.cooldown -= dt;
    this.face(this.towardsPlayer());
    if (this.cooldown <= 0 && distance < 250) {
      this.cooldown = 1500;
      this.windup = 420;
      audio.sfx('warn');
      this.loop('tallyman/throw');
      return;
    }
    if (this.cooldown > 1200) return;
    const retreat = distance < 70;
    this.body.setVelocityX(retreat ? -this.facing * 80 : distance > 170 ? this.facing * 60 : 0);
    this.loop(this.body.velocity.x ? 'tallyman/run' : 'tallyman/idle');
  }
}

export function spawnEnemy(game: GameScene, kind: EnemyKind, x: number, y: number): Enemy {
  switch (kind) {
    case 'rat': return new Rat(game, x, y);
    case 'bat': return new Diver(game, x, y, 'bat', 2);
    case 'scout': return new Diver(game, x, y, 'scout', 3);
    case 'shield': return new ShieldDrone(game, x, y);
    case 'tallyman': return new Tallyman(game, x, y);
  }
}
