/** Oscuridad de una sala: un velo negro al que cada luz le abre un claro. */
import * as Phaser from 'phaser';
import { DEPTH, VIEW_H, VIEW_W } from '../config/display';
import { LAMP } from '../config/physics';
import { listen } from '../core/listen';
import { settings, state } from '../core/state';
import type { RoomDef } from '../core/types';
import type { GameScene } from '../scenes/game';

export interface Light {
  x: number;
  y: number;
  r: number;
  on: boolean;
  /** Cuánto abre el velo: 1 del todo. Un cristal dormido apenas se adivina. */
  strength?: number;
}

/** El velo se pinta a la mitad de tamaño: la luz es suave y no hace falta más. */
const SCALE = 2;
const KEY = 'gloom';
/** Qué tan negro se pone, y el claro que siempre hay alrededor de Rook. */
const VEIL = { half: { dark: 0.66, near: 88, far: 312 }, dim: { dark: 0.84, near: 44, far: 176 }, deep: { dark: 0.955, near: 16, far: 74 }, soft: { dark: 0.84, near: 40, far: 150 } } as const;
/** Cuánto se abre el velo alrededor de Rook. */
const HALO: Record<Shade, number> = { half: 1, dim: 0.9, deep: 0.72 };
const INK = '7,8,18';
/** Penumbra, cueva en la que casi no se ve, y oscuridad total. */
export type Shade = 'half' | 'dim' | 'deep';

/** Qué tan oscura es la sala, o nada si tiene luz. */
export function shadeOf({ dark }: RoomDef): Shade | undefined {
  if (!dark) return undefined;
  return dark === true ? 'half' : dark;
}

export class Gloom {
  readonly lights: Light[] = [];
  /** Cuánta penumbra: 1 es toda. Las escenas la bajan. */
  level = 1;
  /** Cuánta de la luz es de Rook: baja cuando el farol lo lleva otra persona. */
  own = 1;
  private flashes: { x: number; y: number; r: number; left: number; ms: number }[] = [];
  private readonly context: CanvasRenderingContext2D;
  private readonly texture: Phaser.Textures.CanvasTexture;

  constructor(private readonly game: GameScene, readonly shade: Shade) {
    const { textures } = game;
    const canvas = textures.exists(KEY) ? (textures.get(KEY) as Phaser.Textures.CanvasTexture) : textures.createCanvas(KEY, VIEW_W / SCALE, VIEW_H / SCALE);
    if (!canvas) throw new Error('No se pudo crear la penumbra');
    this.texture = canvas;
    this.context = canvas.context;
    game.add.image(0, 0, KEY).setOrigin(0).setScrollFactor(0).setScale(SCALE).setDepth(DEPTH.front + 1);
    listen(game, 'prerender', () => this.draw());
  }

  /** Luz breve: una explosión, un golpe que saca chispas. */
  flash(x: number, y: number, r: number, ms: number): void {
    this.flashes.push({ x, y, r, left: ms, ms });
  }

  /** Una luz fija alcanza este punto. Un brillo débil no cuenta. */
  lit(x: number, y: number): boolean {
    return this.lights.some((light) => light.on && (light.strength ?? 1) > 0.6 && Math.hypot(light.x - x, light.y - y) < light.r * 0.82);
  }

  private hole(x: number, y: number, near: number, far: number, strength = 1): void {
    const { context } = this;
    const view = this.game.cameras.main.worldView;
    const [cx, cy, r] = [(x - view.x) / SCALE, (y - view.y) / SCALE, far / SCALE];
    if (cx + r < 0 || cy + r < 0 || cx - r > VIEW_W / SCALE || cy - r > VIEW_H / SCALE) return;
    const fade = context.createRadialGradient(cx, cy, near / SCALE, cx, cy, r);
    fade.addColorStop(0, `rgba(0,0,0,${strength})`);
    fade.addColorStop(0.6, `rgba(0,0,0,${strength * 0.55})`);
    fade.addColorStop(1, 'rgba(0,0,0,0)');
    context.fillStyle = fade;
    context.fillRect(cx - r, cy - r, r * 2, r * 2);
  }

  private beam(): void {
    const { lamp } = this.game;
    if (!lamp?.shining) return;
    const { context } = this;
    const view = this.game.cameras.main.worldView;
    const { x, y } = lamp.source;
    const [cx, cy, r] = [(x - view.x) / SCALE, (y - view.y) / SCALE, LAMP.reachPx / SCALE];
    // Dos conos, uno dentro de otro: el borde queda blando sin costo.
    for (const [spread, strength] of [[1.16, 0.62], [0.86, 0.85]] as const) {
      const fade = context.createRadialGradient(cx, cy, 4, cx, cy, r);
      fade.addColorStop(0, `rgba(0,0,0,${strength})`);
      fade.addColorStop(0.7, `rgba(0,0,0,${strength * 0.86})`);
      fade.addColorStop(1, 'rgba(0,0,0,0)');
      context.fillStyle = fade;
      context.beginPath();
      context.moveTo(cx, cy);
      context.arc(cx, cy, r, lamp.angle - LAMP.spread * spread, lamp.angle + LAMP.spread * spread);
      context.closePath();
      context.fill();
    }
  }

  private draw(): void {
    const { context, game } = this;
    const { dark, near, far } = VEIL[this.shade === 'deep' && settings.soft ? 'soft' : this.shade];
    const dt = game.game.loop.delta;
    context.globalCompositeOperation = 'source-over';
    context.clearRect(0, 0, VIEW_W, VIEW_H);
    context.fillStyle = `rgba(${INK},${dark * this.level})`;
    context.fillRect(0, 0, VIEW_W, VIEW_H);
    context.globalCompositeOperation = 'destination-out';
    this.hole(game.player.x, game.player.y - 22, near * this.own, far * (0.5 + this.own / 2), HALO[this.shade] * (0.4 + this.own * 0.6));
    this.beam();
    for (const { x, y, r, on, strength = 0.95 } of this.lights) if (on) this.hole(x, y, r * 0.2, r + Math.sin(game.time.now / 90 + x) * 2, strength);
    if (state.skill('tracer')) for (const shot of game.combat.shots.tracers) this.hole(shot.x, shot.y, 6, 62, 0.8);
    this.flashes = this.flashes.filter((flash) => {
      this.hole(flash.x, flash.y, flash.r * 0.3, flash.r, Math.max(0, flash.left / flash.ms));
      return (flash.left -= dt) > 0;
    });
    this.texture.refresh();
  }
}
