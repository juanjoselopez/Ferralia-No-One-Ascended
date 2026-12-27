/** El servicio de la casa Vantorre. Todos hacen muy bien algo que nadie necesita. */
import * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import { panned } from '../../systems/hearing';
import type { BodyBox } from '../actor';
import { Enemy, type Hit, type HitResult } from '../enemy';

/** Quien camina, avisa y pega: lo común de casi todos. */
abstract class Servant extends Enemy {
  protected clock = 0;
  protected mode: 'walk' | 'warn' | 'act' = 'walk';

  constructor(game: GameScene, x: number, y: number, private readonly look: string, box: BodyBox, hp: number, private readonly speed: number, private readonly seePx: number) {
    super(game, x, y, `${look}/walk/0`, box, hp);
    this.clock = 400 + Math.random() * 700;
  }

  protected sees(px = this.seePx): boolean {
    const { player } = this.game;
    return Math.abs(player.x - this.x) < px && Math.abs(player.y - this.y) < 70;
  }

  protected stroll(factor = 1): void {
    const { player } = this.game;
    if (this.sees()) this.face(player.x - this.x);
    else if (this.body.blocked.left || this.body.blocked.right || !this.canStep()) this.face(-this.facing);
    this.body.setVelocityX(this.canStep() ? this.facing * this.speed * factor : 0);
    this.loop(`${this.look}/walk`);
  }

  protected warn(ms: number): void {
    this.mode = 'warn';
    this.clock = ms;
    this.body.setVelocityX(0);
    this.loop(`${this.look}/warn`);
    audio.sfx('warn', panned(this.game, this.x, this.y, 0.6));
  }

  protected rest(ms: number): void {
    this.mode = 'walk';
    this.clock = ms;
  }
}

// -------------------------------------------------------------- Lacayo

const FOOTMAN = { hp: 26, speed: 38, seePx: 230, reachPx: 46, warnMs: 480, swingMs: 260, restMs: 1500 } as const;

/** Lleva una bandeja que nadie pidió. Con carga devuelve los disparos; sin ella es un señor con una bandeja. */
export class Footman extends Servant {
  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'footman', { w: 20, h: 44, feet: 62 }, FOOTMAN.hp, FOOTMAN.speed, FOOTMAN.seePx);
    this.charged = true;
    const shine = game.fx.glow(x, y, 0.5);
    const follow = (): void => void shine.setVisible(this.charged && this.active).setPosition(this.x + this.facing * 13, this.y - 34);
    game.events.on('postupdate', follow);
    this.once('destroy', () => {
      game.events.off('postupdate', follow);
      shine.destroy();
    });
  }

  override disarm(): boolean {
    const had = this.charged;
    this.charged = false;
    if (had) this.drained();
    return had;
  }

  override takeHit(hit: Hit): HitResult {
    const front = (hit.x - this.x) * this.facing > 0;
    if (!this.charged || !front || hit.kind === 'dive' || hit.blast) return super.takeHit(hit);
    if (hit.kind === 'shot' && !hit.charged) {
      const { player } = this.game;
      const far = Math.hypot(player.x - this.x, player.y - 20 - (this.y - 32)) || 1;
      this.game.combat.hazards.spit(this.x + this.facing * 20, this.y - 32, ((player.x - this.x) / far) * 230, ((player.y - 20 - (this.y - 32)) / far) * 230, true);
      return 'blocked';
    }
    // Un golpe pesado le vuelca la bandeja.
    if (hit.heavy || hit.charged) {
      this.disarm();
      return super.takeHit(hit);
    }
    return super.takeHit({ ...hit, damage: hit.damage * 0.4 });
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (this.mode === 'warn') {
      if (this.clock > 0) return;
      this.mode = 'act';
      this.clock = FOOTMAN.swingMs;
      this.loop('footman/swing');
      audio.sfx('slashHeavy', panned(this.game, this.x, this.y));
      this.body.setVelocityX(this.facing * 150);
      this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - FOOTMAN.reachPx, y: this.y - 48, w: FOOTMAN.reachPx, h: 42 }, this.x);
      return;
    }
    if (this.mode === 'act') {
      if (this.clock <= 0) this.rest(FOOTMAN.restMs);
      return;
    }
    this.stroll();
    if (this.clock <= 0 && this.sees(FOOTMAN.reachPx + 8)) this.warn(FOOTMAN.warnMs);
  }
}

