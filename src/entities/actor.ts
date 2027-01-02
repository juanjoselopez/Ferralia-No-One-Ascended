/** Base de todo lo que camina, vuela o pelea. */
import * as Phaser from 'phaser';
import { ATLAS } from '../core/assets';
import type { Rect } from '../core/types';

/** Todos los sprites de personaje miden 72 × 64 y pisan en la fila 62. */
export const PERSON_FEET = 62;
export const PERSON_HEIGHT = 64;
export const PERSON_WIDTH = 72;

export interface BodyBox {
  w: number;
  h: number;
  /** Fila del dibujo donde están los pies. */
  feet: number;
}

export abstract class Actor extends Phaser.Physics.Arcade.Sprite {
  declare body: Phaser.Physics.Arcade.Body;
  facing: 1 | -1 = 1;

  constructor(scene: Phaser.Scene, x: number, y: number, frame: string, box: BodyBox) {
    super(scene, x, y, ATLAS, frame);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    // El origen queda en los pies: x, y es siempre el punto donde pisa.
    this.setOrigin(0.5, box.feet / this.height);
    this.body.setSize(box.w, box.h, false);
    this.body.setOffset((this.width - box.w) / 2, box.feet - box.h);
  }

  get grounded(): boolean {
    return this.body.blocked.down || this.body.touching.down;
  }

  hitbox(): Rect {
    return { x: this.body.x, y: this.body.y, w: this.body.width, h: this.body.height };
  }

  face(direction: number): void {
    if (direction === 0) return;
    this.facing = direction > 0 ? 1 : -1;
    this.setFlipX(this.facing < 0);
  }

  loop(key: string): void {
    // El gesto de espera sigue siendo estar quieto: pedir «idle» no lo corta.
    const now = this.anims.currentAnim?.key;
    if (now?.endsWith('/afk') && now.replace(/afk$/, 'idle') === key) return;
    this.anims.play(key, true);
  }

  /** Destello blanco al recibir un golpe. */
  flash(ms = 70): void {
    this.setTint(0xffffff).setTintMode(Phaser.TintModes.FILL);
    this.scene.time.delayedCall(ms, () => {
      if (this.active) this.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
    });
  }
}

/** Acerca un valor a otro sin pasarse. */
export function approach(value: number, target: number, step: number): number {
  return value < target ? Math.min(value + step, target) : Math.max(value - step, target);
}
