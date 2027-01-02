/** Escotillas del suelo: abiertas si ya se puede bajar, cerradas si todavía no. Se reconocen solas por la salida que tienen encima. */
import type * as Phaser from 'phaser';
import { TILE } from '../config/display';
import { HATCH, HATCH_OPEN } from '../config/props';
import type { ExitDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { passable } from './route';

/** Cuánto se puede correr el dibujo respecto de su salida, en baldosas. */
const REACH = { x: 2, y: 2 } as const;

export class Hatches {
  private readonly list: { image: Phaser.GameObjects.Image; exit: ExitDef }[];

  constructor(game: GameScene) {
    const ways = game.room.def.exits.filter(({ door, by }) => door && by === 'down');
    this.list = game.room.hatches.flatMap((image) => {
      const exit = ways.find(({ rect: [x, y, w, h] }) => Math.abs(image.x / TILE - (x + w / 2)) < REACH.x && Math.abs(image.y / TILE - (y + h)) < REACH.y);
      return exit ? [{ image, exit }] : [];
    });
    this.tick();
  }

  tick(): void {
    for (const { image, exit } of this.list) image.setFrame(passable(exit) ? HATCH_OPEN : HATCH);
  }
}
