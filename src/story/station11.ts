/** Capítulo 11.2: la Estación Ascenso, el andén de los que faltan y la plaza donde se repartía el agua. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Cerberus } from '../entities/bosses/cerberus';
import { Tomas } from '../entities/bosses/tomas';
import { rush } from '../rush/run';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { dropGate, type Gate } from './devices';
import { reveal } from './endings';
import { stage } from './headcount';
import type { Story } from './index';
import { release } from './stands';
import { talkOnce, teach } from './undercity';

const glide = (game: GameScene, targets: object, to: Record<string, number>, duration: number, ease = 'Sine.inOut'): Promise<void> => new Promise((resolve) => {
  game.tweens.add({ targets, ...to, duration, ease, onComplete: () => resolve() });
});

/** De acá salieron. Empieza la segunda parte. */
const doors: Story = (game) => {
  if (state.has('C11-gate')) return;
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  void game.wait(900).then(async () => {
    await ui.titleCard('chapter.11', 'chapter.11b.sub', 3);
    await player.walkTo(10 * TILE);
    await ui.talk('C11-gate');
    state.set('C11-gate');
    state.keep();
    release(game);
  });
};

const seats: Story = (game) => talkOnce(game, 18, 'C11-seats');
const clock: Story = (game) => {
  if (state.has('C11-clock')) return;
  void game.until(() => game.player.y < 46 * TILE && Math.abs(game.player.x - 36 * TILE) < 170 && !game.player.frozen).then(() => {
    state.set('C11-clock');
    void game.talk('C11-clock');
  });
};

// ------------------------------------------------ el Buzo Sin Nombre

const DOCK = { floor: 22, exit: 57, from: 24, seat: 34 } as const;

/** Sentado en el andén, con la luz apagada. Se queda ahí. */
function resting(game: GameScene, column: number = DOCK.seat): Phaser.GameObjects.Image {
  const suit = game.add.image(column * TILE, DOCK.floor * TILE + 1, ATLAS, 'tomas/sit/0').setDepth(DEPTH.npc);
  return suit.setOrigin(0.5, 104 / suit.height).setFlipX(true);
}

/** Saca una valija a la salida, como si pesara. Después se da cuenta de que hay alguien. */
async function lastErrand(game: GameScene): Promise<Phaser.GameObjects.Sprite> {
  const { cameras: { main } } = game;
  const floor = DOCK.floor * TILE;
  const suit = game.add.sprite(DOCK.from * TILE, floor, ATLAS, 'tomas/hold/0').setDepth(DEPTH.npc);
  suit.setOrigin(0.5, 104 / suit.height);
  const bag = game.add.image(0, 0, ATLAS, 'prop/luggage').setOrigin(0.5, 1).setScale(0.8).setDepth(DEPTH.npc + 1);
  const lift = (): void => void bag.setPosition(suit.x + (suit.flipX ? -28 : 28), suit.y - 28);
  lift();
  main.stopFollow().pan(38 * TILE, main.midPoint.y, 2000, 'Sine.easeInOut');
  suit.play('tomas/walk');
  await new Promise<void>((resolve) => game.tweens.add({ targets: suit, x: 44 * TILE, duration: 4200, onUpdate: lift, onComplete: () => resolve() }));
  suit.play('tomas/look');
  await glide(game, bag, { x: 46.5 * TILE, y: floor + 1 }, 500);
  audio.sfx('clank');
  await game.wait(900);
  suit.setFlipX(true).play('tomas/walk');
  await glide(game, suit, { x: 36 * TILE }, 1900, 'Linear');
  suit.play('tomas/look');
  return suit;
}

