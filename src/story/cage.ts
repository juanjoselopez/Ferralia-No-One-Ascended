/** La Jaula y la Corona: caminar a oscuras sin Eco, soltar a quien daba la luz y prestarle un farol a quien le tiene miedo a la noche. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { type Chandeliers, Kade } from '../entities/bosses/kade';
import { LATCHES, Thunder } from '../entities/bosses/thunder';
import type { GameScene } from '../scenes/game';
import { Gloom } from '../systems/gloom';
import { addRod, type Lure } from '../systems/storm';
import { addBoss, bossFight } from './bosses';
import { stage } from './headcount';
import type { Story } from './index';
import { setDown } from './passing';
import { weather } from './tendido';
import { talkOnce, teach } from './undercity';

const FLOOR = 19;

const ring: Story = (game) => {
  weather(game);
  if (state.ecoSleeps) talkOnce(game, 17, 'C8-08');
};

const dark: Story = (game) => weather(game);

/** Un farol de papel, y nada más. */
const shelter: Story = (game) => {
  const lamp = { x: 77 * TILE, y: 22 * TILE, r: 92, on: state.has('C8-09') };
  game.gloom?.lights.push(lamp);
  const glow = game.fx.glow(lamp.x, lamp.y, 1.1).setVisible(lamp.on);
  if (!state.ecoSleeps || state.has('C8-09')) return;
  game.when(74, () => void (async () => {
    const { player, miri, ui } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(75.4 * TILE);
    if (miri) {
      await miri.runTo(79 * TILE);
      miri.face(-1);
    }
    player.face(1);
    await game.wait(500);
    audio.sfx('lampOn');
    lamp.on = true;
    glow.setVisible(true);
    audio.music('chamber');
    await game.wait(700);
    await ui.talk('C8-09');
    state.set('C8-09');
    state.healFully();
    state.keep();
    ui.letterbox(false);
    game.locked = false;
    player.frozen = false;
    audio.music('cage');
  })());
};

// ------------------------------------------------------------ el Trueno

/** Dónde están las antenas de la pelea. */
const RODS = [5.5, 14.5, 25.5, 34.5] as const;
const NEST = { x: 20, wide: 40 } as const;

const nest: Story = (game) => {
  weather(game);
  if (state.has('C8-wake')) return audio.music('cage');
  if (state.has('thunder.dead')) return void wakes(game);
  void (async () => {
    const boss = addBoss(game, new Thunder(game, NEST.x * TILE));
    // El collar brilla: aun a oscuras se sabe dónde está.
    const light = { x: boss.x, y: boss.y, r: 74, on: true, strength: 0.75 };
    game.gloom?.lights.push(light);
    const open = new Set<number>();
    const rods: { lure: Lure; image: Phaser.GameObjects.Image }[] = RODS.map((x, i) => {
      const image = game.add.image(x * TILE, 8.4 * TILE, ATLAS, 'prop/clamp/1').setDepth(DEPTH.prop + 4);
      const lure = addRod(game, { x, floor: FLOOR }, () => {
        if (open.has(i)) return;
        open.add(i);
        image.setFrame('prop/clamp/0');
        game.volts.zap(x * TILE, FLOOR * TILE - 90, image.x, image.y, 1.6, 420);
        boss.unlatch();
      });
      return { lure, image };
    });
    const chains = game.add.graphics().setDepth(DEPTH.prop + 3);
    listen(game, 'update', () => {
      if (!boss.active) return void chains.clear();
      [light.x, light.y] = [boss.x, boss.y - 46];
      chains.clear();
      rods.forEach(({ image }, i) => {
        if (open.has(i)) return;
        chains.lineStyle(4, 0x141026).lineBetween(image.x, image.y, boss.x, boss.y - 48).lineStyle(1.5, 0x8a94b4).lineBetween(image.x, image.y, boss.x, boss.y - 48);
      });
    });
    boss.onSwoop = (x) => rods.forEach(({ lure }) => {
      if (lure.raised && Math.abs(lure.x - x) < 40) lure.knock?.();
    });
    boss.onLatch = (left) => {
      game.storm?.pace(3300 - (LATCHES - left) * 320);
      if (left === 2 && game.once('C8-thunder-half')) void game.ui.bark('C8-thunder-half');
    };
    await bossFight(game, { boss, flag: 'thunder.dead', subtitle: 'boss.thunder.sub', intro: 'C8-thunder', hint: 'hint.thunder', xp: BOSS_XP.major, quiet: true, after: 'none' });
    await wakes(game);
  })();
};

