/** Lo que duerme bajo el andén: la Cámara Hacedora, Eco y el pozo de regreso. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { Eco } from '../entities/eco';
import type { GameScene } from '../scenes/game';
import { addBeam, addGate, addLightPlatforms, addMemory, addNode } from './devices';
import type { Story } from './index';

const chamber: Story = (game) => {
  game.fx.motes(0xb8fff0, false, 7);
  addBeam(game, 48, 6, 19);
  addBeam(game, 98, 6, 19);
  sparkDoor(game);
  addMemory(game, 93, 19, 'P-10-memory-1');
  const x = 38 * TILE;
  const glow = game.fx.glow(x, 19 * TILE - 38, 1.1, true);
  if (state.has('P-10') === false) {
    state.set('P-10');
    state.save({ room: 'chamber', spawn: 'fall' });
    game.fx.shake(6, 200);
    void game.wait(500).then(() => game.talk('P-10'));
  }
  if (state.can('dash')) {
    glow.setVisible(false);
    return;
  }
  const pod = game.things.add({
    x, y: 19 * TILE, range: 30, label: 'ui.look',
    run: async () => {
      game.things.remove(pod);
      game.player.frozen = true;
      game.player.pose('rook/shoot');
      game.tweens.add({ targets: glow, scale: 3, alpha: 0.9, duration: 900 });
      audio.sfx('ability');
      await game.wait(1000);
      game.fx.whiteout(400);
      glow.setVisible(false);
      await game.talk('P-10-pod');
      state.learn('dash');
      game.player.frozen = true;
      await game.ui.abilityCard('ability.dash', 'ability.dash.text');
      state.save({ room: 'chamber', spawn: 'fall' });
      audio.sfx('roar');
      game.fx.shake(4, 700);
      await game.wait(700);
      await game.talk('P-10-calm');
      game.ui.hint('hint.dash', 7000);
    },
  });
};

/** Eco despierta y abre el paso: así se aprende a usar la Chispa. */
function sparkDoor(game: GameScene): void {
  const gate = addGate(game, 76, 19);
  if (state.has('chamber.gate')) return gate.open();
  const wire = () => addNode(game, 73.4, 14.5, Infinity, () => {
    state.set('chamber.gate');
    gate.open();
    game.ui.hint('hint.spark', 1);
  });
  if (state.can('spark')) return void wire();

  const x = 67.5 * TILE;
  const y = 19 * TILE;
  const sleeping = game.add.image(x, y - 12, ATLAS, 'eco/idle/0').setDepth(DEPTH.item).setTint(0x708088).setAngle(24);
  game.when(66, () => void wake());

  async function wake(): Promise<void> {
    const { player } = game;
    player.frozen = true;
    player.face(1);
    player.pose('rook/idle');
    audio.sfx('eco');
    game.tweens.add({ targets: sleeping, y: y - 44, angle: 0, duration: 800, ease: 'Back.out' });
    await game.wait(500);
    sleeping.clearTint();
    audio.sfx('eco');
    await game.wait(600);
    await game.talk('P-10-eco');
    state.learn('spark');
    sleeping.destroy();
    game.eco = new Eco(game, x, y - 44);
    player.frozen = true;
    await game.ui.abilityCard('ability.spark', 'ability.spark.text', 'ui.element');
    player.frozen = false;
    wire();
    game.ui.hint('hint.spark', 60_000);
  }
}

/** Las partidas guardadas antes de que Eco existiera llegan aquí sin conocerlo. */
function ensureEco(game: GameScene): void {
  if (state.can('spark')) return;
  state.learn('spark');
  game.eco = new Eco(game, game.player.x, game.player.y - 50);
}

/** Pozo de evacuación: el camino de regreso al andén. */
const shaft: Story = (game) => {
  game.fx.motes(0xb8fff0, false, 8);
  ensureEco(game);
  if (!state.has('garm.dead')) state.save({ room: 'shaft', spawn: 'left' });
  addBeam(game, 30, 39, 42);
  game.fx.glow(36.5 * TILE, 7 * TILE, 1.3);
  if (!state.has('P-10-exit')) {
    game.when(5, () => {
      state.set('P-10-exit');
      void game.talk('P-10-exit');
    });
  }
  const standsAt = (row: number) => game.player.grounded && Math.abs(game.player.y - row * TILE) < 2;
  addMemory(game, 12, 60, 'P-10-memory-2');

  // Primer acertijo: el nodo levanta plataformas de luz por unos segundos.
  const light = addLightPlatforms(game, [[4, 27, 5], [11, 24, 5], [4, 21, 5]]);
  addNode(game, 9, 27.5, 9000, light);
  void game.until(() => standsAt(30)).then(() => game.ui.hint('hint.light', 7000));

  // Segundo acertijo: los dos nodos deben estar encendidos a la vez.
  const gate = addGate(game, 33, 12);
  const check = () => {
    if (low.lit && high.lit) gate.open();
  };
  const low = addNode(game, 15, 15.4, 8000, check);
  const high = addNode(game, 31, 9.4, 8000, check);
  void game.until(() => standsAt(18)).then(() => game.ui.hint('hint.both', 9000));

  // La voz de la niña explica de quién era la voz de GARM-7. No se puede pasar por alto.
  if (!state.has('P-10-memory-3')) {
    void game.until(() => !game.player.frozen && standsAt(42)).then(() => {
      state.set('P-10-memory-3');
      audio.sfx('eco');
      return game.talk('P-10-memory-3');
    });
  }

  // GARM-7 se oye arriba: recuerda por qué hay que subir.
  if (state.has('garm.dead')) return;
  game.time.addEvent({
    delay: 11_000, loop: true, callback: () => {
      audio.sfx('roar');
      game.fx.shake(3, 600);
    },
  });
};

export const depthStories: Record<string, Story> = { chamber, shaft };
