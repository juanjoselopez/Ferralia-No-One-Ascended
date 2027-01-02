/** Los Cuatro cascos: el mismo barco cuatro veces, la misma mentira cuatro veces, y cuatro personas que llegan a buscarla. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { CABIN_GATE, HULL_SWITCH } from '../data/rooms/hulls';
import { BOSS_XP } from '../data/skills';
import { Buyers } from '../entities/bosses/buyers';
import { rush } from '../rush/run';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { addShutter, addSwitch } from './devices';
import { stage } from './headcount';
import type { Story } from './index';
import { dropIn } from './passing';
import { release } from './stands';
import { walk } from './walking';

const GROUND = 22;
const FLOOR = 19;
/** El último barco: ahí es Miri quien apaga el grabador. */
const LAST = 4;

/** Un casco: la manija de arriba abre el camarote de abajo, y el grabador arranca solo. */
const ship = (n: number): Story => (game) => {
  const [flag, talk] = [`hull.${n}`, `C9-rec-${n}`];
  const cabin = addShutter(game, ...CABIN_GATE);
  if (state.has(flag)) cabin.set(true, true);
  else addSwitch(game, HULL_SWITCH.x * TILE, HULL_SWITCH.y * TILE, () => {
    state.set(flag);
    state.keep();
    cabin.set(true);
  });
  if (state.has(talk)) return;
  game.when(65, () => void (async () => {
    const { player, miri, ui } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(67.4 * TILE);
    if (miri && !(Math.abs(miri.x - player.x) < 60)) await miri.leapTo(65.4 * TILE, GROUND * TILE);
    else await miri?.runTo(65.4 * TILE);
    player.face(1);
    miri?.face(1);
    const recorder = game.children.list.find((child): child is Phaser.GameObjects.Image => (child as Phaser.GameObjects.Image).frame?.name === 'prop/recorder/0');
    audio.sfx('clank');
    recorder?.setFrame('prop/recorder/1');
    await game.wait(500);
    await ui.talk(talk);
    audio.sfx(n === LAST ? 'grip' : 'clank');
    recorder?.setFrame('prop/recorder/0');
    state.set(talk);
    state.keep();
    release(game);
  })());
};

// ------------------------------------------------- los cuatro compradores

const SIDES = { ostrich: 3.4, toucan: 9, gorilla: 31, crab: 36.6 } as const;

const deck: Story = (game) => {
  if (state.has('C9-buyers-end')) return audio.music('hull4');
  if (state.has('buyers.dead')) return void sameKeys(game, undefined);
  const { player } = game;
  // En el boss rush la pelea empieza ya: Rook está en medio de los cuatro.
  if (rush.on) player.body.reset(20 * TILE, FLOOR * TILE);
  void game.until(() => player.x > 17 * TILE && player.grounded && !player.frozen).then(async () => {
    const boss = addBoss(game, new Buyers(game, FLOOR * TILE, SIDES));
    // Bajan del puente de un salto, uno detrás de otro. Nadie quiere ser el último.
    boss.buyers.forEach((buyer, i) => void dropIn(game, buyer, i * 170));
    boss.onQuarrel = () => {
      if (game.once('C9-buyers-quarrel')) void game.ui.bark('C9-buyers-quarrel');
    };
    await bossFight(game, { boss, flag: 'buyers.dead', subtitle: 'boss.buyers.sub', intro: 'C9-buyers', hint: 'hint.buyers', xp: BOSS_XP.minor, quiet: true, after: 'none' });
    await sameKeys(game, boss.buyers);
  });
};

/** Los cuatro en el suelo, con cuatro llaves iguales. La verdad los asusta más. */
async function sameKeys(game: GameScene, fallen: Buyers['buyers'] | undefined): Promise<void> {
  const { ui, things } = game;
  await ui.closeCurtain('fade');
  fallen?.forEach((buyer) => buyer.destroy());
  stage(game, 20, 1);
  const spots = { ostrich: 10.6, toucan: 15.4, gorilla: 27, crab: 32.4 } as const;
  const four = (Object.keys(spots) as (keyof typeof spots)[]).map((id) => ({ id, sprite: game.add.sprite(spots[id] * TILE, FLOOR * TILE, ATLAS, `${id}/hurt/0`).setDepth(DEPTH.npc) }));
  for (const { sprite } of four) {
    // El pie de cada uno está a distinta altura en su cuadro.
    sprite.setOrigin(0.5, 1).setY(FLOOR * TILE + (sprite.height - sprite.frame.y - sprite.frame.height > 0 ? 3 : 1)).setFlipX(sprite.x > 20 * TILE);
  }
  await game.wait(700);
  ui.openCurtain('fade');
  await game.wait(1200);
  await ui.talk('C9-buyers-end');
  // Corren cada uno para su lado, sin mirarse.
  four.forEach(({ id, sprite }, i) => {
    const left = i < 2;
    sprite.play(`${id}/walk`).setFlipX(left);
    game.tweens.add({ targets: sprite, x: (left ? -5 : 45) * TILE, duration: 2300 + i * 180, ease: 'Sine.in', onComplete: () => sprite.destroy() });
  });
  audio.sfx('step');
  await game.wait(2300);
  const miri = things.addPerson('miri', 1, FLOOR);
  await walk(game, miri, 'miri', 17.4, 2600);
  game.player.face(-1);
  await game.wait(400);
  await ui.talk('C9-buyers-fear');
  state.set('C9-buyers-end');
  state.healFully();
  state.save({ room: 'cu_deck', spawn: 'left' });
  audio.music('hull4');
  release(game);
}

export const hullStories: Record<string, Story> = { cu_1: ship(1), cu_2: ship(2), cu_3: ship(3), cu_4: ship(4), cu_deck: deck };
