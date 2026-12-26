/** El visor del traje de buceo: una burbuja de vidrio alrededor de la cabeza, solo bajo el agua. */
import type * as Phaser from 'phaser';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import type { GameScene } from '../scenes/game';
import type { Player } from './player';

/** Dónde queda la cabeza en cada pose, desde los pies y hacia donde mira. Las que no están usan la primera. */
const HEAD: Readonly<Record<string, readonly [x: number, y: number]>> = {
  'rook/idle': [1, -36], 'rook/swim': [3, -35], 'rook/run': [3, -36], 'rook/kneel': [1, -31], 'rook/dash': [12, -34], 'rook/fall': [2, -38], 'rook/hurt': [0, -37], 'rook/sit': [1, -28],
};
/** Girando no hay cabeza que seguir. */
const HIDDEN = new Set(['rook/roll']);

export function addVisor(game: GameScene, rook: Player): Phaser.GameObjects.Image {
  const visor = game.add.image(rook.x, rook.y, ATLAS, 'fx/visor/0').setDepth(DEPTH.player + 0.5).setVisible(false);
  listen(game, 'postupdate', () => {
    const pose = rook.frame.name.replace(/\/\d+$/, '');
    visor.setVisible(rook.swim.active && rook.visible && !HIDDEN.has(pose));
    if (!visor.visible) return;
    const [x, y] = HEAD[pose] ?? HEAD['rook/idle'] ?? [0, -36];
    visor.setPosition(Math.round(rook.x + x * rook.facing), Math.round(rook.y + y + 2)).setFlipX(rook.facing < 0).setAlpha(rook.alpha);
  });
  return visor;
}
