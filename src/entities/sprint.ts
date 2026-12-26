/**
 * Carrera límite: Impulso sostenido mientras se corre. Al llegar al tope, Rook embiste, rompe mamparos,
 * pasa sobre el agua y cruza suelos que no aguantan a nadie quieto.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { RAM, SPRINT } from '../config/hull';
import { NOISE, ROOK } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { overlaps, type Rect } from '../core/types';
import { foulWater } from '../core/world';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

/** La superficie del agua mala queda un poco bajo el borde del suelo. */
const FOUL_DROP_PX = 5;

export class Sprint {
  /** Corre sobre el agua en este cuadro. */
  skimming = false;
  private time = 0;
  private trail = 0;
  private readonly rammed = new Set<unknown>();
  private readonly bow: Phaser.GameObjects.Sprite;

  constructor(private readonly game: GameScene, private readonly rook: Player) {
    this.bow = game.add.sprite(0, 0, ATLAS, 'fx/bow/0').setDepth(DEPTH.fx).setVisible(false).play('fx/bow');
    listen(game, 'postupdate', () => this.bow.setVisible(this.full && !rook.frozen).setPosition(rook.x + rook.facing * 16, rook.y - 20).setFlipX(rook.facing < 0).setScale(0.8));
  }

  get running(): boolean {
    return this.time > 0;
  }

  get full(): boolean {
    return this.time >= SPRINT.fullMs;
  }

  /** Velocidad a la que corre ahora mismo. */
  get speed(): number {
    return ROOK.runSpeed + (SPRINT.speed - ROOK.runSpeed) * Math.min(1, this.time / SPRINT.fullMs);
  }

  /** El Impulso ya trae parte de la carrera. */
  credit(): void {
    if (state.can('sprint') && input.down('dash')) this.time = Math.max(this.time, SPRINT.dashMs);
  }

  reset(): void {
    if (this.skimming) this.rook.body.setAllowGravity(true);
    this.skimming = false;
    this.time = 0;
    this.rammed.clear();
  }

  tick(dt: number): void {
    const { rook } = this;
    if (!state.can('sprint')) return;
    const wish = Number(input.down('right')) - Number(input.down('left'));
    const { blocked } = rook.body;
    const wall = rook.facing > 0 ? blocked.right : blocked.left;
    if (!input.down('dash') || !wish || (this.running && wish !== rook.facing) || rook.wade.medium !== 'air') return this.stop();
    if (this.skimming && this.vault()) return;
    if (wall && this.running) return this.crash();
    this.skim();
    if (!rook.grounded && !this.skimming) return;
    const before = this.full;
    this.time += dt;
    if (!this.full) return;
    if (!before) {
      audio.sfx('gust');
      this.game.fx.puff(rook.x - rook.facing * 10, rook.y - 4, 1.2);
    }
    this.trailing(dt);
  }

  /** Se llama aparte porque en el aire también embiste. */
  ram(): void {
    if (!this.full) return;
    const { rook, game: { combat, fx } } = this;
    const box: Rect = { x: rook.facing > 0 ? rook.x : rook.x - RAM.reachPx, y: rook.y - RAM.high, w: RAM.reachPx, h: RAM.high - 2 };
    for (const target of [...combat.hittables]) {
      if (this.rammed.has(target) || !overlaps(box, target.rect)) continue;
      this.rammed.add(target);
      target.onHit(false, 'ram');
    }
    const damage = Math.min(RAM.most, RAM.damage + ((this.time - SPRINT.fullMs) / 1000) * RAM.perSecond);
    for (const enemy of [...combat.enemies]) {
      if (!enemy.active || this.rammed.has(enemy) || !overlaps(box, enemy.hitbox())) continue;
      this.rammed.add(enemy);
      const { scripted } = enemy;
      const { x, y } = enemy.middle;
      const result = combat.inflict(enemy, { damage, x: rook.x, y: rook.y - 20, kind: 'melee', heavy: true, launch: !scripted, weapon: state.melee });
      fx.boom((x + rook.x) / 2, y, 0.8);
      fx.shake(5, 140);
      audio.sfx(result === 'hurt' ? 'hit' : 'clank');
      combat.hitStop(RAM.stopMs);
      // Contra algo enorme, la carrera termina ahí y Rook rebota sin hacerse daño.
      if (scripted || result === 'blocked') return this.bounce();
    }
  }

