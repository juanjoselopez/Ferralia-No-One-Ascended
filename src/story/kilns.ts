/** Sucesos de los Secaderos: el humo, la hoja de Nudo Viejo y el regreso de Inés. */
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Ines } from '../entities/bosses/ines';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { reveal } from './endings';
import type { Story } from './index';
import { sawdust } from './stumps';
import { talkOnce } from './undercity';

const cinders = (game: GameScene): void => game.fx.motes(0xffa060, true, 7);

const mouth: Story = (game) => {
  cinders(game);
  talkOnce(game, 12, 'C4-kiln');
};

const ovens: Story = (game) => {
  cinders(game);
  talkOnce(game, 26, 'C4-soot');
};

const plain: Story = (game) => cinders(game);

const ash: Story = (game) => {
  cinders(game);
  talkOnce(game, 36, 'C4-list');
};

const roof: Story = (game) => {
  sawdust(game);
  if (state.has('ines2.dead')) return audio.music('stumps');
  const boss = addBoss(game, new Ines(game, 29 * TILE, 19 * TILE, true));
  void bossFight(game, { boss, flag: 'ines2.dead', subtitle: 'boss.ines2.sub', intro: 'C4-ines', hint: 'hint.ines2', xp: BOSS_XP.major, quiet: true, after: 'stumps' }).then(async () => {
    const { player } = game;
    const at = player.x > 20 * TILE ? player.x / TILE - 3.4 : player.x / TILE + 3.4;
    const ines = game.things.addPerson('ines', at, 19, at * TILE > player.x);
    ines.play('ines/tired');
    player.face(ines.x - player.x);
    audio.music('none');
    await reveal(game);
    await game.talk('C4-ines-end');
    player.frozen = true;
    // Se va caminando. No corre.
    ines.setFlipX(false).play({ key: 'ines/run', frameRate: 7 });
    await new Promise<void>((resolve) => {
      game.tweens.add({ targets: ines, x: 41 * TILE, duration: Math.max(1200, (41 * TILE - ines.x) * 11), onComplete: () => resolve() });
    });
    ines.destroy();
    player.frozen = false;
    audio.music('stumps');
    state.keep();
  });
};

export const kilnStories: Record<string, Story> = { k_gate: mouth, k_smoke: ovens, k_racks: plain, k_fans: plain, k_ash: ash, k_roof: roof };
