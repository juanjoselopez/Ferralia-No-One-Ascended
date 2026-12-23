/** Mecanismos que usan varias salas: compuertas, interruptores y barreras. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { overlaps } from '../core/types';
import type { GameScene } from '../scenes/game';

export interface Gate {
  open(): void;
}

/** Compuerta que cae detrás de Rook y cierra la arena. */
export function dropGate(game: GameScene, column: number, floorRow: number): Gate {
  const gate = addGate(game, column, floorRow);
  audio.sfx('gate');
  game.fx.shake(4, 200);
  return gate;
}

/** Compuerta de 4 baldosas de alto que sube al abrirse. */
export function addGate(game: GameScene, column: number, floorRow: number): Gate {
  const x = (column + 0.5) * TILE;
  const y = (floorRow - 2) * TILE;
  const door = game.physics.add.staticImage(x, y, ATLAS, 'prop/gate').setDepth(DEPTH.prop + 5);
  door.body.setSize(TILE, 4 * TILE);
  game.addBarrier(door as unknown as Phaser.Physics.Arcade.Image);
  let opened = false;
  return {
    open: () => {
      if (opened) return;
      opened = true;
      door.body.enable = false;
      audio.sfx('gate');
      game.fx.shake(3, 300);
      game.tweens.add({ targets: door, y: y - 4 * TILE + 4, duration: 500, ease: 'Quad.in' });
    },
  };
}

/** Interruptor colgante: se activa con un golpe o un disparo. */
export function addSwitch(game: GameScene, x: number, y: number, onHit: () => void): void {
  const image = game.add.image(x, y, ATLAS, 'prop/switch/0').setDepth(DEPTH.prop + 5);
  let used = false;
  game.combat.hittables.push({
    rect: { x: x - 10, y: y - 6, w: 20, h: 20 },
    onHit: () => {
      if (used) return;
      used = true;
      image.setFrame('prop/switch/1');
      game.fx.spark(x, y + 6);
      audio.sfx('clank');
      onHit();
    },
  });
}

/** Rayo vertical que solo se cruza con el Impulso. */
export function addBeam(game: GameScene, column: number, topRow: number, bottomRow: number): void {
  const x = column * TILE;
  const top = topRow * TILE;
  const height = (bottomRow - topRow) * TILE;
  const beam = game.add.image(x, top, ATLAS, 'prop/beam/0').setOrigin(0.5, 0).setDepth(DEPTH.fx);
  beam.setDisplaySize(12, height);
  game.time.addEvent({ delay: 90, loop: true, callback: () => beam.setFrame(beam.frame.name.endsWith('0') ? 'prop/beam/1' : 'prop/beam/0').setDisplaySize(12, height) });
  let side = 0;
  listen(game, 'update', () => {
    const { player } = game;
    const touching = overlaps({ x: x - 5, y: top, w: 10, h: height }, player.hitbox());
    if (!touching) {
      side = Math.sign(player.x - x) || 1;
      return;
    }
    if (player.dashing) return;
    // Sin Impulso, el rayo empuja de vuelta incluso si Rook es invulnerable.
    player.hurt(1, x);
    player.body.reset(x + side * 16, player.y);
    player.body.setVelocity(side * 140, -120);
  });
}
