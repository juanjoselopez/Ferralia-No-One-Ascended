/** A cada quien lo suyo: lo que Rook trajo del Depósito vuelve a su casa, y se queda ahí. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { RETURNS, type ReturnDef } from '../data/returns';
import type { GameScene } from '../scenes/game';

export function buildReturns(game: GameScene): void {
  if (state.has('ch10.done')) RETURNS.filter(({ room }) => room === game.room.def.id).forEach((item) => place(game, item));
}

function place(game: GameScene, { n, x, y, frame }: ReturnDef): void {
  const flag = `C10-back-${n}`;
  const show = () => game.add.image(x * TILE, y * TILE + 1, ATLAS, frame).setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  if (state.has(flag)) return void show();
  if (!state.done(`back.${n}`)) return;
  const spot = game.things.add({ x: x * TILE, y: y * TILE, range: 26, label: 'ui.giveback', run: async () => {
    game.things.remove(spot);
    const image = show();
    audio.sfx('land');
    game.fx.puff(image.x, image.y - 6, 1);
    game.player.frozen = true;
    await game.wait(500);
    await game.talk(flag);
    state.set(flag);
    state.keep();
    if (RETURNS.every((item) => state.has(`C10-back-${item.n}`)) && game.once('C10-backs-end')) await game.talk('C10-backs-end');
  } });
  // Va antes que hablar con quien esté al lado: es a lo que se vino.
  game.things.remove(spot);
  game.things.prefer(spot);
}
