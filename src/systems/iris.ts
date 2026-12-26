/** Mamparo de los Hacedores: cierra un hueco entero, del techo al suelo, y se recoge hacia los dos lados. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import type { Shutter } from '../story/devices';
import type { GameScene } from '../scenes/game';

export type { Shutter };

const MOVE_MS = 460;

/** Desde una fila cualquiera del hueco, busca hasta dónde llega. */
function span(game: GameScene, column: number, floor: number): [top: number, bottom: number] {
  const x = (column + 0.5) * TILE;
  const solid = (row: number): boolean => row < 0 || row >= game.room.def.height || game.room.isSolid(x, (row + 0.5) * TILE);
  let [top, bottom] = [floor - 1, floor];
  while (!solid(top - 1)) top--;
  while (!solid(bottom)) bottom++;
  return [top, bottom];
}

export function addIris(game: GameScene, column: number, floor: number): Shutter {
  const [top, bottom] = span(game, column, floor);
  const [x, y, height] = [(column + 0.5) * TILE, top * TILE, (bottom - top) * TILE];
  const wall = game.physics.add.staticImage(x, y + height / 2, ATLAS, 'fx/dot/0').setVisible(false);
  wall.body.setSize(TILE - 2, height);
  wall.body.position.set(x - TILE / 2 + 1, y);
  game.addBarrier(wall as unknown as Phaser.Physics.Arcade.Image);
  // Dos hojas que se juntan en el medio, hechas de piezas de cuatro baldosas.
  const half = height / 2;
  const leaves = [-1, 1].map((side) => {
    const box = game.add.container(x, y + half).setDepth(DEPTH.prop - 1);
    for (let at = 0; at < half; at += 4 * TILE) {
      const long = Math.min(4 * TILE, half - at);
      const piece = game.add.image(0, side * at, ATLAS, 'prop/iris').setOrigin(0.5, side < 0 ? 1 : 0);
      piece.setCrop(0, side < 0 ? piece.height - long : 0, piece.width, long);
      box.add(piece);
    }
    return { box, side };
  });
  const lip = [y, y + height].map((edge, i) => game.add.image(x, edge, ATLAS, 'prop/irislip').setOrigin(0.5, i ? 1 : 0).setFlipY(i > 0).setDepth(DEPTH.prop + 5));
  return {
    set: (open, now = false) => {
      wall.body.enable = !open;
      if (!now) {
        audio.sfx('gate');
        if (open) lip.forEach((edge) => game.fx.puff(edge.x, edge.y, 0.8));
      }
      leaves.forEach(({ box, side }) => {
        game.tweens.killTweensOf(box);
        const goal = y + half + (open ? side * half : 0);
        // La hoja se guarda detrás del muro: al final deja de dibujarse, por si el muro es más corto que ella.
        box.setVisible(true);
        game.tweens.add({ targets: box, y: goal, duration: now ? 0 : MOVE_MS, ease: 'Quad.inOut', onComplete: () => box.setVisible(!open) });
      });
    },
  };
}
