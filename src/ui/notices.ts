/** Avisos que se apilan en una esquina, uno a la vez: misiones, objetivos, hallazgos y niveles de arma. Chicos, para no tapar el juego. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_W } from '../config/display';
import { label, wrap } from './widgets';

export interface Notice {
  heading: string;
  body: string;
  color: number;
  /** Los avisos de la misma cuenta se reemplazan: importa el último número, no verlos todos. */
  key?: string;
}

/** El aviso mide lo que mide su texto, hasta este ancho. En px. */
const MOST_W = 230;
const PAD = { x: 10, y: 1 } as const;
/** Debajo del rótulo de la brújula. */
const TOP = 48;
const MARGIN = 10;
/** Renglones más juntos que en los diálogos. */
const LEADING = 16;
const SHADE = 0.74;
const SHOW = { baseMs: 1700, perCharMs: 26, mostMs: 4200, slideMs: 200 } as const;

export class Notices {
  private readonly queue: Notice[] = [];
  private layer?: Phaser.GameObjects.Container;
  private left = 0;
  private now?: Notice;

  constructor(private readonly scene: Phaser.Scene) {}

  push(notice: Notice): void {
    const same = notice.key ? this.queue.findIndex(({ key }) => key === notice.key) : -1;
    if (same >= 0) this.queue[same] = notice;
    else if (notice.key && notice.key === this.now?.key) this.show(notice, true);
    else this.queue.push(notice);
  }

  tick(dt: number, hidden: boolean): void {
    this.layer?.setVisible(!hidden);
    if (hidden) return;
    this.left -= dt;
    if (this.left > 0) return;
    this.layer?.destroy();
    delete this.layer;
    delete this.now;
    const next = this.queue.shift();
    if (next) this.show(next);
  }

  /** `swap`: cambia el texto del que ya está a la vista, sin volver a entrar. */
  private show(notice: Notice, swap = false): void {
    const { heading, body, color } = notice;
    this.layer?.destroy();
    this.now = notice;
    this.left = Math.min(SHOW.mostMs, SHOW.baseMs + (heading.length + body.length) * SHOW.perCharMs);
    const { scene } = this;
    const g = scene.add.graphics();
    const inner = MOST_W - PAD.x * 2;
    const title = label(scene, PAD.x, PAD.y, wrap(scene, heading, inner), color).setLineSpacing(LEADING - 20);
    const rows = title.text.split('\n').length;
    const text = label(scene, PAD.x, PAD.y + rows * LEADING, wrap(scene, body, inner)).setLineSpacing(LEADING - 20);
    const w = Math.round(Math.max(title.width, text.width)) + PAD.x * 2;
    const h = (rows + text.text.split('\n').length) * LEADING + PAD.y * 2 + 5;
    g.fillStyle(COLOR.ink, SHADE).fillRect(0, 0, w, h).fillStyle(color).fillRect(0, 0, 2, h);
    const x = VIEW_W - MARGIN - w;
    this.layer = scene.add.container(swap ? x : VIEW_W, TOP, [g, title, text]).setDepth(13);
    if (!swap) scene.tweens.add({ targets: this.layer, x, duration: SHOW.slideMs, ease: 'Cubic.out' });
  }
}
