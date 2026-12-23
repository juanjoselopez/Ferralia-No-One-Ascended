/** Mapa: muestra solo las salas visitadas y dónde está Rook. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_H, VIEW_W } from '../config/display';
import { state } from '../core/state';
import { ROOMS } from '../data/rooms';
import { t } from '../i18n';
import { centered, panel } from './widgets';

const CELL_W = 12.5;
const CELL_H = 26;
const ORIGIN = { x: 44, y: 116 } as const;

export function drawMap(scene: Phaser.Scene, current: string): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  panel(g, 24, 24, VIEW_W - 48, VIEW_H - 48);
  const parts: Phaser.GameObjects.GameObject[] = [g, centered(scene, VIEW_W / 2, 34, t('map.title'), COLOR.gold)];
  for (const room of ROOMS.values()) {
    if (!state.data.visited.includes(room.id)) continue;
    const [mx, my, mw, mh] = room.map;
    const x = Math.round(ORIGIN.x + mx * CELL_W);
    const y = Math.round(ORIGIN.y + (my - 1) * CELL_H);
    const w = Math.round(mw * CELL_W) - 2;
    const h = mh * CELL_H - 4;
    const here = room.id === current;
    g.fillStyle(here ? COLOR.rust : 0x4e5a78).fillRect(x, y, w, h);
    g.lineStyle(1, here ? COLOR.cream : 0x8890a8).strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (room.beacon) g.fillStyle(COLOR.teal).fillRect(x + w / 2 - 3, y + h / 2 - 3, 6, 6);
  }
  const room = ROOMS.get(current);
  if (room) parts.push(centered(scene, VIEW_W / 2, VIEW_H - 98, t(room.name)));
  parts.push(centered(scene, VIEW_W / 2, VIEW_H - 62, t('map.close'), COLOR.grey));
  return scene.add.container(0, 0, parts).setDepth(80);
}
