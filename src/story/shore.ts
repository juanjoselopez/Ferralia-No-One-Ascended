/** El Varadero: la primera vez que se ve el mar, un barco que hace guardia solo y una bodega sin municiones. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Hulk } from '../entities/bosses/hulk';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { stage } from './headcount';
import type { Story } from './index';
import { forceMemory } from './station';

/** Espuma en el aire. */
export const spray = (game: GameScene): void => game.fx.motes(0xe8f4f4, true, 6);

/** La Draga, donde termina el río. */
function landed(game: GameScene): void {
  game.add.image(6.4 * TILE, 25.4 * TILE, ATLAS, 'dredge/idle/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 1);
}

const shore: Story = (game) => {
  spray(game);
  landed(game);
  if (state.has('C9-03')) return;
  stage(game, 9, 1, 24);
  const { player, ui, cameras: { main }, things } = game;
  const miri = things.addPerson('miri', 6.8, 24);
  audio.music('none');
  // Antes que nadie hable, se mira.
  main.stopFollow();
  void game.wait(1100).then(async () => {
    main.pan(58 * TILE, 13 * TILE, 5200, 'Sine.easeInOut');
    await game.wait(1400);
    audio.music('strand');
    await game.wait(5000);
    main.pan(16 * TILE, 15 * TILE, 1500, 'Sine.easeInOut');
    await game.wait(1700);
    await ui.talk('C9-03');
    // Un cañonazo lejano: la arena salta entre dos cascos.
    main.pan(40 * TILE, 15 * TILE, 900, 'Sine.easeInOut');
    await game.wait(700);
    audio.sfx('boom');
    game.fx.shake(5, 420);
    game.fx.boom(46 * TILE, 21 * TILE, 1.6);
    await game.wait(1100);
    main.pan(16 * TILE, 15 * TILE, 800, 'Sine.easeInOut');
    await game.wait(900);
    await ui.talk('C9-03-shot');
    state.set('C9-03');
    state.healFully();
    state.save({ room: 'va_shore', spawn: 'beacon' });
    ui.letterbox(false);
    miri.destroy();
    game.addMiri(6.8, 24);
    main.startFollow(player, true, 0.14, 0.16, 0, 34);
    game.locked = false;
    player.frozen = false;
  });
};

// ------------------------------------------------------- el Casco Vacío

/** Columna y fila de cada torreta: abajo a la derecha, arriba a la izquierda y en el medio. */
const GUNS = [[28.5, 19], [4.5, 9], [20, 5]] as const;

const hull: Story = (game) => {
  spray(game);
  if (state.has('hulk.dead')) {
    game.add.image(35.6 * TILE, 19 * TILE + 1, ATLAS, 'hulk/dead/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
    for (const [x, y] of GUNS) game.add.image(x * TILE, y * TILE + 1, ATLAS, 'prop/hulkgun/2').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
    return audio.music('strand');
  }
  void (async () => {
    const boss = addBoss(game, new Hulk(game, 35.6 * TILE, 19 * TILE, GUNS));
    boss.onLift = () => void (async () => {
      if (!game.once('C9-hulk-half')) return boss.resume();
      await game.talk('C9-hulk-half');
      game.ui.hint('hint.hulk2', 7000);
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'hulk.dead', subtitle: 'boss.hulk.sub', intro: 'C9-hulk', hint: 'hint.hulk', xp: BOSS_XP.minor, quiet: true, stays: (still) => still.destroy(), after: 'none' });
    // Eco recibe la guardia. El barco puede descansar.
    const dead = game.add.image(35.6 * TILE, 19 * TILE + 1, ATLAS, 'hulk/dead/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
    dead.setTint(0xffe0c0);
    for (const [x, y] of GUNS) game.add.image(x * TILE, y * TILE + 1, ATLAS, 'prop/hulkgun/2').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
    game.ui.letterbox(true);
    await game.wait(900);
    await game.talk('C9-hulk-end');
    dead.clearTint();
    audio.sfx('lampOff');
    game.ui.letterbox(false);
    audio.music('strand');
  })();
};

/** Trescientas literas. La grabación se escucha al pasar, aunque nadie la busque. */
const bunks: Story = (game) => forceMemory(game, 29, 'C9-memory');

export const shoreStories: Record<string, Story> = { va_shore: shore, va_ribs: spray, va_wreck: spray, va_hull: hull, va_bunks: bunks };