// ------------------------------------------------------------- Plumero

const DUSTER = { hp: 14, speed: 74, seePx: 250, warnMs: 420, sweepMs: 620, sweep: 260, restMs: 1300, cleanPx: 60 } as const;

/** Limpia. Las minas, los discos y las marcas de Rook son, para él, suciedad. */
export class Duster extends Enemy {
  private clock = 900;
  private mode: 'roam' | 'warn' | 'sweep' = 'roam';
  private readonly home: { x: number; y: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'duster/walk/0', { w: 24, h: 24, feet: 40 }, DUSTER.hp);
    this.home = { x, y };
    this.body.setAllowGravity(false);
  }

  protected act(dt: number): void {
    const { player, mines, disc, spills } = this.game;
    this.clock -= dt;
    const [dx, dy] = [player.x - this.x, player.y - 24 - this.y];
    if (this.mode === 'warn') {
      this.body.setVelocity(-Math.sign(dx) * 24, 0);
      if (this.clock > 0) return;
      this.mode = 'sweep';
      this.clock = DUSTER.sweepMs;
      const far = Math.hypot(dx, dy) || 1;
      this.face(dx);
      this.body.setVelocity((dx / far) * DUSTER.sweep, (dy / far) * DUSTER.sweep);
      this.loop('duster/sweep');
      audio.sfx('gust', panned(this.game, this.x, this.y, 0.7));
      // Lo que Rook dejó en el suelo desaparece sin hacer ruido.
      mines.wipe(this.x, this.y, DUSTER.cleanPx * 2);
      disc.recall();
      spills.wipe(this.x, this.y, DUSTER.cleanPx * 2);
      return;
    }
    if (this.mode === 'sweep') {
      if (Math.random() < 0.4) this.game.fx.puff(this.x, this.y - 10, 0.5);
      if (this.clock > 0) return;
      this.mode = 'roam';
      this.clock = DUSTER.restMs;
    }
    this.loop('duster/walk');
    const near = Math.hypot(dx, dy) < DUSTER.seePx;
    const goal = near ? { x: player.x - Math.sign(dx || 1) * 78, y: player.y - 74 } : this.home;
    this.face(dx);
    this.body.setVelocity(Phaser.Math.Clamp((goal.x - this.x) * 1.8, -DUSTER.speed, DUSTER.speed), Phaser.Math.Clamp((goal.y - this.y) * 1.8 + Math.sin(this.game.time.now / 300) * 14, -DUSTER.speed, DUSTER.speed));
    if (!near || this.clock > 0) return;
    this.mode = 'warn';
    this.clock = DUSTER.warnMs;
    this.loop('duster/warn');
    audio.sfx('squeak', panned(this.game, this.x, this.y, 0.7));
  }
}

// ----------------------------------------------------- Cisne de fuente

const SWAN = { hp: 20, speed: 58, seePx: 210, warnMs: 560, jetMs: 760, jetPx: 128, tickMs: 260, restMs: 1700 } as const;

