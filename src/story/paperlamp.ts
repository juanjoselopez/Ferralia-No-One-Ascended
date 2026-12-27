/** Con Eco apagado, la luz la lleva Miri: un farol de papel del Festival que va con ella a todos lados. */
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';

/** Suceso en el que lo enciende. */
export const LIT = 'C8-lantern';
/** Cuánto alumbra, dónde lo sostiene y cuánta luz le queda a Rook alrededor cuando Miri está con el farol. */
const LAMP = { r: 176, handX: 13, handY: 21, ownLight: 0.42, scale: 0.62, swingMs: 460 } as const;

/** Quien guardó más adelante en una versión anterior ya lo lleva encendido. */
export const isLit = (): boolean => [LIT, 'C8-08', 'C8-09'].some((flag) => state.has(flag));

export interface PaperLamp {
  /** Lo deja en el suelo, en esta columna, o lo vuelve a tomar. */
  rest(at?: { x: number; y: number }): void;
}

export function carryPaperLamp(game: GameScene): PaperLamp | undefined {
  const { gloom } = game;
  if (!state.ecoSleeps || !gloom) return undefined;
  const image = game.add.image(0, 0, ATLAS, 'prop/paperlamp').setOrigin(0.5, 0.1).setScale(LAMP.scale).setDepth(DEPTH.npc + 2).setVisible(false);
  const glow = game.fx.glow(0, 0, 0.9).setVisible(false);
  const light = { x: 0, y: 0, r: LAMP.r, on: false };
  gloom.lights.push(light);
  let ground: { x: number; y: number } | undefined;
  listen(game, 'postupdate', () => {
    const { miri } = game;
    const on = isLit() && Boolean(ground ?? miri?.active);
    image.setVisible(on);
    glow.setVisible(on);
    light.on = on;
    // La que ilumina es ella: lejos del farol, Rook casi no ve.
    gloom.own = on && !ground && miri?.mode !== 'stay' ? LAMP.ownLight : 1;
    if (!on) return;
    if (ground) image.setPosition(ground.x, ground.y).setAngle(0).setOrigin(0.5, 1);
    else if (miri) image.setPosition(miri.x + (miri.flipX ? -LAMP.handX : LAMP.handX), miri.y - LAMP.handY).setAngle(Math.sin(game.time.now / LAMP.swingMs) * 7).setOrigin(0.5, 0.1);
    [light.x, light.y] = [image.x, image.y + (ground ? -10 : 8)];
    glow.setPosition(light.x, light.y);
  });
  return { rest: (at) => {
    ground = at;
    audio.sfx('step');
  } };
}
