/** El Dique y las Naves: una lona del largo de una calle, y un pelícano que se cansó de no preguntar. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Remache } from '../entities/bosses/remache';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { stage } from './headcount';
import type { Story } from './index';
import { release } from './stands';
import { teach } from './undercity';

const YARD = 24;
const FLOOR = 19;

/** Chispas en el aire. */
export const sparks = (game: GameScene): void => game.fx.motes(0xffc070, false, 7);

// ------------------------------------------------------------- la lona

/** Un aljibe es redondo. */
async function underTheTarp(game: GameScene): Promise<void> {
  const { player, ui, things } = game;
  const miri = things.addPerson('miri', 22.4, YARD, true);
  await game.until(() => player.x > 18 * TILE && player.grounded && !player.frozen);
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  await player.walkTo(20 * TILE);
  player.face(1);
  await game.wait(300);
  await ui.talk('C9-08');
  // Rook tira de una punta. La lona no termina nunca de caer.
  miri.setFlipX(false);
  await player.walkTo(24.6 * TILE);
  player.face(1);
  player.pose('rook/hold');
  audio.music('none');
  await game.wait(420);
  audio.sfx('gust');
  const tarp = game.children.list.find((child): child is Phaser.GameObjects.Image => (child as Phaser.GameObjects.Image).frame?.name === 'prop/cannontarp/0');
  if (tarp) {
    game.add.image(tarp.x, tarp.y, ATLAS, 'prop/cannontarp/1').setOrigin(tarp.originX, tarp.originY).setDepth(tarp.depth - 1);
    game.tweens.add({ targets: tarp, x: tarp.x - 74, scaleY: 0.08, alpha: { value: 0, delay: 1700 }, duration: 2300, ease: 'Sine.in' });
  }
  await game.wait(2900);
  await ui.talk('C9-08-gun');
  for (const pause of [900, 1100]) {
    audio.sfx('clank');
    await game.wait(pause);
  }
  await ui.talk('C9-08-hammer');
  state.set('C9-08');
  state.healFully();
  state.save({ room: 'di_tarp', spawn: 'beacon' });
  audio.music('dry');
  release(game);
}

/** Con las Naves vacías empieza la segunda parte. */
async function wholeNight(game: GameScene): Promise<void> {
  stage(game, 9.4, 1, YARD);
  await game.wait(500);
  await game.ui.titleCard('chapter.9', 'chapter.9b.sub', 3);
  state.set('C9-part-2');
  state.save({ room: 'di_tarp', spawn: 'beacon' });
  release(game);
  game.ui.hint('hint.sprint', 9000);
}

const tarp: Story = (game) => {
  if (state.has('C9-ask') && !state.has('C9-part-2')) return void wholeNight(game);
  if (!state.has('C9-08')) void underTheTarp(game);
};

/** Llegar arriba de la torre abre el paso a los techos de la Grada. */
const stack: Story = (game) => void game.until(() => game.player.y < 15 * TILE && game.player.x > 40 * TILE && game.player.grounded).then(() => {
  if (game.once('stack.open')) state.keep();
});

// ------------------------------------------------------------- Remache

const shop: Story = (game) => {
  sparks(game);
  if (state.has('C9-remache-end')) return audio.music('weld');
  if (state.has('remache.dead')) return void lookBelow(game);
  void (async () => {
    const boss = addBoss(game, new Remache(game, 28 * TILE, FLOOR * TILE, 3 * TILE, [6, 34]));
    boss.onHalf = () => void (async () => {
      if (!game.once('C9-remache-half')) return boss.resume();
      await game.talk('C9-remache-half');
      game.ui.hint('hint.remache2', 7000);
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'remache.dead', subtitle: 'boss.remache.sub', intro: 'C9-remache', hint: 'hint.remache', xp: BOSS_XP.minor, music: 'foreman', quiet: true, after: 'none' });
    await lookBelow(game);
  })();
};

