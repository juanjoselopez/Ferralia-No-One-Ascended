/** Las catorce noches: cada antena guarda una llamada que Miri hizo cuando nadie contestaba. No llegan en orden. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { AntennaDef } from '../core/types';
import type { GameScene } from '../scenes/game';

/** Las que se encuentran abajo. La primera ya se oyó en el barco y la catorce es la llamada. */
export const NIGHTS = Array.from({ length: 12 }, (_, i) => `night.${i + 2}`);

export function addAntenna(game: GameScene, { id, x, y }: AntennaDef): void {
  const [px, py] = [x * TILE, y * TILE];
  const image = game.add.image(px, py + 1, ATLAS, `prop/antenna/${state.has(id) ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 4);
  const glow = game.fx.glow(px, py - 46, 0.5, true).setVisible(state.has(id));
  game.things.add({ x: px, y: py, range: 26, label: 'ui.antenna', run: async () => {
    const first = game.once(id);
    image.setFrame('prop/antenna/1');
    glow.setVisible(true);
    audio.sfx('lampOn');
    game.player.frozen = true;
    game.ui.toast('ui.night', ` ${id.split('.')[1]}`);
    await game.wait(700);
    if (game.once('C11-nights')) await game.talk('C11-night-1');
    await game.talk(`C11-${id.replace('.', '-')}`);
    if (!first) return;
    if (NIGHTS.every((night) => state.has(night))) {
      state.set('nights.all');
      if (game.once('C11-nights-all')) await game.talk('C11-nights-all');
    }
    state.keep();
  } });
}