const diver: Story = (game) => {
  if (state.has('C11-diver-end')) return void resting(game);
  const { player, ui, cameras: { main } } = game;
  audio.music('none');
  player.frozen = true;
  game.locked = true;
  void game.wait(700).then(async () => {
    let at = 36 * TILE;
    if (!state.has('C11-diver') && !rush.on) {
      ui.letterbox(true);
      const suit = await lastErrand(game);
      at = suit.x;
      await ui.talk('C11-diver');
      state.set('C11-diver');
      main.pan(player.x + 60, main.midPoint.y, 900, 'Sine.easeInOut');
      await game.wait(950);
      ui.letterbox(false);
      main.startFollow(player, true, 0.14, 0.16, 0, 34);
      suit.destroy();
    }
    const boss = addBoss(game, new Tomas(game, at, DOCK.floor * TILE, DOCK.exit));
    boss.setFlipX(true);
    const gates = [0, 63].map((column) => dropGate(game, column, DOCK.floor));
    await bossFight(game, { boss, flag: 'diver.done', subtitle: 'boss.diver.sub', hint: 'hint.diver', xp: BOSS_XP.major, music: 'diver11', after: 'none', gates, floor: DOCK.floor, quiet: true });
    await goodbye(game);
  });
};

/** Le ajusta la correa del guantelete, como se le ajusta a alguien que sale. */
async function goodbye(game: GameScene): Promise<void> {
  const { ui, deep, player } = game;
  deep?.globes.forEach((globe) => globe.set(true, true));
  stage(game, 30.4, 1, DOCK.floor);
  const suit = game.add.sprite(DOCK.seat * TILE, DOCK.floor * TILE, ATLAS, 'tomas/look/0').setDepth(DEPTH.npc);
  suit.setOrigin(0.5, 104 / suit.height).setFlipX(true).play('tomas/look');
  const light = game.fx.glow(suit.x - 8, suit.y - 84, 0.9, true);
  audio.music('chamber');
  await reveal(game);
  await game.wait(900);
  suit.play('tomas/walk');
  await Promise.all([glide(game, suit, { x: 32.3 * TILE }, 1100, 'Linear'), glide(game, light, { x: 32.3 * TILE - 8 }, 1100, 'Linear')]);
  suit.play('tomas/bow');
  await game.wait(700);
  player.pose('rook/hold');
  audio.sfx('grip');
  await game.wait(1500);
  player.pose('rook/idle');
  suit.play('tomas/look');
  await game.wait(500);
  suit.setFlipX(false).play('tomas/walk');
  await Promise.all([glide(game, suit, { x: DOCK.seat * TILE }, 1000, 'Linear'), glide(game, light, { x: DOCK.seat * TILE - 8 }, 1000, 'Linear')]);
  suit.destroy();
  resting(game);
  light.y += 30;
  await ui.talk('C11-diver-end');
  await glide(game, light, { alpha: 0 }, 1900);
  light.destroy();
  state.set('C11-diver-end');
  state.healFully();
  state.save({ room: 'as_diver', spawn: 'left' });
  release(game);
  ui.notice('ui.found', 'item.rescuelight');
  audio.music('ascent');
}

// --------------------------------------------------------- Cancerbero

const square: Story = (game) => talkOnce(game, 15, 'C11-square');

const YARD = { floor: 19, x: 27 } as const;

/** Las cabezas van aparte del cuerpo: dormidas o atentas. */
function dog(game: GameScene, pose: 'sit' | 'lie', awake: boolean): void {
  const [x, y] = [YARD.x * TILE, YARD.floor * TILE + 1];
  const body = game.add.image(x, y, ATLAS, `hound/${pose}/0`).setDepth(DEPTH.npc);
  body.setOrigin(0.5, 114 / body.height).setFlipX(true);
  const heads = pose === 'sit' ? [[36, 62], [42, 84], [16, 100]] as const : [[46, 26], [58, 30], [28, 44]] as const;
  heads.forEach(([dx, dy], k) => game.add.image(x - dx, y - dy, ATLAS, `hound/head${k}/${awake && k === 1 ? 'look' : 'rest'}/0`).setFlipX(true).setDepth(DEPTH.npc + (k === 2 ? -0.1 : 0.1)));
}

/** Dormido, con un vaso lleno adelante. */
function offDuty(game: GameScene): void {
  dog(game, 'lie', false);
  cup(game);
}

