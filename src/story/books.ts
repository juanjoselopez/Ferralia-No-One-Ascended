/** Los Libros, capítulo 10: ocho brazos que anotan lo que otros cuentan, cuatro cartas y alguien que nunca bajó. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { RETURNED } from '../data/seizures';
import { Aire } from '../entities/bosses/aire';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { stage } from './headcount';
import type { Story } from './index';
import { addKeeper, KEEPERS, powerShelf, tellName, visitKeeper } from './keepsakes';
import { release } from './stands';
import { talkOnce } from './undercity';

const FLOOR = 19;

/** Papeles que no terminan de caer. */
const sheets = (game: GameScene): void => game.fx.motes(0xf0e8d4, false, 6);

const desks: Story = (game) => {
  sheets(game);
  talkOnce(game, 8, 'C10-desks');
};

// --------------------------------------------------------------- Tinta

const DESK = 41;

const office: Story = (game) => {
  sheets(game);
  const scribe = game.add.sprite(DESK * TILE, FLOOR * TILE + 1, ATLAS, 'tinta/idle/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).play('tinta/write');
  game.add.image(DESK * TILE, FLOOR * TILE + 1, ATLAS, 'prop/deskfront').setOrigin(0.5, 1).setDepth(DEPTH.npc + 1);
  const letters = game.add.image((DESK - 2.4) * TILE, FLOOR * TILE - 34, ATLAS, `prop/fourletters/${state.has('C10-letters-end') ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.npc + 2);
  powerShelf(game, 64, FLOOR, 'C10-shelf-3', RETURNED.three);
  if (state.has('C10-letters-end')) return;
  letters.setVisible(false);
  game.when(30, () => void (async () => {
    const { player, ui } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(34.6 * TILE);
    player.face(1);
    await game.wait(500);
    await ui.talk('C10-tinta');
    scribe.play('tinta/idle');
    await game.wait(700);
    audio.sfx('paper');
    await ui.talk('C10-tinta-orphans');
    scribe.play('tinta/write');
    await game.wait(700);
    letters.setVisible(true).setScale(0.4);
    game.tweens.add({ targets: letters, scale: 1, duration: 240, ease: 'Back.out' });
    audio.sfx('paper');
    await ui.talk('C10-letters');
    for (const n of [1, 2, 3, 4]) {
      await game.wait(260);
      await ui.talk(`C10-letter-${n}`);
      audio.sfx('step');
    }
    // Las sella con la cera de siempre.
    letters.setFrame('prop/fourletters/1');
    for (let i = 0; i < 4; i++) {
      audio.sfx('stamp');
      await game.wait(230);
    }
    await ui.talk('C10-letters-end');
    state.set('C10-letters-end');
    state.healFully();
    state.save({ room: 'bk_tinta', spawn: 'beacon' });
    release(game);
  })());
};

// ---------------------------------------------------------------- Aire

const loft: Story = (game) => {
  sheets(game);
  if (state.has('C10-air-end')) return visitKeeper(game, 'aire', 24, FLOOR);
  if (state.has('air.dead')) return void thirdSeal(game);
  void (async () => {
    const boss = addBoss(game, new Aire(game, 20 * TILE, 6.4 * TILE));
    boss.onDown = () => {
      if (game.once('C10-air-down')) void game.ui.bark('C10-air-down');
    };
    boss.onHalf = () => void (async () => {
      if (!game.once('C10-air-half')) return boss.resume();
      await game.talk('C10-air-half');
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'air.dead', subtitle: 'boss.air.sub', intro: 'C10-air', hint: 'hint.aire', xp: BOSS_XP.minor, music: 'mask', quiet: true, after: 'none' });
    await thirdSeal(game);
  })();
};

/** Desde arriba no se veía que había gente. */
async function thirdSeal(game: GameScene): Promise<void> {
  const { ui } = game;
  await ui.closeCurtain('fade');
  stage(game, 18.6, 1);
  const keeper = addKeeper(game, 'aire', 23, FLOOR);
  await game.wait(700);
  ui.openCurtain('fade');
  await game.wait(1100);
  await ui.talk('C10-air-end');
  await game.wait(400);
  if (state.done(KEEPERS.aire.item)) await tellName(game, 'aire', keeper);
  state.set('C10-air-end');
  state.healFully();
  state.save({ room: 'bk_aire', spawn: 'right' });
  audio.music('books');
  release(game);
}

export const bookStories: Record<string, Story> = { bk_desks: desks, bk_stairs: sheets, bk_ink: sheets, bk_tinta: office, bk_vault: sheets, bk_aire: loft };
