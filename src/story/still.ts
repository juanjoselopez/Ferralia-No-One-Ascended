/** La Torre de destilación: suben el líquido y Miri. Arriba, cuatro informes y una palanca que Rook no baja. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Lucanne } from '../entities/bosses/lucanne';
import type { GameScene } from '../scenes/game';
import { Tide } from '../systems/tide';
import { addBoss, bossFight } from './bosses';
import { stage } from './headcount';
import type { Story } from './index';
import { goDown } from './passing';
import { teach } from './undercity';

const vapor = (game: GameScene): void => {
  if (!state.has('C7-10')) game.fx.motes(0xffb8d8, true, 5);
};

/** El antídoto, y nada. Tarda. */
const base: Story = (game) => {
  vapor(game);
  if (state.has('C7-09')) return;
  stage(game, 18, 1);
  const { player, ui } = game;
  const miri = game.things.addPerson('gowned', 21.4, 19, true);
  audio.music('chamber');
  void game.wait(1300).then(async () => {
    await ui.talk('C7-09');
    state.set('C7-09');
    state.save({ room: 'de_base', spawn: 'beacon' });
    ui.letterbox(false);
    miri.destroy();
    game.addMiri(21.4, 19);
    game.locked = false;
    player.frozen = false;
    audio.music('still');
  });
};

/** Se habla subiendo: la charla llega al pasar cierta fila, con los pies en el suelo. */
function climbing(game: GameScene, row: number, id: string): void {
  vapor(game);
  if (state.has(id) || state.has('C7-10')) return;
  void game.until(() => game.player.grounded && !game.player.frozen && game.player.y < row * TILE).then(() => {
    if (game.once(id)) void game.talk(id);
  });
}

const first: Story = (game) => climbing(game, 41, 'C7-climb-1');
const second: Story = (game) => climbing(game, 33, 'C7-climb-2');

/** El vidrio se raja abajo y el líquido empieza a subir. */
const third: Story = (game) => {
  climbing(game, 41, 'C7-climb-3');
  if (state.has('C7-10')) return;
  const tide = new Tide(game, 70 * TILE, 19 * TILE);
  let moving = false;
  listen(game, 'update', () => {
    if (!moving && game.player.y < 62 * TILE) {
      moving = true;
      audio.sfx('crack');
      game.fx.shake(5, 700);
      game.ui.hint('hint.lucanne3', 6000);
    }
    if (moving) tide.tick(Math.min(40, game.game.loop.delta));
  });
};

// ------------------------------------------------------------ Lucanne

const FLOOR = 60;

const top: Story = (game) => {
  vapor(game);
  if (state.has('lucanne.dead')) return audio.music('still');
  void (async () => {
    const boss = addBoss(game, new Lucanne(game, 28 * TILE, FLOOR * TILE));
    if (state.has('C7-lucanne-three')) {
      boss.skip();
      game.miri?.destroy();
      delete game.miri;
    }
    boss.onCut = (next) => void (async () => {
      const talk = next === 2 ? 'C7-lucanne-two' : 'C7-lucanne-three';
      if (game.once(talk)) {
        game.combat.hazards.clear();
        await game.talk(talk);
        state.keep();
      }
      // Antes de que suba el líquido, Miri ya va por la escalera.
      if (next === 3 && game.miri) {
        const { miri } = game;
        delete game.miri;
        miri.body.setEnable(false);
        void goDown(game, miri).then(() => miri.destroy());
      }
      game.ui.hint(next === 2 ? 'hint.lucanne2' : 'hint.lucanne3', 9000);
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'lucanne.beaten', music: 'boss', subtitle: 'boss.lucanne.sub', intro: 'C7-lucanne', hint: 'hint.lucanne', xp: BOSS_XP.major, quiet: true, after: 'none', floor: FLOOR });
    await receipts(game);
  })();
};

