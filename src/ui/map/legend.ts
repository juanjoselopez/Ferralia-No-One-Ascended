/** Leyenda del mapa: qué es cada ícono. Un ícono nuevo se suma a la lista y se acomoda solo. */
import type * as Phaser from 'phaser';
import { COLOR } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { t, type TextKey } from '../../i18n';
import { label } from '../widgets';

export const MAP_ICON = {
  here: 'ui/map/here/0', goal: 'ui/pin/0', beacon: 'ui/map/beacon/0', way: 'ui/map/way/0',
  offer: 'ui/map/offer/0', ready: 'ui/map/ready/0', waiting: 'ui/map/waiting/0',
} as const;

const KEYS: readonly { icon: keyof typeof MAP_ICON; text: TextKey }[] = [
  { icon: 'here', text: 'map.key.here' }, { icon: 'goal', text: 'map.key.goal' }, { icon: 'beacon', text: 'map.key.beacon' }, { icon: 'way', text: 'map.key.way' },
  { icon: 'offer', text: 'map.key.offer' }, { icon: 'ready', text: 'map.key.ready' }, { icon: 'waiting', text: 'map.key.waiting' },
];
const GRID = { x: 36, y: 282, columns: 4, w: 146, h: 18 } as const;

export function drawLegend(scene: Phaser.Scene): Phaser.GameObjects.GameObject[] {
  return KEYS.flatMap(({ icon, text }, i) => {
    const [x, y] = [GRID.x + (i % GRID.columns) * GRID.w, GRID.y + Math.floor(i / GRID.columns) * GRID.h];
    return [scene.add.image(x, y + 11, ATLAS, MAP_ICON[icon]), label(scene, x + 12, y, t(text), COLOR.grey)];
  });
}
