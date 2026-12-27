/** Los finales: Óxido y Amanecer. Se caminan, no se miran. Y después, la víspera otra vez. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { saveSettings, settings, state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { stage, walk } from './headcount';
import type { Story } from './index';
import { release } from './stands';

const put = (game: GameScene, frame: string, x: number, y: number, depth = 2): Phaser.GameObjects.Image => game.add.image(x * TILE, y * TILE + 1, ATLAS, `prop/${frame}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + depth);

/** Alguien con quien se puede hablar. La primera vez, `then` hace algo con lo dicho. */
function meet(game: GameScene, who: string, x: number, y: number, talk: string, left = false, then?: () => void): Phaser.GameObjects.Sprite {
  const person = game.things.addPerson(who, x, y, left);
  let heard = false;
  game.things.add({ x: x * TILE, y: y * TILE, range: 24, label: 'ui.talk', run: async () => {
    game.player.face(x * TILE - game.player.x);
    await game.talk(talk);
    state.set(talk);
    if (heard) return;
    heard = true;
    then?.();
  } });
  return person;
}

/** El brote ya es un árbol, en un tarro demasiado chico. */
const tree = (game: GameScene): void => void put(game, 'tree12', 43.4, 19, 4);

const close = (): boolean => state.data.bond >= 60;

// ------------------------------------------------------------ A · Óxido

const rustLantern: Story = (game) => {
  tree(game);
  put(game, 'plate12', 48.6, 19, 4);
  game.things.addPerson('barnaby', 15, 19).play('barnaby/sit');
  const ines = meet(game, 'ines', 17.4, 19, 'C12-fa-mother', true);
  ines.play('ines/sit');
  const lit = (): void => {
    const lamp = put(game, 'greenlamp', 38.6, 17.2, 9);
    game.fx.glow(lamp.x, lamp.y - 10, 0.8);
    audio.sfx('lampOn');
    state.set('C12-rust-lamp');
    state.keep();
  };
  meet(game, 'lia', 37, 17, 'C12-fa-2', true, lit);
  if (state.has('C12-rust-lamp')) lit();
  game.ui.hint('hint.walkend', 5000);
};

const rustPlaza: Story = (game) => {
  meet(game, 'olmo', 61, 19, 'C12-fa-olmo', true);
  meet(game, 'neighbor', 40, 19, 'C12-fa-vecina');
  for (const [who, x, left] of [['worker', 31, true], ['traveler', 77, false]] as const) game.things.addPerson(who, x, 19, left);
};

/** Espera que alguien respire del otro lado. */
const rustRadio: Story = (game) => {
  tree(game);
  const { player, ui } = game;
  const spot = game.things.add({ x: 45 * TILE, y: 19 * TILE, range: 26, label: 'ui.look', run: async () => {
    game.things.remove(spot);
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(46.6 * TILE);
    player.face(-1);
    player.pose('rook/hold');
    audio.sfx('hum');
    await game.wait(1100);
    await ui.talk('C12-fa-3');
    await game.wait(3200);
    audio.sfx('breath');
    await game.wait(2600);
    farewell(game);
  } });
};

// --------------------------------------------------------- B · Amanecer

const READS = ['C12-fb-read-1', 'C12-fb-read-2', 'C12-fb-read-3'] as const;

/** La plaza mientras Aldric lee. Se puede ir, sentarse o escuchar. */
const dawnPlaza: Story = (game) => {
  const { ui, player, things } = game;
  put(game, 'crate', 70, 19, 4);
  const aldric = things.addPerson('aldric', 70, 17.4, true);
  things.addPerson('miri', 73, 19, true);
  things.addPerson('lia', 65, 19);
  const olmo = things.addPerson('olmo', 60.6, 17.5);
  put(game, 'crate', 60.6, 19, 3);
  const crowd = ['traveler', 'neighbor', 'worker', 'traveler', 'worker', 'neighbor'] as const;
  crowd.forEach((who, i) => void things.addPerson(who, 44.6 + i * 2.5, 19).setTint([0xf0d8c0, 0xd8e0e8, 0xe8d0d8, 0xd8e8d0, 0xe8e0c0, 0xe0d0f0][i] ?? 0xffffff));
  meet(game, 'neighbor', 34, 19, 'C12-fb-vecina');
  meet(game, 'worker', 27, 19, 'C12-fb-worker');
  things.addPerson('barnaby', 40, 19).play('barnaby/sit');
  meet(game, 'ines', 41.8, 19, 'C12-fb-mother', true);
  let [page, wait, ended] = [0, 3800, false];
  const step = (): void => {
    if (player.frozen || ended) return;
    wait -= Math.min(40, game.game.loop.delta);
    if (wait > 0) return;
    const read = READS[page++];
    if (read) {
      wait = 8200;
      return void ui.bark(read);
    }
    // No termina hasta que quien juega se acerca.
    if (player.x < 48 * TILE) return void (wait = 600);
    ended = true;
    void finish();
  };
  const finish = async (): Promise<void> => {
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    game.cameras.main.pan(63 * TILE, game.cameras.main.midPoint.y, 1400, 'Sine.easeInOut');
    await game.wait(1500);
    olmo.setPosition(62 * TILE, 19 * TILE);
    await ui.talk('C12-fb-2b');
    state.set('C12-fb-2b');
    await game.wait(900);
    state.save({ room: 'fb_yard', spawn: 'left' });
    await ui.interlude('room.gr_stand', 'time.year');
    ui.letterbox(false);
    game.travel({ room: 'fb_yard', spawn: 'left', by: 'fade' });
  };
  void game.wait(1000).then(async () => {
    game.cameras.main.pan(68 * TILE, game.cameras.main.midPoint.y, 1500, 'Sine.easeInOut');
    player.frozen = true;
    await game.wait(1700);
    aldric.setFlipX(true);
    await game.talk('C12-fb-2');
    game.cameras.main.panEffect.reset();
    game.events.on('update', step);
    game.events.once('shutdown', () => game.events.off('update', step));
    ui.hint('hint.walkend', 5000);
  });
};

