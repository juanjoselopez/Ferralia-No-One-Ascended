/** Los que viven de la corriente al aire libre: el Pararrayos, el Carrete y el Medidor. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { state } from '../../core/state';
import type { GameScene } from '../../scenes/game';
import { panned } from '../../systems/hearing';
import type { Lure } from '../../systems/storm';
import { Enemy, type Hit, type HitResult } from '../enemy';

// ---------------------------------------------------------- Pararrayos

const RODMAN = { speed: 52, seePx: 230, keepPx: 92, raiseMs: 2300, restMs: 2100, tipPx: 80, stormMs: 1500 } as const;

/** No ataca: levanta la antena y deja que ataque el cielo. */
export class Rodman extends Enemy implements Lure {
  private mode: 'walk' | 'raise' = 'walk';
  private clock = 900;
  private summoned = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'rodman/run/0', { w: 22, h: 44, feet: 79 }, 15);
    this.loop('rodman/run');
    game.storm?.lures.push(this);
    this.once('destroy', () => {
      const { storm } = game;
      if (storm) storm.lures.splice(storm.lures.indexOf(this), 1);
    });
  }

  get raised(): boolean {
    return this.active && this.mode === 'raise' && this.stunned <= 0;
  }

  /** Está hecho para esto: el rayo no le hace nada. */
  strike(): void {
    if (this.active) this.loop('rodman/live');
  }

  override takeHit(hit: Hit): HitResult {
    // El rayo que llamó pasa por la antena y sigue de largo.
    if (hit.kind === 'shot' && this.mode === 'raise' && Math.abs(hit.x - this.x) < 3) return 'ignored';
    const result = super.takeHit(hit);
    if (this.active && this.mode === 'raise' && hit.heavy) this.lower();
    return result;
  }

  private lower(): void {
    this.mode = 'walk';
    this.clock = RODMAN.restMs;
    this.loop('rodman/run');
  }

  protected act(dt: number): void {
    const { player, storm } = this.game;
    this.clock -= dt;
    const dx = player.x - this.x;
    if (this.mode === 'raise') {
      this.body.setVelocityX(0);
      // Sin tormenta propia, el rayo lo pone él.
      this.summoned -= dt;
      if (!storm && this.summoned <= 0) {
        this.summoned = Infinity;
        this.call();
      }
      if (this.clock <= 0) this.lower();
      return;
    }
    this.face(dx);
    const near = Math.abs(dx) < RODMAN.seePx;
    if (near && this.clock <= 0 && this.grounded) {
      this.mode = 'raise';
      this.clock = RODMAN.raiseMs;
      this.summoned = 200;
      audio.sfx('grip', panned(this.game, this.x, this.y));
      return this.loop('rodman/raise');
    }
    // Se acerca a Rook para que le toque una parte.
    const go = near && Math.abs(dx) > RODMAN.keepPx && this.canStep();
    this.body.setVelocityX(go ? this.facing * RODMAN.speed : 0);
    if (go) this.loop('rodman/run');
    else this.anims.stop();
  }

  /** Rayo sobre un punto cercano, con aviso. */
  private call(): void {
    const { game } = this;
    const { player } = game;
    const x = this.x + Math.sign(player.x - this.x) * Math.min(Math.abs(player.x - this.x), 130);
    const floor = game.room.supportBelow(x, this.y - 40);
    const mark = game.add.image(x, floor - 3, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setTint(0x9adcff);
    game.tweens.add({ targets: mark, alpha: 0.35, duration: 110, yoyo: true, repeat: -1 });
    audio.sfx('warn', panned(game, x, floor, 0.6));
    game.time.delayedCall(RODMAN.stormMs * 0.6, () => {
      mark.destroy();
      if (!this.active || !this.raised) return;
      this.strike();
      game.volts.bolt(x, floor);
      game.combat.hazards.strike({ x: x - 16, y: floor - 140, w: 32, h: 140 }, x, 'shock');
    });
  }
}

// ------------------------------------------------------------- Carrete

const SPOOL = { speed: 118, seePx: 230, warnMs: 420, wireMs: 2600, gapPx: 44, restMs: 700, wires: 9 } as const;

