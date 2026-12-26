/**
 * Polaridad: un poste contagia su signo y desde entonces las placas tiran de Rook o lo empujan.
 * Signos iguales se rechazan; contrarios se atraen. Con el contrario en el techo, se camina cabeza abajo.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ROOK } from '../config/physics';
import { MAGNET } from '../config/voltage';
import { ATLAS } from '../core/assets';
import type { MagnetDef, Pole, Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { approach } from '../entities/actor';
import { input } from './input';

export const POLE_TINT: Record<Pole, number> = { plus: 0xff8a70, minus: 0x7ab8ff };
export const other = (pole: Pole): Pole => (pole === 'plus' ? 'minus' : 'plus');

interface Plate {
  def: MagnetDef;
  /** Zona donde se siente. */
  field: Rect;
}

/** Zona de una placa, en píxeles. */
function fieldOf({ side, x, y, w, reach }: MagnetDef): Rect {
  const [px, py, long, far] = [x * TILE, y * TILE, w * TILE, reach * TILE];
  if (side === 'floor') return { x: px, y: py - far, w: long, h: far };
  if (side === 'ceiling') return { x: px, y: py, w: long, h: far };
  return side === 'right' ? { x: px, y: py, w: far, h: long } : { x: px - far, y: py, w: far, h: long };
}

export class Polarity {
  /** Signo que lleva Rook, si tocó algún poste. */
  sign?: Pole | undefined;
  /** Camina por el techo. */
  hanging = false;
  private readonly plates: Plate[];
  private readonly aura: Phaser.GameObjects.Graphics;
  private rest = 0;

  constructor(private readonly game: GameScene, magnets: readonly MagnetDef[]) {
    this.plates = magnets.map((def) => ({ def, field: fieldOf(def) }));
    magnets.forEach((def) => this.draw(def));
    this.aura = game.add.graphics().setDepth(DEPTH.player - 1);
  }

  private draw({ pole, side, x, y, w, reach }: MagnetDef): void {
    const { game } = this;
    const flat = side === 'floor' || side === 'ceiling';
    for (let k = 0; k < w; k += 3) {
      const image = game.add.image((flat ? x + k : x) * TILE, (flat ? y : y + k) * TILE, ATLAS, `prop/${flat ? 'magnet' : 'magnetwall'}/${pole}`).setDepth(DEPTH.tiles + 2);
      image.setOrigin(side === 'left' ? 1 : 0, side === 'floor' ? 0 : side === 'ceiling' ? 1 : 0);
      if (side === 'floor') image.y -= 1;
    }
    // Líneas de fuerza que respiran: hasta dónde llega la placa.
    const field = fieldOf({ pole, side, x, y, w, reach });
    const g = game.add.graphics().setDepth(DEPTH.prop + 2);
    g.fillStyle(POLE_TINT[pole], 0.1).fillRect(field.x, field.y, field.w, field.h);
    g.lineStyle(1, POLE_TINT[pole], 0.4);
    for (let k = 1; k <= reach; k += 2) {
      const at = k * TILE;
      if (flat) g.lineBetween(field.x + 4, side === 'floor' ? field.y + field.h - at : field.y + at, field.x + field.w - 4, side === 'floor' ? field.y + field.h - at : field.y + at);
      else g.lineBetween(side === 'right' ? field.x + at : field.x + field.w - at, field.y + 4, side === 'right' ? field.x + at : field.x + field.w - at, field.y + field.h - 4);
    }
    game.tweens.add({ targets: g, alpha: { from: 0.55, to: 1 }, duration: 760, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  set(pole: Pole | undefined): void {
    if (this.sign === pole) return;
    this.sign = pole;
    if (!pole) return;
    audio.sfx('polar');
    this.game.fx.spark(this.game.player.x, this.game.player.y - 24);
  }

  /** Suelta el techo por un momento. */
  private drop(): void {
    this.flip(false);
    this.rest = MAGNET.dropMs;
    this.game.player.body.setVelocityY(60);
  }

  private flip(on: boolean): void {
    if (this.hanging === on) return;
    this.hanging = on;
    this.game.player.invert(on);
  }

  tick(dt: number): void {
    this.rest -= dt;
    this.glow();
    const { player } = this.game;
    if (!this.sign || player.frozen || player.walking || player.dashing || player.reeling || player.cable.active || player.hook.active) return this.flip(false);
    const body = player.hitbox();
    const mid = { x: body.x + body.w / 2, y: body.y + body.h / 2 };
    const plate = this.plates.find(({ field }) => mid.x > field.x && mid.x < field.x + field.w && body.y < field.y + field.h && body.y + body.h > field.y);
    if (!plate) return this.flip(false);
    const { def: { pole, side }, field } = plate;
    const same = pole === this.sign;
    if (side === 'right' || side === 'left') {
      this.flip(false);
      const away = side === 'right' ? 1 : -1;
      player.wind += (same ? away : -away) * MAGNET.side;
      return;
    }
    const upward = (side === 'floor') === same;
    if (!upward) return this.weigh();
    if (this.rest > 0) return this.flip(false);
    // Desde el suelo empuja hasta el borde de su alcance; hacia el techo, hasta tocarlo.
    if (side === 'floor') {
      const top = field.y + player.body.height;
      const wish = player.y > top + 6 ? -MAGNET.lift : (top - player.y) * 6;
      player.body.setVelocityY(approach(player.body.velocity.y, wish, 1500 * (dt / 1000)));
      player.airDashUsed = player.airJumpUsed = false;
      return this.flip(false);
    }
    player.body.setGravityY(0).setVelocityY(approach(player.body.velocity.y, -MAGNET.pull, 1700 * (dt / 1000)));
    player.airDashUsed = player.airJumpUsed = false;
    this.flip(player.body.blocked.up);
    if (this.hanging && input.pressed('jump')) this.drop();
  }

  /** Pegado al suelo: los saltos salen más cortos. */
  private weigh(): void {
    this.flip(false);
    const { velocity } = this.game.player.body;
    const most = -ROOK.jumpSpeed * MAGNET.heavy;
    if (velocity.y < most) this.game.player.body.setVelocityY(most);
  }

  private glow(): void {
    const { player, time } = this.game;
    this.aura.clear();
    if (!this.sign || !player.visible) return;
    const y = player.y - 18;
    const pulse = 1 + Math.sin(time.now / 120) * 0.08;
    this.aura.lineStyle(2, POLE_TINT[this.sign], 0.75).strokeEllipse(player.x, y, 34 * pulse, 50 * pulse);
    this.aura.fillStyle(POLE_TINT[this.sign], 0.13).fillEllipse(player.x, y, 34, 50);
    this.aura.fillStyle(0xffffff, 1).fillRect(player.x - 3, y - 36, 7, 2);
    if (this.sign === 'plus') this.aura.fillRect(player.x - 0.5, y - 38.5, 2, 7);
  }
}
