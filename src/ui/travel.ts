/** Red de Señales: desde un Faro se puede ir a cualquier otro que Rook ya conozca. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_H, VIEW_W } from '../config/display';
import { state } from '../core/state';
import { withinReach } from '../core/world';
import type { RoomDef } from '../core/types';
import { BIOMES, type BiomeDef } from '../data/biomes';
import { t } from '../i18n';
import { Menu } from './menu';
import { centered, panel } from './widgets';

/** Suceso que une los Faros. */
export const NETWORK = 'C3-beacons';

interface Region {
  biome: BiomeDef;
  rooms: RoomDef[];
}

/** Faros conocidos, por región. */
export function reachable(current: string): Region[] {
  return BIOMES
    .map((biome) => ({ biome, rooms: biome.rooms.filter((room) => room.beacon && room.id !== current && state.data.visited.includes(room.id) && withinReach(room.id)) }))
    .filter(({ rooms }) => rooms.length > 0);
}

export interface TravelMenu {
  menu: Menu;
  layer: Phaser.GameObjects.Container;
}

/** Arriba se elige la región con izquierda y derecha; abajo, el Faro. `advised` es el que recomienda la brújula. */
export function openTravel(scene: Phaser.Scene, current: string, go: (room: RoomDef) => void, close: () => void, advised?: string): TravelMenu {
  const regions = reachable(current);
  let at = Math.max(0, regions.findIndex(({ rooms }) => rooms.some(({ id }) => id === advised)));
  const g = scene.add.graphics().fillStyle(0x0d0a18, 0.78).fillRect(0, 0, VIEW_W, VIEW_H);
  panel(g, 130, 60, VIEW_W - 260, VIEW_H - 120);
  const layer = scene.add.container(0, 0, [g, centered(scene, VIEW_W / 2, 74, t('ui.travel.title'), COLOR.teal)]).setDepth(80);
  const items = () => {
    const region = regions[at];
    return [
      { text: () => `« ${region ? t(region.biome.name) : ''} »`, adjust: (direction: number) => {
        at = (at + direction + regions.length) % regions.length;
        menu.show(items());
      } },
      ...(region?.rooms ?? []).map((room) => ({ text: () => (room.id === advised ? `◆ ${t(room.name)}` : t(room.name)), select: () => go(room) })),
      { text: () => t('menu.back'), select: close },
    ];
  };
  const menu: Menu = new Menu(scene, VIEW_W / 2, 108, items);
  menu.setDepth(81);
  return { menu, layer };
}
