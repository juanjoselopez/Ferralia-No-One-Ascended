/** Humo de los Secaderos: tapa la vista y ahoga de a poco. El Viento de Eco lo abre por unos segundos. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { GALE, SMOKE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { settings } from '../core/state';
import { overlaps, type Rect, type TileRect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { around } from './hazards';

interface Cloud {
  rect: Rect;
  puffs: { image: Phaser.GameObjects.Image; x: number; y: number; phase: number }[];
  /** Cuánto le queda despejada. */
  open: number;
}

/** Superficie, en px cuadrados, que cubre cada bocanada. */
const PUFF_AREA = 1500;
const DENSE = 0.62;
const THIN = 0.04;
const DRIFT = { px: 9, ms: 900 } as const;

export class Air {
  /** De 0 a 1: al llenarse quita vida. */
  choke = 0;
  private readonly clouds: Cloud[];

  constructor(private readonly game: GameScene, zones: readonly TileRect[]) {
    this.clouds = zones.map(([x, y, w, h]) => this.cloud({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE }));
  }

  private cloud(rect: Rect): Cloud {
    const count = Math.ceil((rect.w * rect.h) / PUFF_AREA);
    const puffs = Array.from({ length: count }, (_, i) => {
      const x = rect.x + ((i * 0.618) % 1) * rect.w;
      const y = rect.y + ((i + 0.5) / count) * rect.h;
      const image = this.game.add.image(x, y, ATLAS, `fx/smog/${i % 2}`).setDepth(DEPTH.front + 1).setScale(1.1 + ((i * 0.37) % 0.6)).setAlpha(DENSE);
      return { image, x, y, phase: i * 1.7 };
    });
    return { rect, puffs, open: 0 };
  }

  tick(dt: number): void {
    const { player, time } = this.game;
    const clock = time.now / DRIFT.ms;
    for (const cloud of this.clouds) {
      cloud.open -= dt;
      const goal = cloud.open > 0 ? THIN : DENSE;
      for (const { image, x, y, phase } of cloud.puffs) {
        image.setPosition(x + Math.sin(clock + phase) * DRIFT.px, y + Math.cos(clock * 0.8 + phase) * DRIFT.px * 0.6);
        image.alpha += (goal - image.alpha) * Math.min(1, dt / 260);
      }
    }
    if (player.frozen || player.walking) return;
    const inside = this.clouds.some((cloud) => cloud.open <= 0 && overlaps(cloud.rect, player.hitbox()));
    const rate = inside ? 1 / (SMOKE.fillMs * (settings.assist ? 2 : 1)) : -1 / SMOKE.clearMs;
    this.choke = Math.max(0, this.choke + rate * dt);
    if (this.choke < 1) return;
    this.choke = SMOKE.afterChoke;
    audio.sfx('warn');
    player.hurt(1, player.x + player.facing, false);
  }

  /** Abre el humo que rodea a Rook. Devuelve false si no hay ninguno cerca. */
  clear(x: number, y: number): boolean {
    const near = this.clouds.filter(({ rect, open }) => open < GALE.clearMs - GALE.burstMs && overlaps(around(x, y - 24, GALE.reachPx * 0.7), rect));
    near.forEach((cloud) => (cloud.open = GALE.clearMs));
    return near.length > 0;
  }
}
