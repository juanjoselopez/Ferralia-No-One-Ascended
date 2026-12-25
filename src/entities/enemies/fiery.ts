/** Lo que explota o escupe fuego en Pozo Negro: el Mechero, la Bomba andante y el Quemador. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { overlaps } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { Enemy, type Hit, type HitResult } from '../enemy';

const BLAST = { radius: 46, foeDamage: 6 } as const;

/** Explosión que hiere a todos: a Rook, a otros enemigos, y prende el gas. */
function blast(game: GameScene, x: number, y: number, source: Enemy): void {
  for (const enemy of [...game.combat.enemies]) {
    if (enemy === source || !enemy.active || !overlaps(around(x, y, BLAST.radius), enemy.hitbox())) continue;
    enemy.takeHit({ damage: BLAST.foeDamage, x, y, kind: 'shot', heavy: true, charged: true, blast: true });
  }
  game.combat.hazards.explode(x, y, BLAST.radius);
}

// ------------------------------------------------------------ Mechero

const BURNER = { nearPx: 58, speed: 58, swellMs: 820 } as const;

/** Un encendedor con alas. Se hincha y estalla; de un disparo, estalla antes, donde convenga. */
export class Burner extends Enemy {
  private clock = Math.random() * 3000;
  private swell = 0;
  private readonly home: { x: number; y: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'burner/idle/0', { w: 18, h: 18, feet: 26 }, 1);
    this.body.setAllowGravity(false);
    this.home = { x, y };
  }

  protected act(dt: number): void {
    this.clock += dt;
    const { player } = this.game;
    const [dx, dy] = [player.x - this.x, player.y - 24 - this.y];
    const far = Math.hypot(dx, dy) || 1;
    if (this.swell > 0) {
      this.swell += dt;
      this.body.setVelocity((dx / far) * 20, (dy / far) * 20);
      this.setScale(1 + (this.swell / BURNER.swellMs) * 0.55);
      if (this.swell > BURNER.swellMs) this.die();
      return;
    }
    this.loop('burner/idle');
    this.face(dx);
    if (far < BURNER.nearPx) {
      this.swell = 1;
      audio.sfx('warn');
      return this.loop('burner/swell');
    }
    const goal = far < 210 ? { x: dx, y: dy } : { x: this.home.x - this.x, y: this.home.y - this.y };
    const size = Math.hypot(goal.x, goal.y) || 1;
    this.body.setVelocity((goal.x / size) * BURNER.speed, (goal.y / size) * BURNER.speed + Math.sin(this.clock / 260) * 26);
  }

  protected override die(): void {
    const { game, x, y } = this;
    this.lastHit ??= 'shot';
    super.die();
    blast(game, x, y, this);
  }
}

// ------------------------------------------------------- Bomba andante

const WALKER = { nearPx: 170, speed: 66, fuseMs: 3500, throw: 350, up: -240, flyMs: 760 } as const;