/** Se desliza y corta el paso con agua. Con la carga se le va la presión. */
export class Swan extends Servant {
  override readonly aquatic = true;
  private readonly spray: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'swan', { w: 34, h: 30, feet: 50 }, SWAN.hp, SWAN.speed, SWAN.seePx);
    this.charged = true;
    this.spray = game.add.graphics().setDepth(DEPTH.fx);
    this.once('destroy', () => this.spray.destroy());
  }

  override drained(): void {
    super.drained();
    this.spray.clear();
    this.rest(1e9);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.spray.clear();
    if (this.mode === 'warn') {
      if (this.clock > 0) return;
      this.mode = 'act';
      this.clock = SWAN.jetMs;
      this.loop('swan/spit');
      audio.sfx('splash', panned(this.game, this.x, this.y));
      return;
    }
    if (this.mode === 'act') {
      const long = SWAN.jetPx * Math.min(1, (SWAN.jetMs - this.clock) / 180);
      const [x, y] = [this.x + this.facing * 18, this.y - 33];
      this.spray.fillStyle(0x7ad0e8, 0.55).fillRect(this.facing > 0 ? x : x - long, y - 6, long, 12).fillStyle(0xf0feff, 0.9).fillRect(this.facing > 0 ? x : x - long, y - 2, long, 4);
      this.game.combat.hazards.strike({ x: this.facing > 0 ? x : x - long, y: y - 7, w: long, h: 16 }, this.x);
      if (this.clock <= 0) this.rest(SWAN.restMs);
      return;
    }
    this.stroll(this.charged ? 1 : 0.4);
    if (this.charged && this.clock <= 0 && this.sees(SWAN.jetPx + 10)) this.warn(SWAN.warnMs);
  }
}

// ------------------------------------------------------------- Retrato

const SITTER = { hp: 24, seePx: 190, fast: 104, grabPx: 22, holdMs: 1700, restMs: 1900, sway: 5 } as const;

/** Mirándolo de frente es un cuadro. Quien le da la espalda descubre que tiene brazos. */
export class Sitter extends Enemy {
  private clock = 0;
  private hold = 0;
  private grip?: { x: number; y: number; tugs: number } | undefined;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'sitter/still/0', { w: 26, h: 40, feet: 62 }, SITTER.hp);
    this.touchDamage = 0;
    this.once('destroy', () => this.release());
  }

  private get watched(): boolean {
    const { player } = this.game;
    return (this.x - player.x) * player.facing > 0;
  }

  private release(): void {
    if (this.grip && this.game.player.held === this.grip) this.game.player.letGo(-this.facing * 60);
    this.grip = undefined;
  }

  override takeHit(hit: Hit): HitResult {
    // De frente es madera y marco: aguanta el doble.
    const result = super.takeHit({ ...hit, damage: hit.damage * (this.anims.currentAnim?.key === 'sitter/still' && !hit.heavy ? 0.5 : 1) });
    if (this.grip) this.release();
    return result;
  }

  protected act(dt: number): void {
    const { player } = this.game;
    this.clock -= dt;
    if (this.grip) {
      this.hold -= dt;
      this.grip.x = this.x + this.facing * 15;
      this.body.setVelocityX(0);
      if (this.hold > 0 && this.grip.tugs < 5) return;
      const slow = this.hold <= 0;
      this.release();
      if (slow) player.hurt(1, this.x, false);
      this.clock = SITTER.restMs;
      return;
    }
    const near = Math.abs(player.x - this.x) < SITTER.seePx && Math.abs(player.y - this.y) < 60;
    if (!near || this.watched || this.clock > 0) {
      this.body.setVelocityX(0);
      this.loop('sitter/still');
      if (near) this.face(player.x - this.x);
      return;
    }
    this.face(player.x - this.x);
    this.loop('sitter/reach');
    this.body.setVelocityX(this.canStep() ? this.facing * SITTER.fast : 0);
    if (Math.random() < 0.03) audio.sfx('creak', panned(this.game, this.x, this.y, 0.6));
    if (Math.abs(player.x - this.x) > SITTER.grabPx || !player.vulnerable || player.held) return;
    this.grip = { x: this.x + this.facing * 15, y: player.y, tugs: 0 };
    player.held = this.grip;
    this.hold = SITTER.holdMs;
    audio.sfx('grip', panned(this.game, this.x, this.y));
    if (this.game.once('sitter.met')) this.game.ui.hint('hint.shake', 3000);
  }
}

// ---------------------------------------------------- Olla de presión

const COOKER = { hp: 18, speed: 46, seePx: 200, warnMs: 700, run: 190, fuseMs: 2100, radius: 58, restMs: 700 } as const;

