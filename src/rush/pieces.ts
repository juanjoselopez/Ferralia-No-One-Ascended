/** Las piezas que comparten las pantallas del boss rush: caras, niveles, premios, avisos y contadores. */
import * as Phaser from 'phaser';
import { COLOR } from '../config/display';
import { ATLAS } from '../core/assets';
import { ABILITY_TEXT } from '../data/abilities';
import { t } from '../i18n';
import { centered, label, wrap } from '../ui/widgets';
import type { RewardView } from './rewards';
import { MIRI_CARDS, TOP_LEVEL, type RunData } from './run';
import type { Rival } from './roster';

export type Part = Phaser.GameObjects.Image | Phaser.GameObjects.Graphics | Phaser.GameObjects.BitmapText | Phaser.GameObjects.Container;

/** Color de cada nivel: del latón al rojo. */
export const HEAT = [COLOR.gold, 0xe8843a, COLOR.red] as const;
export const heatOf = (level: number): number => HEAT[level - 1] ?? COLOR.gold;

const image = (scene: Phaser.Scene, x: number, y: number, frame: string, most: number, least = 1): Phaser.GameObjects.Image => {
  const item = scene.add.image(x, y, ATLAS, frame);
  return item.setScale(Math.min(least, most / Math.max(item.width, item.height)));
};

/** La cara del rival en un marco cuadrado. Quien no tiene retrato muestra su dibujo de cuerpo entero. */
export function faceBox(scene: Phaser.Scene, x: number, y: number, size: number, frame: string, edge: number = COLOR.gold): Part[] {
  const g = scene.add.graphics();
  g.fillStyle(COLOR.ink).fillRect(x - 3, y - 3, size + 6, size + 6);
  g.fillStyle(edge).fillRect(x - 2, y - 2, size + 4, size + 4);
  g.fillGradientStyle(0x4a3560, 0x4a3560, 0x241a38, 0x241a38, 1).fillRect(x, y, size, size);
  const portrait = frame.startsWith('portrait/');
  const face = image(scene, x + size / 2, y + size / 2, frame, portrait ? size : size - 8, portrait ? size / 84 : 1);
  return [g, face];
}

/** «NIVEL 2» con un rombo por nivel. Quien aparece una sola vez lo dice. */
export function levelRow(scene: Phaser.Scene, middle: number, y: number, rival: Rival, level: number): Part[] {
  if (!rival.final) return [centered(scene, middle, y, `${t('status.level')} 1 · ${t('rush.once')}`, COLOR.grey)];
  const lit = label(scene, 0, y, `${t('status.level')} ${level} ${'◆'.repeat(level)}`, heatOf(level));
  const dim = label(scene, 0, y, '◆'.repeat(TOP_LEVEL - level), 0x5a4a6e);
  lit.x = Math.round(middle - (lit.width + dim.width) / 2);
  dim.x = lit.x + Math.round(lit.width);
  return [lit, dim];
}

/** Ícono, clase y nombre del premio, dentro de un ancho. */
export function prizeRow(scene: Phaser.Scene, x: number, y: number, width: number, frame: string, { kind, name }: RewardView['card']): Part[] {
  const g = scene.add.graphics();
  g.fillStyle(0x120c1e, 0.8).fillRect(x, y, 40, 40).lineStyle(1, 0x5a4a6e).strokeRect(x + 0.5, y + 0.5, 39, 39);
  const text = wrap(scene, kind, width - 47);
  const top = label(scene, x + 47, y - 4, text, COLOR.teal);
  return [g, image(scene, x + 20, y + 20, frame, 34, 2), top, label(scene, x + 47, y - 4 + text.split('\n').length * 17, wrap(scene, name, width - 47), COLOR.cream)];
}

/** Triángulo de advertencia con los poderes que se echarían de menos. Nada si no falta ninguno. */
export function warning(rival: Rival, owned: RunData['abilities']): string {
  const missing = (rival.helps ?? []).filter((ability) => !owned.includes(ability));
  return missing.length ? t('rush.warn') + missing.map((ability) => t(ABILITY_TEXT[ability].name)).join(', ') : '';
}

export function sign(scene: Phaser.Scene, x: number, y: number, size = 16): Part {
  const g = scene.add.graphics();
  g.fillStyle(COLOR.ink).fillTriangle(x + size / 2, y - 3, x - 3, y + size + 2, x + size + 3, y + size + 2);
  g.fillStyle(0xffc23c).fillTriangle(x + size / 2, y, x, y + size, x + size, y + size);
  const unit = size / 16;
  g.fillStyle(COLOR.ink).fillRect(x + 7 * unit, y + 5 * unit, 2 * unit, 5 * unit).fillRect(x + 7 * unit, y + 12 * unit, 2 * unit, 2 * unit);
  return g;
}

/** Vida y cartas de Miri, alineadas a la derecha. */
export function purse(scene: Phaser.Scene, right: number, y: number, { maxHp, cards }: RunData): Part[] {
  const count = label(scene, 0, y, `×${maxHp}`);
  count.x = right - Math.round(count.width);
  const nut = scene.add.image(count.x - 11, y + 11, ATLAS, 'item/heal/0').setScale(1.4);
  const parts: Part[] = [count, nut];
  const slots = Math.max(MIRI_CARDS, cards);
  for (let i = 0; i < slots; i++) {
    const card = scene.add.image(nut.x - 26 - (slots - 1 - i) * 17, y + 11, ATLAS, 'item/miricard/0');
    parts.push(i < cards ? card : card.setTint(0x3a2c50).setTintMode(Phaser.TintModes.FILL));
  }
  return parts;
}

export const clock = (ms: number): string => {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};
