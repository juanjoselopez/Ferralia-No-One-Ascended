/** Cuatro cañones que ahora son otra cosa. Cada uno aparece en el pueblo que se eligió con Brakk. */
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { GIFTS, type GiftDef } from '../data/gifts';
import type { GameScene } from '../scenes/game';

export function buildGifts(game: GameScene): void {
  GIFTS.filter(({ flag, room }) => room === game.room.def.id && state.has(flag)).forEach((gift) => place(game, gift));
}

function place(game: GameScene, { cannon, frame, x, y, talk, hang = false }: GiftDef): void {
  game.add.image(x * TILE, y * TILE + (hang ? 0 : 1), ATLAS, frame).setOrigin(0.5, hang ? 0 : 1).setDepth(DEPTH.prop + (hang ? 6 : 2));
  // Lo colgado se mira desde el suelo.
  game.things.add({ x: x * TILE, y: (hang ? 28 : y) * TILE, range: 26, label: 'ui.look', run: async () => {
    await game.talk(talk);
    state.set(`gift.${cannon}`);
    if ([1, 2, 3, 4].every((n) => state.has(`gift.${n}`))) state.set('cannon.all');
    state.keep();
  } });
}
