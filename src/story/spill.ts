/** La Mancha y Candil: el Cabeceador, y la noche en que un pueblo ve las estrellas. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { state } from '../core/state';
import { PIT_FLAG } from '../core/world';
import { BOSS_XP } from '../data/skills';
import { Nodder } from '../entities/bosses/nodder';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { walk } from './headcount';
import type { Story } from './index';
import { talkOnce } from './undercity';

/** Hollín que baja; con el Pozo cerrado, el aire queda limpio. */
export const soot = (game: GameScene): void => {
  if (!state.has(PIT_FLAG)) game.fx.motes(0x4a4458, false, 7);
};

const halt: Story = (game) => {
  soot(game);
  if (state.has('C5-03')) return;
  state.save({ room: 'p_halt', spawn: 'train' });
  [['neighbor', 17, 34], ['worker', 19, 40], ['traveler', 21, 46]].forEach(([id, from, delay]) => {
    const person = game.things.addPerson(String(id), Number(from), 19);
    // Caminan hasta la salida de la derecha y siguen de largo.
    void game.wait(Number(delay) * 20).then(() => walk(game, person, String(id), 64, 6400)).then(() => person.destroy());
  });
  void game.wait(2600).then(async () => {
    state.set('C5-03');
    await game.talk('C5-03');
  });
};

const shore: Story = (game) => {
  soot(game);
  talkOnce(game, 11, 'C5-tar');
};

const pumps: Story = (game) => {
  soot(game);
  talkOnce(game, 6, 'C5-pumps');
};

const spill: Story = (game) => soot(game);

const fire: Story = (game) => {
  soot(game);
  talkOnce(game, 14, 'C5-gas');
};

const wreck: Story = (game) => {
  soot(game);
  talkOnce(game, 17, 'C5-wreck');
};

const nod: Story = (game) => {
  soot(game);
  if (state.has('nodder.dead')) return;
  void (async () => {
    const boss = addBoss(game, new Nodder(game, 27 * TILE, 19 * TILE));
    await bossFight(game, { boss, flag: 'nodder.dead', subtitle: 'boss.nodder.sub', intro: 'C5-nod', hint: 'hint.nodder', xp: BOSS_XP.minor, after: 'tar' });
    if (game.once('C5-nod-end')) await game.talk('C5-nod-end');
    game.ui.notice('ui.found', 'item.valve');
  })();
};

// ----------------------------------------------------------------- Candil

const ETERNAL_COLUMN = 52;

const pier: Story = (game) => {
  if (state.has(PIT_FLAG)) {
    game.fx.motes(0xc8d4f8, false, 3);
    if (!state.has('C5-10')) return lastNight(game);
    return;
  }
  game.fx.motes(0xffc070, true, 8);
  game.fx.glow(ETERNAL_COLUMN * TILE, 12 * TILE, 4.5);
  if (state.has('C5-exit-2')) return burnOut(game);
  if (state.has('C5-04')) return;
  const miri = game.things.addPerson('miri', 16, 19, true);
  game.things.addPerson('candida', 24, 19, true);
  void game.until(() => game.player.x > 12 * TILE && game.player.grounded).then(async () => {
    game.player.face(miri.x - game.player.x);
    await game.talk('C5-04');
    state.set('C5-04');
    state.save({ room: 'e_pier', spawn: 'beacon' });
    game.travel({ room: 'e_pier', spawn: 'beacon', by: 'fade' });
  });
};

/** Quienes sacan sillas para mirar. */
const CROWD = [['miri', 44.4, false], ['candida', 41.6, false], ['tita', 46.4, false], ['gaspar', 58.6, true], ['neighbor', 61, true], ['traveler', 38.6, false]] as const;

function gather(game: GameScene): void {
  const { player } = game;
  player.frozen = true;
  game.locked = true;
  player.body.reset(48.4 * TILE, 19 * TILE);
  player.face(1);
  player.pose('rook/idle');
  game.things.npcs.forEach((npc) => npc.destroy());
  CROWD.forEach(([id, x, left]) => game.things.addPerson(id, x, 19, left));
  game.ui.letterbox(true);
}

/** Sin el Pozo, la llama vive de lo que quedó en las tuberías. */
function burnOut(game: GameScene): void {
  gather(game);
  audio.music('song');
  const flame = game.children.list.find((child): child is Phaser.GameObjects.Image => 'frame' in child && (child as Phaser.GameObjects.Image).frame?.name === 'prop/eternal');
  void game.wait(1500).then(async () => {
    await game.ui.talk('C5-10');
    if (flame) game.tweens.add({ targets: flame, scaleY: 0.35, alpha: 0.7, duration: 4200, ease: 'Sine.inOut' });
    await game.wait(4300);
    audio.sfx('lanternOff');
    audio.music('none');
    await game.ui.closeCurtain('fade');
    await game.wait(1400);
    state.set(PIT_FLAG);
    state.save({ room: 'e_pier', spawn: 'beacon' });
    game.travel({ room: 'e_pier', spawn: 'beacon', by: 'fade' });
  });
}

/** Es la primera noche de Candil. */
function lastNight(game: GameScene): void {
  gather(game);
  audio.music('song');
  void game.wait(2600).then(async () => {
    await game.ui.talk('C5-10-dark');
    await game.wait(2400);
    state.set('C5-10');
    state.healFully();
    state.save({ room: 'plaza', spawn: 'beacon' });
    await game.ui.interlude('room.plaza', 'time.days');
    game.travel({ room: 'plaza', spawn: 'beacon', by: 'fade' });
  });
}

const homes: Story = (game) => {
  if (!state.has(PIT_FLAG)) game.fx.motes(0xffc070, true, 3);
};

export const spillStories: Record<string, Story> = { p_halt: halt, p_shore: shore, p_pumps: pumps, p_spill: spill, p_fire: fire, p_wreck: wreck, p_nod: nod, e_pier: pier, e_homes: homes };
