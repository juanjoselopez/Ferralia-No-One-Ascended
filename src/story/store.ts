/** El Depósito, capítulo 10: alguien con una bolsa encima, el trigo de dos años y la primera noche sin Rook. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { RETURNED } from '../data/seizures';
import { Grano } from '../entities/bosses/grano';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { stage } from './headcount';
import type { Story } from './index';
import { addKeeper, giveBack, KEEPERS, powerShelf, tellName, visitKeeper } from './keepsakes';
import { garlands } from './launch';
import { clear, release } from './stands';
import { teach } from './undercity';
import { unseen } from './welders';

const FLOOR = 19;

/** Polvo de cosas guardadas. */
const dust = (game: GameScene): void => game.fx.motes(0xd8c8a0, false, 6);

// ------------------------------------------------------- Artículo 4112

const ECO_AT = 47;

const shelf: Story = (game) => {
  dust(game);
  powerShelf(game, 22, FLOOR, 'C10-shelf-2', RETURNED.two, () => game.ui.talk('C10-shelf-2'));
  const saved = state.has('C10-eco');
  const image = game.add.image(ECO_AT * TILE, FLOOR * TILE + 1, ATLAS, `prop/ecoshelf/${saved ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
  if (saved) return;
  game.when(ECO_AT - 4, () => void (async () => {
    const { player, ui, fx } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo((ECO_AT - 2.6) * TILE);
    player.face(1);
    audio.music('none');
    // La bolsa se mueve sola, muy poco.
    const shiver = game.tweens.add({ targets: image, angle: { from: -0.7, to: 0.7 }, duration: 240, yoyo: true, repeat: -1 });
    await game.wait(700);
    await ui.talk('C10-eco');
    shiver.stop();
    image.setAngle(0);
    await player.walkTo((ECO_AT - 1.7) * TILE);
    player.pose('rook/hold');
    await game.wait(350);
    audio.sfx('zip');
    image.setFrame('prop/ecoshelf/1');
    giveBack(game, RETURNED.eco);
    game.wakeEco(image.x, image.y - 34);
    fx.glow(image.x, image.y - 34, 1.1);
    audio.sfx('eco');
    await game.wait(1100);
    await ui.talk('C10-eco-bag');
    await game.wait(500);
    await ui.talk('C10-eco-after');
    state.set('C10-eco');
    state.save({ room: 'st_shelf', spawn: 'beacon' });
    audio.music('store');
    release(game);
  })());
};

// --------------------------------------------------------------- Grano

const SACKS = [[14, 19], [26, 19], [9, 14], [31, 14]] as const;

const silo: Story = (game) => {
  if (state.has('C10-grain-end') && !state.has('C10-night')) return void game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  if (state.has('C10-grain-end')) return visitKeeper(game, 'grano', 23, FLOOR);
  if (state.has('grain.dead')) return void secondSeal(game);
  void (async () => {
    const boss = addBoss(game, new Grano(game, 28 * TILE, FLOOR * TILE, SACKS));
    boss.onHalf = () => void (async () => {
      if (!game.once('C10-grain-half')) return boss.resume();
      await game.talk('C10-grain-half');
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'grain.dead', subtitle: 'boss.grain.sub', intro: 'C10-grain', hint: 'hint.grano', xp: BOSS_XP.minor, music: 'mask', quiet: true, after: 'none' });
    await secondSeal(game);
  })();
};

/** Si lo reparte se termina. Si no, se pudre. */
async function secondSeal(game: GameScene): Promise<void> {
  const { ui } = game;
  await ui.closeCurtain('fade');
  stage(game, 17.4, 1);
  const keeper = addKeeper(game, 'grano', 22.6, FLOOR);
  await game.wait(700);
  ui.openCurtain('fade');
  await game.wait(1100);
  await ui.talk('C10-grain-end');
  await game.wait(400);
  if (state.done(KEEPERS.grano.item)) await tellName(game, 'grano', keeper);
  ui.letterbox(false);
  await teach(game, 'swap');
  state.set('C10-grain-end');
  state.healFully();
  state.save({ room: 'st_grano', spawn: 'right' });
  await ui.interlude('room.lantern', 'time.nightone');
  game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
}

// ------------------------------------------------ la noche uno, sin Rook

/** Miri le habla a una radio y no sabe cómo se empieza. Devuelve true si la escena ocurre ahora. */
export function nightOne(game: GameScene): boolean {
  if (!state.has('C10-grain-end') || state.has('C10-night')) return false;
  unseen(game);
  game.eco?.destroy();
  delete game.eco;
  clear(game, 'miri', 'barnaby', 'pip', 'lia');
  audio.music('none');
  garlands(game);
  const { things, ui, cameras: { main } } = game;
  main.setScroll(45 * TILE - main.width / 2, 8);
  const miri = things.addPerson('miri', 42.8, FLOOR);
  const barnaby = things.addPerson('barnaby', 49.6, FLOOR, true).play('barnaby/sit');
  const { width, height } = main;
  game.add.rectangle(0, 0, width, height, 0x0a0c20, 0.42).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.front + 1);
  game.fx.glow(45 * TILE, 17 * TILE, 1.2).setDepth(DEPTH.front + 2);
  servedPlate(game);
  void game.wait(2600).then(async () => {
    await ui.talk('C10-night');
    await game.wait(500);
    for (let i = 0; i < 2; i++) {
      miri.play('miri/lever');
      audio.sfx('knock');
      await game.wait(420);
      miri.play('miri/idle');
      await game.wait(260);
    }
    audio.sfx('spark');
    barnaby.play('barnaby/idle');
    await game.wait(900);
    await ui.talk('C10-night-radio');
    await game.wait(1500);
    state.set('C10-night');
    state.keep();
    await ui.titleCard('chapter.10', 'chapter.10b.sub', 3);
    ui.letterbox(false);
    game.travel({ room: 'st_grano', spawn: 'right', by: 'fade' });
  });
  return true;
}

/** Un plato servido, tapado con otro plato. */
function servedPlate(game: GameScene): void {
  const [x, y] = [47 * TILE, FLOOR * TILE];
  const g = game.add.graphics().setDepth(DEPTH.prop + 6);
  g.fillStyle(0x1a1428).fillRect(x - 17, y - 15, 34, 4).fillRect(x - 14, y - 11, 3, 11).fillRect(x + 11, y - 11, 3, 11);
  g.fillStyle(0x8a6248).fillRect(x - 16, y - 14, 32, 2).fillRect(x - 13, y - 11, 1, 10).fillRect(x + 12, y - 11, 1, 10);
  g.fillStyle(0x1a1428).fillEllipse(x, y - 17, 22, 6).fillEllipse(x, y - 21, 18, 8).fillStyle(0xe8dcc0).fillEllipse(x, y - 17, 20, 4).fillStyle(0xb8c8c8).fillEllipse(x, y - 21, 16, 6).fillStyle(0xf0f4f0).fillRect(x - 5, y - 24, 4, 1);
}

const plain: Story = (game) => dust(game);

export const storeStories: Record<string, Story> = { st_gate: plain, st_doors: plain, st_beds: plain, st_shelf: shelf, st_silo: plain, st_weigh: plain, st_grano: silo };