/** El Trueno no huye. Roza a Eco con un ala. */
async function wakes(game: GameScene): Promise<void> {
  const { player, ui, gloom, storm } = game;
  if (storm) storm.resting = true;
  await ui.closeCurtain('fade');
  stage(game, 15, 1);
  game.miri?.destroy();
  delete game.miri;
  game.things.addPerson('miri', 11.6, FLOOR);
  const bird = game.add.sprite(25 * TILE, FLOOR * TILE + 4, ATLAS, 'thunder/idle/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).setFlipX(true).play('thunder/free');
  const eco = game.add.sprite(17.4 * TILE, FLOOR * TILE - 34, ATLAS, 'eco/idle/0').setDepth(DEPTH.npc + 1).setTint(0x4a5270);
  if (gloom) gloom.level = 0.62;
  game.gloom?.lights.push({ x: bird.x, y: bird.y - 60, r: 150, on: true });
  await game.wait(900);
  ui.openCurtain('fade');
  await game.wait(1500);
  // El roce, y un ojo de otro color.
  game.tweens.add({ targets: bird, x: 23 * TILE, duration: 900, ease: 'Sine.inOut' });
  await game.wait(1000);
  game.volts.zap(bird.x - 40, bird.y - 60, eco.x, eco.y, 1.8, 500);
  audio.sfx('thunder');
  game.cameras.main.flash(260, 200, 230, 255);
  eco.setTint(0xffb070).play('eco/idle');
  await game.wait(900);
  await ui.talk('C8-wake');
  eco.clearTint();
  audio.sfx('eco');
  await game.wait(800);
  await ui.talk('C8-wake-up');
  // Se va, y la nube con él.
  audio.sfx('gust');
  game.tweens.add({ targets: bird, y: -60, x: 34 * TILE, duration: 2300, ease: 'Sine.in' });
  await game.wait(1600);
  audio.sfx('thunder');
  await game.wait(900);
  ui.letterbox(false);
  await teach(game, 'storm');
  player.frozen = true;
  state.set('thunder.dead');
  state.set('C8-wake');
  state.healFully();
  state.save({ room: 'co_lobby', spawn: 'beacon' });
  game.travel({ room: 'co_lobby', spawn: 'left', by: 'fade' });
}

// ------------------------------------------------------------ la Corona

const gold = (game: GameScene): void => game.fx.motes(0xffe0a0, true, 5);

const lobby: Story = (game) => {
  gold(game);
  if (state.has('C8-lobby')) return;
  void game.wait(700).then(async () => {
    game.player.frozen = true;
    await game.ui.titleCard('chapter.8', 'chapter.8b.sub', 3);
    await game.talk('C8-lobby');
    state.set('C8-lobby');
    state.save({ room: 'co_lobby', spawn: 'beacon' });
  });
};

const gallery: Story = (game) => gold(game);

/** Miri reconoce una firma. */
const office: Story = (game) => {
  gold(game);
  if (state.has('C8-10')) return;
  game.when(24, () => void (async () => {
    const { player, miri, ui, things } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    const from = miri ? miri.x / TILE : -1;
    miri?.destroy();
    delete game.miri;
    const friend = things.addPerson('miri', from, FLOOR).play('miri/run');
    game.tweens.add({ targets: friend, x: 33.4 * TILE, duration: 1900, onComplete: () => friend.play('miri/idle') });
    await player.walkTo(27 * TILE);
    player.face(1);
    await game.wait(1200);
    friend.setFlipX(false);
    await ui.talk('C8-10');
    // Le da la espalda para guardarla.
    friend.setFlipX(false);
    audio.sfx('talk');
    await game.wait(1300);
    friend.setFlipX(true);
    await ui.talk('C8-10-copy');
    state.set('C8-10');
    state.healFully();
    state.save({ room: 'co_office', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'co_kade', spawn: 'left', by: 'right' });
  })());
};

// --------------------------------------------------------------- Kade

const LAMPS = [7, 15.5, 24.5, 33] as const;

/** Las cuatro arañas del salón: iluminan, curan a su dueño y se apagan de un golpe o con la Chispa. */
function chandeliers(game: GameScene): Chandeliers & { all(on: boolean): void } {
  const units = LAMPS.map((column) => {
    const [x, y] = [column * TILE, 8.2 * TILE];
    const image = game.add.image(x, 3 * TILE, ATLAS, 'prop/chandelier/1').setOrigin(0.5, 0).setDepth(DEPTH.prop + 4).setScale(1, 1.3);
    const glow = game.fx.glow(x, 6 * TILE, 1.5);
    const unit = { x, on: true, set: (on: boolean) => {
      unit.on = on;
      image.setFrame(`prop/chandelier/${on ? 1 : 0}`);
      glow.setVisible(on);
    } };
    const out = () => {
      if (!unit.on || !live) return;
      unit.set(false);
      audio.sfx('glint');
      game.fx.puff(x, y - 30, 1.2);
    };
    game.combat.hittables.push({ rect: { x: x - 50, y: 4 * TILE, w: 100, h: 5 * TILE }, onHit: out });
    game.eco?.conductors.push({ x, y, ready: () => unit.on && live, energize: out });
    return unit;
  });
  // Mientras no sean parte del trato, los golpes no les hacen nada.
  let live = false;
  return {
    get lit() { return units.filter(({ on }) => on).length; },
    buy: () => {
      const free = units.filter(({ on }) => !on).sort((a, b) => Math.abs(b.x - game.player.x) - Math.abs(a.x - game.player.x))[0];
      free?.set(true);
      if (free) audio.sfx('lampOn');
      return free !== undefined;
    },
    all: (on) => {
      live = on;
      units.forEach((unit) => unit.set(on));
    },
  };
}

const throne: Story = (game) => {
  gold(game);
  const lamps = chandeliers(game);
  if (state.has('kade.dead')) return lamps.all(false);
  void (async () => {
    const boss = addBoss(game, new Kade(game, 28 * TILE, FLOOR * TILE));
    boss.lamps = lamps;
    boss.onPhase = (phase) => void (async () => {
      const talk = `C8-kade-${phase}`;
      if (phase === 2) lamps.all(true);
      else blackout(game, lamps);
      if (game.once(talk)) await game.talk(talk);
      game.ui.hint(phase === 2 ? 'hint.kade2' : 'hint.kade3', 9000);
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'kade.beaten', music: 'boss', subtitle: 'boss.kade.sub', intro: 'C8-kade', hint: 'hint.kade', xp: BOSS_XP.major, quiet: true, after: 'none' });
    await lends(game);
  })();
};

/** Se corta todo. De acá en más, solo alumbran los disparos y algún relámpago que se aleja. */
function blackout(game: GameScene, lamps: { all(on: boolean): void }): void {
  lamps.all(false);
  audio.sfx('pulseOff');
  audio.sfx('thunder');
  if (!game.gloom) game.gloom = new Gloom(game, 'dim');
  const { gloom } = game;
  gloom.level = 0;
  game.tweens.add({ targets: gloom, level: 1, duration: 900 });
  game.time.addEvent({ delay: 4200, loop: true, callback: () => {
    if (game.player.frozen) return;
    audio.sfx('thunder');
    game.tweens.add({ targets: gloom, level: { from: 0.15, to: 1 }, duration: 1300, ease: 'Sine.in' });
  } });
}

/** No está a la venta. */
async function lends(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  await ui.closeCurtain('fade');
  stage(game, 18, 1);
  const kade = game.add.sprite(22.4 * TILE, FLOOR * TILE + 5, ATLAS, 'kade/fallen/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).setFlipX(true).play('kade/fallen');
  const { gloom } = game;
  if (gloom) {
    game.tweens.killTweensOf(gloom);
    gloom.level = 0.9;
  }
  await game.wait(600);
  ui.openCurtain('fade');
  await game.wait(1200);
  await ui.talk('C8-kade-end');
  setDown(game, game.add.image(20.6 * TILE, FLOOR * TILE + 1, ATLAS, 'prop/paperlamp').setOrigin(0.5, 1).setDepth(DEPTH.npc));
  gloom?.lights.push({ x: 20.6 * TILE, y: FLOOR * TILE - 18, r: 110, on: true });
  audio.sfx('lampOn');
  audio.music('chamber');
  await game.wait(1100);
  await ui.talk('C8-kade-lamp');
  await game.wait(500);
  ui.letterbox(false);
  await teach(game, 'arc');
  player.frozen = true;
  kade.stop();
  state.set('kade.dead');
  state.healFully();
  state.save({ room: 'mi_square', spawn: 'beacon' });
  await ui.interlude('room.mi_square', 'time.later');
  game.travel({ room: 'mi_square', spawn: 'beacon', by: 'fade' });
}

export const cageStories: Record<string, Story> = { ja_ring: ring, ja_walk: dark, ja_sockets: dark, ja_dark: shelter, ja_thunder: nest, co_lobby: lobby, co_hall: gallery, co_office: office, co_kade: throne, co_attic: gallery };