/** El Astillero, sin cañones: con la gente de los nueve lugares. */
const dawnYard: Story = (game) => {
  const { things, ui } = game;
  const floor = 21;
  [24, 58, 100].forEach((x) => mill(game, x, floor));
  meet(game, 'nela', 32, floor, 'C12-fb-varro');
  meet(game, 'brakk', 44, floor, 'C12-fb-3');
  meet(game, 'tallyman', 52, floor, 'C12-fb-counter', true);
  for (const [who, x, left] of [['celia', 14, false], ['marga', 18, true], ['dunia', 38, true], ['remache', 62, false], ['rufina', 65, true], ['remedios', 84, false], ['timo', 88, true], ['candida', 92, false]] as const) things.addPerson(who, x, floor, left);
  things.addPerson('lucanne', 79, floor, true).setDepth(DEPTH.npc - 1);
  meet(game, 'aldric', 72.4, floor, 'C12-fb-3b');
  let done = false;
  const step = (): void => {
    if (done || game.player.frozen || game.player.x < 103 * TILE) return;
    done = true;
    void (async () => {
      game.player.frozen = true;
      state.save({ room: 'fb_lantern', spawn: 'back' });
      await ui.interlude('room.lantern', 'time.night');
      game.travel({ room: 'fb_lantern', spawn: 'back', by: 'fade' });
    })();
  };
  game.events.on('update', step);
  game.events.once('shutdown', () => game.events.off('update', step));
  ui.hint('hint.walkend', 5000);
};

/** Un molino hecho con lo que era un cañón. */
function mill(game: GameScene, x: number, floor: number): void {
  put(game, 'mill12/0', x, floor, 0);
  const blades = game.add.image(x * TILE, floor * TILE - 112, ATLAS, 'prop/mill12/1').setDepth(DEPTH.prop + 1);
  game.tweens.add({ targets: blades, angle: 360, duration: 6400 + (x % 5) * 500, repeat: -1 });
}

/** Noche de los Faroles. */
const dawnLantern: Story = (game) => {
  const { player, ui, things } = game;
  tree(game);
  game.fx.motes(0xffe0a0, true, 9);
  const miri = things.addPerson('miri', 34, 17, false);
  const spot = things.add({ x: 34 * TILE, y: 17 * TILE, range: 34, label: 'ui.talk', run: async () => {
    things.remove(spot);
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(37 * TILE);
    player.face(-1);
    miri.setFlipX(false);
    await ui.talk('C12-fb-4');
    await game.wait(900);
    if (close()) {
      // De espaldas a la cámara: lo que pasa ahí es privado.
      await walk(game, miri, 'miri', 36.1, 700);
      await ui.closeCurtain('fade');
      [miri, player].forEach((one) => one.setVisible(false));
      put(game, 'backs12', 36.6, 17, 9);
      ui.openCurtain('fade');
      await game.wait(2600);
      await ui.talk('C12-fb-4b');
    } else {
      miri.setFlipX(true);
      player.face(-1);
      await game.wait(1500);
      await ui.talk('C12-fb-4c');
    }
    game.cameras.main.stopFollow().pan(34 * TILE, 4 * TILE, 5200, 'Sine.easeInOut');
    await game.wait(5600);
    farewell(game);
  } });
};

// -------------------------------------------------- lo que sigue siempre

function farewell(game: GameScene): void {
  game.ui.letterbox(false);
  game.travel({ room: 'fz_archive', spawn: 'left', by: 'fade' });
}

/** Una luz. Después, otra. */
const greeting: Story = (game) => {
  const { ui, player, cameras: { main } } = game;
  stage(game, 4, 1, 26);
  player.setVisible(false);
  main.stopFollow().centerOn(26 * TILE, 17 * TILE);
  const lamp = (x: number, y: number, r: number): void => {
    game.gloom?.lights.push({ x: x * TILE, y: y * TILE, r, on: true });
    game.fx.glow(x * TILE, y * TILE, 0.7);
    audio.sfx('lampOn');
  };
  void game.wait(2400).then(async () => {
    lamp(26, 16, 90);
    await game.wait(1900);
    lamp(31, 19, 120);
    await game.wait(1500);
    await ui.talk('C12-end');
    await game.wait(1600);
    const ending = state.has('C12-rust') ? 'rust' : 'dawn';
    audio.music(ending);
    await ui.finale(['end.town.1', 'end.town.2', 'end.town.3', 'end.town.4', 'end.town.5', 'end.town.6', 'end.town.7', 'end.town.8', 'end.town.9'], `chapter.12.${ending}`);
    settings.seen = [...settings.seen.filter((one) => one !== ending), ending];
    saveSettings();
    // Vuelve a la víspera, con todo lo que se juntó. La decisión queda por tomarse otra vez.
    state.forget('C12-rust', 'C12-dawn', 'C12-rust-lamp', 'C12-05', 'C12-fb-2b', 'C12-again.said');
    for (const flag of ['C12-again', 'ch12.done', `end.${ending}`]) state.set(flag);
    state.healFully();
    state.save({ room: 've_hall', spawn: 'beacon' });
    release(game);
    game.travel({ room: 've_hall', spawn: 'beacon', by: 'fade' });
  });
};

export const afterStories: Record<string, Story> = { fa_lantern: rustLantern, fa_plaza: rustPlaza, fa_radio: rustRadio, fb_plaza: dawnPlaza, fb_yard: dawnYard, fb_lantern: dawnLantern, fz_archive: greeting };
