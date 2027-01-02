/** Página con una lista a la izquierda y el detalle a la derecha. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_W } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { t } from '../../i18n';
import { centered, label, wrap } from '../widgets';
import type { Entry } from './entries';

const LIST = { x: 30, y: 48, w: 236, row: 22, visible: 12 } as const;
const DETAIL = { x: 290, y: 56, w: 316 } as const;
const FOOT = { x: 330, y: 326 } as const;

function rightLabel(scene: Phaser.Scene, x: number, y: number, text: string): Phaser.GameObjects.BitmapText {
  const key = label(scene, x, y, text, COLOR.cream);
  return key.setX(x - Math.round(key.width));
}

/** Los íconos de los capítulos nuevos son más grandes: en la lista, todos ocupan lo mismo. */
const ICON_PX = 18;

const fitted = (image: Phaser.GameObjects.Image, scale: number): Phaser.GameObjects.Image => {
  const size = Math.max(image.width, image.height);
  return image.setScale(size > ICON_PX ? Math.min(scale, (ICON_PX * scale) / size) : scale);
};

export function drawList(scene: Phaser.Scene, entries: readonly Entry[], index: number): Phaser.GameObjects.GameObject[] {
  const chosen = entries[index];
  if (!chosen) return [centered(scene, VIEW_W / 2, 160, t('notebook.empty'), COLOR.grey)];
  const g = scene.add.graphics();
  g.fillStyle(0x4a3560, 0.5).fillRect(LIST.x + LIST.w + 10, LIST.y, 1, LIST.row * LIST.visible);
  const first = Math.max(0, Math.min(index - 5, entries.length - LIST.visible));
  const rows = entries.slice(first, first + LIST.visible).flatMap((entry, i) => {
    const y = LIST.y + i * LIST.row;
    const active = first + i === index;
    if (active) g.fillStyle(0x4a3560).fillRect(LIST.x - 4, y, LIST.w + 8, LIST.row - 1);
    return [
      ...(entry.frame ? [fitted(scene.add.image(LIST.x + 9, y + 10, ATLAS, entry.frame), 1).setAlpha(entry.dim ? 0.55 : 1)] : []),
      ...(entry.marked ? [scene.add.image(LIST.x + LIST.w - 8, y + 10, ATLAS, entry.marked)] : []),
      ...(entry.keys ? [rightLabel(scene, LIST.x + LIST.w, y, entry.keys)] : []),
      label(scene, LIST.x + (entry.frame ? 24 : 2), y, entry.title, active ? COLOR.gold : entry.dim ? COLOR.grey : (entry.tint ?? COLOR.cream)),
    ];
  });
  // Barra de posición cuando la lista no cabe entera.
  if (entries.length > LIST.visible) {
    const height = LIST.row * LIST.visible;
    g.fillStyle(COLOR.gold).fillRect(LIST.x + LIST.w + 9, LIST.y + (first / entries.length) * height, 3, (LIST.visible / entries.length) * height);
  }
  // El encabezado de un apartado no tiene dibujo: su texto empieza en el borde.
  const indent = chosen.frame ? 42 : 0;
  return [
    g, ...rows,
    ...(chosen.frame ? [fitted(scene.add.image(DETAIL.x + 16, DETAIL.y + 18, ATLAS, chosen.frame), 2)] : []),
    label(scene, DETAIL.x + indent, DETAIL.y - 2, chosen.frame ? chosen.title.trim() : chosen.title.slice(2), COLOR.gold),
    label(scene, DETAIL.x + indent, DETAIL.y + 18, chosen.heading, COLOR.teal),
    label(scene, DETAIL.x, DETAIL.y + 52, wrap(scene, chosen.body, DETAIL.w)),
    ...(chosen.pick ? [label(scene, FOOT.x, FOOT.y, t(chosen.pick.text), COLOR.teal)] : []),
  ];
}
