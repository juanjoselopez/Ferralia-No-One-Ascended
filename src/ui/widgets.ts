/** Piezas de interfaz que comparten todas las pantallas. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_W } from '../config/display';
import { FONT } from '../core/assets';

export const LINE_HEIGHT = 20;

export function label(scene: Phaser.Scene, x: number, y: number, text: string, tint: number = COLOR.cream): Phaser.GameObjects.BitmapText {
  return scene.add.bitmapText(Math.round(x), Math.round(y), FONT, text, 20).setTint(tint).setLineSpacing(-2);
}

/** Texto centrado; se redondea para que los pixeles calcen con la cuadrícula. */
export function centered(scene: Phaser.Scene, x: number, y: number, text: string, tint?: number): Phaser.GameObjects.BitmapText {
  const item = label(scene, 0, y, text, tint).setCenterAlign();
  item.x = Math.round(x - item.width / 2);
  return item;
}

/** Título grande. El espaciado evita que «LI» se lea como una «U». */
export function bigTitle(scene: Phaser.Scene, y: number, text: string, scale: number): Phaser.GameObjects.BitmapText {
  const item = label(scene, 0, y, text).setLetterSpacing(1).setScale(scale);
  item.x = Math.round((VIEW_W - item.width) / 2);
  return item;
}

/** Panel con esquinas recortadas y borde de latón. */
export function panel(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, alpha = 0.94): void {
  g.fillStyle(COLOR.ink, alpha).fillRect(x + 2, y, w - 4, h).fillRect(x, y + 2, w, h - 4);
  g.fillStyle(COLOR.gold).fillRect(x + 3, y + 1, w - 6, 1).fillRect(x + 3, y + h - 2, w - 6, 1).fillRect(x + 1, y + 3, 1, h - 6).fillRect(x + w - 2, y + 3, 1, h - 6);
  g.fillStyle(COLOR.panel, alpha).fillRect(x + 3, y + 3, w - 6, h - 6);
}

/** Parte un texto en líneas que caben en el ancho dado. */
export function wrap(scene: Phaser.Scene, text: string, width: number): string {
  const probe = label(scene, 0, 0, '').setVisible(false);
  const lines = text.split('\n').flatMap((paragraph) => {
    const out: string[] = [];
    let line = '';
    for (const word of paragraph.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && probe.setText(next).width > width) {
        out.push(line);
        line = word;
      } else {
        line = next;
      }
    }
    return [...out, line];
  });
  probe.destroy();
  return lines.join('\n');
}
