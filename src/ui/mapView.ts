/** Mapa: salas visitadas, Faros, secretos del bioma y salidas que falta explorar. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_H, VIEW_W } from '../config/display';
import { GEARS_PER_LIFE, state } from '../core/state';
import type { RoomDef } from '../core/types';
import { BIOMES, biomeOf, secretsOf } from '../data/biomes';
import { ROOMS } from '../data/rooms';
import { t } from '../i18n';
import { centered, panel } from './widgets';

const CELL_W = 12;
const CELL_H = 28;
const ORIGIN = { x: 50, y: 66 } as const;

interface Box { x: number; y: number; w: number; h: number }

function boxOf({ map: [mx, my, mw, mh] }: RoomDef): Box {
  return { x: Math.round(ORIGIN.x + mx * CELL_W), y: Math.round(ORIGIN.y + (my - 1) * CELL_H), w: Math.round(mw * CELL_W) - 2, h: mh * CELL_H - 3 };
}

export function drawMap(scene: Phaser.Scene, current: string): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  panel(g, 24, 16, VIEW_W - 48, VIEW_H - 32);
  const parts: Phaser.GameObjects.GameObject[] = [g, centered(scene, VIEW_W / 2, 24, t('map.title'), COLOR.gold)];
  const { visited } = state.data;
  for (const biome of BIOMES) {
    for (const room of biome.rooms) {
      if (!visited.includes(room.id) || !room.map[2]) continue;
      const { x, y, w, h } = boxOf(room);
      const here = room.id === current;
      g.fillStyle(here ? COLOR.rust : biome.color).fillRect(x, y, w, h);
      g.lineStyle(1, here ? COLOR.cream : 0x9a94a8).strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      if (room.beacon) g.fillStyle(COLOR.teal).fillRect(x + w / 2 - 3, y + h / 2 - 3, 6, 6);
      markExits(g, room, { x, y, w, h });
    }
  }
  const room = ROOMS.get(current);
  const biome = biomeOf(current);
  if (room) parts.push(centered(scene, VIEW_W / 2, VIEW_H - 106, t(room.name)));
  if (biome) {
    const { found, total } = secretsOf(biome, state.data.pickups);
    parts.push(centered(scene, VIEW_W / 2, VIEW_H - 84, `${t(biome.name)} · ${t('map.secrets')} ${found}/${total} · ${t('ui.gears')} ${state.gears % GEARS_PER_LIFE}/${GEARS_PER_LIFE}`, COLOR.teal));
  }
  parts.push(centered(scene, VIEW_W / 2, VIEW_H - 62, t('map.unexplored'), COLOR.gold));
  parts.push(centered(scene, VIEW_W / 2, VIEW_H - 42, t('map.close'), COLOR.grey));
  return scene.add.container(0, 0, parts).setDepth(80);
}

/** Marca dorada en el borde de cada salida que lleva a un lugar sin visitar. */
function markExits(g: Phaser.GameObjects.Graphics, room: RoomDef, { x, y, w, h }: Box): void {
  for (const exit of room.exits) {
    const target = ROOMS.get(exit.to);
    if (!target?.map[2] || state.data.visited.includes(exit.to)) continue;
    const [column, row] = exit.rect;
    const px = x + Math.min(w - 4, Math.round((column / room.width) * w));
    const py = y + Math.min(h - 6, Math.round((row / room.height) * h));
    g.fillStyle(COLOR.gold).fillRect(px, py, 4, 6);
  }
}