const cup = (game: GameScene): Phaser.GameObjects.Image => game.add.image((YARD.x - 7) * TILE, YARD.floor * TILE + 1, ATLAS, 'prop/waterglass').setOrigin(0.5, 1).setDepth(DEPTH.npc + 1);

const cerberus: Story = (game) => {
  // La llave más grande del Archivo, y detrás el caño que cuida.
  game.add.image(33.5 * TILE, YARD.floor * TILE + 1, ATLAS, 'prop/sluicegate').setOrigin(0.5, 1).setDepth(DEPTH.prop + 1);
  if (state.has('C11-cerberus-end')) return offDuty(game);
  audio.music('none');
  void onDuty(game);
};

/** En seco y después inundado. Quien ya le ganó en seco reintenta desde el agua. */
async function onDuty(game: GameScene): Promise<void> {
  const { deep, ui, player } = game;
  let at = 28 * TILE;
  let gates: readonly Gate[] | undefined;
  const burst = state.has('cerberus.dry');
  if (!burst) {
    const boss = addBoss(game, new Cerberus(game, at, YARD.floor * TILE, 0));
    boss.face(-1);
    gates = await bossFight(game, {
      boss, flag: 'cerberus.dry', subtitle: 'boss.cerberus.sub', intro: 'C11-cerberus', hint: 'hint.cerberus', xp: 0, music: 'cerberus', more: true, quiet: true,
      stays: (still) => {
        at = still.x;
        still.destroy();
      },
    });
  }
  const second = addBoss(game, new Cerberus(game, at, YARD.floor * TILE, 1));
  second.loop('hound/crouch');
  if (!burst) {
    player.frozen = true;
    game.fx.shake(6, 900);
    audio.sfx('quake');
    await game.wait(500);
    // Se parte el caño. El agua sube desde el suelo hasta el techo.
    for (let i = 0; i < 5; i++) game.fx.boom(33.5 * TILE, (YARD.floor - 1 - i) * TILE, 0.8);
    audio.sfx('splash');
    if (deep) {
      deep.surface = YARD.floor * TILE;
      await Promise.all([glide(game, deep, { surface: 1.5 * TILE }, 3200), ui.talk('C11-cerberus-two')]);
    }
  }
  if (deep) deep.surface = -1e6;
  await bossFight(game, { boss: second, flag: 'cerberus.dead', subtitle: 'boss.cerberus.two', hint: 'hint.cerberus2', xp: BOSS_XP.major, ...(gates && { gates }), music: 'cerberus', after: 'none', quiet: true });
  await shiftOver(game);
}

/** El agua baja. Alguien le sirve el último vaso. */
async function shiftOver(game: GameScene): Promise<void> {
  const { deep, ui, player } = game;
  if (deep) deep.surface = 1e6;
  stage(game, 14, 1);
  dog(game, 'sit', true);
  const drip = game.time.addEvent({ delay: 1700, loop: true, callback: () => audio.sfx('drip') });
  await reveal(game);
  await game.wait(700);
  await ui.talk('C11-cerberus-end');
  await ui.closeCurtain('fade');
  drip.remove();
  game.children.list.filter((item) => 'frame' in item && (item as Phaser.GameObjects.Image).frame.name.startsWith('hound/')).forEach((item) => item.destroy());
  offDuty(game);
  player.body.reset(17.4 * TILE, YARD.floor * TILE);
  player.pose('rook/kneel');
  await reveal(game);
  await game.wait(1900);
  state.set('C11-cerberus-end');
  ui.letterbox(false);
  await teach(game, 'spiral');
  state.save({ room: 're_cerberus', spawn: 'left' });
  release(game);
  audio.music('supply');
  ui.hint('hint.spiral', 7000);
}

export const ascentStories: Record<string, Story> = { as_gate: doors, as_seats: seats, as_clock: clock, as_diver: diver, re_square: square, re_cerberus: cerberus };
