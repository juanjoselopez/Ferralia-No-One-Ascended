/** Peligros de Crisol que se suman a los de siempre: fuego en el suelo, compuertas que caen y llamaradas en línea. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';

/** Fuego que queda un momento donde cayó. */
export function flame(game: GameScene, x: number, y: number, ms: number): void {
  const sprite = game.add.sprite(x, y + 1, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).play({ key: 'fx/flame', startFrame: Math.floor(Math.random() * 3) });
  const { hazards } = game.combat;
  let left = ms;
  hazards.list.push({ sprite, tick: (dt) => {
    left -= dt;
    sprite.setScale(Math.min(1, left / 260), Math.min(1, left / 260));
    if (left > 200) hazards.strike({ x: x - 6, y: y - 15, w: 12, h: 15 }, x, 'fire');
    return left > 0;
  } });
}

const SHUTTER = { dropMs: 150, holdMs: 1100 } as const;

/** Compuerta de seguridad: marca el suelo, cae y vuelve a subir. */
export function shutter(game: GameScene, x: number, floor: number, delay: number): void {
  const mark = game.add.image(x, floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx);
  game.tweens.add({ targets: mark, alpha: 0.3, duration: 120, yoyo: true, repeat: -1 });
  const sprite = game.add.sprite(x, -20, ATLAS, 'prop/gate').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
  const { hazards } = game.combat;
  let time = -delay;
  hazards.list.push({ sprite, extra: mark, tick: (dt) => {
    const before = time;
    time += dt;
    if (time < 0) return true;
    const k = Math.min(1, time / SHUTTER.dropMs);
    sprite.y = floor * k * k;
    if (before < SHUTTER.dropMs && time >= SHUTTER.dropMs) {
      audio.sfx('gate');
      game.fx.shake(4, 120);
    }
    if (time < SHUTTER.dropMs + 90) hazards.strike({ x: x - 9, y: sprite.y - 60, w: 18, h: 60 }, x);
    if (time > SHUTTER.holdMs) sprite.y = floor - (time - SHUTTER.holdMs) * 0.9;
    return sprite.y > -30;
  } });
}

const FLARE_SPEED = 560;

/** Llamarada horizontal: una línea avisa la altura y el lado. */
export function flare(game: GameScene, y: number, direction: 1 | -1, delay: number): void {
  const { widthPx } = game.room;
  const line = game.add.rectangle(widthPx / 2, y, widthPx, 2, 0xffc94a, 0.7).setDepth(DEPTH.fx);
  game.tweens.add({ targets: line, alpha: 0.2, duration: 90, yoyo: true, repeat: -1 });
  const sprite = game.add.sprite(direction > 0 ? TILE : widthPx - TILE, y, ATLAS, 'fx/lance/0').setDepth(DEPTH.fx).setFlipX(direction < 0).setVisible(false).play('fx/lance');
  const { hazards } = game.combat;
  let time = -delay;
  hazards.list.push({ sprite, extra: line, tick: (dt) => {
    const waiting = time < 0;
    time += dt;
    if (time < 0) return true;
    if (waiting) {
      sprite.setVisible(true);
      audio.sfx('missile');
    }
    sprite.x += (direction * FLARE_SPEED * dt) / 1000;
    hazards.strike({ x: sprite.x - 34, y: y - 6, w: 68, h: 12 }, sprite.x - direction * 40, 'fire');
    return sprite.x > 0 && sprite.x < widthPx;
  } });
}