/** Remache corre una cortina: hay seis personas, con sopa, mirándolo. */
async function lookBelow(game: GameScene): Promise<void> {
  const { ui, things, player } = game;
  await ui.closeCurtain('fade');
  stage(game, 14, 1);
  things.addPerson('remache', 18.6, FLOOR, true).play('remache/talk');
  const curtain = game.add.image(28 * TILE, FLOOR * TILE + 1, ATLAS, 'prop/weldcurtain/0').setOrigin(0.5, 1).setDepth(DEPTH.npc + 1);
  const crew = (['worker', 'neighbor', 'traveler', 'neighbor'] as const).map((id, i) => things.addPerson(id, 25.4 + i * 1.9, FLOOR, true).setAlpha(0));
  await game.wait(700);
  ui.openCurtain('fade');
  await game.wait(1100);
  audio.sfx('zip');
  // La cortina se corre hacia un lado: detrás había gente.
  curtain.setFrame('prop/weldcurtain/1').setOrigin(0, 1).setX(curtain.x - curtain.width / 2);
  game.tweens.add({ targets: curtain, scaleX: 0.16, duration: 520, ease: 'Sine.inOut' });
  game.tweens.add({ targets: crew, alpha: 1, duration: 300 });
  await game.wait(1000);
  await ui.talk('C9-remache-end');
  ui.letterbox(false);
  await teach(game, 'sprint');
  player.frozen = true;
  state.set('C9-remache-end');
  state.healFully();
  state.save({ room: 'di_tarp', spawn: 'beacon' });
  game.travel({ room: 'ask_room', spawn: 'start', by: 'fade' });
}

// --------------------------------------------------- una sala sin ventanas

/** Deja la sala como escenario: Rook no está ahí. */
export function unseen(game: GameScene): void {
  const { player, ui, cameras: { main } } = game;
  player.frozen = true;
  game.locked = true;
  player.setVisible(false);
  player.body.setEnable(false);
  ui.letterbox(true);
  main.stopFollow().setScroll(0, 8);
}

/** Pared lisa: en esas habitaciones no hay ventanas ni nada que diga dónde quedan. */
export function blankWall(game: GameScene, from: number, to: number): void {
  const [x, y, w, h] = [from * TILE, 5 * TILE, (to - from) * TILE, 14 * TILE];
  const wall = game.add.graphics().setDepth(DEPTH.prop - 2).fillStyle(0x1e2432).fillRect(x, y, w, h).fillStyle(0x262e40).fillRect(x, y + h * 0.62, w, h * 0.38).fillStyle(0x12161f).fillRect(x, y + h * 0.62, w, 2);
  for (let i = 0; i < 5; i++) wall.fillStyle(0x171c28, 0.7).fillRect(x + 30 + i * 74, y, 2, h * 0.62);
}

const ask: Story = (game) => {
  unseen(game);
  const { things, ui } = game;
  blankWall(game, 8, 32);
  // La única lámpara, sobre la mesa.
  game.fx.glow(20 * TILE, 13.6 * TILE, 1.9);
  things.addPerson('ines', 16.8, FLOOR).play('ines/sit');
  const auditor = things.addPerson('auditor', 23.4, FLOOR, true).play('auditor/sit');
  void game.wait(1700).then(async () => {
    await ui.talk('C9-ask');
    auditor.play('auditor/sit');
    audio.sfx('door');
    await game.wait(1500);
    state.set('C9-ask');
    state.keep();
    ui.letterbox(false);
    game.travel({ room: 'di_tarp', spawn: 'beacon', by: 'fade' });
  });
};

const smoky: Story = (game) => sparks(game);

export const welderStories: Record<string, Story> = { di_tarp: tarp, di_stack: stack, so_door: smoky, so_fans: smoky, so_plates: smoky, so_tower: smoky, so_remache: shop, ask_room: ask };
