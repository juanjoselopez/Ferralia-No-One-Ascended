/**
 * El ojo tarda en acostumbrarse. Al salir a la luz encandila un instante; al entrar en lo oscuro, las cosas aparecen de a poco.
 * Con eso, pasar de un desierto al mediodía a una alcantarilla se siente como moverse, y no como cambiar de canal.
 */
import type * as Phaser from 'phaser';
import { DEPTH, VIEW_H, VIEW_W } from '../config/display';
import { settings } from '../core/state';

/** Diferencias de luz menores que esta no se notan; las cuentas van de 0 a 255. */
const NOTICE = 16;
/** Encandilarse pasa rápido. Acostumbrarse a la oscuridad lleva más. */
const DAZZLE = { color: 0xfff4dc, most: 0.5, gain: 0.0042, ms: 1000 } as const;
const DUSK = { color: 0x090714, most: 0.62, gain: 0.0058, ms: 1900 } as const;

let before: number | undefined;

/** Cuánta luz tiene un color, como la ve un ojo: el verde pesa más que el azul. */
const lightOf = ([r = 0, g = 0, b = 0]: readonly number[]): number => 0.2126 * r + 0.7152 * g + 0.0722 * b;

/** Se llama al entrar a una sala, con el tono medio de su fondo. */
export function adjust(scene: Phaser.Scene, tone: readonly number[]): void {
  const now = lightOf(tone);
  const change = now - (before ?? now);
  before = now;
  if (Math.abs(change) < NOTICE) return;
  const { color, most, gain, ms } = change > 0 ? DAZZLE : DUSK;
  if (change > 0 && settings.calm) return;
  const veil = scene.add.rectangle(0, 0, VIEW_W, VIEW_H, color).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.light + 4).setAlpha(Math.min(most, Math.abs(change) * gain));
  scene.tweens.add({ targets: veil, alpha: 0, delay: 180, duration: ms, ease: change > 0 ? 'Quad.out' : 'Sine.inOut', onComplete: () => veil.destroy() });
}
