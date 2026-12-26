/** Marejada del Varadero: entra, empuja, y al irse se lleva a quien esté parado en la arena baja. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { SURGE } from '../config/hull';
import type { RoomDef } from '../core/types';
import type { GameScene } from '../scenes/game';

const TONE = { body: 0x4a8a9c, deep: 0x33687c, foam: 0xe8f6f4 } as const;

export class Surge {
  private clock: number;
  private wet = 0;
  private readonly g: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene, private readonly def: NonNullable<RoomDef['surge']>) {
    this.clock = (def.offset ?? 0) * def.ms;
    this.g = game.add.graphics().setDepth(DEPTH.front - 1);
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
    const { player, room } = game;
    const before = this.clock;
    if (!player.frozen) this.clock = (this.clock + dt) % def.ms;
    if (before < this.calmMs && this.clock >= this.calmMs) audio.sfx('gust');
    if (before < this.calmMs + SURGE.warnMs && this.clock >= this.calmMs + SURGE.warnMs) audio.sfx('splash');
    const { depth, way } = this.phase();
    const [bottom, top] = [room.heightPx, def.high * TILE];
    const level = bottom - (bottom - top) * Math.min(1, depth * 1.15);
    this.draw(level, depth);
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

  private draw(level: number, depth: number): void {
    const { g, game } = this;
    g.clear();
    const { worldView: view } = game.cameras.main;
    const { calmMs } = this;
    const warned = this.clock > calmMs && this.clock < calmMs + SURGE.warnMs;
    if (!depth && !warned) return;
    const y = depth ? level : game.room.heightPx - 5 * ((this.clock - calmMs) / SURGE.warnMs);
    g.fillStyle(TONE.body, 0.62).fillRect(view.x, y, view.width, Math.max(0, view.bottom - y + 4));
    g.fillStyle(TONE.deep, 0.5).fillRect(view.x, y + 12, view.width, Math.max(0, view.bottom - y));
    for (let px = Math.floor(view.x / 6) * 6; px < view.right; px += 6) {
      const lift = Math.round(Math.sin(px / 19 + game.time.now / 260) * 2);
      g.fillStyle(TONE.foam, 0.9).fillRect(px, y + lift - 1, 6, px % 18 ? 2 : 3);
    }
  }
}