  private bounce(): void {
    const { rook } = this;
    this.reset();
    rook.shield(RAM.graceMs);
    rook.hook.flung = true;
    rook.leap(RAM.hopY);
    rook.body.setVelocityX(-rook.facing * RAM.hopX);
  }

  private stop(): void {
    if (!this.running) return;
    // Al soltar en el aire no se frena de golpe: el envión se conserva hasta pisar.
    if (!this.rook.grounded && this.full) this.rook.hook.flung = true;
    this.reset();
  }

  private crash(): void {
    const { full } = this;
    this.reset();
    if (!full) return;
    this.game.fx.shake(4, 120);
    this.game.fx.puff(this.rook.x + this.rook.facing * 8, this.rook.y - 16, 0.9);
    audio.sfx('clank');
  }

  /** Altura de la superficie que Rook tiene justo bajo los pies, si hay agua. */
  private surface(): number | undefined {
    const { x, y } = this.rook;
    const { room, water } = this.game;
    const basin = water?.at(x, y + SPRINT.skimPx);
    if (basin && Math.abs(basin.surface - y) <= SPRINT.skimPx) return basin.surface;
    const foul = foulWater(room.def).find(([left, top, w]) => x > left * TILE && x < (left + w) * TILE && Math.abs(top * TILE + FOUL_DROP_PX - y) <= SPRINT.skimPx + 4);
    return foul ? foul[1] * TILE + FOUL_DROP_PX - 1 : undefined;
  }

  /** Una orilla de hasta una baldosa no frena a quien viene corriendo sobre el agua: la sube sin perder velocidad. */
  private vault(): boolean {
    const { rook, game: { room } } = this;
    const ahead = rook.x + rook.facing * SPRINT.vaultPx;
    if (!room.isSolid(ahead, rook.y - 3) || room.isSolid(ahead, rook.y - 3 - TILE)) return false;
    this.skimming = false;
    rook.body.reset(rook.x + rook.facing * 4, Math.floor((rook.y - 3) / TILE) * TILE - 1);
    rook.body.setAllowGravity(true).setVelocityX(rook.facing * this.speed);
    return true;
  }

  private skim(): void {
    const { rook } = this;
    const level = this.full && rook.body.velocity.y >= 0 && !rook.grounded ? this.surface() : undefined;
    const was = this.skimming;
    this.skimming = level !== undefined;
    if (level === undefined) {
      if (was) rook.body.setAllowGravity(true);
      return;
    }
    rook.body.setAllowGravity(false).setVelocityY(0);
    rook.setY(level);
    if (!was) audio.sfx('splash');
    if (Math.random() < 0.35) this.game.fx.puff(rook.x - rook.facing * 12, level - 3, 0.7);
  }

  private trailing(dt: number): void {
    this.trail -= dt;
    if (this.trail > 0) return;
    this.trail = SPRINT.ghostMs;
    const { rook, game } = this;
    game.fx.ghost(rook);
    const rush = game.add.sprite(rook.x - rook.facing * 30, rook.y - 20, ATLAS, 'fx/rush/0').setDepth(DEPTH.player - 1).setFlipX(rook.facing < 0).setAlpha(0.8).play('fx/rush');
    game.tweens.add({ targets: rush, alpha: 0, duration: 160, onComplete: () => rush.destroy() });
    if (Math.random() < 0.2) game.noise.make(rook.x, rook.y - 10, NOISE.dash);
  }
}
