/** Los del Astillero: el Percebe, el Remachador, el Coracero y el Garfio de carga. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { listen } from '../../core/listen';
import type { GameScene } from '../../scenes/game';
import { rivet } from '../../systems/cargo';
import { panned } from '../../systems/hearing';
import { Enemy, type Hit, type HitResult } from '../enemy';

// ------------------------------------------------------------- Percebe

const BARNACLE = { shutMs: 1700, warnMs: 480, openMs: 1500, seePx: 210, spits: 3, everyMs: 380, speed: 150, lidPx: 30 } as const;

/** Cerrado aguanta a una persona de pie y no le entra nada. Abierto escupe agua, y ahí se le puede pegar. */
export class Barnacle extends Enemy {
  private mode: 'shut' | 'warn' | 'open' = 'shut';
  private clock = 700;
  private left = 0;
  private readonly lid: Phaser.Types.Physics.Arcade.ImageWithStaticBody;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'barnacle/shut/0', { w: 34, h: 28, feet: 42 }, 16);
    this.body.setAllowGravity(false).setImmovable(true);
    this.touchDamage = 0;
    // Tapa: se pisa desde arriba, como cualquier escalón.
    this.lid = game.physics.add.staticImage(x, y - BARNACLE.lidPx, ATLAS, 'fx/dot/0').setVisible(false);
    this.lid.setDisplaySize(36, 6).refreshBody();
    this.lid.body.checkCollision.down = this.lid.body.checkCollision.left = this.lid.body.checkCollision.right = false;
    game.physics.add.collider(game.player, this.lid, undefined, () => !game.player.dropping && this.mode === 'shut');
    this.once('destroy', () => this.lid.destroy());
  }

  override takeHit(hit: Hit): HitResult {
    if (this.mode === 'shut' && !hit.charged && !hit.blast) {
      this.game.fx.spark(this.x, this.y - 20);
      return 'blocked';
    }
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocity(0, 0);
    return result;
  }

  protected act(dt: number): void {
    const { game } = this;
    const { player } = game;
    this.body.setVelocity(0, 0);
    this.clock -= dt;
    if (this.clock > 0) return void (this.mode === 'open' && this.spit(dt));
    if (this.mode === 'shut') {
      const on = Math.abs(player.x - this.x) < 22 && player.y < this.y - 20;
      if (Math.abs(player.x - this.x) > BARNACLE.seePx || Math.abs(player.y - this.y) > 170 || on) return void (this.clock = 300);
      this.mode = 'warn';
      this.clock = BARNACLE.warnMs;
      audio.sfx('creak', panned(game, this.x, this.y, 0.5));
      return this.loop('barnacle/warn');
    }
    if (this.mode === 'warn') {
      this.mode = 'open';
      this.clock = BARNACLE.openMs;
      this.left = 200;
      this.touchDamage = 1;
      return this.loop('barnacle/open');
    }
    this.mode = 'shut';
    this.clock = BARNACLE.shutMs;
    this.touchDamage = 0;
    this.loop('barnacle/shut');
  }

  private spit(dt: number): void {
    this.left -= dt;
    if (this.left > 0) return;
    this.left = BARNACLE.everyMs;
    const { player, combat } = this.game;
    const [x, y] = [this.x, this.y - 26];
    const aim = Math.atan2(player.y - 26 - y, player.x - x);
    combat.hazards.spit(x, y, Math.cos(aim) * BARNACLE.speed, Math.sin(aim) * BARNACLE.speed);
    audio.sfx('drip', panned(this.game, x, y));
  }
}

// ---------------------------------------------------------- Remachador

const RIVETER = { speed: 40, seePx: 250, closePx: 58, keepPx: 150, aimMs: 560, restMs: 1500, burst: 3, everyMs: 170, shotSpeed: 270 } as const;

