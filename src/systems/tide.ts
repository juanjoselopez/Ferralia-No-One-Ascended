/** Ácido que sube desde el fondo y no espera a nadie. No encierra: a quien alcanza, lo empuja hacia arriba. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { LIQUID_TINT, TIDE } from '../config/liquids';
import { settings } from '../core/state';
import type { GameScene } from '../scenes/game';
import { overrun } from './pursuit';

export class Tide {
  /** Altura de la superficie, en px de la sala. */
  level: number;
  private burn = 0;
  private readonly image: Phaser.GameObjects.Graphics;

  /** `from` y `top` son alturas en px: dónde empieza y dónde se detiene. `chase`: se huye de ella, y alcanzar a Rook cuesta como en toda huida; en la pelea de un jefe, no. */
  constructor(private readonly game: GameScene, private readonly from: number, private readonly top: number, private readonly chase = true) {
    this.level = from;
    this.image = game.add.graphics().setDepth(DEPTH.front - 1);
  }

  tick(dt: number): void {
    const { player } = this.game;
    if (!player.frozen) {
      const speed = settings.assist ? TIDE.assist : TIDE.speed;
      // Si Rook sube muy rápido, acorta la distancia: nunca queda fuera de la vista.
      const hurry = this.level - player.y > TIDE.farPx ? TIDE.hurry : 1;
      this.level = Math.max(this.top, this.level - (speed * hurry * dt) / 1000);
      this.burn -= dt;
      if (player.y > this.level + 6 && this.burn <= 0) this.scald();
    }
    this.draw();
  }

  private scald(): void {
    const { player, spills } = this.game;
    this.burn = TIDE.burnMs;
    spills.touch();
    const ahead = player.x + player.facing;
    if (this.chase) overrun(player, ahead, 'poison');
    else player.hurt(1, ahead, false, 'poison');
    player.leap(TIDE.push);
    audio.sfx('splash');
  }

  private draw(): void {
    const { image, level, game, from } = this;
    const { widthPx } = game.room;
    const { body, top } = LIQUID_TINT.green;
    image.clear();
    if (level >= from) return;
    const { worldView } = game.cameras.main;
    image.fillStyle(body, 0.74).fillRect(TILE, level, widthPx - 2 * TILE, Math.max(0, worldView.bottom + 20 - level));
    for (let px = 0; px < widthPx - 2 * TILE; px += 4) image.fillStyle(top, 1).fillRect(TILE + px, level + Math.round(Math.sin(px / 14 + game.time.now / 340) * 2) - 1, 4, 3);
  }

  destroy(): void {
    this.image.destroy();
  }
}
