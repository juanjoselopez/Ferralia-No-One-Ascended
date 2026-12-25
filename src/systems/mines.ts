/** Minas de marea: caen, en el agua se hunden, y al estallar abren lo que está tapado. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { GRAVITY, MINES, NOISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps } from '../core/types';
import type { GameScene } from '../scenes/game';
import { around } from './hazards';

interface Mine {
  image: Phaser.GameObjects.Image;
  vy: number;
  left: number;
}

export class Mines {
  private list: Mine[] = [];

  constructor(private readonly game: GameScene) {}

  /** Suelta una; con todas puestas, las hace estallar juntas. */
  drop(x: number, y: number): void {
    if (this.list.length >= MINES.max) {
      this.list.forEach((mine, i) => (mine.left = Math.min(mine.left, 1 + i * 90)));
      return;
    }
    audio.sfx('grip');
    this.list.push({ image: this.game.add.image(x, y, ATLAS, 'fx/mine/0').setDepth(DEPTH.item), vy: 0, left: MINES.fuseMs });
  }

  /** Quita la última: el botón seguía apretado y lo que se clava es una Carga sísmica. */
  undo(): void {
    this.list.pop()?.image.destroy();
  }

  tick(dt: number): void {
    const { room, combat, water } = this.game;
    this.list = this.list.filter((mine) => {
      const { image } = mine;
      mine.left -= dt;
      const wet = water?.at(image.x, image.y);
      mine.vy = wet ? MINES.sinkSpeed : Math.min(360, mine.vy + (GRAVITY * dt) / 1000);
      const next = image.y + (mine.vy * dt) / 1000;
      if (room.isSolid(image.x, next + 7) || (!wet && mine.vy > 0 && room.isPlatform(image.x, next + 7) && !room.isPlatform(image.x, image.y + 6))) mine.vy = 0;
      else image.y = next;
      image.setFrame(Math.floor(mine.left / (mine.left < 700 ? 60 : 200)) % 2 ? 'fx/mine/1' : 'fx/mine/0');
      const touched = combat.enemies.some((enemy) => enemy.active && overlaps(around(image.x, image.y, 9), enemy.hitbox()));
      if (mine.left > 0 && !touched) return true;
      this.explode(image.x, image.y);
      image.destroy();
      return false;
    });
  }

  /** No hiere a Rook: son herramientas de trabajo. */
  private explode(x: number, y: number): void {
    const { fx, combat } = this.game;
    audio.sfx('boom');
    this.game.noise.make(x, y, NOISE.blast);
    fx.boom(x, y, 1.8);
    fx.shake(5, 180);
    const area = around(x, y, MINES.radius);
    for (const enemy of [...combat.enemies]) {
      if (enemy.active && overlaps(area, enemy.hitbox())) enemy.takeHit({ damage: MINES.damage, x, y, kind: 'shot', heavy: true, charged: true });
    }
    for (const target of [...combat.hittables]) if (overlaps(area, target.rect)) target.onHit(true, 'mine');
  }
}