/** Arriba de todo, con la carpeta en la cola. Miri mira los sellos a contraluz. */
async function receipts(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  await ui.closeCurtain('fade');
  player.body.reset(27.2 * TILE, 14 * TILE);
  player.face(1);
  player.pose('rook/idle');
  game.miri?.destroy();
  delete game.miri;
  game.things.addPerson('gowned', 28.9, 14);
  game.add.sprite(34.7 * TILE, 14 * TILE + 5, ATLAS, 'lucanne/fallen/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).setFlipX(true).play('lucanne/fallen');
  game.cameras.main.centerOn(30 * TILE, 10 * TILE);
  audio.music('chamber');
  await game.wait(500);
  ui.openCurtain('fade');
  ui.letterbox(true);
  await game.wait(1200);
  await ui.talk('C7-lucanne-end');
  ui.letterbox(false);
  await teach(game, 'mirror');
  state.set('lucanne.dead');
  state.healFully();
  state.save({ room: 'de_control', spawn: 'left' });
  game.travel({ room: 'de_control', spawn: 'left', by: 'fade' });
}

// ---------------------------------------------------------- la palanca

/** Rook siempre bajó la palanca. Esta vez se queda con la mano puesta. */
const control: Story = (game) => {
  if (!state.has('lucanne.dead') || state.has('C7-10')) return;
  stage(game, 25, 1);
  const { player, ui, things } = game;
  // Miri venía detrás: en la escena ya está en su lugar.
  game.miri?.destroy();
  delete game.miri;
  things.addPerson('gowned', 22.4, 19);
  things.addPerson('fango', 34.5, 19, true);
  things.addPerson('remedios', 37.4, 19, true);
  audio.music('none');
  void game.wait(1200).then(async () => {
    await player.walkTo(27.4 * TILE);
    player.face(1);
    player.pose('rook/hold');
    await game.wait(900);
    await ui.talk('C7-10');
    player.pose('rook/idle');
    // Dos caños se cierran. El de la cruz sigue.
    for (const [i, x] of [26.2, 29.1].entries()) {
      await game.wait(520);
      audio.sfx('wheel');
      game.fx.puff(x * TILE, 13.6 * TILE, 1.2);
      if (i) audio.sfx('clank');
    }
    await game.wait(1200);
    state.set('C7-10');
    state.save({ room: 'pr_square', spawn: 'beacon' });
    ui.letterbox(false);
    await ui.interlude('room.pr_square', 'time.next');
    game.travel({ room: 'pr_square', spawn: 'beacon', by: 'fade' });
  });
};

// ------------------------------------------------------- la Linterna

/** Cuarenta preguntas y una que se contesta a medias. Devuelve true si la escena ocurre ahora. */
export function fortyQuestions(game: GameScene): boolean {
  if (!state.has('C7-11') || state.has('C7-13')) return false;
  stage(game, 44, 1);
  const { things, ui } = game;
  for (const id of ['miri', 'barnaby', 'lia']) things.npcs.get(id)?.destroy();
  void game.wait(1300).then(async () => {
    if (!state.has('C7-12')) {
      const cast = [things.addPerson('lia', 47.4, 19, true), things.addPerson('barnaby', 50.6, 19, true)];
      // Sigue el tema de siempre: el alivio lo ponen las preguntas, no la música.
      await ui.talk('C7-12');
      state.set('C7-12');
      state.save({ room: 'lantern', spawn: 'beacon' });
      ui.letterbox(false);
      await ui.interlude('room.lantern', 'time.later');
      cast.forEach((person) => person.destroy());
    } else await ui.closeCurtain('fade');
    things.addPerson('miri', 47, 19, true);
    game.add.image(45.6 * TILE, 19 * TILE, ATLAS, 'prop/vialcrate').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
    ui.openCurtain('fade');
    ui.letterbox(true);
    await game.wait(1500);
    await ui.talk('C7-13');
    await game.wait(1100);
    state.set('C7-13');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
  return true;
}

export const stillStories: Record<string, Story> = { de_base: base, de_first: first, de_second: second, de_third: third, de_top: top, de_control: control };
