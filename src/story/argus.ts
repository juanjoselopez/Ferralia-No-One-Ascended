/** El Silo, capítulo 11.2: un lugar vacío en la pared, y la máquina que hizo el Yermo y sigue contando. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Argument } from '../entities/bosses/argument';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import type { Gate } from './devices';
import { reveal } from './endings';
import { stage } from './headcount';
import type { Story } from './index';
import { release } from './stands';
import { talkOnce, teach } from './undercity';

const FLOOR = 19;
/** Las dos llaves, en px. */
const KEYS = [3.4 * TILE, 36.6 * TILE] as const;
/** De dónde cuelga: su centro y su altura ya cansada. */
const HANG = { x: 20 * TILE, y: 214 } as const;

const shaft: Story = (game) => talkOnce(game, 20, 'C11-shaft');

function keyposts(game: GameScene, turned: boolean): void {
  KEYS.forEach((x) => game.add.image(x, FLOOR * TILE + 1, ATLAS, `prop/keypost/${turned ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 3));
}

/** Sigue colgado del techo. Ya no cuenta. */
function switchedOff(game: GameScene): void {
  const rails = game.add.graphics().setDepth(DEPTH.enemy - 1);
  for (const d of [-70, 70]) rails.fillStyle(0x3a3440, 1).fillRect(HANG.x + d - 5, -20, 10, HANG.y - 96).fillStyle(0x8a8494, 1).fillRect(HANG.x + d - 5, -20, 3, HANG.y - 96);
  const eye = game.add.image(HANG.x, HANG.y, ATLAS, 'argus/dead/0').setDepth(DEPTH.enemy - 1);
  eye.setOrigin(0.5, 116 / eye.height);
}

const last: Story = (game) => {
  const done = state.has('C11-argument-end');
  keyposts(game, done);
  if (done) return switchedOff(game);
  audio.music('none');
  void war(game);
};

/** Tres fases seguidas. Al reintentar se vuelve a la última que se alcanzó. */
async function war(game: GameScene): Promise<void> {
  const { deep, ui, player } = game;
  const gone = { more: true, quiet: true, stays: (still: { destroy: () => void }): void => still.destroy(), music: 'argument', xp: 0 } as const;
  let gates: readonly Gate[] | undefined;
  const held = (): { gates?: readonly Gate[] } => (gates ? { gates } : {});
  if (!state.has('argument.counted')) {
    gates = await bossFight(game, { ...gone, boss: addBoss(game, new Argument(game, HANG.x, 0)), flag: 'argument.counted', subtitle: 'boss.argument.sub', intro: 'C11-argument', hint: 'hint.argument' });
  }
  if (!state.has('argument.won')) {
    // Mide a quién le queda agua.
    const boss = addBoss(game, new Argument(game, HANG.x, 1));
    player.frozen = true;
    game.fx.whiteout(300);
    await game.wait(600);
    if (game.once('C11-argument-two')) await game.talk('C11-argument-two');
    gates = await bossFight(game, { ...gone, boss, flag: 'argument.won', subtitle: 'boss.argument.two', hint: 'hint.argument2', ...held() });
  }
  deep?.globes.forEach((globe) => {
    globe.set(true);
    globe.held = true;
  });
  const boss = addBoss(game, new Argument(game, HANG.x, 2, KEYS));
  player.frozen = true;
  await game.wait(700);
  if (game.once('C11-argument-three')) await game.talk('C11-argument-three');
  await bossFight(game, { boss, flag: 'argument.dead', subtitle: 'boss.argument.three', hint: 'hint.argument3', xp: BOSS_XP.major, ...held(), music: 'argument', after: 'none', quiet: true });
  await noInventory(game);
  ui.letterbox(false);
}

/** Pregunta quién ganó. Nadie le había preguntado a nadie. */
async function noInventory(game: GameScene): Promise<void> {
  const { ui, player, deep } = game;
  deep?.globes.forEach((globe) => globe.set(true, true));
  stage(game, 14.6, 1);
  switchedOff(game);
  // Un fondo de luz en el iris, que se apaga con la respuesta.
  const ember = game.fx.glow(HANG.x, HANG.y - 62, 1.1);
  await reveal(game);
  await game.wait(900);
  await ui.talk('C11-argument-end');
  const part = game.add.image(HANG.x, HANG.y - 40, ATLAS, 'item/cannon/0').setDepth(DEPTH.fx);
  game.tweens.add({ targets: ember, alpha: 0, duration: 1600 });
  await new Promise<void>((resolve) => game.tweens.add({ targets: part, y: FLOOR * TILE - 10, duration: 620, ease: 'Bounce.out', onComplete: () => resolve() }));
  audio.sfx('clank');
  await player.walkTo(18.6 * TILE);
  player.pose('rook/kneel');
  await game.wait(500);
  part.destroy();
  ember.destroy();
  audio.sfx('grip');
  state.set('C11-argument-end');
  ui.letterbox(false);
  await teach(game, 'cannon');
  state.save({ room: 'si_last', spawn: 'right' });
  release(game);
}

export const argusStories: Record<string, Story> = { si_shaft: shaft, si_last: last };
