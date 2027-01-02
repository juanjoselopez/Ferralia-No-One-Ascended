/** Los pilares de piedra llegan siempre al techo: el dibujo mide diez baldosas, y las salas no miden todas lo mismo. */
import type * as Phaser from 'phaser';
import { TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import type { Room } from './room';

const PILLAR = 'prop/pillar';
/** Alto del capitel y hasta dónde llega el tramo liso del dibujo, en px. */
const CAPITAL_PX = 10;
const SHAFT_END_PX = 148;

/** El tramo que le falta a un pilar para tocar el techo, o nada si ya llega, si está al aire libre o si no es un pilar. */
export function pillarTop(scene: Phaser.Scene, room: Room, base: Phaser.GameObjects.Image): Phaser.GameObjects.Image[] {
  if (base.frame.name !== PILLAR) return [];
  const head = base.y - base.height;
  let ceiling = Math.floor(head / TILE) * TILE;
  while (ceiling > 0 && !room.isSolid(base.x, ceiling - 1)) ceiling -= TILE;
  const gap = head - ceiling;
  if (ceiling <= 0 || gap <= 0 || gap + CAPITAL_PX > SHAFT_END_PX) return [];
  // Tapa también el capitel de abajo: el pilar tiene uno solo, arriba.
  return [scene.add.image(base.x, ceiling, ATLAS, PILLAR).setOrigin(0.5, 0).setCrop(0, 0, base.width, gap + CAPITAL_PX).setFlipX(base.flipX).setDepth(base.depth)];
}