/** Corre silbando y explota. Fría es una olla. */
export class Cooker extends Servant {
  override readonly volatile = true;
  private cold = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'cooker', { w: 26, h: 26, feet: 40 }, COOKER.hp, COOKER.speed, COOKER.seePx);
  }

  override freeze(): void {
    this.cold = 4200;
    this.rest(this.cold);
    this.clearTint();
    super.freeze();
  }

  protected override die(): void {
    // Vencida mientras corre, estalla donde esté: también sirve contra los demás.
    if (this.mode === 'act' && this.active) this.burst();
    super.die();
  }

  private burst(): void {
    const { x, y } = this.middle;
    this.game.combat.hazards.explode(x, y, COOKER.radius);
    for (const enemy of [...this.game.combat.enemies]) if (enemy !== this && enemy.active && Math.hypot(enemy.x - x, enemy.middle.y - y) < COOKER.radius) enemy.takeHit({ damage: 12, x, y, kind: 'melee', heavy: true, blast: true });
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.cold -= dt;
    if (this.mode === 'warn') {
      this.setAngle(Math.sin(this.game.time.now / 26) * 5);
      if (this.clock > 0) return;
      this.setAngle(0);
      this.mode = 'act';
      this.clock = COOKER.fuseMs;
      this.loop('cooker/run');
      audio.sfx('siren', panned(this.game, this.x, this.y, 0.5));
      return;
    }
    if (this.mode === 'act') {
      if (this.body.blocked.left || this.body.blocked.right) this.face(-this.facing);
      this.body.setVelocityX(this.facing * COOKER.run);
      if (Math.random() < 0.4) this.game.fx.puff(this.x - this.facing * 10, this.y - 24, 0.6);
      if (this.clock > 0 && Math.abs(this.game.player.x - this.x) > 16) return;
      if (this.clock > 0 && Math.abs(this.game.player.y - this.y) > 30) return;
      this.die();
      return;
    }
    this.stroll(this.cold > 0 ? 0.3 : 1);
    if (this.cold <= 0 && this.clock <= 0 && this.sees(COOKER.seePx * 0.7)) this.warn(COOKER.warnMs);
  }
}

// ------------------------------------------------------ Guardia dorado

const GILDED = { hp: 44, speed: 34, seePx: 260, onMs: 2300, offMs: 1700, warnMs: 560, reachPx: 58, swingMs: 280, restMs: 1300 } as const;

/** El guardia de la Central con la armadura del Astillero. Con el pulso arriba, no hay golpe que le entre. */
export class Gilded extends Servant {
  private beat = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'gilded', { w: 28, h: 50, feet: 74 }, GILDED.hp, GILDED.speed, GILDED.seePx);
    this.charged = true;
    this.beat = Math.random() * GILDED.onMs;
  }

  private get shielded(): boolean {
    return this.charged && this.beat % (GILDED.onMs + GILDED.offMs) < GILDED.onMs;
  }

  override takeHit(hit: Hit): HitResult {
    if (this.shielded && !hit.blast) return 'blocked';
    return super.takeHit({ ...hit, damage: hit.damage * (hit.heavy || hit.charged ? 1 : 0.6), launch: false });
  }

  override tick(dt: number): void {
    this.beat += dt;
    super.tick(dt);
    if (this.active && !this.frozen) this.setTint(this.shielded ? (Math.floor(this.beat / 90) % 2 ? 0xfff0a8 : 0xffd870) : 0xffffff);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (this.mode === 'warn') {
      if (this.clock > 0) return;
      this.mode = 'act';
      this.clock = GILDED.swingMs;
      this.loop('gilded/swing');
      audio.sfx('slashHeavy', panned(this.game, this.x, this.y));
      this.game.fx.shake(3, 120);
      this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - GILDED.reachPx, y: this.y - 58, w: GILDED.reachPx, h: 56 }, this.x);
      if (this.charged) for (const lift of [-60, 0]) bead(this.game, this.x + this.facing * 30, this.y - 30, this.facing * 210, lift, { frame: 'fx/ember/0', lastMs: 900 });
      return;
    }
    if (this.mode === 'act') {
      if (this.clock <= 0) this.rest(GILDED.restMs);
      return;
    }
    this.stroll();
    if (this.clock <= 0 && this.sees(GILDED.reachPx + 40)) this.warn(GILDED.warnMs);
  }
}
