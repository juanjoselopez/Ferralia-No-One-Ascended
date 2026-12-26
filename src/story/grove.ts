/** Sucesos del Bosque con Nombres: la orilla, la cabaña de Elia, su árbol y la Raíz Madre. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { RootMother } from '../entities/bosses/rootmother';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';

/** Hojas que caen. */
const leaves = (game: GameScene): void => game.fx.motes(0xb8e070, false, 7);

const edge: Story = (game) => {
  leaves(game);
  talkOnce(game, 37, 'C4-hook');
  if (state.has('C4-edge')) return;
  state.save({ room: 'b_edge', spawn: 'left' });
  game.when(8, () => void (async () => {
    const { player, miri, ui } = game;
    player.frozen = true;
    if (miri) await miri.runTo(player.x + 30);
    ui.letterbox(true);
    audio.music('none');
    await game.wait(1100);
    audio.music('woods');
    await ui.talk('C4-edge');
    state.set('C4-edge');
    await ui.titleCard('chapter.4', 'chapter.4b.sub', 3);
    state.keep();
    ui.letterbox(false);
    player.frozen = false;
  })());
};

const plain: Story = (game) => leaves(game);

const names: Story = (game) => {
  leaves(game);
  talkOnce(game, 24, 'C4-names');
};

const spores: Story = (game) => {
  leaves(game);
  talkOnce(game, 10, 'C4-spores');
};

const cabin: Story = (game) => leaves(game);

/** Adentro: la llave, las marcas en el marco y el sobre de Barnaby. */
const inside: Story = (game) => {
  game.fx.motes(0xffe8b0, false, 4);
  if (state.has('C4-cabin')) return;
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  void (async () => {
    const miri = game.miri ?? game.addMiri(11, 19);
    miri.mode = 'stay';
    // Rook se aparta: el marco de la puerta es de ella.
    await player.walkTo(12.4 * TILE);
    player.face(-1);
    ui.letterbox(true);
    await miri.runTo(9.8 * TILE);
    await game.wait(500);
    miri.face(-1);
    await ui.talk('C4-cabin');
    state.set('C4-cabin');
    // Miri lee junto a la ventana.
    await miri.runTo(24 * TILE);
    player.frozen = true;
    await game.wait(500);
    await ui.talk('C4-envelope');
    state.set('C4-envelope');
    state.keep();
    ui.letterbox(false);
    miri.mode = 'follow';
    game.locked = false;
    player.frozen = false;
  })();
};

/** Donde terminan las cintas. La escena respira: hay pausas sin texto. */
const grave: Story = (game) => {
  leaves(game);
  if (state.has('C4-grave')) {
    if (!state.has('roots.dead')) game.things.npcs.get('miri')?.play('miri/scared');
    return;
  }
  game.when(24, () => void (async () => {
    const { player, miri, ui } = game;
    player.frozen = true;
    game.locked = true;
    audio.music('none');
    ui.letterbox(true);
    await game.wait(1400);
    if (miri) await miri.runTo(31 * TILE);
    miri?.face(1);
    miri?.anims.play('miri/scared', true);
    await game.wait(1200);
    await player.walkTo(28.6 * TILE);
    player.face(1);
    player.pose('rook/kneel');
    // Solo silencio: es un pedido del autor.
    await game.wait(4600);
    await ui.talk('C4-grave');
    player.frozen = true;
    audio.sfx('roar');
    game.fx.shake(6, 900);
    await game.wait(900);
    state.set('C4-grave');
    state.healFully();
    state.save({ room: 'b_cabin', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'b_cabin', spawn: 'right', by: 'left' });
  })());
};

const roots: Story = (game) => {
  game.fx.motes(0xb8fff0, false, 6);
  talkOnce(game, 16, 'C4-roots');
};

const heart: Story = (game) => {
  game.fx.motes(0xb8fff0, false, 6);
  const calm = () => game.add.sprite(20 * TILE, 19 * TILE + 2, ATLAS, 'rootmother/calm/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).play({ key: 'rootmother/calm', frameRate: 0.4 });
  if (state.has('roots.dead')) {
    calm();
    game.things.add({ x: 20 * TILE, y: 19 * TILE, range: 44, label: 'ui.talk', run: () => game.talk('C4-mother-1') });
    return audio.music('chamber');
  }
  const boss = addBoss(game, new RootMother(game, 20 * TILE, 19 * TILE + 2));
  boss.onHalf = () => {
    if (game.once('C4-mother-half')) void game.talk('C4-mother-half');
  };
  void bossFight(game, { boss, flag: 'roots.dead', subtitle: 'boss.mother.sub', intro: 'C4-mother', hint: 'hint.mother', xp: BOSS_XP.minor, quiet: true, stays: (still) => still.destroy(), after: 'chamber' }).then(async () => {
    const mother = calm();
    const { player } = game;
    player.frozen = true;
    player.face(mother.x - player.x);
    await game.wait(900);
    await game.talk('C4-mother-end');
    await teach(game, 'wind');
    state.data.chip = 'wind';
    await game.talk('C4-eco-1');
    state.set('C4-eco-1');
    state.keep();
  });
};

export const groveStories: Record<string, Story> = { b_edge: edge, b_canopy: plain, b_hollow: plain, b_names: names, b_spores: spores, b_cabin: cabin, b_inside: inside, b_grave: grave, b_roots: roots, b_heart: heart };
