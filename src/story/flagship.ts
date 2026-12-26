/** La Capitana: por detrás de la fiesta, una cubierta que primero está quieta, después baja y después flota. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { HarrowDeck } from '../entities/bosses/harrow';
import { HarrowRamp } from '../entities/bosses/harrowRamp';
import { HarrowSea } from '../entities/bosses/harrowSea';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { dropGate } from './devices';
import { stage, walk } from './headcount';
import type { Story } from './index';
import { release } from './stands';
import { teach } from './undercity';

const FLOOR = 19;

/** Del lado que no se ve desde la tribuna. */
const ramp: Story = (game) => {
  if (state.has('C9-ramp')) return;
  stage(game, 9.6, 1, 36);
  const { things, ui } = game;
  const miri = things.addPerson('miri', 7, 36);
  void game.wait(1500).then(async () => {
    await ui.talk('C9-ramp');
    // Miri baja por la escotilla, hacia las válvulas.
    await walk(game, miri, 'miri', 3.4, 1100);
    game.tweens.add({ targets: miri, alpha: 0, y: miri.y + 14, duration: 420, onComplete: () => miri.destroy() });
    audio.sfx('door');
    await game.wait(600);
    state.set('C9-ramp');
    state.healFully();
    state.save({ room: 'al_ramp', spawn: 'beacon' });
    release(game);
  });
};

// ------------------------------------------------------ Almirante Harrow

/** La tribuna se ve atrás; de cerca se oye. Todo lo que sigue pasa mientras cantan. */
const deck: Story = (game) => {
  if (state.has('harrow.2')) return afloat(game);
  void (async () => {
    let gates: Awaited<ReturnType<typeof bossFight>> | undefined;
    if (!state.has('harrow.1')) {
      const boss = addBoss(game, new HarrowDeck(game, 28 * TILE, FLOOR * TILE));
      boss.onBackfire = () => {
        if (game.once('C9-harrow-fire')) void game.ui.bark('C9-harrow-fire');
      };
      gates = await bossFight(game, { boss, flag: 'harrow.1', subtitle: 'boss.harrow.sub', intro: 'C9-harrow', hint: 'hint.harrow', xp: 0, music: 'boss', quiet: true, more: true, after: 'none' });
    }
    await launch(game, gates ?? [0, 39].map((column) => dropGate(game, column, FLOOR)));
  })();
};

/** Los puntales caen de a uno. El barco empieza a bajar. */
async function launch(game: GameScene, gates: readonly ReturnType<typeof dropGate>[]): Promise<void> {
  const { player, fx } = game;
  player.frozen = true;
  game.locked = true;
  for (let i = 0; i < 4; i++) {
    audio.sfx('crack');
    fx.shake(4 + i, 180);
    await game.wait(300);
  }
  const boss = addBoss(game, new HarrowRamp(game, 6.5 * TILE, FLOOR * TILE));
  boss.face(1);
  await bossFight(game, { boss, flag: 'harrow.2', subtitle: 'boss.harrow.two', intro: 'C9-harrow-two', hint: 'hint.harrow2', xp: 0, music: 'boss', quiet: true, more: true, gates, after: 'none' });
  // Toca el agua.
  player.frozen = true;
  audio.sfx('quake');
  audio.sfx('splash');
  fx.shake(14, 900);
  await game.wait(500);
  afloat(game);
}

function afloat(game: GameScene): void {
  state.healFully();
  state.save({ room: 'al_sea', spawn: 'left' });
  game.travel({ room: 'al_sea', spawn: 'left', by: 'fade' });
}

const sea: Story = (game) => {
  if (state.has('harrow.dead')) return void hisShip(game);
  void (async () => {
    const boss = addBoss(game, new HarrowSea(game, 33.5 * TILE, FLOOR * TILE));
    boss.face(-1);
    await bossFight(game, { boss, flag: 'harrow.dead', subtitle: 'boss.harrow.three', intro: 'C9-harrow-three', hint: 'hint.harrow3', xp: BOSS_XP.major, music: 'boss', quiet: true, gates: [], after: 'none' });
    await hisShip(game);
  })();
};

/** Harrow, sin gorra. Abajo hay cuatro válvulas, y una se traba. */
async function hisShip(game: GameScene): Promise<void> {
  const { ui, player, fx } = game;
  await ui.closeCurtain('fade');
  stage(game, 25.4, 1);
  const harrow = game.add.sprite(30.6 * TILE, FLOOR * TILE + 1, ATLAS, 'harrow/fallen/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).setFlipX(true);
  await game.wait(700);
  ui.openCurtain('fade');
  await game.wait(1200);
  await ui.talk('C9-harrow-end');
  const medal = game.add.image(harrow.x - 30, FLOOR * TILE - 40, ATLAS, 'item/medal/0').setDepth(DEPTH.npc + 1);
  audio.sfx('glint');
  await game.wait(900);
  game.tweens.add({ targets: medal, y: FLOOR * TILE - 11, duration: 500, ease: 'Bounce.out' });
  await game.wait(900);
  state.collect('item.medal', 'item');
  await ui.talk('C9-harrow-medal');
  ui.letterbox(false);
  await teach(game, 'rail');
  player.frozen = true;
  // Se da vuelta una vez, saluda y baja.
  harrow.play('harrow/walk').setFlipX(false);
  game.tweens.add({ targets: harrow, x: 37 * TILE, duration: 1900 });
  await game.wait(1900);
  harrow.play('harrow/salute').setFlipX(true);
  await game.wait(1100);
  game.tweens.add({ targets: harrow, y: harrow.y + 60, alpha: 0, duration: 900 });
  await game.wait(1300);
  // Cuatro golpes desde abajo: tres válvulas y la que se traba.
  for (let i = 0; i < 4; i++) {
    audio.sfx('clank');
    fx.shake(3 + i, 260);
    await game.wait(i === 2 ? 1300 : 620);
  }
  audio.sfx('splash');
  audio.sfx('creak');
  fx.shake(8, 1800);
  await game.wait(1500);
  state.healFully();
  state.save({ room: 'gr_stand', spawn: 'beacon' });
  await ui.interlude('room.gr_stand', 'time.later');
  game.travel({ room: 'gr_stand', spawn: 'beacon', by: 'fade' });
}

export const flagshipStories: Record<string, Story> = { al_ramp: ramp, al_deck: deck, al_sea: sea };