/** De lejos, tres remaches seguidos. De cerca, la pistola es demasiado larga y no le queda más que retroceder. */
export class Riveter extends Enemy {
  private mode: 'walk' | 'aim' | 'shoot' = 'walk';
  private clock = 800;
  private shots = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'riveter/run/0', { w: 24, h: 44, feet: 60 }, 20);
    this.loop('riveter/run');
  }

  protected act(dt: number): void {
    const { game } = this;
    const { player } = game;
    this.clock -= dt;
    const dx = player.x - this.x;
    const near = Math.abs(dx) < RIVETER.closePx;
    if (this.mode !== 'walk') {
      this.body.setVelocityX(0);
      if (near && this.mode === 'aim') return this.rest();
      if (this.clock > 0) return;
      if (this.mode === 'aim') [this.mode, this.shots] = ['shoot', 0];
      if (this.shots >= RIVETER.burst) return this.rest();
      this.shots++;
      this.clock = RIVETER.everyMs;
      this.loop('riveter/shoot');
      const [x, y] = [this.x + this.facing * 26, this.y - 25];
      const aim = Math.max(-0.5, Math.min(0.5, Math.atan2(player.y - 20 - y, Math.abs(player.x - x))));
      rivet(game, x, y, this.facing * Math.cos(aim) * RIVETER.shotSpeed, Math.sin(aim) * RIVETER.shotSpeed);
      audio.sfx('shoot', panned(game, x, y));
      return;
    }
    const seen = Math.abs(dx) < RIVETER.seePx && Math.abs(player.y - this.y) < 110;
    if (seen) this.face(dx);
    if (seen && !near && this.clock <= 0) {
      this.mode = 'aim';
      this.clock = RIVETER.aimMs;
      audio.sfx('grip', panned(game, this.x, this.y));
      return this.loop('riveter/aim');
    }
    // Busca distancia: si Rook se acerca, retrocede sin darle la espalda.
    const way = near ? -this.facing : Math.abs(dx) > RIVETER.keepPx ? this.facing : 0;
    const firm = way !== 0 && game.isFirmGround(this.x + way * 20, this.y);
    this.body.setVelocityX(seen && firm ? way * RIVETER.speed : 0);
    if (seen && firm) this.loop('riveter/run');
    else this.anims.stop();
  }

  private rest(): void {
    this.mode = 'walk';
    this.clock = RIVETER.restMs;
    this.loop('riveter/run');
  }
}

// ------------------------------------------------------------ Coracero

const PLATED = { plate: 7, core: 9, seePx: 240, speeds: [128, 88, 58, 34], raiseMs: [330, 430, 540, 680], slamMs: 460, restMs: [380, 620, 860, 1100], reachPx: 54 } as const;

/** Cada chapa que pierde lo vuelve más rápido. Hay que terminarlo de una vez, o dejarlo pesado. */
export class Plated extends Enemy {
  private plates = 3;
  private mode: 'walk' | 'raise' | 'slam' = 'walk';
  private clock = 500;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'plated/run3/0', { w: 28, h: 50, feet: 73 }, PLATED.plate);
    this.loop('plated/run3');
  }

  override takeHit(hit: Hit): HitResult {
    // Lo que sobra de un golpe no pasa a la chapa siguiente: son tres, siempre.
    if (this.plates > 0 && this.hp - hit.damage <= 0) {
      this.plates--;
      this.hp = this.plates ? PLATED.plate : PLATED.core;
      this.flash();
      this.stunned = 260;
      this.body.setVelocity(Math.sign(this.x - hit.x) * 120, -90);
      this.game.fx.boom(this.x, this.y - 30, 0.8);
      const plate = this.game.add.image(this.x, this.y - 34, ATLAS, `fx/slab/${this.plates % 3}`).setScale(0.3).setDepth(DEPTH.fx);
      this.game.tweens.add({ targets: plate, x: this.x + Math.sign(hit.x - this.x) * 50, y: this.y - 4, angle: 220, duration: 420, ease: 'Quad.in', onComplete: () => plate.destroy() });
      audio.sfx('clank');
      this.mode = 'walk';
      this.clock = 200;
      this.loop(`plated/run${this.plates}`);
      return 'hurt';
    }
    return super.takeHit({ ...hit, launch: hit.launch === true && this.plates === 0 });
  }

  protected act(dt: number): void {
    const { player, combat, fx } = this.game;
    const { plates } = this;
    this.clock -= dt;
    const dx = player.x - this.x;
    if (this.mode === 'raise') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'slam';
      this.clock = PLATED.slamMs;
      this.loop(`plated/slam${plates}`);
      combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - PLATED.reachPx, y: this.y - 52, w: PLATED.reachPx, h: 52 }, this.x);
      fx.puff(this.x + this.facing * 34, this.y - 4, 1);
      audio.sfx('quake', panned(this.game, this.x, this.y));
      return;
    }
    if (this.mode === 'slam') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'walk';
      this.clock = PLATED.restMs[plates] ?? PLATED.slamMs;
      return this.loop(`plated/run${plates}`);
    }
    const seen = Math.abs(dx) < PLATED.seePx && Math.abs(player.y - this.y) < 80;
    if (seen) this.face(dx);
    if (seen && Math.abs(dx) < PLATED.reachPx - 8 && this.clock <= 0) {
      this.mode = 'raise';
      this.clock = PLATED.raiseMs[plates] ?? PLATED.slamMs;
      audio.sfx('grip', panned(this.game, this.x, this.y));
      return this.loop(`plated/raise${plates}`);
    }
    const go = seen && Math.abs(dx) > 22 && this.canStep();
    this.body.setVelocityX(go ? this.facing * (PLATED.speeds[plates] ?? 0) : 0);
    if (go) this.loop(`plated/run${plates}`);
    else this.anims.stop();
  }
}

