/** Riel temblor: un tiro que cruza la sala, atraviesa a todos y a las paredes finas, y empuja a quien lo dispara. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { BACKSHOT, RAIL, TREMOR } from '../config/hull';
import { NOISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { overlaps, type Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Player } from './player';

interface Line {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export class Rail {
  /** Tiros listos para salir. */
  private stock = 1;
  private clock = 0;
  private rest = 0;
  private readonly gauge: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene, private readonly rook: Player) {
    this.gauge = game.add.graphics().setDepth(DEPTH.fx);
    listen(game, 'postupdate', () => this.draw());
  }

  private get most(): number {
    return state.skill('pair') ? 2 : 1;
  }

  private get needed(): number {
    return state.skill('loader') ? RAIL.quickMs : RAIL.ms;
  }

  /** Recarga aunque Rook lleve otra cosa en la mano. */
  countDown(dt: number): void {
    this.rest -= dt;
    if (this.stock >= this.most) return void (this.clock = 0);
    this.clock += dt;
    if (this.clock < this.needed) return;
    this.clock = 0;
    this.stock++;
    if (state.ranged === 'rail') audio.sfx('lampOn');
  }

  /** Devuelve true si salió el tiro. */
  fire(up: boolean): boolean {
    if (this.stock <= 0 || this.rest > 0) {
      if (this.rest <= 0) audio.sfx('grip');
      return false;
    }
    this.stock--;
    this.rest = RAIL.pairMs;
    const { rook, game } = this;
    const [x, y] = up ? rook.overhead : [rook.x + rook.facing * (state.data.bronya && !state.guest ? 16 : 14), rook.y - (state.data.bronya && !state.guest ? 20 : 21)];
    const line = this.reach(x, y, up ? 0 : rook.facing, up ? -1 : 0);
    this.strike(line, RAIL.damage);
    this.show(line, 1);
    if (state.skill('tremor') && !up) this.tremble(line);
    if (state.skill('backshot')) game.time.delayedCall(BACKSHOT.ms, () => {
      this.strike(line, RAIL.damage * BACKSHOT.factor);
      this.show(line, 0.6);
    });
    audio.sfx('missile');
    audio.sfx('quake');
    game.fx.shake(6, 180);
    game.noise.make(x, y, NOISE.blast);
    this.kick(up);
    return true;
  }

  /** Hasta dónde llega: cruza paredes finas y se detiene en lo macizo o en el borde de la sala. */
  private reach(x: number, y: number, dx: number, dy: number): Line {
    const { room } = this.game;
    let thick = 0;
    let [ex, ey] = [x, y];
    for (;;) {
      const [nx, ny] = [ex + dx * RAIL.stepPx, ey + dy * RAIL.stepPx];
      if (nx < 0 || nx > room.widthPx || ny < 0) break;
      [ex, ey] = [nx, ny];
      thick = room.isSolid(ex, ey) ? thick + RAIL.stepPx : 0;
      if (thick > RAIL.wallPx) break;
    }
    return { x1: x, y1: y, x2: ex - dx * thick, y2: ey - dy * thick };
  }

  private box({ x1, y1, x2, y2 }: Line, half: number): Rect {
    return { x: Math.min(x1, x2) - (x1 === x2 ? half : 0), y: Math.min(y1, y2) - (y1 === y2 ? half : 0), w: Math.abs(x2 - x1) || half * 2, h: Math.abs(y2 - y1) || half * 2 };
  }

  private strike(line: Line, damage: number): void {
    const { combat, fx } = this.game;
    const box = this.box(line, RAIL.halfPx);
    for (const target of [...combat.hittables]) if (overlaps(box, target.rect)) target.onHit(true, 'rail');
    for (const enemy of [...combat.enemies]) {
      if (!enemy.active || !overlaps(box, enemy.hitbox())) continue;
      const { x, y } = enemy.middle;
      const result = combat.inflict(enemy, { damage, x: line.x1, y: line.y1, kind: 'shot', heavy: true, charged: true, weapon: 'rail' });
      fx.boom(x, line.y1 === line.y2 ? line.y1 : y, 0.7);
      audio.sfx(result === 'hurt' ? 'hit' : 'clank');
    }
  }

  /** «Temblor»: el suelo bajo el rayo sacude a quien lo pisa. */
  private tremble({ x1, x2, y1 }: Line): void {
    const { combat, room } = this.game;
    const [from, to] = [Math.min(x1, x2), Math.max(x1, x2)];
    for (const enemy of [...combat.enemies]) {
      if (!enemy.active || !enemy.grounded || enemy.x < from - 20 || enemy.x > to + 20 || enemy.y < y1 || enemy.y > y1 + TREMOR.belowPx) continue;
      enemy.takeHit({ damage: TREMOR.damage, x: enemy.x, y: enemy.y, kind: 'shot', weapon: 'rail' });
      if (enemy.active && !enemy.scripted) enemy.shock(TREMOR.stunMs);
    }
    for (let x = from; x < to; x += TREMOR.gapPx) {
      const floor = room.floorBelow(x, y1);
      if (floor - y1 < TREMOR.belowPx) this.dust(x, floor);
    }
  }

  private dust(x: number, y: number): void {
    const { game } = this;
    const image = game.add.sprite(x, y + 2, ATLAS, 'fx/tremor/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setScale(0.6).play('fx/tremor');
    game.tweens.add({ targets: image, alpha: 0, scaleY: 0.2, duration: 320, onComplete: () => image.destroy() });
  }

  private kick(up: boolean): void {
    const { rook } = this;
    if (up) return;
    if (rook.grounded) return void rook.body.setVelocityX(-rook.facing * RAIL.slide);
    const more = state.skill('kick');
    rook.hook.flung = true;
    rook.body.setVelocity(-rook.facing * (RAIL.kickX + (more ? RAIL.moreX : 0)), Math.min(rook.body.velocity.y, -RAIL.kickY));
    if (more) rook.airDashUsed = rook.airJumpUsed = false;
  }

  private show({ x1, y1, x2, y2 }: Line, strength: number): void {
    const { game } = this;
    const beam = game.add.graphics().setDepth(DEPTH.fx);
    for (const [width, color] of [[14, 0xff9a3c], [8, 0xffe48a], [3, 0xffffff]] as const) beam.lineStyle(width * strength, color, width > 8 ? 0.5 : 1).lineBetween(x1, y1, x2, y2);
    game.tweens.add({ targets: beam, alpha: 0, duration: RAIL.showMs, onComplete: () => beam.destroy() });
    game.fx.boom(x2, y2, 0.8 * strength);
  }

  /** Barra bajo los pies mientras recarga. */
  private draw(): void {
    const { gauge, rook } = this;
    gauge.clear();
    if (state.ranged !== 'rail' || rook.frozen || this.stock >= this.most) return;
    const [x, y] = [Math.round(rook.x - 10), Math.round(rook.y + 4)];
    gauge.fillStyle(0x1a1228, 0.8).fillRect(x - 1, y - 1, 22, 4);
    gauge.fillStyle(this.stock ? 0xffe48a : 0xff9a3c).fillRect(x, y, Math.round((20 * this.clock) / this.needed), 2);
  }
}
