/**
 * El relevo del Campo de Espejos. Miri sostiene la palanca y Rook cruza, pero la palanca se le suelta:
 * la compuerta cae de verdad y quedan uno a cada lado. Lo que tira del espejo es una pesa que cuelga
 * del lado de Rook; al cortarla, el espejo se queda quieto y la compuerta ya no vuelve a cerrarse.
 */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import type { Story } from './index';
import { talkOnce } from './undercity';

const OPEN = 'relay.open';
/** Columnas: donde Rook ya dejó atrás la compuerta, donde cuelga la pesa y desde donde mira la salida. */
const PAST = 69.6;
const WEIGHT = { column: 70.3, ceiling: 4, floor: 19, hangPx: 30, fallMs: 260 } as const;
const LEAVING = 84;
/** Miri ya llegó cuando está a esta distancia. */
const TOGETHER_PX = 70;

export const relay: Story = (game) => {
  game.fx.motes(0xfff4d0, false, 6);
  talkOnce(game, 10, 'C2-relay');
  const open = state.has(OPEN);
  const cut = hangWeight(game, open);
  if (open) return;

  const { player } = game;
  let crossed = false;
  void game.until(() => player.x > PAST * TILE && player.grounded).then(async () => {
    crossed = true;
    game.optics?.letGo();
    const { miri } = game;
    if (!miri) return;
    // Al soltar la palanca Miri vuelve a seguir a Rook; el turno cedido deja que eso pase antes de pedirle que espere.
    await Promise.resolve();
    miri.mode = 'stay';
    await game.wait(500);
    if (!state.has(OPEN)) await game.talk('C2-relay-shut');
  });
  void game.until(() => crossed && player.x > LEAVING * TILE && !state.has(OPEN) && !game.ui.talking).then(() => {
    if (game.miri) void game.talk('C2-relay-wait');
  });
  void cut.then(async () => {
    game.optics?.fix(OPEN);
    const { miri } = game;
    if (!miri) return;
    miri.mode = 'follow';
    await game.until(() => Math.abs(miri.x - player.x) < TOGETHER_PX && player.grounded && !game.ui.talking);
    await game.talk('C2-relay-2');
  });
};

/** La pesa que devuelve el espejo a su sitio. La promesa se cumple cuando Rook corta la cuerda. */
function hangWeight(game: GameScene, down: boolean): Promise<void> {
  const x = WEIGHT.column * TILE;
  const [top, floor] = [WEIGHT.ceiling * TILE, WEIGHT.floor * TILE];
  const hang = floor - WEIGHT.hangPx;
  game.add.image(x, top + 6, ATLAS, 'prop/hook').setDepth(DEPTH.prop + 2);
  const weight = game.add.image(x, down ? floor + 1 : hang, ATLAS, 'prop/weight').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
  if (down) return Promise.resolve();

  const rope = game.add.graphics().setDepth(DEPTH.prop + 1);
  const length = hang - weight.height - top;
  rope.fillStyle(0x1a1228).fillRect(x - 2, top, 3, length + 2).fillStyle(0xc8b890).fillRect(x - 1, top, 1, length + 2);
  return new Promise((resolve) => {
    const { hittables } = game.combat;
    const target = { rect: { x: x - 24, y: hang - 34, w: 48, h: 40 }, onHit: () => {
      // Un arma larga llega a pasar la compuerta: desde el otro lado no vale.
      if (game.player.x < (PAST - 1) * TILE) return;
      hittables.splice(hittables.indexOf(target), 1);
      rope.destroy();
      audio.sfx('clank');
      game.fx.spark(x, hang - weight.height);
      game.tweens.add({ targets: weight, y: floor + 1, duration: WEIGHT.fallMs, ease: 'Quad.in', onComplete: () => {
        audio.sfx('boom');
        game.fx.puff(x, floor, 2);
        resolve();
      } });
    } };
    hittables.push(target);
  });
}
