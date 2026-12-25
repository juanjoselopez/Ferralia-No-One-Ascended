/** Oído: de qué lado llega un sonido y qué tan lejos está. En el Ala Cerrada, a veces es lo único que se tiene. */
import * as Phaser from 'phaser';
import type { GameScene } from '../scenes/game';

const PAN_PX = 190;
const FADE_PX = 420;
const FLOOR_GAIN = 0.12;

export function panned(game: GameScene, x: number, y: number, gain = 1): { pan: number; gain: number } {
  const { player } = game;
  const far = Math.hypot(x - player.x, (y - player.y) * 0.7);
  return { pan: Phaser.Math.Clamp((x - player.x) / PAN_PX, -1, 1), gain: gain * Math.max(FLOOR_GAIN, 1 - far / FADE_PX) };
}
