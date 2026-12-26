/** La Cubierta, capítulo 10: tres sellos, cuarenta y una personas, alguien que no sabe cómo se llama y una compuerta. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Auditor } from '../entities/bosses/auditor';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { dropGate } from './devices';
import { stage, walk } from './headcount';
import type { Story } from './index';
import { release } from './stands';
import { talkOnce } from './undercity';

const FLOOR = 19;

/** Al salir, la escotilla queda sin traba: desde aquí se vuelve al Entrepuente. */
const hatch: Story = (game) => {
  if (!state.has('hold.open')) {
    state.set('hold.open');
    state.keep();
  }
  talkOnce(game, 8, 'C10-deck');
};

/** Las cartas de Elia, ordenadas por fecha. */
const cabin: Story = (game) => {
  audio.music('none');
  if (state.done('item.oldletters')) return;
  void game.until(() => state.has('C10-elia') && !game.player.frozen).then(() => {
    state.collect('item.oldletters', 'item');
    game.ui.notice('ui.found', 'item.oldletters');
    audio.sfx('pickup');
    state.keep();
  });
};

// ------------------------------------------------------------ los botes

const BOATS = [30, 47] as const;

const boatsAt = (game: GameScene, full: boolean): Phaser.GameObjects.Image[] =>
  BOATS.map((column) => game.add.image(column * TILE, FLOOR * TILE + 2, ATLAS, `prop/lifeboat/${full ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.npc + 1));

const boats: Story = (game) => {
  const gone = state.has('C10-settled');
  if (gone) return;
  const pair = boatsAt(game, state.has('C10-aboard'));
  if (!state.has('C10-aboard')) game.when(19, () => void byName(game, pair));
};

/** Se los nombra uno por uno. Nadie lleva la cuenta, y nadie falta. */
async function byName(game: GameScene, pair: readonly Phaser.GameObjects.Image[]): Promise<void> {
  const { player, ui, things, cameras: { main } } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  await player.walkTo(24 * TILE);
  player.face(1);
  player.pose('rook/hold');
  for (let i = 0; i < 3; i++) {
    audio.sfx('stamp');
    game.fx.spark(26 * TILE, (FLOOR - 2.4) * TILE);
    await game.wait(360);
  }
  audio.sfx('gate');
  await game.wait(700);
  await ui.closeCurtain('fade');
  stage(game, 21.8, -1);
  const ofelia = things.addPerson('ofelia', 17.2, FLOOR);
  main.stopFollow().centerOn(27 * TILE, main.midPoint.y);
  await game.wait(600);
  ui.openCurtain('fade');
  await game.wait(900);
  await ui.talk('C10-boats');
  // De a dos. Los que tienen buenas piernas, al final.
  const crew = ['neighbor', 'traveler', 'worker', 'neighbor', 'baltasar', 'worker', 'traveler', 'nemesio'] as const;
  const boarding = crew.map(async (id, i) => {
    await game.wait(i * 620);
    const person = game.add.sprite(6 * TILE, FLOOR * TILE, ATLAS, `${id}/idle/0`).setDepth(DEPTH.npc);
    person.setOrigin(0.5, 62 / 64);
    await walk(game, person, id, (BOATS[i % 2] ?? BOATS[0]) - 1 + (i % 3), 2600 + (i % 2) * 1500);
    audio.sfx('step');
    await new Promise<void>((resolve) => {
      game.tweens.add({ targets: person, y: person.y - 20, alpha: { value: 0, delay: 160 }, duration: 320, onComplete: () => {
        person.destroy();
        resolve();
      } });
    });
  });
  await Promise.all(boarding);
  pair.forEach((boat) => boat.setFrame('prop/lifeboat/1'));
  const girl = things.addPerson('girl', 8, FLOOR);
  await walk(game, girl, 'girl', 24.4, 3200);
  girl.play('girl/point');
  await game.wait(900);
  await ui.talk('C10-boats-girl');
  await game.wait(600);
  game.tweens.add({ targets: girl, y: girl.y - 24, x: girl.x + 58, alpha: { value: 0, delay: 360 }, duration: 620 });
  await game.wait(900);
  player.face(-1);
  await ui.talk('C10-boats-last');
  await walk(game, ofelia, 'ofelia', 29, 2600);
  game.tweens.add({ targets: ofelia, alpha: 0, y: ofelia.y - 16, duration: 420 });
  await game.wait(700);
  main.startFollow(player, true, 0.14, 0.16, 0, 34);
  state.set('C10-aboard');
  state.healFully();
  state.save({ room: 'dk_boats', spawn: 'beacon' });
  release(game);
}

// ------------------------------------------------------------- la proa

/** Dónde está cada cosa: la compuerta, la palanca y quien mira al frente. */
const SPOT = { trap: 27, lever: 35.4, counter: 22.6 } as const;

interface Bow {
  trap: Phaser.GameObjects.Image;
  lever: Phaser.GameObjects.Image;
  /** Baja los botes, con cuidado. */
  lower: () => void;
}

function dressBow(game: GameScene): Bow {
  const down = state.has('C10-settled');
  const at = (frame: string, column: number, depth: number): Phaser.GameObjects.Image => game.add.image(column * TILE, FLOOR * TILE + 1, ATLAS, frame).setOrigin(0.5, 1).setDepth(depth);
  // La cuenta pintada está al ras de las tablas.
  const trap = at(`prop/trap/${down ? 1 : 0}`, SPOT.trap, DEPTH.front);
  trap.setOrigin(0.5, 0).setY(FLOOR * TILE);
  return { trap, lever: at(`prop/boatlever/${down ? 1 : 0}`, SPOT.lever, DEPTH.prop + 4), lower: down ? () => undefined : hangBoats(game) };
}

/** Los dos botes, llenos, colgados sobre el agua a cada lado de la proa. Devuelve cómo bajarlos. */
function hangBoats(game: GameScene): () => void {
  const ropes = game.add.graphics().setDepth(DEPTH.prop - 1);
  const pair = [8, 32].map((column) => game.add.image(column * TILE, 9.4 * TILE, ATLAS, 'prop/lifeboat/1').setOrigin(0.5, 1).setDepth(DEPTH.prop - 1).setTint(0xb8c0d0));
  listen(game, 'update', () => {
    ropes.clear();
    pair.forEach((boat, i) => {
      boat.setAngle(Math.sin(game.time.now / 900 + i * 2) * 0.8);
      ropes.lineStyle(3, 0x1a1828);
      for (const d of [-58, 58]) ropes.lineBetween(boat.x + d, 0, boat.x + d, boat.y - 22);
      ropes.lineStyle(1, 0x8a8068);
      for (const d of [-58, 58]) ropes.lineBetween(boat.x + d, 0, boat.x + d, boat.y - 22);
    });
  });
  return () => pair.forEach((boat) => game.tweens.add({ targets: boat, y: 24 * TILE, duration: 3600, ease: 'Sine.inOut' }));
}

const bow: Story = (game) => {
  const props = dressBow(game);
  if (state.has('C10-settled')) return;
  if (state.has('auditor.dead')) return void hisName(game, props);
  void (async () => {
    const boss = addBoss(game, new Auditor(game, 28 * TILE, FLOOR * TILE));
    boss.onStage = (next) => void (async () => {
      const [talk, title, hint] = next === 2 ? ['C10-audit-two', 'boss.auditor.two', 'hint.auditor2'] as const : ['C10-audit-three', 'boss.auditor.three', 'hint.auditor3'] as const;
      if (game.once(talk)) {
        await game.talk(talk);
        game.ui.hint(hint, 7000);
      }
      game.ui.toast(title);
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'auditor.dead', subtitle: 'boss.auditor.sub', intro: 'C10-audit', hint: 'hint.auditor', xp: BOSS_XP.major, music: 'audit', quiet: true, after: 'none' });
    await hisName(game, props);
  })();
};

/** Esa pregunta la hace él. Por eso. */
async function hisName(game: GameScene, props: Bow): Promise<void> {
  const { ui, things, player, cameras: { main } } = game;
  await ui.closeCurtain('fade');
  stage(game, 14, 1);
  state.save({ room: 'dk_bow', spawn: 'left' });
  audio.music('none');
  const auditor = things.addPerson('auditor', 19.4, FLOOR, true).play('auditor/kneel');
  await game.wait(700);
  ui.openCurtain('fade');
  await game.wait(1200);
  await ui.talk('C10-audit-end');
  for (let i = 0; i < 3; i++) {
    audio.sfx('paper');
    await game.wait(520);
  }
  await ui.talk('C10-audit-pages');
  const key = game.add.image(auditor.x - 32, auditor.y - 34, ATLAS, 'item/celkey/0').setDepth(DEPTH.npc + 1);
  audio.sfx('glint');
  game.tweens.add({ targets: key, y: FLOOR * TILE - 8, duration: 460, ease: 'Bounce.out' });
  await game.wait(900);
  await player.walkTo(16.2 * TILE);
  key.destroy();
  state.collect('item.celkey', 'item');
  ui.notice('ui.found', 'item.celkey');
  audio.sfx('pickup');
  await game.wait(900);
  // Un aplauso. Uno solo, sin apuro.
  const masked = things.addPerson('masked', SPOT.lever - 1.3, FLOOR, true).setAlpha(0);
  const counter = things.addPerson('tallyman', SPOT.counter, FLOOR, true).setAlpha(0);
  for (let i = 0; i < 4; i++) {
    audio.sfx('knock');
    await game.wait(620);
    if (i === 1) game.tweens.add({ targets: [masked, counter], alpha: 1, duration: 500 });
  }
  masked.setFlipX(true).play('masked/lever');
  main.stopFollow().pan(27 * TILE, main.midPoint.y, 1300, 'Sine.easeInOut');
  await game.wait(1500);
  audio.sfx('creak');
  await ui.talk('C10-lever');
  main.startFollow(player, true, 0.14, 0.16, 0, 34);
  dropGate(game, 12, FLOOR);
  audio.music('weather');
  ui.letterbox(false);
  player.frozen = false;
  ui.hint('hint.trap', 9000);
  // Nadie empuja a Rook.
  void game.until(() => Math.abs(player.x - counter.x) < 16 && player.grounded).then(() => dropsKey(game, counter));
  void game.until(() => player.x > (SPOT.trap - 0.8) * TILE && player.grounded).then(() => settled(game, props, masked));
}

/** Se le cae algo. El Contador mira al frente y pone un pie encima. */
function dropsKey(game: GameScene, counter: Phaser.GameObjects.Sprite): void {
  const key = game.add.image(counter.x + 2, FLOOR * TILE - 26, ATLAS, 'item/celkey/0').setDepth(DEPTH.npc + 1);
  audio.sfx('clank');
  game.tweens.add({ targets: key, y: FLOOR * TILE - 5, duration: 300, ease: 'Bounce.out' });
  void game.wait(900).then(() => {
    counter.x += 3;
    audio.sfx('step');
    key.destroy();
  });
  state.set('C10-key');
}

async function settled(game: GameScene, { trap, lever, lower }: Bow, masked: Phaser.GameObjects.Sprite): Promise<void> {
  const { player, ui, fx, cameras: { main } } = game;
  player.frozen = true;
  ui.letterbox(true);
  await player.walkTo(SPOT.trap * TILE);
  player.face(1);
  audio.music('none');
  await game.wait(900);
  // La palanca baja despacio. Los botes tocan el agua sin un golpe.
  lever.setFrame('prop/boatlever/1');
  audio.sfx('creak');
  lower();
  await game.wait(3000);
  audio.sfx('splash');
  await game.wait(1500);
  masked.play('masked/idle');
  await ui.talk('C10-settled');
  await walk(game, masked, 'masked', SPOT.trap + 2.2, 1900);
  masked.setFlipX(true).play('masked/chalk');
  await game.wait(600);
  audio.sfx('chalk');
  fx.puff(player.x + 4, player.y - 18, 0.8);
  await game.wait(900);
  await ui.talk('C10-settled-mark');
  await walk(game, masked, 'masked', SPOT.lever - 1.3, 1900);
  await game.wait(700);
  // Sin grito.
  if (game.eco) game.eco.led = true;
  trap.setFrame('prop/trap/1');
  audio.sfx('door');
  player.pose('rook/fall');
  player.body.setEnable(false);
  game.tweens.add({ targets: player, y: player.y + 96, duration: 620, ease: 'Quad.in' });
  await game.wait(620);
  player.setVisible(false);
  main.stopFollow();
  await game.wait(420);
  audio.sfx('splash');
  await game.wait(1800);
  if (game.eco) {
    const { eco } = game;
    game.tweens.add({ targets: eco, x: trap.x, y: (FLOOR - 2) * TILE, duration: 900, ease: 'Sine.inOut' });
    await game.wait(1100);
    await ui.talk('C10-jump');
    await game.wait(400);
    game.tweens.add({ targets: eco, y: eco.y + 130, duration: 720, ease: 'Quad.in' });
    await game.wait(900);
    audio.sfx('splash');
  }
  await game.wait(900);
  state.set('C10-settled');
  state.save({ room: 'fo_sink', spawn: 'start' });
  ui.letterbox(false);
  game.travel({ room: 'fo_sink', spawn: 'start', by: 'fade' });
}

export const deckStories: Record<string, Story> = { dk_hatch: hatch, dk_cabin: cabin, dk_boats: boats, dk_bow: bow };
