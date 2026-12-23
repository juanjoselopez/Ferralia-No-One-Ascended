/** Avisos que se apilan en una esquina, uno a la vez: misiones, objetivos y niveles de arma. */
import type * as Phaser from 'phaser';
import { VIEW_W } from '../config/display';
import { label, panel, wrap } from './widgets';

export interface Notice {
  heading: string;
  body: string;
  color: number;
}

const SHOW_MS = 3400;
const WIDTH = 292;
const TOP = 54;

export class Notices {
  private readonly queue: Notice[] = [];
  private layer?: Phaser.GameObjects.Container;
  private left = 0;

  constructor(private readonly scene: Phaser.Scene) {}

  push(notice: Notice): void {
    this.queue.push(notice);
  }

  tick(dt: number, hidden: boolean): void {
    this.layer?.setVisible(!hidden);
    if (hidden) return;
    this.left -= dt;
    if (this.left > 0) return;
    this.layer?.destroy();
    delete this.layer;
    const next = this.queue.shift();
    if (next) this.show(next);
  }

  private show({ heading, body, color }: Notice): void {
    this.left = SHOW_MS;
    const g = this.scene.add.graphics();
    const title = label(this.scene, 14, 4, wrap(this.scene, heading, WIDTH - 28), color);
    const text = label(this.scene, 14, title.height + 4, wrap(this.scene, body, WIDTH - 28));
    panel(g, 0, 0, WIDTH, title.height + text.height + 12, 0.92);
    this.layer = this.scene.add.container(VIEW_W, TOP, [g, title, text]).setDepth(13);
    this.scene.tweens.add({ targets: this.layer, x: VIEW_W - WIDTH - 10, duration: 260, ease: 'Cubic.out' });
  }
}
