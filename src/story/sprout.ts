/** El brote de Miri en La Linterna: siempre en el mismo lugar, apoyado sobre la radio, en todas las escenas donde se lo ve. */
import type * as Phaser from 'phaser';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';

/** La radio de La Linterna, en baldosas: la misma posición que en `lantern` y en `la_ruin`. */
const RADIO = { x: 45, floor: 19 } as const;
/** El tarro va en la parte plana de la tapa: un poco a la izquierda, porque a la derecha sale la antena. */
const LID = { leftPx: 4, highPx: 38 } as const;
const JAR = { middlePx: 14 } as const;

/** Dónde apoya el tarro. */
const BASE = { x: RADIO.x * TILE - LID.leftPx, y: RADIO.floor * TILE - LID.highPx } as const;
/** El centro del brote, para alumbrarlo o mirarlo. */
export const SPROUT = { x: BASE.x, y: BASE.y - JAR.middlePx } as const;

export function placeSprout(game: GameScene): Phaser.GameObjects.Image {
  return game.add.image(BASE.x, BASE.y, ATLAS, 'prop/potsprout').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
}
