/** La Capitana: por detrás de la fiesta, una cubierta que primero está quieta, después baja y después flota. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { HarrowDeck } from '../entities/bosses/harrow';
import { HarrowRamp } from '../entities/bosses/harrowRamp';
import { HarrowSea } from '../entities/bosses/harrowSea';
import type { GameScene, Passage } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { dropGate } from './devices';
import type { Still } from './endings';
import { stage } from './headcount';
import type { Story } from './index';
import { goDown } from './passing';
import { release } from './stands';
import { teach } from './undercity';
import { walk } from './walking';

const FLOOR = 19;
/** La parte alta de la cubierta cuando el barco baja. */
const HOME = 6.5;
/** El barco resbala por la grada: a qué velocidad pasa la costa, y cuánto sube al bajar la cubierta. */
const SLIP = { speed: 14, climb: 34, rampMs: 2600, rush: 190, rushMs: 1500 } as const;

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
    await goDown(game, miri);
    miri.destroy();
    await game.wait(300);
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
    let fallen: Still | undefined;
    if (!state.has('harrow.1')) {
      const boss = addBoss(game, new HarrowDeck(game, 28 * TILE, FLOOR * TILE));
      boss.onBackfire = () => {
        if (game.once('C9-harrow-fire')) void game.ui.bark('C9-harrow-fire');
      };
      boss.onBroadside = () => {
        if (game.once('C9-harrow-broadside')) void game.ui.bark('C9-harrow-broadside');
      };
      gates = await bossFight(game, { boss, flag: 'harrow.1', subtitle: 'boss.harrow.sub', intro: 'C9-harrow', hint: 'hint.harrow', xp: 0, music: 'boss', quiet: true, more: true, stays: (still) => (fallen = still), after: 'none' });
    }
    await launch(game, gates ?? [0, 39].map((column) => dropGate(game, column, FLOOR)), fallen);
  })();
};

/** Se levanta y sube a la parte alta. Es su barco. */
async function getsUp(game: GameScene, fallen: Still): Promise<void> {
  const home = HOME * TILE;
  const harrow = game.add.sprite(fallen.x, fallen.y, ATLAS, 'harrow/idle/0').setOrigin(fallen.originX, fallen.originY).setDepth(fallen.depth).setFlipX(true);
  fallen.destroy();
  await game.wait(420);
  harrow.play('harrow/walk');
  await new Promise<void>((resolve) => {
    game.tweens.add({ targets: harrow, x: home, duration: Math.abs(harrow.x - home) * 5.4, onComplete: () => resolve() });
  });
  harrow.destroy();
}

/** Los puntales caen de a uno. El barco empieza a bajar. */
async function launch(game: GameScene, gates: readonly ReturnType<typeof dropGate>[], fallen?: Still): Promise<void> {
  const { player, fx } = game;
  player.frozen = true;
  game.locked = true;
  for (let i = 0; i < 4; i++) {
    audio.sfx('crack');
    fx.shake(4 + i, 180);
    await game.wait(300);
  }
  // Primero se mueve el astillero, apenas: tarda un momento en notarse que el que se mueve es el barco.
  audio.sfx('creak');
  game.room.backdrop.glide(SLIP.speed, SLIP.climb, SLIP.rampMs);
  if (fallen) await getsUp(game, fallen);
  else await game.wait(900);
  const boss = addBoss(game, new HarrowRamp(game, HOME * TILE, FLOOR * TILE));
  boss.face(1);
  await bossFight(game, { boss, flag: 'harrow.2', subtitle: 'boss.harrow.two', intro: 'C9-harrow-two', hint: 'hint.harrow2', xp: 0, music: 'boss', quiet: true, more: true, stays: () => undefined, gates, after: 'none' });
  // Se suelta del todo: la costa pasa corriendo, la proa toca el agua y la ola barre la cubierta.
  player.frozen = true;
  audio.sfx('creak');
  game.room.backdrop.glide(SLIP.rush, SLIP.climb, SLIP.rushMs);
  fx.shake(5, SLIP.rushMs);
  await game.wait(SLIP.rushMs);
  audio.sfx('quake');
  audio.sfx('splash');
  fx.shake(14, 900);
  afloat(game, 'wave');
}

/** Atrás de la ola queda la misma cubierta, bajo el mismo cielo. Lo que se fue es la tierra. */
function afloat(game: GameScene, by: Passage = 'fade'): void {
  state.healFully();
  state.save({ room: 'al_sea', spawn: 'left' });
  game.travel({ room: 'al_sea', spawn: 'left', by });
}

const sea: Story = (game) => {
  if (state.has('harrow.dead')) return void hisShip(game);
  void (async () => {
    const boss = addBoss(game, new HarrowSea(game, 33.5 * TILE, FLOOR * TILE));
    boss.face(-1);
    game.player.frozen = true;
    // Que termine de escurrir el agua.
    await game.wait(1100);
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
  game.tweens.add({ targets: harrow, x: 33.6 * TILE, duration: 1300 });
  await game.wait(1300);
  harrow.play('harrow/salute').setFlipX(true);
  await game.wait(1300);
  await goDown(game, harrow);
  await game.wait(500);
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