// ----------------------------------------------------- Garfio de carga

const CLAW = { ropePx: 170, rangePx: 116, speed: 62, seePx: 26, dropPx: 230, warnMs: 480, dropSpeed: 330, liftSpeed: 150, haulSpeed: 120, tugs: 3, restMs: 1800 } as const;

/** Grúa chica: levanta lo que tiene abajo y lo suelta en la otra punta de su riel. A veces conviene dejarse llevar. */
export class Claw extends Enemy {
  override readonly conductive = true;
  private mode: 'patrol' | 'warn' | 'drop' | 'lift' | 'haul' = 'patrol';
  private clock = 600;
  private readonly home: { x: number; y: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'claw/open/0', { w: 34, h: 40, feet: 52 }, 18);
    this.body.setAllowGravity(false);
    this.home = { x, y };
    this.touchDamage = 0;
    this.loop('claw/open');
    const rope = game.add.graphics().setDepth(DEPTH.enemy - 1);
    const rail = game.add.graphics().setDepth(DEPTH.prop + 1).fillStyle(0x1a1828).fillRect(x - CLAW.rangePx - 14, y - CLAW.ropePx - 1, CLAW.rangePx * 2 + 28, 6).fillStyle(0x8a94a4).fillRect(x - CLAW.rangePx - 13, y - CLAW.ropePx, CLAW.rangePx * 2 + 26, 4);
    listen(game, 'postupdate', () => this.active && rope.clear().lineStyle(3, 0x1a1828).lineBetween(this.x, y - CLAW.ropePx, this.x, this.y - 50).lineStyle(1, 0xa8b0bc).lineBetween(this.x, y - CLAW.ropePx, this.x, this.y - 50));
    this.once('destroy', () => {
      rope.destroy();
      rail.setAlpha(0.6);
      this.release();
    });
  }

  private get holding(): boolean {
    return this.mode === 'lift' || this.mode === 'haul';
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocity(0, 0);
    return result;
  }

  override shock(ms: number): void {
    super.shock(ms);
    this.release();
  }

  private release(): void {
    const { player } = this.game;
    if (!this.holding) return;
    player.letGo(this.facing * 60);
    this.mode = 'patrol';
    this.clock = CLAW.restMs;
    if (this.active) this.loop('claw/open');
  }

  protected act(dt: number): void {
    const { game, home } = this;
    const { player } = game;
    this.clock -= dt;
    const dx = player.x - this.x;
    if (this.mode === 'patrol') {
      // Vuelve a su altura y va de punta a punta, atento a lo que pase abajo.
      const lift = home.y - this.y;
      if (Math.abs(this.x - home.x) > CLAW.rangePx) this.face(home.x - this.x);
      this.body.setVelocity(Math.abs(lift) > 6 ? 0 : this.facing * CLAW.speed, Math.max(-CLAW.liftSpeed, Math.min(CLAW.liftSpeed, lift * 6)));
      if (this.clock > 0 || Math.abs(dx) > CLAW.seePx || player.y < this.y || player.y - this.y > CLAW.dropPx || !player.vulnerable) return;
      this.mode = 'warn';
      this.clock = CLAW.warnMs;
      audio.sfx('warn', panned(game, this.x, this.y, 0.6));
      return this.loop('claw/warn');
    }
    if (this.mode === 'warn') {
      this.body.setVelocity(0, 0);
      if (this.clock <= 0) this.mode = 'drop';
      return;
    }
    if (this.mode === 'drop') {
      this.body.setVelocity(0, CLAW.dropSpeed);
      const caught = Math.abs(dx) < 22 && Math.abs(player.y - 20 - this.y) < 26 && player.vulnerable && !player.held;
      if (caught) {
        player.held = { x: this.x, y: this.y + 24, tugs: 0 };
        this.mode = 'lift';
        // Lo deja del otro lado de donde lo encontró.
        this.face(this.x > home.x ? -1 : 1);
        audio.sfx('grip');
        game.ui.hint('hint.claw', 4000);
        return this.loop('claw/hold');
      }
      if (this.y > home.y + CLAW.dropPx || game.room.isSolid(this.x, this.y + 4)) this.back();
      return;
    }
    const { held } = player;
    if (!held || held.tugs >= CLAW.tugs) return this.release();
    if (this.mode === 'lift') {
      this.body.setVelocity(0, -CLAW.liftSpeed);
      if (this.y <= home.y) this.mode = 'haul';
    } else {
      this.body.setVelocity(this.facing * CLAW.haulSpeed, 0);
      if ((this.x - home.x) * this.facing >= CLAW.rangePx) return this.release();
    }
    [held.x, held.y] = [this.x, this.y + 24];
  }

  private back(): void {
    this.mode = 'patrol';
    this.clock = CLAW.restMs;
    this.loop('claw/open');
  }
}