/** Camina hacia Rook con la mecha prendida. De un golpe sale volando y estalla donde caiga. */
export class Walker extends Enemy {
  protected override readonly timed = true;
  private fuse = 0;
  private flying = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'walker/idle/0', { w: 20, h: 22, feet: 34 }, 1);
    this.touchDamage = 0;
  }

  protected act(dt: number): void {
    const { player } = this.game;
    const dx = player.x - this.x;
    if (!this.fuse) {
      this.loop('walker/idle');
      this.body.setVelocityX(0);
      if (Math.abs(dx) > WALKER.nearPx || Math.abs(player.y - this.y) > 70) return;
      this.fuse = WALKER.fuseMs;
      audio.sfx('warn');
    }
    this.fuse -= dt;
    this.loop('walker/run');
    this.face(dx);
    this.body.setVelocityX(this.canStep() ? this.facing * WALKER.speed : 0);
    this.setTint(Math.floor(this.fuse / (this.fuse < 700 ? 60 : 160)) % 2 ? 0xff9a70 : 0xffffff);
    if (this.fuse <= 0 || (Math.abs(dx) < 16 && Math.abs(player.y - this.y) < 30)) this.burst();
  }

  /** En el aire no piensa: solo espera chocar. */
  override tick(dt: number): void {
    if (!this.flying) return super.tick(dt);
    this.flying -= dt;
    this.angle += dt * 0.7;
    const hit = this.game.combat.enemies.some((enemy) => enemy !== this && enemy.active && overlaps(this.hitbox(), enemy.hitbox()));
    if (hit || this.flying <= 0 || this.body.blocked.left || this.body.blocked.right || (this.flying < WALKER.flyMs - 160 && this.grounded)) this.burst();
  }

  private burst(): void {
    if (!this.active) return;
    const { game, x, y } = this;
    this.lastHit ??= 'melee';
    this.flying = 0;
    this.die();
    blast(game, x, y - 12, this);
  }

  override takeHit(hit: Hit): HitResult {
    this.lastHit = hit.kind;
    if (hit.kind === 'shot' || hit.blast) {
      this.game.time.delayedCall(60, () => this.burst());
      return 'hurt';
    }
    if (this.flying) return 'ignored';
    this.flying = WALKER.flyMs;
    this.clearTint();
    this.loop('walker/idle');
    this.body.setVelocity((this.x < hit.x ? -1 : 1) * WALKER.throw, hit.launch ? WALKER.up * 1.5 : WALKER.up);
    return 'hurt';
  }
}

// ----------------------------------------------------------- Quemador

const TORCH = { nearPx: 210, warnMs: 680, fireMs: 900, restMs: 1500, reachPx: 128, backDamage: 5 } as const;

/** Cuelga de las torres y sopla fuego en línea recta. El Viento de Eco se lo devuelve. */
export class Torch extends Enemy {
  private clock = 800;
  private mode: 'rest' | 'warn' | 'fire' = 'rest';
  private readonly jet: Phaser.GameObjects.Sprite;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'torch/idle/0', { w: 24, h: 26, feet: 36 }, 9);
    this.body.setAllowGravity(false);
    this.jet = game.add.sprite(x, y, ATLAS, 'fx/firejet/0').setOrigin(0, 0.5).setDepth(DEPTH.fx).play('fx/firejet').setVisible(false);
    this.once('destroy', () => this.jet.destroy());
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const { player, combat, gas } = this.game;
    const dx = player.x - this.x;
    this.body.setVelocity(0, 0);
    const y = this.y - 12;
    if (this.mode === 'rest') {
      this.face(dx);
      this.loop('torch/idle');
      if (this.clock > 0 || Math.abs(dx) > TORCH.nearPx || Math.abs(player.y - 16 - y) > 60) return;
      [this.mode, this.clock] = ['warn', TORCH.warnMs];
      audio.sfx('warn');
      return this.loop('torch/warn');
    }
    if (this.mode === 'warn') {
      if (this.clock > 0) return;
      [this.mode, this.clock] = ['fire', TORCH.fireMs];
      audio.sfx('flare');
      this.jet.setVisible(true);
      return this.loop('torch/fire');
    }
    const reach = TORCH.reachPx * Math.min(1, (TORCH.fireMs - this.clock) / 220);
    this.jet.setPosition(this.x + this.facing * 12, y).setFlipX(this.facing < 0).setOrigin(this.facing < 0 ? 1 : 0, 0.5).setDisplaySize(Math.max(8, reach), 22);
    const rect = { x: this.facing > 0 ? this.x + 10 : this.x - 10 - reach, y: y - 8, w: reach, h: 16 };
    combat.hazards.strike(rect, this.x);
    gas.ignite(rect);
    if (this.clock > 0) return;
    this.quench();
  }

  private quench(): void {
    [this.mode, this.clock] = ['rest', TORCH.restMs];
    this.jet.setVisible(false);
  }

  /** La llama vuelve contra él. */
  override blow(direction: 1 | -1): void {
    const burning = this.mode === 'fire';
    this.quench();
    super.blow(direction);
    this.body.setVelocity(0, 0);
    if (burning) this.takeHit({ damage: TORCH.backDamage, x: this.x - direction * 20, y: this.y, kind: 'shot', heavy: true });
  }

  override shock(ms: number): void {
    this.quench();
    super.shock(ms);
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocity(0, 0);
    return result;
  }
}
