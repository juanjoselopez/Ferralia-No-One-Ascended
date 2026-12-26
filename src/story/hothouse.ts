/** Los Invernaderos y la Sala de mezclas: la voz de Miri por la radio, cada vez más despacio, y quien prueba todo antes de mandarlo. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Culture } from '../entities/bosses/culture';
import { Fango } from '../entities/bosses/fango';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { reveal, type Still } from './endings';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';

const pollen = (game: GameScene): void => game.fx.motes(0xffd8c8, true, 6);
const steam = (game: GameScene): void => game.fx.motes(0xb8e0d0, true, 4);

const door: Story = (game) => {
  pollen(game);
  talkOnce(game, 12, 'C7-05');
};

const plain: Story = (game) => pollen(game);

/** La radio llama apenas se entra; se contesta caminando. */
function radio(game: GameScene, id: string): void {
  if (state.has(id)) return;
  game.when(7, () => {
    audio.sfx('eco');
    state.set(id);
    void game.talk(id);
  });
}

const twins: Story = (game) => {
  pollen(game);
  radio(game, 'C7-radio-1');
};

// ------------------------------------------------------- el Cultivo

const vat: Story = (game) => {
  pollen(game);
  if (state.has('culture.dead')) return asleep(game, 22);
  void (async () => {
    const boss = addBoss(game, new Culture(game, 27 * TILE, 19 * TILE));
    boss.onHalf = () => void (async () => {
      if (game.once('C7-culture-half')) await game.talk('C7-culture-half');
      boss.resume();
    })();
    const last = { x: boss.x };
    const track = game.time.addEvent({ delay: 200, loop: true, callback: () => boss.active && (last.x = boss.x) });
    await bossFight(game, { boss, flag: 'culture.dead', subtitle: 'boss.culture.sub', intro: 'C7-culture', hint: 'hint.culture', xp: BOSS_XP.minor, quiet: true, stays: (still) => shrinks(game, still), after: 'hothouse' });
    track.destroy();
    await game.wait(SHRINK_MS);
    game.fx.puff(last.x, 18 * TILE, 1.6);
    asleep(game, last.x / TILE);
    await game.wait(700);
    await game.talk('C7-culture-end');
  })();
};

const SHRINK_MS = 1100;

/** Se va desinflando, con un temblor, hasta el tamaño que tenía al nacer. */
function shrinks(game: GameScene, still: Still): void {
  audio.sfx('dissolve');
  game.tweens.add({ targets: still, scaleX: 0.34, scaleY: 0.26, duration: SHRINK_MS, ease: 'Back.in', onComplete: () => still.destroy() });
}

/** Del tamaño de un gato, y dormido. */
function asleep(game: GameScene, column: number): void {
  const small = game.add.sprite(column * TILE, 19 * TILE + 1, ATLAS, 'culture/small/0').setOrigin(0.5, 1).setDepth(DEPTH.npc);
  game.tweens.add({ targets: small, scaleY: 0.88, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
}

// ------------------------------------------------- Sala de mezclas

const pipes: Story = (game) => {
  steam(game);
  talkOnce(game, 13, 'C7-06');
};

const quiet: Story = (game) => steam(game);

const rain: Story = (game) => {
  steam(game);
  radio(game, 'C7-radio-2');
};

const lab: Story = (game) => {
  steam(game);
  if (state.has('fango.dead')) {
    if (!state.has('C7-10')) game.things.addPerson('fango', 25, 19, true).play('fango/fallen');
    return;
  }
  void (async () => {
    const boss = addBoss(game, new Fango(game, 29 * TILE, 19 * TILE));
    boss.onHalf = () => void (async () => {
      if (game.once('C7-fango-half')) await game.talk('C7-fango-half');
      game.ui.hint('hint.fango2', 9000);
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'fango.beaten', subtitle: 'boss.fango.sub', intro: 'C7-fango', hint: 'hint.fango', xp: BOSS_XP.major, quiet: true, after: 'none' });
    await wearsOff(game);
  })();
};

/** Se le pasa el efecto. Se acuerda de todos los nombres a la vez. */
async function wearsOff(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  game.spills.clear();
  const side = player.x < 20 * TILE ? 25 : 15;
  const doctor = game.things.addPerson('fango', side, 19, side > 20);
  player.face(doctor.x - player.x);
  await reveal(game);
  doctor.play('fango/fallen');
  ui.letterbox(true);
  await game.wait(900);
  await ui.talk('C7-fango-end');
  ui.letterbox(false);
  await teach(game, 'seal');
  state.set('fango.dead');
  state.healFully();
  state.save({ room: 'me_lab', spawn: 'left' });
  game.locked = false;
  player.frozen = false;
  audio.music('lab');
}

export const hothouseStories: Record<string, Story> = {
  in_door: door, in_vines: plain, in_twins: twins, in_canopy: plain, in_tray: plain, in_vat: vat,
  me_pipes: pipes, me_bubbles: quiet, me_valves: quiet, me_store: quiet, me_rain: rain, me_lab: lab, li_hut: quiet,
};
