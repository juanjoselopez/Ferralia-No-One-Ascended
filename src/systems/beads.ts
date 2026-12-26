/** Proyectiles de los que cuentan: cuentas de ábaco, trazos de tiza y puñados de grano. */
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';
import { around, type Source } from './hazards';

export interface Bead {
  frame?: string;
  /** Px por segundo al cuadrado; sin ella, va derecho. */
  gravity?: number;
  lastMs?: number;
  radius?: number;
  /** Marca de tiza: apaga un poder a quien toca. */
  marks?: boolean;
  /** Al tocar suelo o pared. */
  onLand?: (x: number, y: number) => void;
}

/** Lanza algo chico que hiere al tocar. */
export function bead(game: GameScene, x: number, y: number, vx: number, vy: number, { frame = 'fx/bead/0', gravity = 0, lastMs = 2600, radius = 5, marks = false, onLand }: Bead = {}): void {
  const { hazards } = game.combat;
  const source: Source = { ...hazards.source };
  const sprite = game.add.sprite(x, y, ATLAS, frame).setDepth(DEPTH.fx);
  if (frame !== 'fx/bead/0') sprite.setRotation(Math.atan2(vy, vx));
  let [left, fall] = [lastMs, vy];
  hazards.list.push({ sprite, light: true, tick: (dt) => {
    left -= dt;
    fall += (gravity * dt) / 1000;
    sprite.x += (vx * dt) / 1000;
    sprite.y += (fall * dt) / 1000;
    if (gravity) sprite.setRotation(Math.atan2(fall, vx));
    if (hazards.strike(around(sprite.x, sprite.y, radius), sprite.x - vx, source)) {
      if (marks) game.embargo.mark();
      return false;
    }
    if (left > 0 && !game.room.isSolid(sprite.x, sprite.y)) return true;
    game.fx.puff(sprite.x, sprite.y, 0.45);
    onLand?.(sprite.x, sprite.y);
    return false;
  } });
}
