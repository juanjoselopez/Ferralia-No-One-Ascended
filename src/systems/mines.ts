/** Minas de marea: caen, en el agua se hunden, ruedan hacia el enemigo cercano y al estallar abren lo que está tapado. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { GRAVITY, MINES, NOISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Hittable } from './combat';
import { around } from './hazards';

interface Mine {
  image: Phaser.GameObjects.Image;
  vy: number;
  left: number;
  /** Un disparo la hace estallar antes. */
  target: Hittable;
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
    const mine: Mine = { image: this.game.add.image(x, y, ATLAS, 'fx/mine/0').setDepth(DEPTH.item), vy: 0, left: MINES.fuseMs, target: { rect: around(x, y, 8), onHit: () => (mine.left = 0) } };
    this.game.combat.hittables.push(mine.target);
    this.list.push(mine);
  }

  /** Quita la última: el botón seguía apretado y lo que se clava es una Carga sísmica. */
  undo(): void {
    const mine = this.list.pop();
    if (mine) this.remove(mine);
  }

  /** Alguien limpió: las que estén cerca se van sin estallar. */
  wipe(x: number, y: number, radius: number): void {
    this.list = this.list.filter((mine) => {
      if (Math.hypot(mine.image.x - x, mine.image.y - y) > radius) return true;
      this.game.fx.puff(mine.image.x, mine.image.y, 0.7);
      this.remove(mine);
      return false;
    });
  }

  private remove({ image, target }: Mine): void {
    const { hittables } = this.game.combat;
    hittables.splice(hittables.indexOf(target), 1);
    image.destroy();
  }

  /** Hacia dónde rueda: el enemigo despierto más cercano que esté a su altura. */
  private pull({ x, y }: Phaser.GameObjects.Image): number {
    const near = this.game.combat.enemies.filter((enemy) => enemy.active && Math.abs(enemy.x - x) < MINES.pullPx && Math.abs(enemy.y - y) < 40).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    return near ? Math.sign(near.x - x) : 0;
  }

  tick(dt: number): void {
    const { room, combat, water } = this.game;
    this.list = this.list.filter((mine) => {
      const { image } = mine;
      const wet = water?.at(image.x, image.y);
      // Bajo el agua la mecha dura más: así llega al fondo.
      mine.left -= dt * (wet ? MINES.wetFuse : 1);
      mine.vy = wet ? MINES.sinkSpeed : Math.min(360, mine.vy + (GRAVITY * dt) / 1000);
      const next = image.y + (mine.vy * dt) / 1000;
      if (room.isSolid(image.x, next + 7) || (!wet && mine.vy > 0 && room.isPlatform(image.x, next + 7) && !room.isPlatform(image.x, image.y + 6))) mine.vy = 0;
      else image.y = next;
      const roll = mine.vy ? 0 : this.pull(image) * (MINES.rollSpeed * dt) / 1000;
      if (roll && !room.isSolid(image.x + Math.sign(roll) * 8, image.y)) image.setX(image.x + roll).setAngle(image.angle + roll * 5);
      Object.assign(mine.target.rect, { x: image.x - 8, y: image.y - 8 });
      image.setFrame(Math.floor(mine.left / (mine.left < 700 ? 60 : 200)) % 2 ? 'fx/mine/1' : 'fx/mine/0');
      const touched = combat.enemies.some((enemy) => enemy.active && overlaps(around(image.x, image.y, 9), enemy.hitbox()));
      if (mine.left > 0 && !touched) return true;
      this.remove(mine);
      this.explode(image.x, image.y);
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
      if (enemy.active && overlaps(area, enemy.hitbox())) enemy.takeHit({ damage: MINES.damage, x, y, kind: 'shot', heavy: true, charged: true, blast: true, launch: true, fire: true });
    }
    for (const target of [...combat.hittables]) if (overlaps(area, target.rect)) target.onHit(true, 'mine');
  }
}
