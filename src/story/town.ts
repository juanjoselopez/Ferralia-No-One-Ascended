/** Sucesos de las salas 1 a 5. */
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { audio } from '../audio/engine';
import { state } from '../core/state';
import { RIVER_FLAG } from '../core/world';
import { paintTop } from './brokendoor';
import { idleFountain } from './nightshift';
import { fountainWakes } from './epilogue';
import type { Story } from './index';
import { parkedCabin } from './nightfall';
import { addGate, addSwitch } from './devices';

const dump: Story = (game) => {
  game.fx.motes(0xffc890, false, 9);
  paintTop(game);
  // El mural explica qué es «ascender»: sin eso, la historia no se entiende.
  if (!state.has('P-01-mural')) {
    game.when(35, () => {
      state.set('P-01-mural');
      game.player.face(1);
      void game.talk('P-01-mural');
    });
  }
  if (!game.once('P-01')) return;
  game.player.frozen = true;
  game.player.pose('rook/kneel');
  void game.wait(900).then(() => game.talk('P-01'));
};

const sink: Story = (game) => {
  game.fx.motes(0xffb070, false, 6);
  if (!state.has('P-02')) {
    game.when(12, () => {
      state.set('P-02');
      void game.talk('P-02');
    });
  }
  const gate = addGate(game, 56, 19);
  if (state.has('sink.gate')) return gate.open();
  addSwitch(game, 50 * TILE, 14.4 * TILE, () => {
    state.set('sink.gate');
    gate.open();
  });
};

const plaza: Story = (game) => {
  game.fx.motes(0xffd890, true, 8);
  if (fountainWakes(game) || idleFountain(game)) return;
  // Sin agua no hay vapor para todos: el pueblo raciona también la luz.
  if (state.has('prologue.done') && !state.has(RIVER_FLAG)) game.room.lanterns.filter((_, i) => i % 3).forEach((lantern) => {
    lantern.image.setFrame('prop/lantern/off');
    lantern.glow.setVisible(false);
  });
  if (state.has('prologue.done') && !state.has('C1-plaza')) {
    void game.wait(700).then(() => {
      state.set('C1-plaza');
      return game.talk('C1-plaza');
    });
  }
  if (!state.has('P-03-olmo')) {
    game.when(59, () => {
      state.set('P-03-olmo');
      void game.talk('P-03-olmo');
    });
  }
  if (state.has('P-03-speech')) return;
  // El discurso de Aldric corta el paso: es la primera cara del antagonista.
  game.when(70, () => {
    state.set('P-03-speech');
    void speech();
  });

  async function speech(): Promise<void> {
    game.player.frozen = true;
    game.cameras.main.pan(73 * TILE, 200, 600, 'Sine.easeInOut');
    const screen = game.add.image(73 * TILE, 19 * TILE + 1, ATLAS, 'prop/screen/on').setOrigin(0.5, 1).setDepth(DEPTH.prop + 1);
    const face = game.add.image(73 * TILE, 19 * TILE - 61, ATLAS, 'portrait/aldric').setDepth(DEPTH.prop + 2).setCrop(0, 0, 84, 68).setScale(0.74);
    const glow = game.fx.glow(73 * TILE, 19 * TILE - 60, 1.6, true);
    audio.sfx('select');
    await game.wait(700);
    await game.talk('P-03-speech');
    // La pantalla se queda sin energía a mitad del aplauso.
    game.player.frozen = true;
    for (const visible of [false, true, false, true, false]) {
      [screen, face, glow].forEach((part) => part.setVisible(visible));
      await game.wait(110);
    }
    audio.sfx('lanternOff');
    await game.wait(500);
    await game.talk('P-03-smell');
  }
};

const well: Story = (game) => {
  // El atajo solo funciona tras subir una vez desde el Subsuelo.
  if (state.has('shortcut.well') && game.once('C1-07-well')) void game.wait(600).then(() => game.talk('C1-07-well'));
};

const roofs: Story = (game) => {
  parkedCabin(game);
  game.fx.motes(0xffd890, true, 6);
  const gate = addGate(game, 12, 22);
  if (state.has('roofs.gate')) {
    gate.open();
  } else {
    // Presenta el guantelete: el interruptor está fuera del alcance de la llave.
    addSwitch(game, 8.5 * TILE, 13 * TILE, () => {
      state.set('roofs.gate');
      gate.open();
    });
    game.when(6, () => void presentGun());
  }

  async function presentGun(): Promise<void> {
    if (!game.once('P-05-gun')) return game.ui.hint('hint.gun', 9000);
    await game.talk('P-05-gun');
    game.player.frozen = true;
    game.player.pose('rook/shootup');
    await game.ui.abilityCard('ability.gun', 'ability.gun.text', 'ui.tool');
    game.player.frozen = false;
    game.ui.hint('hint.gun', 60_000);
    await game.until(() => state.has('roofs.gate'));
    game.ui.hint('hint.shoot', 1);
  }

  if (!state.has('P-05')) {
    game.when(17, () => {
      state.set('P-05');
      void game.talk('P-05');
    });
  }
  if (!state.has('P-05-view')) {
    game.when(85, () => {
      state.set('P-05-view');
      void game.talk('P-05-view');
    });
  }
};

export const townStories: Record<string, Story> = { dump, sink, plaza, well, roofs };
