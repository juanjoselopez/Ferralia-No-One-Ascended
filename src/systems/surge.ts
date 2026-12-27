/** Marejada del Varadero: entra, empuja, y al irse se lleva a quien esté parado en la arena baja. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { SURGE } from '../config/hull';
import type { RoomDef } from '../core/types';
import type { GameScene } from '../scenes/game';

const TONE = { body: 0x4a8a9c, deep: 0x33687c, foam: 0xe8f6f4 } as const;

/** Rayas de corriente: separación, largo y velocidad. */
const STREAK = { gapX: 74, gapY: 9, long: 26, speed: 190 } as const;

export class Surge {
  private clock: number;
  private wet = 0;
  private readonly g: Phaser.GameObjects.Graphics;
  /** Tramos de arena a igual altura: de qué píxel a cuál, y dónde está el suelo. */
  private readonly beds: { from: number; to: number; ground: number }[] = [];
  /** La altura más común del suelo: desde ahí sube el agua. */
  private readonly base: number;

  constructor(private readonly game: GameScene, private readonly def: NonNullable<RoomDef['surge']>) {
    this.clock = (def.offset ?? 0) * def.ms;
    this.g = game.add.graphics().setDepth(DEPTH.front - 1);
    this.base = this.sound();
  }

  /** Mide el fondo columna por columna. Donde ya hay algo sólido a la altura máxima, el agua no llega. */
  private sound(): number {
    const { room } = this.game;
    const widths = new Map<number, number>();
    for (let x = 0; x < room.widthPx; x += TILE) {
      let ground = Math.floor(this.def.high) * TILE;
      if (room.isSolid(x + TILE / 2, ground + TILE / 2)) continue;
      while (ground < room.heightPx && !room.isSolid(x + TILE / 2, ground + TILE / 2)) ground += TILE;
      widths.set(ground, (widths.get(ground) ?? 0) + 1);
      const last = this.beds.at(-1);
      if (last?.ground === ground && last.to === x) last.to = x + TILE;
      else this.beds.push({ from: x, to: x + TILE, ground });
    }
    return [...widths].sort((a, b) => b[1] - a[1])[0]?.[0] ?? room.heightPx;
  }

  private get calmMs(): number {
    return this.def.ms - SURGE.warnMs - SURGE.inMs - SURGE.holdMs - SURGE.outMs;
  }

  /** Cuánto entró, de 0 a 1, y hacia dónde corre el agua: 1 entra, -1 sale. */
  private phase(): { depth: number; way: number } {
    let t = this.clock - this.calmMs - SURGE.warnMs;
    if (t < 0) return { depth: 0, way: 0 };
    if (t < SURGE.inMs) return { depth: t / SURGE.inMs, way: 1 };
    t -= SURGE.inMs;
    if (t < SURGE.holdMs) return { depth: 1, way: 0 };
    t -= SURGE.holdMs;
    return { depth: Math.max(0, 1 - t / SURGE.outMs), way: -1 };
  }

  tick(dt: number): void {
    const { game, def } = this;
    const { player } = game;
    const before = this.clock;
    if (!player.frozen) this.clock = (this.clock + dt) % def.ms;
    if (before < this.calmMs && this.clock >= this.calmMs) audio.sfx('gust');
    if (before < this.calmMs + SURGE.warnMs && this.clock >= this.calmMs + SURGE.warnMs) audio.sfx('splash');
    const { depth, way } = this.phase();
    const level = this.base - (this.base - def.high * TILE) * Math.min(1, depth * 1.15);
    this.draw(level, depth, way * -def.sea);
    this.wet -= dt;
    if (player.frozen || !depth || player.y - 4 < level) return;
    // Al entrar empuja tierra adentro; al salir, hacia el mar.
    const push = way * -def.sea * (way > 0 ? SURGE.pushIn : SURGE.pushOut);
    player.wind += push;
    player.carry(push);
    if (this.wet > 0) return;
    this.wet = SURGE.wetMs;
    game.ailments.add('wet');
  }

  /** Rayas de espuma que corren con el agua: se ve hacia dónde empuja antes de sentirlo. */
  private current(level: number, flow: number): void {
    if (!flow) return;
    const { g, game } = this;
    const { worldView: view } = game.cameras.main;
    const run = (game.time.now * STREAK.speed * flow) / 1000;
    for (const { from, to, ground } of this.beds) {
      if (ground - level < STREAK.gapY || to < view.x || from > view.right) continue;
      for (let row = 0; level + STREAK.gapY * (row + 0.6) < ground; row++) {
        const shift = (((run * (1 - row * 0.12) + row * 37) % STREAK.gapX) + STREAK.gapX) % STREAK.gapX;
        for (let px = Math.floor(from / STREAK.gapX) * STREAK.gapX + shift; px < to; px += STREAK.gapX) {
          const [left, right] = [Math.max(from, px), Math.min(to, px + STREAK.long)];
          if (right > left && right > view.x && left < view.right) g.fillStyle(TONE.foam, 0.55).fillRect(left, level + STREAK.gapY * (row + 0.6), right - left, 1);
        }
      }
    }
  }

  private draw(level: number, depth: number, flow: number): void {
    const { g, game } = this;
    g.clear();
    const { worldView: view } = game.cameras.main;
    const { calmMs } = this;
    const warned = this.clock > calmMs && this.clock < calmMs + SURGE.warnMs;
    if (!depth && !warned) return;
    // El aviso es una línea de espuma que corre por la arena.
    const y = depth ? level : this.base - 4 * ((this.clock - calmMs) / SURGE.warnMs);
    for (const { from, to, ground } of this.beds) {
      if (ground <= y || to < view.x || from > view.right) continue;
      const [left, right] = [Math.max(from, view.x - 6), Math.min(to, view.right + 6)];
      g.fillStyle(TONE.body, 0.62).fillRect(left, y, right - left, ground - y);
      if (ground - y > 12) g.fillStyle(TONE.deep, 0.45).fillRect(left, y + 12, right - left, ground - y - 12);
      for (let px = Math.floor(left / 6) * 6; px < right; px += 6) {
        const lift = Math.round(Math.sin(px / 19 + game.time.now / 260) * 2);
        g.fillStyle(TONE.foam, 0.9).fillRect(px, y + lift - 1, Math.min(6, right - px), px % 18 ? 2 : 3);
      }
    }
    if (depth) this.current(level, flow);
  }
}
