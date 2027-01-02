/** Sucesos de la parte 4.1: el viaje en la Draga, los Tocones, la Carcoma y Nudo. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Carcoma } from '../entities/bosses/carcoma';
import type { GameScene } from '../scenes/game';
import { ATLAS } from '../core/assets';
import { addBoss, bossFight } from './bosses';
import { ambush } from './forge';
import type { Story } from './index';
import { talkOnce } from './undercity';
import { dock, Voyage } from './voyage';
import { stride } from './walking';

/** Cuánto se arrima Miri al terminar la charla en la cubierta. */
const LEAN_PX = 14;

/** Aserrín en el aire; con el Aserradero caído, semillas. */
export const sawdust = (game: GameScene): void => game.fx.motes(state.has('mill.fallen') ? 0xc8e890 : 0xe8c890, false, 6);

/** La Linterna: Miri ya tiene la mochila puesta. Devuelve true si la escena ocurre ahora. */
export function packedBag(game: GameScene): boolean {
  if (!state.has('ch3.done') || state.has('C4-01')) return false;
  const { player, ui } = game;
  player.frozen = true;
  void game.wait(900).then(async () => {
    ui.letterbox(true);
    audio.music('miri');
    await game.wait(400);
    await ui.talk('C4-01');
    state.set('C4-01');
    await ui.titleCard('chapter.4', 'chapter.4a.sub', 3);
    ui.letterbox(false);
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    player.frozen = false;
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** De noche, río arriba: la Draga deja Puerto Salvia, y la charla es en plena marcha. */
const deck: Story = (game) => {
  const { player, ui } = game;
  game.fx.motes(0xc8d8f8, false, 4);
  game.locked = true;
  player.frozen = true;
  player.face(1);
  player.pose('rook/idle');
  const miri = game.things.addPerson('miri', 24.5, 17, true);
  const voyage = new Voyage(game, [player, miri]);
  ui.letterbox(true);
  void voyage.castOff().then(async () => {
    await ui.talk('C4-02');
    state.set('C4-02');
    await stride(game, miri, 'miri', miri.x - LEAN_PX, 420);
    miri.play('miri/idle');
    await game.wait(2400);
    ui.letterbox(false);
    await ui.interlude('room.l_landing', 'time.dawn');
    game.travel({ room: 'l_landing', spawn: 'pier', by: 'fade' });
  });
};

const landing: Story = (game) => {
  sawdust(game);
  // El viaje va antes (`prelude` de la sala). Aquí solo se llega sin él desde el modo desarrollador.
  if (!state.has('C4-02')) return void game.wait(50).then(() => game.again());
  if (state.has('C4-03')) return;
  state.save({ room: 'l_landing', spawn: 'pier' });
  void dock(game).then(async () => {
    state.set('C4-03');
    await game.talk('C4-03');
  });
};

const field: Story = (game) => {
  sawdust(game);
  talkOnce(game, 14, 'C4-ribbon');
  talkOnce(game, 48, 'C4-logs');
};

const slope: Story = (game) => sawdust(game);

const rings: Story = (game) => {
  sawdust(game);
  talkOnce(game, 33, 'C4-rings');
};

const flume: Story = (game) => {
  sawdust(game);
  talkOnce(game, 9, 'C4-flume');
};

const camp: Story = (game) => {
  sawdust(game);
  talkOnce(game, 22, 'C4-camp');
  for (const column of [54, 86]) game.add.image((column + 0.5) * TILE, 15 * TILE + 2, ATLAS, 'prop/palisade').setOrigin(0.5, 1).setDepth(DEPTH.tiles + 3);
  ambush(game, { flag: 'camp.clear', between: [54, 86], floor: 19, foes: [['feller', 78, 19], ['feller', 62, 19], ['logworm', 70, 19]] });
};

const den: Story = (game) => {
  sawdust(game);
  if (state.has('carcoma.dead')) return audio.music('stumps');
  const boss = addBoss(game, new Carcoma(game));
  boss.setCollideWorldBounds(false);
  void bossFight(game, { boss, flag: 'carcoma.dead', subtitle: 'boss.carcoma.sub', intro: 'C4-carcoma', hint: 'hint.carcoma', xp: BOSS_XP.minor, after: 'stumps' }).then(async () => {
    await game.wait(500);
    await game.talk('C4-carcoma-end');
    // La primera carta estaba en la saca.
    state.collect('card.1', 'item');
    state.keep();
    game.ui.notice('ui.found', 'card.1');
  });
};

const square: Story = (game) => {
  sawdust(game);
  if (state.has('C4-pico-3')) audio.music('song');
  if (dayTwelve(game)) return;
  if (state.has('C4-nudo')) return;
  const people = [game.things.addPerson('tilo', 41, 22), game.things.addPerson('rufina', 50, 22, true)];
  game.when(36, () => void (async () => {
    await game.talk('C4-nudo');
    state.set('C4-nudo');
    state.keep();
    people.forEach((person) => person.destroy());
    for (const npc of game.room.def.npcs ?? []) if (npc.requires === 'C4-nudo') game.things.addNpc(npc);
  })());
};

/** Tras la caída del Aserradero, el pueblo entero está en la plaza. */
function dayTwelve(game: GameScene): boolean {
  if (!state.has('mill.fallen') || state.has('C4-after')) return false;
  const { player, ui } = game;
  player.frozen = true;
  player.body.reset(48 * TILE, 22 * TILE);
  player.face(1);
  const cast = [['miri', 45.6, false], ['brakk', 52, true], ['worker', 36, false], ['neighbor', 33, false], ['feller', 75, true], ['feller', 78, true]] as const;
  cast.forEach(([id, x, left]) => game.things.addPerson(id, x, 22, left));
  audio.music('miri');
  void game.wait(1200).then(async () => {
    ui.letterbox(true);
    await ui.talk('C4-after');
    state.set('C4-after');
    state.healFully();
    state.save({ room: 'n_square', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

const homes: Story = (game) => sawdust(game);

/** La Draga espera en el muelle desde que hay agua. */
export function mooredDredge(game: GameScene): void {
  if (!state.has('river.free')) return;
  game.add.image(38 * TILE, 24.6 * TILE, ATLAS, 'dredge/idle/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 1);
}

export const stumpStories: Record<string, Story> = { l_deck: deck, l_landing: landing, l_stumps: field, l_slope: slope, l_rings: rings, l_flume: flume, l_camp: camp, l_den: den, n_square: square, n_homes: homes };
