/** El muro de luces de SIBYL: miles de puntos apagados que, de a ratos, se acuerdan de cómo era el mundo. */
import type * as Phaser from 'phaser';
import { DEPTH } from '../config/display';
import { listen } from '../core/listen';
import { VISIONS, type VisionId } from '../data/visions';
import type { GameScene } from '../scenes/game';

const DOT = { gap: 9, px: 5, easeMs: 420, spreadMs: 700 } as const;
const COLOR: Readonly<Record<string, number>> = { b: 0x58b8e8, y: 0xffe08a, o: 0xd89a4a, r: 0xff6a4a, w: 0xffffff };
const OFF = 0x4a4028;

interface Dot {
  x: number;
  y: number;
  color: number;
  level: number;
  goal: number;
  delay: number;
  next: number;
}

export class LightWall {
  private readonly dots: Dot[] = [];
  private readonly columns: number;
  private readonly art: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, centerX: number, top: number) {
    const [first] = VISIONS.city;
    this.columns = first.length;
    const left = centerX - ((this.columns - 1) * DOT.gap) / 2;
    VISIONS.city.forEach((_, row) => {
      for (let i = 0; i < this.columns; i++) this.dots.push({ x: left + i * DOT.gap, y: top + row * DOT.gap, color: OFF, next: OFF, level: 0, goal: 0, delay: 0 });
    });
    this.art = game.add.graphics().setDepth(DEPTH.prop - 2);
    listen(game, 'update', () => this.tick(Math.min(40, game.game.loop.delta)));
  }

  /** Cada punto tarda lo suyo. */
  show(id: VisionId): void {
    this.dots.forEach((dot, i) => {
      const char = VISIONS[id][Math.floor(i / this.columns)]?.[i % this.columns] ?? '.';
      dot.goal = char === '.' ? 0 : 1;
      dot.next = COLOR[char] ?? OFF;
      dot.delay = Math.random() * DOT.spreadMs;
    });
  }

  /** Se apaga por barrios, de afuera hacia el centro. */
  darken(everyMs: number, parts = 6): void {
    this.dots.forEach((dot, i) => {
      const far = Math.abs((i % this.columns) - this.columns / 2) / (this.columns / 2);
      dot.goal = 0;
      dot.next = dot.color;
      dot.delay = Math.floor((1 - far) * parts) * everyMs + Math.random() * 160;
    });
  }

  /** Todo se apaga junto. */
  clear(): void {
    this.dots.forEach((dot) => Object.assign(dot, { goal: 0, next: dot.color, delay: Math.random() * DOT.spreadMs }));
  }

  private tick(dt: number): void {
    this.art.clear();
    for (const dot of this.dots) {
      dot.delay -= dt;
      if (dot.delay <= 0) {
        // Cambiar de color pasa por la oscuridad.
        const wants = dot.goal > 0 && dot.next !== dot.color ? 0 : dot.goal;
        dot.level += Math.max(-dt / DOT.easeMs, Math.min(dt / DOT.easeMs, wants - dot.level));
        if (dot.level <= 0.02 && dot.goal > 0) dot.color = dot.next;
      }
      if (dot.level <= 0.02) continue;
      const half = DOT.px / 2;
      this.art.fillStyle(dot.color, dot.level * 0.22).fillRect(dot.x - half - 2, dot.y - half - 2, DOT.px + 4, DOT.px + 4);
      this.art.fillStyle(dot.color, dot.level).fillRect(dot.x - half, dot.y - half, DOT.px, DOT.px);
    }
  }
}
