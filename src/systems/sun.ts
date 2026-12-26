/**
 * Sol del Yermo: el calor sube a la intemperie y baja a la sombra; al llenarse quita vida.
 * Da sombra todo lo que está sobre Rook: roca, plataformas y toldos. Lo que se ve es lo que protege.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { SUN } from '../config/physics';
import { listen } from '../core/listen';
import { settings } from '../core/state';
import type { RoomDef } from '../core/types';
import type { GameScene } from '../scenes/game';

type Awning = NonNullable<RoomDef['awnings']>[number];

/** La sombra es más densa junto a lo que la da, se aclara hacia el suelo y ahí deja su mancha. El borde es blando. */
const SHADE = { color: 0x16304a, high: 0.36, low: 0.2, ground: 0.3, groundPx: 3, softPx: 9 } as const;
const STRIPES = [0xc4622d, 0xf2d7b0] as const;
const CLOTH_PX = 9;
/** Una plataforma delgada solo protege lo que tiene cerca. */
const PLANK_REACH = 7;

/** Toldo colgado de un globo que va y viene. */
interface Sail {
  image: Phaser.GameObjects.Graphics;
  x: number;
  readonly def: NonNullable<RoomDef['sails']>[number];
  direction: 1 | -1;
}

export class Sun {
  /** De 0 a 1. */
  heat = 0;
  shaded = true;
  private readonly sails: Sail[];
  private readonly moving: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene) {
    const { awnings = [], sails = [] } = game.room.def;
    awnings.forEach((awning) => this.hang(awning));
    this.drawShade(awnings);
    this.moving = game.add.graphics().setDepth(DEPTH.front - 2);
    this.sails = sails.map((def) => ({ def, x: def[0] * TILE, direction: 1, image: this.cloth(def[3] * TILE, true) }));
    listen(game, 'update', () => this.drift(game.game.loop.delta / 1000));
  }

  private cloth(width: number, floating: boolean): Phaser.GameObjects.Graphics {
    const g = this.game.add.graphics().setDepth(DEPTH.front - 1);
    if (floating) {
      g.lineStyle(1, 0x5a3a2c).lineBetween(2, 0, width / 2, -26).lineBetween(width - 2, 0, width / 2, -26);
      g.fillStyle(0x1a1228).fillEllipse(width / 2, -40, 38, 34).fillStyle(0xd8a03c).fillEllipse(width / 2, -40, 35, 31).fillStyle(0xf2d7b0).fillEllipse(width / 2 - 6, -46, 10, 9);
    }
    g.fillStyle(0x1a1228).fillRect(-1, -1, width + 2, CLOTH_PX);
    for (let x = 0, i = 0; x < width; x += 8, i++) {
      const w = Math.min(8, width - x);
      g.fillStyle(0x1a1228).fillRect(x, 0, w, CLOTH_PX + 3 + (i % 2) * 2);
      g.fillStyle(STRIPES[i % 2] ?? STRIPES[0]).fillRect(x, 0, w, CLOTH_PX + 1 + (i % 2) * 2);
    }
    return g;
  }

  private hang([x, y, w]: Awning): void {
    const { room } = this.game;
    this.cloth(w * TILE, false).setPosition(x * TILE, y * TILE);
    const poles = this.game.add.graphics().setDepth(DEPTH.prop);
    for (const px of [x * TILE + 3, (x + w) * TILE - 6]) {
      const bottom = room.floorBelow(px, y * TILE);
      poles.fillStyle(0x1a1228).fillRect(px - 1, y * TILE, 5, bottom - y * TILE).fillStyle(0x7a4a34).fillRect(px, y * TILE, 3, bottom - y * TILE);
    }
  }

  /** Recorre cada columna desde arriba: bajo el primer techo, todo es sombra. */
  private drawShade(awnings: readonly Awning[]): void {
    const { room } = this.game;
    const g = this.game.add.graphics().setDepth(DEPTH.front - 2);
    const runs: { col: number; from: number; to: number }[] = [];
    for (let col = 0; col < room.def.width; col++) {
      const cloth = awnings.filter(([x, , w]) => col >= x && col < x + w).map(([, y]) => y);
      let covered = false;
      let plank = -Infinity;
      let from = -1;
      for (let row = 0; row <= room.def.height; row++) {
        const solid = row === room.def.height || room.isSolid(col * TILE + 1, row * TILE + 1);
        const open = !solid && (covered || row - plank <= PLANK_REACH);
        if (open && from < 0) from = row;
        if (!open && from >= 0) {
          runs.push({ col, from, to: row });
          from = -1;
        }
        covered ||= solid || cloth.includes(row);
        if (room.isPlatform(col * TILE + 1, row * TILE + 1)) plank = row;
      }
    }
    for (const { col, from, to } of runs) {
      this.cast(g, col * TILE, from * TILE, TILE, to * TILE);
      for (const side of [-1, 1] as const) {
        const next = col + side;
        const meets = runs.some((run) => run.col === next && run.from < to && run.to > from);
        const walled = room.isSolid(next * TILE + 1, ((from + to) / 2) * TILE);
        if (!meets && !walled) this.soften(g, side < 0 ? col * TILE : (col + 1) * TILE, from * TILE, to * TILE, side);
      }
    }
  }

  private cast(g: Phaser.GameObjects.Graphics, x: number, top: number, width: number, bottom: number): void {
    const { color, high, low, ground, groundPx } = SHADE;
    g.fillGradientStyle(color, color, color, color, high, high, low, low).fillRect(x, top, width, bottom - top);
    g.fillStyle(color, ground).fillRect(x, bottom - groundPx, width, groundPx);
  }

  /** El borde que se deshace hacia la luz. */
  private soften(g: Phaser.GameObjects.Graphics, x: number, top: number, bottom: number, side: -1 | 1): void {
    const { color, high, low, softPx } = SHADE;
    const [a, b, c, d] = side < 0 ? [0, high, 0, low] : [high, 0, low, 0];
    g.fillGradientStyle(color, color, color, color, a, b, c, d).fillRect(side < 0 ? x - softPx : x, top, softPx, bottom - top);
  }

  private drift(seconds: number): void {
    this.moving.clear();
    for (const sail of this.sails) {
      const [from, to, y, w] = sail.def;
      sail.x += sail.direction * SUN.sailSpeed * seconds;
      if (sail.x > to * TILE) sail.direction = -1;
      else if (sail.x < from * TILE) sail.direction = 1;
      sail.image.setPosition(Math.round(sail.x), y * TILE);
      for (let px = 0; px < w * TILE; px += 4) {
        const x = Math.round(sail.x) + px;
        this.cast(this.moving, x, y * TILE + CLOTH_PX, 4, this.game.room.floorBelow(x, y * TILE));
      }
      for (const side of [-1, 1] as const) {
        const x = Math.round(sail.x) + (side < 0 ? 0 : w * TILE);
        this.soften(this.moving, x, y * TILE + CLOTH_PX, this.game.room.floorBelow(x, y * TILE), side);
      }
    }
  }

  /** Hay algo sobre la cabeza de Rook. */
  private covered(x: number, y: number): boolean {
    const { room } = this.game;
    const column = x / TILE;
    if ((room.def.awnings ?? []).some(([ax, ay, w]) => column >= ax && column <= ax + w && ay * TILE < y)) return true;
    if (this.sails.some(({ x: left, def: [, , top, w] }) => x >= left && x <= left + w * TILE && top * TILE < y)) return true;
    const here = Math.floor(y / TILE);
    for (let row = here; row >= 0; row--) if (room.isSolid(x, row * TILE + 1) || (here - row <= PLANK_REACH && room.isPlatform(x, row * TILE + 1))) return true;
    return false;
  }

  tick(dt: number): void {
    const { player } = this.game;
    if (player.frozen || player.walking) return;
    this.shaded = this.covered(player.x, player.y - 28);
    const rate = this.shaded ? -1 / SUN.coolMs : 1 / (SUN.fillMs * (settings.assist ? 2 : 1));
    this.heat = Math.max(0, this.heat + rate * dt);
    if (this.heat > SUN.warnAt && !this.shaded && Math.random() < dt / 260) this.game.fx.puff(player.x + (Math.random() - 0.5) * 16, player.y - 34, 0.4);
    if (this.heat < 1) return;
    this.heat = SUN.afterBurn;
    audio.sfx('warn');
    player.hurt(1, player.x + player.facing, false, 'fire');
  }
}
