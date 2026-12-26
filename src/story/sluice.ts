/** Sucesos de las Compuertas: la letra de Elia, Gully y el camino a la cima. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Gully } from '../entities/bosses/gully';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { reveal } from './endings';
import { bubbles } from './gallery';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';
import { LEAKS, leaksOpen } from './waterworks';

const spray = (game: GameScene): void => game.fx.motes(0xd8f0f4, false, 6);

const falls: Story = (game) => {
  spray(game);
  talkOnce(game, 16, 'C3-falls');
};

/** Miri reconoce la letra de su madre y llama a Barnaby. */
const marks: Story = (game) => {
  bubbles(game);
  if (state.has('C3-marks')) return;
  const miri = game.things.addPerson('miri', 37, 19);
  game.when(33, () => {
    void (async () => {
      const { player, ui } = game;
      player.frozen = true;
      player.face(1);
      ui.letterbox(true);
      // La música sigue preocupada: no es un momento alegre.
      await game.wait(500);
      await ui.talk('C3-marks');
      state.set('C3-marks');
      state.keep();
      ui.letterbox(false);
      player.frozen = false;
      miri.setFlipX(false);
    })();
  });
};

const basin: Story = (game) => {
  spray(game);
  const basins = game.water?.basins;
  if (state.has('gully.dead') || !basins) return audio.music('sluice');
  const boss = addBoss(game, new Gully(game, 34.5 * TILE, 19 * TILE, basins));
  // Quien abrió sus cuatro fugas ya le demostró de qué lado está.
  const spared = leaksOpen() >= LEAKS;
  boss.onHalf = () => {
    if (!spared) return;
    state.set('gully.spared');
    void game.wait(300).then(() => game.talk('C3-gully-leaks')).then(() => boss.yield());
  };
  void run();

  async function run(): Promise<void> {
    if (state.has('gully.beaten')) boss.destroy();
    else await bossFight(game, { boss, flag: 'gully.beaten', subtitle: 'boss.gully.sub', intro: 'C3-gully-2', hint: 'hint.gully', xp: BOSS_XP.major, quiet: true, after: 'sluice' });
    const { player } = game;
    game.locked = true;
    // El agua solo se mueve mientras Rook puede moverse: primero vuelve a su nivel.
    await game.until(() => !(basins ?? []).some(({ moving }) => moving));
    const side = player.x < 20 * TILE ? 6.5 : 33.5;
    player.frozen = true;
    // La conversación siempre ocurre en una orilla, no a media agua.
    player.body.reset((side + (side < 20 ? -2.5 : 2.5)) * TILE, 19 * TILE);
    const gully = game.things.addPerson('gully', side, 19, side > 20 ? false : true);
    player.face(gully.x - player.x);
    await reveal(game);
    await game.talk('C3-gully-end');
    await teach(game, 'roll');
    state.set('gully.dead');
    state.keep();
    // Se va rodando, por donde vino.
    const out = side < 20 ? -3 : 43;
    gully.setDepth(DEPTH.tiles - 1).play('gully/roll').setFlipX(side < 20);
    game.tweens.add({ targets: gully, x: out * TILE, duration: 1500, ease: 'Quad.in', onComplete: () => gully.destroy() });
    game.locked = false;
    game.ui.hint('hint.roll', 8000);
  }
};

const ducts: Story = (game) => {
  spray(game);
  if (state.has('C3-10-end')) return;
  game.things.addNpc({ id: 'gully', x: 80, y: 22, talk: 'C3-gully-3', faceLeft: true });
};

export const sluiceStories: Record<string, Story> = { c_falls: falls, c_marks: marks, c_wheels: spray, c_locks: bubbles, c_cold: spray, c_basin: basin, c_ducts: ducts, h_stair: spray };
