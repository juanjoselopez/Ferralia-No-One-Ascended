/** Los finales: Óxido y Amanecer. Se caminan, no se miran. Y después, la víspera otra vez. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { saveSettings, settings, state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { startCredits } from './credits';
import { closeUp, stage } from './headcount';
import type { Story } from './index';
import { release } from './stands';
import { walk } from './walking';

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

/** Un farol de papel que sube y se pierde. */
function floatAway(game: GameScene, x: number, y: number, delay: number): void {
  const lamp = game.add.image(x, y, ATLAS, 'prop/lantern/on').setDepth(DEPTH.prop - 1).setScale(0.6 + (delay % 5) * 0.08).setAlpha(0);
  const shine = game.fx.glow(x, y, 0.5).setAlpha(0);
  game.tweens.add({ targets: [lamp, shine], alpha: 0.95, duration: 900, delay });
  game.tweens.add({ targets: [lamp, shine], y: y - 460, duration: 21000, delay });
  game.tweens.add({ targets: [lamp, shine], x: x + ((delay / 100) % 2 < 1 ? 16 : -16), duration: 2600, delay, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
}

/** Noche de los Faroles: el final de un viaje, y el principio de otra cosa. */
const dawnLantern: Story = (game) => {
  const { player, ui, things, cameras: { main } } = game;
  tree(game);
  put(game, 'setTable', 55, 19, 3);
  game.fx.motes(0xffe0a0, true, 9);
  const miri = things.addPerson('miri', 34.6, 17, false);
  const bronya = state.data.bronya === true;
  /** De espaldas a la cámara, con el dibujo propio de la apariencia elegida. */
  let back: Phaser.GameObjects.Image | undefined;
  const turn = (k: 0 | 1 | 2 | undefined): void => {
    back?.destroy();
    back = undefined;
    const hidden = k !== undefined;
    [miri, player].forEach((one) => one.setVisible(!hidden));
    if (hidden) back = bronya
      ? game.add.image(37.2 * TILE, 17 * TILE + 1, ATLAS, `bronya/scene/pair12/${k}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 9)
      : put(game, `pair12/${k}`, 37.2, 17, 9);
  };
  const seat = (): void => {
    miri.setPosition(35.8 * TILE, 17 * TILE).setFlipX(false).play('miri/sit');
    player.body.reset(38.4 * TILE, 17 * TILE);
    player.face(-1);
    player.pose('rook/sit');
  };
  const spot = things.add({ x: 34.6 * TILE, y: 17 * TILE, range: 34, label: 'ui.talk', run: async () => {
    things.remove(spot);
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(37.6 * TILE);
    player.face(-1);
    miri.setFlipX(false);
    await ui.talk('C12-fb-4a', (line) => {
      // Eco se va a contar estrellas. Tarda.
      if (line === 5 && game.eco) game.eco.leave();
    });
    await game.wait(900);
    // El telescopio, apuntando bajo: cada lugar que nombra se enciende en el horizonte.
    await walk(game, miri, 'miri', 33.4, 700);
    miri.setFlipX(true);
    await player.walkTo(35.2 * TILE);
    player.face(-1);
    const far = (column: number, row: number, blink = false): void => {
      audio.sfx('lampOn');
      const light = game.fx.glow(column * TILE, row * TILE, 0.45).setDepth(DEPTH.prop - 2);
      game.tweens.add({ targets: light, alpha: { from: 0, to: 0.95 }, duration: blink ? 260 : 900, yoyo: blink, repeat: blink ? -1 : 0, repeatDelay: blink ? 500 : 0 });
    };
    await ui.talk('C12-fb-4sky', (line) => {
      if (line === 2) far(20, 14.6);
      if (line === 3) far(26.4, 14.2, true);
      if (line === 4) far(42.6, 14.4);
      if (line === 4) audio.sfx('chime0');
    });
    await game.wait(700);
    closeUp(game, 37.2, 17, 1500);
    seat();
    turn(0);
    await game.wait(1700);
    await ui.talk('C12-fb-4boots');
    await game.wait(1700);
    turn(undefined);
    await ui.talk('C12-fb-4sign', (line) => {
      if (line === 5) player.pose('rook/hold');
      if (line === 8) player.pose('rook/sit');
    });
    await game.wait(1900);
    await ui.talk('C12-fb-4');
    await game.wait(1100);
    turn(1);
    await game.wait(1500);
    const near = close();
    if (near) {
      await ui.talk('C12-fb-4b');
      await game.wait(800);
      turn(2);
    }
    audio.music('bloom');
    for (let i = 0; i < 22; i++) floatAway(game, (14 + ((i * 7.3) % 46)) * TILE, (15.5 + (i % 3)) * TILE, i * 420);
    await game.wait(near ? 5200 : 2400);
    main.zoomTo(1, 7600, 'Sine.easeInOut');
    main.stopFollow().pan(37 * TILE, 5 * TILE, 7600, 'Sine.easeInOut');
    await game.wait(near ? 4200 : 2600);
    if (near) await ui.talk('C12-fb-4d');
    await game.wait(700);
    await ui.talk('C12-fb-4c');
    await game.wait(4200);
    farewell(game);
  } });
};

// -------------------------------------------------- lo que sigue siempre

function farewell(game: GameScene): void {
  void startCredits(game, state.has('C12-rust') ? 'rust' : 'dawn');
}

/** Los nueve pueblos en la pared del Archivo, y todo lo que hay más allá del borde. En columnas y filas. */
const ATLAS_WALL = { towns: [[9, 19.4], [11.4, 17.2], [13.2, 20], [15.4, 16.4], [17, 18.8], [12.6, 15], [18.8, 16.8], [16, 21.2], [19.6, 20.6]], beyond: [[41.6, 16.6], [44, 19], [39.6, 20.4], [45.4, 15.4], [42.6, 21.6], [37.8, 15], [46, 21]] } as const;

/** Después de los créditos: SIBYL pasa lista, y alguien que no figura contesta. */
const greeting: Story = (game) => {
  const { ui, player, things, cameras: { main } } = game;
  const ending = state.has('C12-rust') ? 'rust' : 'dawn';
  stage(game, 4, 1, 26);
  player.setVisible(false);
  main.stopFollow().centerOn(26 * TILE, 17 * TILE);
  audio.music('none');
  const lamp = (x: number, y: number, r: number, cool = false): void => {
    game.gloom?.lights.push({ x: x * TILE, y: y * TILE, r, on: true });
    game.fx.glow(x * TILE, y * TILE, 0.7, cool);
  };
  const wall = game.add.graphics().setDepth(DEPTH.light + 1);
  let shown = 0;
  const mark = (x: number, y: number, tint: number): void => {
    const dot = game.add.circle(x * TILE, y * TILE, 3, tint).setDepth(DEPTH.light + 2).setScale(0);
    const halo = game.add.circle(x * TILE, y * TILE, 9, tint, 0.25).setDepth(DEPTH.light + 1).setScale(0);
    game.tweens.add({ targets: [dot, halo], scale: 1, duration: 420, ease: 'Back.out' });
    game.tweens.add({ targets: halo, alpha: 0.4, duration: 1300, yoyo: true, repeat: -1 });
  };
  /** Cada pueblo nuevo se une con el anterior: es el mapa que hizo Rook caminando. */
  const town = (): void => {
    if (shown >= ATLAS_WALL.towns.length) return;
    const [x, y] = ATLAS_WALL.towns[shown] ?? [9, 19];
    const before = ATLAS_WALL.towns[shown - 1];
    if (before) wall.lineStyle(1, 0xffd890, 0.45).lineBetween(before[0] * TILE, before[1] * TILE, x * TILE, y * TILE);
    mark(x, y, 0xffd890);
    audio.sfx(shown % 2 ? 'chime1' : 'chime0');
    shown++;
  };
  const beyond = (i: number): void => {
    const [x, y] = ATLAS_WALL.beyond[i] ?? [41, 16];
    mark(x, y, 0x7ae0f8);
    audio.sfx('glint');
  };
  /** Entra con su farol, y deja el piso mojado. */
  const enter = async (): Promise<void> => {
    audio.sfx('door');
    const guest = things.addPerson('stranger', 49, 26, true).setTint(0x6a7c94);
    const light = put(game, 'bluelamp12', 48, 25.4, 9);
    const shine = game.fx.glow(light.x, light.y - 10, 0.9, true);
    const spill = { x: light.x, y: light.y, r: 76, on: true };
    game.gloom?.lights.push(spill);
    const follow = (): void => {
      light.setPosition(guest.x - 14, 25.2 * TILE);
      shine.setPosition(light.x, light.y - 10);
      spill.x = light.x;
    };
    game.events.on('update', follow);
    game.events.once('shutdown', () => game.events.off('update', follow));
    for (let i = 0; i < 7; i++) game.time.delayedCall(300 + i * 330, () => put(game, 'wetstep12', 47.6 - i * 1.15, 26.1, 1).setAlpha(0.75));
    await walk(game, guest, 'stranger', 40.6, 2800);
    guest.setFlipX(true);
  };
  void ui.blackout(false, 1800).then(async () => {
    audio.sfx('hum');
    lamp(26, 16, 110);
    // El borde de lo conocido: hasta aquí llega el dibujo.
    wall.lineStyle(1, 0xffd890, 0.3).strokeRect(7.4 * TILE, 13.6 * TILE, 14 * TILE, 9 * TILE);
    await game.wait(1500);
    await ui.talk('C12-end', (line) => {
      if (line >= 2 && line <= 4) for (let i = 0; i < 3; i++) game.time.delayedCall(i * 520, town);
    });
    while (shown < ATLAS_WALL.towns.length) town();
    await game.wait(2400);
    beyond(0);
    await game.wait(1500);
    main.pan(28 * TILE, 17 * TILE, 1600, 'Sine.easeInOut');
    await ui.talk('C12-end-tenth');
    await game.wait(900);
    // Dos golpes: la misma seña que durmió a Miri y que contestó en el pasillo.
    audio.sfx('knock');
    await game.wait(420);
    audio.sfx('knock');
    await game.wait(1700);
    await ui.talk('C12-end-door', (line) => {
      if (line === 2) void enter();
    });
    await game.wait(900);
    await ui.talk(`C12-end-${ending}`);
    await game.wait(1300);
    await ui.talk('C12-end-last', (line) => {
      if (line === 2) ATLAS_WALL.beyond.slice(1).forEach((_, i) => game.time.delayedCall(i * 330, () => beyond(i + 1)));
    });
    await game.wait(3200);
    await ui.blackout(true, 1500);
    finish(game, ending);
  });
};

function finish(game: GameScene, ending: 'rust' | 'dawn'): void {
  void game.ui.eveCard().then(() => {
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
}

export const afterStories: Record<string, Story> = { fa_lantern: rustLantern, fa_plaza: rustPlaza, fa_radio: rustRadio, fb_plaza: dawnPlaza, fb_yard: dawnYard, fb_lantern: dawnLantern, fz_archive: greeting };
