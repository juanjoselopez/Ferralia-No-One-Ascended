/** La Subestación y las Bobinas: una máquina que sigue cortando la luz de nadie, y alguien que no sabe parar. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Switcher } from '../entities/bosses/switcher';
import { Volta } from '../entities/bosses/volta';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { addMemory } from './devices';
import { reveal } from './endings';
import type { Story } from './index';
import { forceMemory } from './station';
import { talkOnce, teach } from './undercity';

const FLOOR = 19;

const hum = (game: GameScene): void => game.fx.motes(0xa8e0f0, true, 3);

const hall: Story = (game) => {
  hum(game);
  talkOnce(game, 18, 'C8-pulse');
};

const plain: Story = (game) => hum(game);

const board: Story = (game) => {
  hum(game);
  game.fx.glow(46.6 * TILE, 11.6 * TILE, 0.7);
  talkOnce(game, 30, 'C8-06');
  for (const [i, x] of [18, 41, 54].entries()) addMemory(game, x, FLOOR, `C8-memory-${i + 1}`);
  forceMemory(game, 57, 'C8-memory-3');
};

// ------------------------------------------------------- Disyuntor 40

const breaker: Story = (game) => {
  hum(game);
  if (state.has('switcher.dead')) return void game.add.image(27 * TILE, FLOOR * TILE + 1, ATLAS, 'switcher/off/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3).setFlipX(true);
  void (async () => {
    const [x, floor] = [27 * TILE, FLOOR * TILE];
    const boss = addBoss(game, new Switcher(game, x, floor));
    boss.onHalf = () => void (async () => {
      if (game.once('C8-switcher-half')) await game.talk('C8-switcher-half');
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'switcher.beaten', subtitle: 'boss.switcher.sub', intro: 'C8-switcher', hint: 'hint.switcher', xp: BOSS_XP.minor, quiet: true, after: 'none' });
    await lastDistrict(game);
  })();
};

/** Le queda un distrito por atender. */
async function lastDistrict(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  const x = player.x < 20 * TILE ? 27 * TILE : 13 * TILE;
  const machine = game.add.image(x, FLOOR * TILE + 1, ATLAS, 'switcher/open/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).setFlipX(player.x < x);
  player.face(x - player.x);
  await reveal(game);
  ui.letterbox(true);
  await ui.talk('C8-switcher-end');
  machine.setFrame('switcher/off/0');
  audio.sfx('pulseOff');
  await game.wait(1500);
  ui.letterbox(false);
  state.set('switcher.dead');
  state.healFully();
  state.save({ room: 'su_breaker', spawn: 'left' });
  game.locked = false;
  player.frozen = false;
  audio.music('grid');
}

// ------------------------------------------------------------ Bobinas

const sparks = (game: GameScene): void => game.fx.motes(0xe0a8ff, true, 5);

const door: Story = (game) => {
  sparks(game);
  talkOnce(game, 9, 'C8-post');
};

const coils: Story = (game) => sparks(game);

const nest: Story = (game) => {
  sparks(game);
  if (state.has('volta.dead')) return void game.add.image(22 * TILE, FLOOR * TILE + 1, ATLAS, 'volta/asleep/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4);
  void (async () => {
    const boss = addBoss(game, new Volta(game, 27 * TILE, FLOOR * TILE));
    boss.onHalf = () => void (async () => {
      if (game.once('C8-volta-half')) await game.talk('C8-volta-half');
      game.polarity?.set('plus');
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'volta.beaten', subtitle: 'boss.volta.sub', intro: 'C8-volta', hint: 'hint.volta', xp: BOSS_XP.major, quiet: true, after: 'none' });
    await falls(game);
  })();
};

/** Se queda dormida, y con ella se va la línea dos. */
async function falls(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  game.polarity?.set(undefined);
  const x = Math.max(8, Math.min(32, player.x / TILE + (player.x < 20 * TILE ? 5 : -5))) * TILE;
  const volta = game.add.sprite(x, FLOOR * TILE + 1, ATLAS, 'volta/stun/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).play('volta/stun');
  player.face(x - player.x);
  await reveal(game);
  ui.letterbox(true);
  await ui.talk('C8-volta-end');
  volta.stop().setFrame('volta/asleep/0');
  audio.sfx('snore');
  await game.wait(1300);
  await teach(game, 'phase');
  player.frozen = true;
  const { width, height } = game.cameras.main;
  const veil = game.add.rectangle(0, 0, width, height, 0x0a0818, 1).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.front + 1).setAlpha(0);
  for (let i = 1; i <= 3; i++) {
    audio.sfx('pulseOff');
    game.tweens.add({ targets: veil, alpha: i * 0.2, duration: 150 });
    await game.wait(480);
  }
  await ui.talk('C8-volta-cut');
  state.set('volta.dead');
  state.healFully();
  state.save({ room: 'mi_square', spawn: 'beacon' });
  ui.letterbox(false);
  game.travel({ room: 'mi_boiler', spawn: 'door', by: 'fade' });
}

export const substationStories: Record<string, Story> = { su_hall: hall, su_beat: plain, su_fuses: plain, su_shaft: plain, su_board: board, su_breaker: breaker, bo_door: door, bo_rails: coils, bo_pairs: coils, bo_core: coils, bo_volta: nest };
