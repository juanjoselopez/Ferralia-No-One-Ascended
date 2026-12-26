/** Sucesos de las salas 6 a 8: Miri entra en la vida de Rook. */
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { state } from '../core/state';
import type { Miri } from '../entities/miri';
import type { GameScene } from '../scenes/game';
import { addGate } from './devices';
import type { Story } from './index';

const HACK_MS = 12_000;

const alley: Story = (game) => {
  if (state.has('alley.done')) return;
  game.locked = true;
  if (state.has('P-06')) {
    game.addMiri(19, 19);
    game.when(12, () => void ambush(game));
    return;
  }
  game.when(17, () => void meet(game));
};

async function meet(game: GameScene): Promise<void> {
  game.player.frozen = true;
  const miri = game.addMiri(33, 19);
  await miri.runTo(game.player.x + 26);
  audio.sfx('land');
  game.fx.puff(miri.x - 12, miri.y - 20);
  game.fx.shake(4, 120);
  miri.mode = 'stay';
  miri.face(-1);
  game.player.face(1);
  await game.wait(350);
  await game.talk('P-06');
  state.set('P-06');
  await ambush(game);
}

async function ambush(game: GameScene): Promise<void> {
  audio.music('chase');
  const column = game.player.x / TILE;
  [-6, 5, 10].forEach((offset, i) => {
    const drone = game.spawn('scout', Math.min(41, Math.max(3, column + offset)), 11);
    // Bajan de los techos.
    game.tweens.add({ targets: drone, y: { from: -40, to: drone.y }, duration: 620, delay: i * 120, ease: 'Sine.out' });
  });
  await game.wait(700);
  await game.talk('P-06-drones');
  if (game.miri) game.miri.mode = 'follow';
  await game.until(() => game.combat.enemies.length === 0);
  await game.wait(500);
  await game.talk('P-06-run');
  state.set('alley.done');
  game.locked = false;
}

const market: Story = (game) => {
  const { miri } = game;
  if (!state.has('P-07')) {
    game.when(14, () => {
      state.set('P-07');
      void game.talk('P-07');
    });
  }
  // Cuidarla durante la huida fortalece el vínculo; un par de golpes se perdonan.
  game.when(123, () => {
    if (miri && miri.hits <= 2 && game.once('escort.clean')) state.addBond(5);
  });
  const gate = addGate(game, 93, 19);
  if (state.has('market.hacked')) return gate.open();
  if (!miri) return;
  game.when(87, () => void hack(miri));

  async function hack(miri: Miri): Promise<void> {
    await game.talk('P-07-hack');
    const start = 91.2 * TILE;
    if (Math.abs(miri.x - start) > 200) await miri.leapTo(89 * TILE, 19 * TILE);
    await miri.runTo(start);
    miri.face(1);
    miri.mode = 'hack';
    const waves = [
      { at: 400, spawn: () => game.spawn('scout', 78, 11) },
      { at: 2600, spawn: () => game.spawn('rat', 73, 19) },
      { at: 5200, spawn: () => game.spawn('scout', 80, 10) },
      { at: 6600, spawn: () => game.spawn('shield', 72, 19).face(1) },
    ];
    waves.forEach(({ at, spawn }) => game.time.delayedCall(at, spawn));
    await game.ui.progress('hack.title', HACK_MS);
    miri.mode = 'follow';
    gate.open();
    state.set('market.hacked');
    // Respiro tras la defensa.
    [96, 97.5].forEach((column) => game.dropHeal(column * TILE, 15 * TILE));
    await game.wait(300);
    await game.talk('P-07-open');
  }

};

const watch: Story = (game) => {
  const { miri } = game;
  if (state.has('P-08') || !miri) return;
  game.locked = true;
  game.when(19, () => void rest(miri));

  async function rest(miri: Miri): Promise<void> {
    game.player.frozen = true;
    await miri.runTo(25 * TILE);
    miri.face(-1);
    game.player.face(1);
    game.player.pose('rook/idle');
    await game.wait(400);
    // Los faroles del pueblo se apagan de a uno mientras hablan.
    game.room.lanterns.forEach(({ image, glow }, i) => {
      game.time.delayedCall(1500 + i * 1900, () => {
        image.setFrame('prop/lantern/off');
        game.tweens.killTweensOf(glow);
        glow.setVisible(false);
        audio.sfx('lanternOff');
      });
    });
    await game.talk('P-08');
    game.player.frozen = true;
    audio.music('none');
    audio.sfx('roar');
    game.fx.shake(5, 900);
    await game.wait(1300);
    await game.talk('P-08-howl');
    state.set('P-08');
    miri.mode = 'follow';
    game.locked = false;
  }
};

export const chaseStories: Record<string, Story> = { alley, market, watch };
