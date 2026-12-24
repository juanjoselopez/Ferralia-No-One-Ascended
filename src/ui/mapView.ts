/** Mapa: salas visitadas, Faros, secretos del bioma y salidas que falta explorar. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_H, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { GEARS_PER_LIFE, settings, state } from '../core/state';
import type { RoomDef } from '../core/types';
import { type BiomeDef, BIOMES, biomeOf, secretsOf } from '../data/biomes';
import { getRoom, ROOMS } from '../data/rooms';
import { t } from '../i18n';
import { seek } from '../systems/route';
import { centered } from './widgets';

const CELL_W = 12;
const CELL_H = 28;
const ORIGIN = { x: 50, y: 58 } as const;
/** Espacio para dibujar, en px. Una hoja más grande se encoge hasta caber. */
const ROOMY = { w: 550, h: 190 } as const;

interface Box { x: number; y: number; w: number; h: number }

interface Fit { top: number; cellW: number; cellH: number }

/** Encuadra la hoja entera, visitada o no: así no se mueve al explorar. */
function fitSheet(rooms: RoomDef[]): Fit {
  const drawn = rooms.map(({ map }) => map).filter(([, , w]) => w);
  const top = Math.min(1, ...drawn.map(([, y]) => y));
  const right = Math.max(...drawn.map(([x, , w]) => x + w));
  const bottom = Math.max(...drawn.map(([, y, , h]) => y + h));
  return { top, cellW: Math.min(CELL_W, ROOMY.w / right), cellH: Math.min(CELL_H, ROOMY.h / (bottom - top)) };
}

function boxOf({ map: [mx, my, mw, mh] }: RoomDef, { top, cellW, cellH }: Fit): Box {
  return { x: Math.round(ORIGIN.x + mx * cellW), y: Math.round(ORIGIN.y + (my - top) * cellH), w: Math.round(mw * cellW) - 2, h: Math.round(mh * cellH) - 3 };
}

export function drawMap(scene: Phaser.Scene, current: string): Phaser.GameObjects.GameObject[] {
  const g = scene.add.graphics();
  const parts: Phaser.GameObjects.GameObject[] = [g];
  const { visited } = state.data;
  const sheet = biomeOf(current)?.sheet;
  const shown = BIOMES.filter((item) => item.sheet === sheet);
  const fit = fitSheet(shown.flatMap(({ rooms }) => rooms));
  for (const biome of shown) {
    for (const room of biome.rooms) {
      if (!visited.includes(room.id) || !room.map[2]) continue;
      const { x, y, w, h } = boxOf(room, fit);
      const here = room.id === current;
      g.fillStyle(here ? COLOR.rust : biome.color).fillRect(x, y, w, h);
      g.lineStyle(1, here ? COLOR.cream : 0x9a94a8).strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
      if (room.beacon) g.fillStyle(COLOR.teal).fillRect(x + w / 2 - 3, y + h / 2 - 3, 6, 6);
      markExits(g, room, { x, y, w, h });
    }
  }
  parts.push(...drawGoal(scene, current, shown, fit));
  const room = ROOMS.get(current);
  const biome = biomeOf(current);
  if (room) parts.push(centered(scene, VIEW_W / 2, VIEW_H - 112, t(room.name)));
  if (biome) {
    const { found, total } = secretsOf(biome, state.data.pickups);
    parts.push(centered(scene, VIEW_W / 2, VIEW_H - 92, `${t(biome.name)} · ${t('map.secrets')} ${found}/${total} · ${t('ui.gears')} ${state.gears % GEARS_PER_LIFE}/${GEARS_PER_LIFE}`, COLOR.teal));
  }
  parts.push(centered(scene, VIEW_W / 2, VIEW_H - 72, t('map.unexplored'), COLOR.gold));
  return parts;
}

/** Dónde está lo que sigue la brújula, aunque esa sala no se conozca todavía o quede en otra hoja. */
function drawGoal(scene: Phaser.Scene, current: string, shown: readonly BiomeDef[], fit: Fit): Phaser.GameObjects.GameObject[] {
  const guide = settings.compass ? seek({ room: current, x: 0, y: 0 }) : undefined;
  if (!guide) return [];
  const goal = getRoom(guide.room);
  const text = centered(scene, VIEW_W / 2, VIEW_H - 52, `${t('map.goal')}: ${t(goal.name)}`, COLOR.gold);
  if (!goal.map[2] || !shown.some(({ rooms }) => rooms.includes(goal))) return [text];
  const box = boxOf(goal, fit);
  return [text, scene.add.image(Math.round(box.x + box.w / 2), box.y - 3, ATLAS, 'ui/pin/0')];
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
