/** Sucesos del Yermo de Vidrio. */
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Caravan } from '../entities/bosses/caravan';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { addMemory } from './devices';
import { startRiver } from './epilogue';
import type { Story } from './index';
import { reachInn } from './tower';
import { forceMemory } from './station';
import { talkOnce, teach } from './undercity';

const dust = (game: GameScene): void => game.fx.motes(0xfff4d0, false, 6);

const door: Story = (game) => {
  dust(game);
  if (state.has('C2-01')) return;
  state.save({ room: 'g_door', spawn: 'right' });
  void game.wait(900).then(async () => {
    state.set('C2-01');
    game.player.frozen = true;
    await game.ui.titleCard('chapter.2', 'chapter.2.sub', 3);
    await game.talk('C2-01');
    game.ui.hint('hint.sun', 7000);
  });
  talkOnce(game, 38, 'C2-02');
};

/** El Rompecaravanas se anuncia mucho antes de mostrarse. */
const flats: Story = (game) => {
  dust(game);
  talkOnce(game, 92, 'C2-heat');
  if (state.has('C2-rumble')) return;
  game.when(60, () => {
    state.set('C2-rumble');
    void rumble(game).then(() => game.talk('C2-rumble'));
  });
};

async function rumble(game: GameScene): Promise<void> {
  const { player } = game;
  player.frozen = true;
  for (let i = 0; i < 9; i++) {
    game.fx.shake(3 + Math.min(i, 8 - i), 220);
    if (i % 2 === 0) audio.sfx('boom');
    game.fx.puff(player.x + (4 - i) * 46, 19 * TILE, 1.5);
    await game.wait(190);
  }
  player.frozen = false;
}

const inn: Story = (game) => {
  dust(game);
  if (reachInn(game)) return;
  startRiver(game);
  if (!state.has('C2-inn')) {
    const people = [game.things.addPerson('sera', 63.5, 22), game.things.addPerson('dunia', 46, 22)];
    game.when(68, () => void welcome(people));
  } else if (state.has('mantle.got') && !state.has('C2-back')) {
    void game.until(() => game.player.grounded && game.player.y > 20 * TILE).then(homecoming);
  }

  async function welcome(people: Phaser.GameObjects.Sprite[]): Promise<void> {
    await game.talk('C2-inn');
    state.set('C2-inn');
    state.keep();
    people.forEach((person) => person.destroy());
    for (const npc of game.room.def.npcs ?? []) if (npc.requires === 'C2-inn') game.things.addNpc(npc);
  }

  async function homecoming(): Promise<void> {
    if (!game.once('C2-back')) return;
    game.player.frozen = true;
    game.ui.letterbox(true);
    await game.wait(500);
    await game.ui.talk('C2-back');
    // Miri tarda una hora; el telón, un segundo.
    await game.ui.closeCurtain('fade');
    const miri = game.addMiri(game.player.x / TILE - 3, 22);
    miri.mode = 'stay';
    miri.face(1);
    game.player.face(-1);
    await game.wait(600);
    game.ui.openCurtain('fade');
    await game.wait(700);
    await game.ui.talk('C2-north-go');
    state.set('C2-north-go');
    miri.mode = 'follow';
    game.ui.letterbox(false);
    game.player.frozen = false;
    state.keep();
  }
};

const dunes: Story = (game) => {
  dust(game);
  talkOnce(game, 108, 'C2-dunes');
};

const tracks: Story = (game) => {
  dust(game);
  talkOnce(game, 112, 'C2-tracks');
};

const wall: Story = (game) => {
  dust(game);
  if (state.has('C2-wall')) return;
  const pilgrim = game.things.addPerson('pilgrim', 27, 19, true);
  game.when(31, () => void look());

  async function look(): Promise<void> {
    pilgrim.setFlipX(false);
    await game.talk('C2-wall');
    state.set('C2-wall');
    state.keep();
    pilgrim.destroy();
    game.room.def.npcs?.forEach((npc) => game.things.addNpc(npc));
    talkOnce(game, 15, 'C2-wall-miri');
  }
};

const canyon: Story = (game) => {
  dust(game);
  talkOnce(game, 32, 'C2-canyon');
};

const camp: Story = (game) => {
  dust(game);
  talkOnce(game, 79, 'C2-camp');
  addMemory(game, 49.5, 19, 'C2-memory-1');
  forceMemory(game, 49, 'C2-memory-1');
};

const pass: Story = (game) => {
  dust(game);
  if (state.has('caravan.dead')) return audio.music('glass');
  const boss = addBoss(game, new Caravan(game, -140, 19 * TILE));
  void bossFight(game, { boss, flag: 'caravan.dead', subtitle: 'boss.caravan.sub', intro: 'C2-caravan', hint: 'hint.caravan', xp: BOSS_XP.minor, after: 'glass' }).then(() => game.talk('C2-caravan-end'));
};

/** Rook deja una tuerca y toma un manto. */
const shrine: Story = (game) => {
  dust(game);
  if (state.has('mantle.got')) return;
  game.when(49, () => void take());

  async function take(): Promise<void> {
    const { player } = game;
    player.frozen = true;
    game.ui.letterbox(true);
    player.pose('rook/idle');
    await game.wait(500);
    await game.ui.talk('C2-cloaks');
    player.pose('rook/kneel');
    audio.sfx('pickup');
    await game.wait(700);
    game.ui.letterbox(false);
    state.set('mantle.got');
    await teach(game, 'mantle');
    game.ui.hint('hint.glide', 6000);
  }
};

export const glassStories: Record<string, Story> = {
  g_door: door, g_flats: flats, g_inn: inn, g_dunes: dunes, g_tracks: tracks, g_wall: wall, g_canyon: canyon, g_camp: camp, g_pass: pass, g_shrine: shrine,
};
