/** Las Galerías mudas y la Geoda: golpecitos en una tubería, un montón de piedras con miedo y quien escucha el suelo. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Grit } from '../entities/bosses/grit';
import { Heap } from '../entities/bosses/heap';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { grit as dust, lodger } from './cut';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';

const mouth: Story = (game) => {
  dust(game);
  talkOnce(game, 18, 'C6-05');
};

const props: Story = (game) => {
  dust(game);
  talkOnce(game, 40, 'C6-props');
};

const plain: Story = (game) => dust(game);

const old: Story = (game) => {
  dust(game, 3);
  talkOnce(game, 45, 'C6-old');
};

const nest: Story = (game) => {
  dust(game);
  if (state.has('heap.dead')) return audio.music('shaft');
  const bucket = game.add.image(6 * TILE, 19 * TILE + 1, ATLAS, 'prop/bucket').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  void (async () => {
    const boss = addBoss(game, new Heap(game, 28 * TILE, 19 * TILE));
    boss.onHalf = () => void (async () => {
      if (game.once('C6-heap-half')) await game.talk('C6-heap-half');
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'heap.beaten', subtitle: 'boss.heap.sub', intro: 'C6-heap', hint: 'hint.heap', xp: BOSS_XP.minor, quiet: true, after: 'shaft' });
    await gift(game, bucket);
  })();
};

/** Sin piedras y contra la pared: Rook baja la llave y le da un balde. */
async function gift(game: GameScene, bucket: Phaser.GameObjects.Image): Promise<void> {
  const { player } = game;
  player.frozen = true;
  game.locked = true;
  const shy = game.add.sprite(31 * TILE, 19 * TILE + 2, ATLAS, 'heap/bare/0').setOrigin(0.5, 1).setScale(0.9).setDepth(DEPTH.npc).setFlipX(true).play('heap/gather');
  await game.ui.closeCurtain('fade');
  player.body.reset(26 * TILE, 19 * TILE);
  player.face(1);
  player.pose('rook/kneel');
  bucket.setPosition(28.2 * TILE, 19 * TILE + 1).setDepth(DEPTH.npc + 1);
  game.ui.openCurtain('fade');
  await game.wait(1200);
  await game.talk('C6-heap-end');
  player.frozen = true;
  shy.destroy();
  bucket.destroy();
  const dressed = lodger(game, 31, 19);
  audio.sfx('clank');
  await game.wait(900);
  game.tweens.add({ targets: dressed, x: 42 * TILE, duration: 2600, ease: 'Sine.in' });
  await game.wait(1500);
  state.set('heap.dead');
  state.keep();
  player.pose('rook/idle');
  player.frozen = false;
  game.locked = false;
}

// ------------------------------------------------------------ la Geoda

const shine = (game: GameScene): void => game.fx.motes(0xb8fff6, false, 7);

const first: Story = (game) => {
  shine(game);
  talkOnce(game, 14, 'C6-06');
};

const SHARD_COLUMN = 48;

/** Una esquirla contesta la luz de Eco. */
const choir: Story = (game) => {
  shine(game);
  if (state.can('chime')) return;
  const shard = game.add.image(SHARD_COLUMN * TILE, 22 * TILE - 12, ATLAS, 'item/chime/0').setDepth(DEPTH.item);
  const glow = game.fx.glow(shard.x, shard.y, 0.8, true);
  game.tweens.add({ targets: shard, y: shard.y - 6, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  game.when(SHARD_COLUMN - 2, () => void (async () => {
    game.player.frozen = true;
    game.lamp.set(true);
    await game.wait(700);
    audio.sfx('chime4');
    await game.wait(500);
    await game.talk('C6-07');
    await teach(game, 'chime');
    state.set('C6-07');
    state.keep();
    [shard, glow].forEach((part) => part.destroy());
    game.ui.hint('hint.chime', 9000);
  })());
};

const dark: Story = (game) => {
  shine(game);
  talkOnce(game, 7, 'C6-dark');
};

const song: Story = (game) => {
  shine(game);
  talkOnce(game, 7, 'C6-song');
};

const clear: Story = (game) => shine(game);

const post: Story = (game) => {
  shine(game);
  if (state.has('grit.dead')) return audio.music('geode');
  void (async () => {
    const boss = addBoss(game, new Grit(game, 29 * TILE, 19 * TILE));
    boss.onHalf = () => void (async () => {
      if (game.once('C6-grit-half')) await game.talk('C6-grit-half');
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'grit.beaten', subtitle: 'boss.grit.sub', intro: 'C6-grit', hint: 'hint.grit', xp: BOSS_XP.minor, quiet: true, after: 'none' });
    const { player } = game;
    player.frozen = true;
    game.locked = true;
    const old = game.things.addPerson('grit', 12, 19, player.x < 12 * TILE);
    game.fx.puff(old.x, old.y - 14, 1.4);
    player.face(old.x - player.x);
    audio.music('song');
    await game.wait(900);
    await game.talk('C6-grit-end');
    state.set('C6-grit-end');
    await teach(game, 'seismic');
    state.set('grit.dead');
    state.healFully();
    state.save({ room: 'i_post', spawn: 'left' });
    game.travel({ room: 'i_post', spawn: 'left', by: 'fade' });
  })();
};

export const shaftStories: Record<string, Story> = {
  x_mouth: mouth, x_props: props, x_ribs: plain, x_drop: plain, x_low: plain, x_old: old, x_heap: nest,
  i_crack: first, i_choir: choir, i_dark: dark, i_echo: clear, i_song: song, i_well: clear, i_post: post,
};
