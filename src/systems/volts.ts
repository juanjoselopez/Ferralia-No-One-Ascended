/** Descargas: el dibujo de un rayo, el que cae del cielo y el que salta de un enemigo a otro. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { BOLT, CHAIN, STORM_CHIP } from '../config/voltage';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import type { WeaponId } from '../data/skills';
import { panned } from './hearing';

const TINT = { edge: 0x4aa8f0, core: 0xe8fcff } as const;
/** Largo de cada tramo quebrado y cuánto se sale de la recta. */
const JAG = { stepPx: 15, widePx: 11 } as const;

interface Zap {
  damage: number;
  weapon: WeaponId;
  jumps: number;
  stunMs: number;
  /** Vuelve al primero que tocó. */
  back?: boolean;
}

export class Volts {
  constructor(private readonly game: GameScene) {}

  /** Línea quebrada que dura un parpadeo. */
  zap(x1: number, y1: number, x2: number, y2: number, wide = 1, ms = 180): void {
    const { game } = this;
    const g = game.add.graphics().setDepth(DEPTH.light);
    const n = Math.max(3, Math.round(Math.hypot(x2 - x1, y2 - y1) / JAG.stepPx));
    const points = Array.from({ length: n + 1 }, (_, k) => {
      const loose = k === 0 || k === n ? 0 : JAG.widePx;
      return { x: x1 + ((x2 - x1) * k) / n + (Math.random() - 0.5) * loose * 2, y: y1 + ((y2 - y1) * k) / n + (Math.random() - 0.5) * loose };
    });
    for (const [width, color] of [[5 * wide, TINT.edge], [2 * wide, TINT.core]] as const) {
      g.lineStyle(width, color, width > 4 ? 0.65 : 1).beginPath();
      points.forEach(({ x, y }, k) => (k ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokePath();
    }
    game.tweens.add({ targets: g, alpha: 0, duration: ms, onComplete: () => g.destroy() });
  }

  /** Rayo del cielo sobre un punto. Solo dibuja, suena y alumbra; quién sale herido lo decide quien lo manda. */
  bolt(x: number, y: number, wide = 1.5): void {
    const { game } = this;
    const top = Math.min(game.cameras.main.worldView.y, y - 9 * TILE);
    this.zap(x + (Math.random() - 0.5) * 50, top, x, y, wide, BOLT.showMs);
    this.zap(x, y - 60, x + (Math.random() < 0.5 ? -34 : 34), y - 14, 0.6, BOLT.showMs);
    game.fx.boom(x, y - 4, 0.8);
    game.gloom?.flash(x, y - 20, 150, 420);
    audio.sfx('thunder', panned(game, x, y));
    audio.sfx('zap', panned(game, x, y, 0.7));
  }

  /** Salta desde un enemigo a los que tenga cerca, uno tras otro. */
  chain(from: Enemy, { damage, weapon, jumps, stunMs, back = false }: Zap): void {
    const { game } = this;
    const hit = new Set<Enemy>([from]);
    let last = { ...from.middle };
    const first = from;
    const leap = (left: number) => {
      const next = left > 0 ? this.nearest(last, hit) : back && first.active && hit.size > 1 ? first : undefined;
      if (!next) return;
      const { x, y } = next.middle;
      this.zap(last.x, last.y, x, y);
      audio.sfx('zap', panned(game, x, y, 0.7));
      last = { x, y };
      hit.add(next);
      next.takeHit({ damage, x: from.x, y, kind: 'shot', weapon });
      if (next.active && next.conductive && !next.scripted) next.shock(stunMs);
      if (left > 0) game.time.delayedCall(CHAIN.stepMs, () => leap(left - 1));
    };
    leap(jumps);
  }

  private nearest({ x, y }: { x: number; y: number }, skip: ReadonlySet<Enemy>): Enemy | undefined {
    const far = (enemy: Enemy) => Math.hypot(enemy.middle.x - x, enemy.middle.y - y);
    return this.game.combat.enemies.filter((enemy) => enemy.active && !skip.has(enemy) && far(enemy) < CHAIN.reachPx).sort((a, b) => far(a) - far(b))[0];
  }

  /** El Chip de Tormenta: un rayo entero sobre quien esté más cerca, y sus esquirlas sobre los demás. */
  summon(target: Enemy): void {
    const { x } = target;
    const { y } = target.middle;
    this.bolt(x, target.y);
    target.takeHit({ damage: STORM_CHIP.damage, x: x - target.facing, y, kind: 'shot' });
    if (target.active && !target.scripted) target.shock(STORM_CHIP.stunMs);
    this.chain(target, { damage: STORM_CHIP.damage / 2, weapon: 'gauntlet', jumps: STORM_CHIP.others, stunMs: STORM_CHIP.stunMs });
  }
}
