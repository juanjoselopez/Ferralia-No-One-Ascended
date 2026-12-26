/**
 * El telón entre una sala y otra. Caminando se corre hacia el costado, con el borde difuminado, y es rápido: pasa cientos de veces.
 * En un corte de escena se cierra y se abre despacio, y espera un momento en negro: ahí es donde la cabeza cambia de lugar.
 */
import type * as Phaser from 'phaser';
import { VIEW_H, VIEW_W } from '../config/display';
import type { Passage } from '../scenes/game';

const INK = 0x0d0a18;
/** Ancho del borde que se desvanece. */
const FEATHER = 150;
/** Una ola que tapa la pantalla: del agua de adelante a la espuma del borde. */
const WAVES = [{ color: 0xf6ecf0, lift: 26, swell: 13, pace: 0.011 }, { color: 0xb9a9cc, lift: 13, swell: 10, pace: 0.008 }, { color: 0x6d679c, lift: 0, swell: 8, pace: 0.006 }] as const;
const CREST = 60;

interface Pace {
  /** Desde dónde entra, en pantallas. Al abrir sigue de largo hacia el lado contrario. */
  readonly x: number;
  readonly y: number;
  readonly close: number;
  readonly hold: number;
  readonly open: number;
}

const PACE: Record<Passage, Pace> = {
  right: { x: 1, y: 0, close: 300, hold: 50, open: 380 },
  left: { x: -1, y: 0, close: 300, hold: 50, open: 380 },
  up: { x: 0, y: -1, close: 340, hold: 70, open: 420 },
  down: { x: 0, y: 1, close: 340, hold: 70, open: 420 },
  door: { x: 0, y: 0, close: 300, hold: 90, open: 420 },
  fade: { x: 0, y: 0, close: 620, hold: 240, open: 900 },
  wave: { x: 0, y: 0, close: 760, hold: 160, open: 1500 },
};

export class Curtain {
  /** Corrimiento en píxeles, y opacidad: con 1 y sin correr, no se ve nada. */
  x = 0;
  y = 0;
  alpha = 1;
  private readonly sheet: Phaser.GameObjects.Graphics;
  private readonly water: Phaser.GameObjects.Graphics;
  /** Hasta dónde subió la ola, de 0 a 1. */
  private flood = 0;

  constructor(private readonly scene: Phaser.Scene, depth: number) {
    this.sheet = scene.add.graphics().setDepth(depth);
    this.water = scene.add.graphics().setDepth(depth);
    this.sheet.fillStyle(INK).fillRect(0, 0, VIEW_W, VIEW_H);
    this.sheet.fillGradientStyle(INK, INK, INK, INK, 0, 1, 0, 1).fillRect(-FEATHER, 0, FEATHER, VIEW_H);
    this.sheet.fillGradientStyle(INK, INK, INK, INK, 1, 0, 1, 0).fillRect(VIEW_W, 0, FEATHER, VIEW_H);
    this.sheet.fillGradientStyle(INK, INK, INK, INK, 0, 0, 1, 1).fillRect(0, -FEATHER, VIEW_W, FEATHER);
    this.sheet.fillGradientStyle(INK, INK, INK, INK, 1, 1, 0, 0).fillRect(0, VIEW_H, VIEW_W, FEATHER);
  }

  /** Está cerrado del todo y quieto. */
  get shut(): boolean {
    return this.alpha === 1 && !this.x && !this.y && !this.scene.tweens.isTweening(this);
  }

  close(by: Passage): Promise<void> {
    // Ya está cerrado (viene de un texto en negro): volver a cerrarlo dejaría ver la escena anterior.
    if (this.shut) return Promise.resolve();
    const { x, y, close } = PACE[by];
    this.scene.tweens.killTweensOf(this);
    if (by === 'wave') return this.surge(0, 1, close, 0);
    this.place(x * (VIEW_W + FEATHER), y * (VIEW_H + FEATHER), x || y ? 1 : 0);
    return new Promise((resolve) => {
      this.scene.tweens.add({ targets: this, x: 0, y: 0, alpha: 1, duration: close, ease: 'Sine.inOut', onUpdate: () => this.sync(), onComplete: () => {
        this.sync();
        resolve();
      } });
    });
  }

  open(by: Passage): void {
    const { x, y, hold, open } = PACE[by];
    this.scene.tweens.killTweensOf(this);
    if (this.flood) return void this.surge(1, 0, open, hold);
    this.place(0, 0, 1);
    this.scene.tweens.add({ targets: this, x: -x * (VIEW_W + FEATHER), y: -y * (VIEW_H + FEATHER), alpha: x || y ? 1 : 0, delay: hold, duration: open, ease: 'Sine.inOut', onUpdate: () => this.sync(), onComplete: () => this.sync() });
  }

  /** El agua sube desde abajo, tapa todo y después escurre. */
  private surge(from: number, to: number, duration: number, delay: number): Promise<void> {
    this.flood = from;
    this.place(0, 0, to);
    this.sheet.setVisible(false);
    this.pour();
    return new Promise((resolve) => {
      this.scene.tweens.add({ targets: this, flood: to, delay, duration, ease: to ? 'Quad.in' : 'Quad.inOut', onUpdate: () => this.pour(), onComplete: () => {
        this.pour();
        this.sheet.setVisible(!to);
        resolve();
      } });
    });
  }

  private pour(): void {
    const { water, flood } = this;
    water.clear();
    if (!flood) return;
    const now = this.scene.time.now;
    for (const { color, lift, swell, pace } of WAVES) {
      const level = VIEW_H + CREST - flood * (VIEW_H + CREST * 2) - lift;
      const edge = Array.from({ length: 33 }, (_, i) => ({ x: i * 20, y: level + Math.sin(i * 0.7 + now * pace) * swell + Math.sin(i * 1.9 - now * pace * 0.6) * swell * 0.4 }));
      water.fillStyle(color).fillPoints([...edge, { x: VIEW_W, y: VIEW_H }, { x: 0, y: VIEW_H }] as Phaser.Math.Vector2[], true);
    }
  }

  private place(x: number, y: number, alpha: number): void {
    Object.assign(this, { x, y, alpha });
    this.sync();
  }

  private sync(): void {
    this.sheet.setPosition(Math.round(this.x), Math.round(this.y)).setAlpha(this.alpha);
  }
}
