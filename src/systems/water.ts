/** Agua limpia de una sala: junta los estanques, las cascadas y el hielo que deja el Chip de Escarcha. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { FROST, WATER } from '../config/physics';
import { state } from '../core/state';
import type { FallDef, WaterDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { platformStrip } from '../story/fixtures';
import { Basin } from './basin';
import { Fall } from './falls';

type Plank = ReturnType<typeof platformStrip>[number];

/** Trozo de hielo flotante. */
interface Patch {
  planks: Plank[];
  basin: Basin;
  left: number;
}

export class Water {
  readonly basins: Basin[];
  readonly falls: Fall[];
  private patches: Patch[] = [];
  private readonly back: Phaser.GameObjects.Graphics;
  private readonly front: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene, defs: readonly WaterDef[] = [], falls: readonly FallDef[] = []) {
    this.back = game.add.graphics().setDepth(DEPTH.prop - 2);
    this.front = game.add.graphics().setDepth(DEPTH.front - 1);
    this.basins = defs.filter(({ needs }) => !needs || state.has(needs)).map((def) => new Basin(game, def));
    this.falls = falls.map((def) => new Fall(game, def));
  }

  /** Estanque que cubre un punto, si el punto está bajo la superficie. */
  at(x: number, y: number): Basin | undefined {
    return this.basins.find((basin) => !basin.empty && basin.holds(x, y));
  }

  /** A qué altura quedan los pies de quien cae al agua en esa columna. Sin agua debajo del punto, infinito. */
  floatLine(x: number, y: number): number {
    const lines = this.basins.filter((basin) => !basin.empty && basin.holds(x, basin.surface + 2)).map(({ surface }) => surface + WATER.floatPx);
    return Math.min(Infinity, ...lines.filter((line) => line >= y || this.at(x, y)?.surface === line - WATER.floatPx));
  }

  /** El agua que la Escarcha alcanzaría desde donde está Rook. */
  private ahead(): { x: number; basin: Basin } | undefined {
    const { player } = this.game;
    const reach = [40, 64, 16, -16].map((dx) => player.x + player.facing * dx);
    const near = (basin: Basin) => !basin.empty && basin.surface > player.y - 70 && basin.surface < player.y + 90;
    for (const x of reach) {
      const basin = this.basins.find((item) => item.covers(x) && near(item));
      if (basin) return { x, basin };
    }
    return undefined;
  }

  get canFreeze(): boolean {
    return this.ahead() !== undefined;
  }

  /** Congela un trozo de superficie delante de Rook. Devuelve false si no hay agua cerca. */
  freeze(): boolean {
    const spot = this.ahead();
    if (!spot) return false;
    const { fx } = this.game;
    const { basin } = spot;
    const { x, w } = basin.def;
    const column = Math.min(x + w - 3, Math.max(x, Math.round(spot.x / TILE - 1.5)));
    this.patches = this.patches.filter((patch) => {
      const gone = patch.basin === basin && Math.abs((patch.planks[0]?.x ?? 0) / TILE - column) < 1;
      if (gone) this.drop(patch);
      return !gone;
    });
    if (this.patches.length >= FROST.patches) this.drop(this.patches.shift());
    this.patches.push({ planks: platformStrip(this.game, 'prop/ice', [column, basin.surface / TILE, 3]), basin, left: FROST.patchMs });
    audio.sfx('freeze');
    for (let i = 0; i < 3; i++) fx.spark((column + 0.5 + i) * TILE, basin.surface);
    return true;
  }

  /** Hay hielo sobre una columna; lo usa la pelea con Gully. */
  iceOver(x: number): boolean {
    return this.patches.some(({ planks }) => planks.some((plank) => x > plank.x - 10 && x < plank.x + 58));
  }

  /** Rompe el hielo que haya sobre una columna. */
  shatter(x: number): void {
    this.patches = this.patches.filter((patch) => {
      const struck = patch.planks.some((plank) => x > plank.x - 14 && x < plank.x + 62);
      if (struck) this.drop(patch);
      return !struck;
    });
  }

  private drop(patch?: Patch): void {
    patch?.planks.forEach((plank) => {
      this.game.fx.puff(plank.x + 24, plank.y + 4, 0.8);
      plank.destroy();
    });
  }

  tick(dt: number): void {
    const { player } = this.game;
    if (!player.frozen) {
      this.basins.forEach((basin) => basin.tick(dt));
      this.falls.forEach((fall) => fall.tick(dt));
      this.patches = this.patches.filter((patch) => {
        patch.left -= dt;
        // El hielo sube y baja con el agua.
        patch.planks.forEach((plank) => {
          plank.setAlpha(patch.left < FROST.blinkMs && Math.floor(patch.left / 110) % 2 ? 0.45 : 1);
          if (Math.abs(plank.y - patch.basin.surface + 1) > 0.5) plank.setY(patch.basin.surface - 1).refreshBody();
        });
        if (patch.left > 0 && !patch.basin.empty) return true;
        this.drop(patch);
        return false;
      });
    }
    this.back.clear();
    this.front.clear();
    const { now } = this.game.time;
    this.basins.forEach((basin) => basin.draw(this.back, this.front, now));
    this.falls.forEach((fall) => fall.draw(this.front, now));
  }
}
