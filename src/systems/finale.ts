/** Piezas con que se arman los ataques finales del modo difícil. Todas avisan antes dónde van a herir. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';

/** Hazards pide un dibujo; lo que se pinta a mano lleva uno invisible, para que Miri sepa de qué apartarse. */
const ghost = (game: GameScene, x: number, y: number): Phaser.GameObjects.Sprite => game.add.sprite(x, y, ATLAS, 'fx/dot/0').setVisible(false);

export interface Drop {
  frame: string;
  warnMs: number;
  /** Mitad del ancho que hiere. */
  half: number;
  /** Hacia dónde apunta el dibujo, en radianes. */
  turn?: number;
  onLand?: (x: number) => void;
}

const FALL = { ms: 340, px: 300, high: 36 } as const;

/** Algo que cae derecho sobre una marca. */
export function drop(game: GameScene, x: number, floor: number, { frame, warnMs, half, turn = 0, onLand }: Drop): void {
  if (x < TILE * 1.5 || x > game.room.widthPx - TILE * 1.5) return;
  const { hazards } = game.combat;
  const source = { ...hazards.source };
  const mark = game.add.image(x, floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx);
  game.tweens.add({ targets: mark, alpha: 0.3, duration: 120, yoyo: true, repeat: -1 });
  const sprite = game.add.sprite(x, floor - FALL.px, ATLAS, frame).setDepth(DEPTH.fx).setRotation(turn).setVisible(false);
  let left = warnMs;
  hazards.list.push({ sprite, extra: mark, tick: (dt) => {
    left -= dt;
    if (left > FALL.ms) return true;
    const k = 1 - Math.max(0, left) / FALL.ms;
    sprite.setVisible(true).setY(floor - 6 - FALL.px * (1 - k * k));
    if (left > 0) return true;
    game.fx.boom(x, floor - 10, half / 15);
    audio.sfx('boom');
    hazards.strike({ x: x - half, y: floor - FALL.high, w: half * 2, h: FALL.high }, x, source);
    onLand?.(x);
    return false;
  } });
}

export interface Curtain {
  /** Centro del hueco que se salva y cuánto mide a cada lado. */
  gap: number;
  half: number;
  floor: number;
  warnMs: number;
  color: number;
}

const CURTAIN_MS = 260;

/** Luz de pared a pared, salvo un hueco. */
export function curtain(game: GameScene, { gap, half, floor, warnMs, color }: Curtain): void {
  const { hazards } = game.combat;
  const source = { ...hazards.source };
  const art = game.add.graphics().setDepth(DEPTH.fx - 1);
  const sides = [[TILE, gap - half], [gap + half, game.room.widthPx - TILE]].filter(([from = 0, to = 0]) => to > from) as [number, number][];
  let left = warnMs;
  hazards.list.push({ sprite: ghost(game, gap, -400), extra: art, tick: (dt) => {
    const before = left;
    left -= dt;
    art.clear();
    // Lo que se salva queda marcado: no hace falta deducirlo.
    art.fillStyle(0xbff4e0, 0.95).fillRect(gap - half, floor - 3, half * 2, 3).fillTriangle(gap - 6, floor - 66, gap + 6, floor - 66, gap, floor - 57);
    if (left > 0) {
      const near = left < 320 && Math.floor(left / 50) % 2 === 0;
      for (const [from, to] of sides) art.fillStyle(color, near ? 0.34 : 0.15).fillRect(from, 0, to - from, floor).fillStyle(color, 0.9).fillRect(from, floor - 3, to - from, 3);
      return true;
    }
    if (before > 0) {
      audio.sfx('flare');
      game.fx.shake(5, 180);
    }
    const k = 1 + left / CURTAIN_MS;
    for (const [from, to] of sides) {
      art.fillStyle(color, 0.75 * k).fillRect(from, 0, to - from, floor).fillStyle(0xffffff, 0.5 * k).fillRect(from, 0, to - from, floor);
      hazards.strike({ x: from, y: 0, w: to - from, h: floor }, (from + to) / 2, source);
    }
    return left > -CURTAIN_MS;
  } });
}

const TREMOR = { liveMs: 130, high: 13, step: 16 } as const;

/** El suelo entero salta de una vez: no toca a quien está en el aire. */
export function tremor(game: GameScene, floor: number, warnMs: number): void {
  const { hazards } = game.combat;
  const source = { ...hazards.source };
  const { widthPx } = game.room;
  const art = game.add.graphics().setDepth(DEPTH.fx - 1);
  let left = warnMs;
  hazards.list.push({ sprite: ghost(game, widthPx / 2, -400), extra: art, tick: (dt) => {
    const before = left;
    left -= dt;
    const live = left <= 0;
    const k = 1 - Math.max(0, left) / warnMs;
    if (live && before > 0) {
      audio.sfx('quake');
      game.fx.shake(7, 200);
    }
    art.clear().fillStyle(live ? 0xfff0c0 : 0xff7a3a, live ? 1 : 0.25 + k * 0.6);
    const high = live ? TREMOR.high + 9 : 2 + k * 4;
    for (let x: number = TILE; x < widthPx - TILE; x += TREMOR.step) art.fillTriangle(x, floor, x + TREMOR.step, floor, x + TREMOR.step / 2, floor - high);
    if (live) hazards.strike({ x: 0, y: floor - TREMOR.high, w: widthPx, h: TREMOR.high }, game.player.x + 1, source);
    return left > -TREMOR.liveMs;
  } });
}

/** Lugares repartidos por el suelo cada `step` px, corridos `shift`. */
export function lanes(game: GameScene, step: number, shift: number): number[] {
  const out: number[] = [];
  for (let x = TILE * 2.5 + shift; x < game.room.widthPx - TILE * 2; x += step) out.push(x);
  return out;
}

const clamp = (value: number, from: number, to: number): number => Math.max(from, Math.min(to, value));

/**
 * Dónde se abre el próximo hueco: a un paso del anterior y sin pedirle a Rook que atraviese al jefe,
 * salvo que lo tengan arrinconado.
 */
export function nextGap(from: number, step: number, bossX: number, widthPx: number): number {
  const wide = 90;
  const [left, right] = from < bossX ? [60, bossX - wide] : [bossX + wide, widthPx - 60];
  if (right - left < 40) return from < bossX ? Math.min(widthPx - 60, bossX + wide) : Math.max(60, bossX - wide);
  const way = Math.random() < 0.5 ? 1 : -1;
  const [first, second] = [clamp(from + way * step, left, right), clamp(from - way * step, left, right)];
  return Math.abs(first - from) >= Math.abs(second - from) ? first : second;
}