/** Rueda por el suelo y deja detrás un cable vivo. El cable no distingue de quién es amigo. */
export class Spool extends Enemy {
  private mode: 'wait' | 'warn' | 'roll' = 'wait';
  private clock = 0;
  private laid = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'spool/roll/0', { w: 34, h: 40, feet: 46 }, 14);
    this.laid = x;
    this.setFrame('spool/roll/0');
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const dx = this.game.player.x - this.x;
    if (this.mode === 'wait') {
      this.body.setVelocityX(0);
      this.anims.stop();
      if (this.clock > 0 || Math.abs(dx) > SPOOL.seePx || Math.abs(this.game.player.y - this.y) > 90) return;
      this.face(dx);
      this.mode = 'warn';
      this.clock = SPOOL.warnMs;
      return this.loop('spool/warn');
    }
    if (this.mode === 'warn') {
      if (this.clock > 0) return;
      this.mode = 'roll';
      this.laid = this.x;
      return this.loop('spool/roll');
    }
    this.body.setVelocityX(this.facing * SPOOL.speed);
    if (Math.abs(this.x - this.laid) > SPOOL.gapPx) {
      this.wire((this.x + this.laid) / 2);
      this.laid = this.x;
    }
    if (this.canStep() && !this.body.blocked.left && !this.body.blocked.right) return;
    this.mode = 'wait';
    this.clock = SPOOL.restMs;
  }

  /** Tramo de cable pelado sobre el suelo. */
  private wire(x: number): void {
    const { game } = this;
    const { hazards, enemies } = game.combat;
    const y = this.y;
    const sprite = game.add.sprite(x, y + 1, ATLAS, 'fx/livewire/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).play('fx/livewire') as Phaser.GameObjects.Sprite;
    const { source } = hazards;
    let left: number = SPOOL.wireMs;
    const burnt = new Set<Enemy>([this]);
    hazards.list.push({ sprite, tick: (dt) => {
      left -= dt;
      sprite.setAlpha(left < 500 ? 0.4 : 1);
      const box = { x: x - 20, y: y - 9, w: 40, h: 9 };
      hazards.strike(box, x, source);
      for (const enemy of [...enemies]) {
        if (!enemy.active || burnt.has(enemy) || enemy.scripted || enemy instanceof Spool) continue;
        const { x: ex, y: ey } = enemy;
        if (Math.abs(ex - x) > 24 || Math.abs(ey - y) > 10) continue;
        burnt.add(enemy);
        enemy.takeHit({ damage: 3, x, y, kind: 'shot' });
        if (enemy.active) enemy.shock(SPOOL.restMs);
      }
      return left > 0;
    } });
  }
}

// -------------------------------------------------------------- Medidor

const TOLL = { speed: 78, seePx: 210, bitePx: 18, everyMs: 1500, shakeMs: 500, bobPx: 6 } as const;

/** Se prende de Rook y cobra. Con un Impulso se suelta. */
export class Toll extends Enemy {
  private clock = 0;
  private stuck = false;
  private due = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'toll/fly/0', { w: 20, h: 22, feet: 32 }, 7);
    this.touchDamage = 0;
    this.body.setAllowGravity(false);
    this.loop('toll/fly');
  }

  protected act(dt: number): void {
    const { player } = this.game;
    this.clock += dt;
    const [dx, dy] = [player.x - this.x, player.y - 26 - this.y];
    const far = Math.hypot(dx, dy);
    if (this.stuck) return this.charge(dt);
    this.face(dx);
    if (far > TOLL.seePx) return void this.body.setVelocity(0, Math.sin(this.clock / 300) * TOLL.bobPx);
    this.body.setVelocity((dx / (far || 1)) * TOLL.speed, (dy / (far || 1)) * TOLL.speed + Math.sin(this.clock / 260) * 14);
    if (far > TOLL.bitePx || !player.vulnerable) return;
    this.stuck = true;
    this.due = TOLL.everyMs;
    this.loop('toll/bite');
    audio.sfx('clank', panned(this.game, this.x, this.y));
    if (this.game.once('C8-toll')) this.game.ui.hint('hint.toll', 6000);
  }

  private charge(dt: number): void {
    const { player } = this.game;
    this.body.setVelocity(0, 0);
    this.setPosition(player.x - player.facing * 9, player.y - 12);
    if (player.dashing || player.roll.active) {
      this.stuck = false;
      this.loop('toll/fly');
      this.stunned = TOLL.shakeMs;
      return void this.body.setVelocity(-player.facing * 150, -120);
    }
    this.due -= dt;
    if (this.due > 0) return;
    this.due = TOLL.everyMs;
    audio.sfx('talk');
    if (state.data.hp > 1) player.hurt(1, player.x - player.facing * 20, false, undefined);
  }

  override shock(ms: number): void {
    this.stuck = false;
    super.shock(ms);
  }

}
