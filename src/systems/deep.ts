/**
 * El agua del Archivo Hundido. Todo está bajo el mar, salvo donde hay luz: cada farola encendida y el Foco abren aire.
 * Afuera se nada; adentro hay suelo, peso y salto.
 */
import * as Phaser from 'phaser';
import { DRYLIGHT } from '../config/deep';
import { DEPTH, TILE, VIEW_H, VIEW_W } from '../config/display';
import { LAMP } from '../config/physics';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { CurrentDef, GlobeDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { Globe } from './globe';

/** El velo de agua se pinta a la mitad: el borde queda con los mismos píxeles gordos que el resto. */
const SCALE = 2;
const KEY = 'deep';
const TINT = { body: 'rgba(22,66,104,0.40)', rim: 'rgba(206,246,255,0.92)', inner: 'rgba(120,214,236,0.55)', bubble: 'rgba(190,236,250,0.55)', streak: 'rgba(170,226,244,0.20)' } as const;
const BUBBLES = 22;
/** El borde del aire tiembla. */
const WOBBLE = { waves: 9, px: 0.9, ms: 320, steps: 72 } as const;

/** Aire que se mueve con alguien. */
export interface Pocket {
  x: number;
  y: number;
  radius: number;
}

export class Deep {
  readonly globes: Globe[];
  /** Bolsas de aire que lleva alguien encima. */
  readonly pockets: Pocket[] = [];
  /** Altura del agua, en px. Una inundación la mueve. */
  surface: number;
  private readonly context: CanvasRenderingContext2D;
  private readonly texture: Phaser.Textures.CanvasTexture;

  constructor(private readonly game: GameScene, sea: number, globes: readonly GlobeDef[], private readonly currents: readonly CurrentDef[]) {
    this.surface = sea < 0 ? 1e6 : sea === 0 ? -1e6 : sea * TILE;
    this.globes = globes.map((def) => new Globe(game, def));
    globes.forEach(({ turns }, i) => {
      if (turns === undefined) return;
      this.globes.forEach((other, k) => k !== i && globes[k]?.turns === turns && this.globes[i]?.rivals.push(other));
    });
    const { textures } = game;
    const canvas = textures.exists(KEY) ? (textures.get(KEY) as Phaser.Textures.CanvasTexture) : textures.createCanvas(KEY, VIEW_W / SCALE + 2, VIEW_H / SCALE + 2);
    if (!canvas) throw new Error('No se pudo crear el agua');
    this.texture = canvas;
    this.context = canvas.context;
    game.add.image(0, 0, KEY).setOrigin(0).setScrollFactor(0).setScale(SCALE).setDepth(DEPTH.front - 1);
    listen(game, 'prerender', () => this.draw());
  }

  /** Hay agua en este punto. A Rook no lo deja en seco su propio Foco. */
  wet(x: number, y: number, own = false): boolean {
    if (y < this.surface) return false;
    if (this.globes.some((globe) => globe.covers(x, y))) return false;
    if (this.pockets.some((pocket) => pocket.radius > 6 && Math.hypot(x - pocket.x, y - pocket.y) < pocket.radius)) return false;
    return own || !this.beamed(x, y);
  }

  /** Con la linterna de Tomás, el túnel llega más lejos. */
  private get reach(): number {
    return state.has('C11-diver-end') ? DRYLIGHT.longPx : DRYLIGHT.reachPx;
  }

  /** Una luz fija, o el Foco de fondo, llega hasta aquí. */
  lit(x: number, y: number): boolean {
    return this.globes.some((globe) => globe.covers(x, y)) || this.beamed(x, y);
  }

  /** El Foco de fondo deja en seco este punto. */
  beamed(x: number, y: number): boolean {
    const { lamp } = this.game;
    if (!state.can('drylight') || !lamp.shining) return false;
    const { x: fx, y: fy } = lamp.source;
    const far = Math.hypot(x - fx, y - fy);
    return far > DRYLIGHT.fromPx && far < this.reach && lamp.aims(x, y);
  }

  /** Lo que empuja el agua en este punto. */
  flow(x: number, y: number): { x: number; y: number } {
    const found = this.currents.find(([[left, top, w, h]]) => x > left * TILE && x < (left + w) * TILE && y > top * TILE && y < (top + h) * TILE);
    return found ? { x: found[1], y: found[2] } : { x: 0, y: 0 };
  }

  tick(dt: number): void {
    this.globes.forEach((globe) => globe.tick(dt));
  }

  // ------------------------------------------------------------- dibujo

  private ring(cx: number, cy: number, r: number, phase: number): void {
    const { context } = this;
    const now = this.game.time.now / WOBBLE.ms;
    context.beginPath();
    for (let i = 0; i <= WOBBLE.steps; i++) {
      const angle = (i / WOBBLE.steps) * Math.PI * 2;
      const at = r + (Math.sin(angle * WOBBLE.waves + now + phase) * WOBBLE.px) / SCALE;
      context.lineTo(cx + Math.cos(angle) * at, cy + Math.sin(angle) * at);
    }
    context.closePath();
  }

  private cone(cx: number, cy: number, inset: number): void {
    const { context } = this;
    const { lamp } = this.game;
    const spread = LAMP.spread - inset * 0.02;
    context.beginPath();
    context.arc(cx, cy, this.reach / SCALE - inset, lamp.angle - spread, lamp.angle + spread);
    context.arc(cx, cy, DRYLIGHT.fromPx / SCALE + inset, lamp.angle + spread, lamp.angle - spread, true);
    context.closePath();
  }

  private draw(): void {
    const { context, game } = this;
    const view = game.cameras.main.worldView;
    const now = game.time.now;
    const [w, h] = [VIEW_W / SCALE + 2, VIEW_H / SCALE + 2];
    context.globalCompositeOperation = 'source-over';
    context.clearRect(0, 0, w, h);
    const top = Math.max(0, (this.surface - view.y) / SCALE);
    if (top < h) {
      context.fillStyle = TINT.body;
      context.fillRect(0, top, w, h - top);
      this.drift(view, now, top, w, h);
    }
    const air = [...this.globes, ...this.pockets].filter(({ radius }) => radius > 4).map((globe, i) => ({ x: (globe.x - view.x) / SCALE, y: (globe.y - view.y) / SCALE, r: globe.radius / SCALE, phase: i * 2.1 })).filter(({ x, y, r }) => x + r > 0 && y + r > 0 && x - r < w && y - r < h);
    const { lamp } = game;
    const beam = state.can('drylight') && lamp.shining;
    const from = { x: (lamp.source.x - view.x) / SCALE, y: (lamp.source.y - view.y) / SCALE };
    // Primero todos los bordes; después se vacía por dentro: donde dos luces se tocan no queda raya en medio.
    context.lineWidth = 1.4;
    for (const { x, y, r, phase } of air) {
      this.ring(x, y, r, phase);
      context.strokeStyle = TINT.rim;
      context.stroke();
    }
    if (beam) {
      this.cone(from.x, from.y, 0);
      context.strokeStyle = TINT.inner;
      context.stroke();
    }
    context.globalCompositeOperation = 'destination-out';
    context.fillStyle = '#000';
    for (const { x, y, r, phase } of air) {
      this.ring(x, y, r - 1, phase);
      context.fill();
    }
    if (beam) {
      this.cone(from.x, from.y, 1);
      context.fill();
    }
    this.texture.refresh();
  }

  /** Burbujas que suben, y rayas donde hay corriente. */
  private drift(view: Phaser.Geom.Rectangle, now: number, top: number, w: number, h: number): void {
    const { context } = this;
    context.fillStyle = TINT.bubble;
    for (let i = 0; i < BUBBLES; i++) {
      const speed = 9 + (i % 5) * 5;
      const x = Phaser.Math.Wrap(i * 53 + Math.sin(now / 900 + i) * 4 - view.x / SCALE, 0, w);
      const y = Phaser.Math.Wrap(i * 37 - (now / 1000) * speed - view.y / SCALE, 0, h);
      if (y > top) context.fillRect(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2);
    }
    context.fillStyle = TINT.streak;
    for (const [[left, up, cw, ch], vx, vy] of this.currents) {
      const [bx, by, bw, bh] = [(left * TILE - view.x) / SCALE, (up * TILE - view.y) / SCALE, (cw * TILE) / SCALE, (ch * TILE) / SCALE];
      for (let i = 0; i < Math.ceil((cw * ch) / 5); i++) {
        const px = bx + Phaser.Math.Wrap(i * 71 + (now / 1000) * (vx / SCALE) * 1.2, 0, bw);
        const py = by + Phaser.Math.Wrap(i * 29 + (now / 1000) * (vy / SCALE) * 1.2, 0, bh);
        context.fillRect(Math.round(px), Math.round(py), Math.abs(vx) > Math.abs(vy) ? 9 : 1, Math.abs(vx) > Math.abs(vy) ? 1 : 9);
      }
    }
  }
}
