/** Sucesos del Cauce: la primera sirena, los barcos, las cruces y la Draga. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { RIVER_FLAG } from '../core/world';
import { BOSS_XP } from '../data/skills';
import { Dredge } from '../entities/bosses/dredge';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { addGate } from './devices';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';

/** Polvo de un río que no está; con el agua de vuelta, rocío. */
const haze = (game: GameScene): void => game.fx.motes(state.has(RIVER_FLAG) ? 0xc8f0f8 : 0xe8c898, false, 5);

/** En las Esclusas viejas hay una compuerta sin manivela, hasta que Fermín la devuelve. */
export function riverGate(game: GameScene): void {
  if (state.has('C3-01')) return;
  addGate(game, 1, 10);
  void game.until(() => game.player.grounded && game.player.x < 8 * TILE && game.player.y < 11 * TILE).then(() => game.ui.hint('hint.lockgate', 5000));
}

const lock: Story = (game) => {
  haze(game);
  if (!state.has('C3-lock')) state.save({ room: 'r_lock', spawn: 'bottom' });
  talkOnce(game, 8, 'C3-lock');
};

/** La primera sirena se explica: suena cuando ya hay un barco a la vista. */
const shoal: Story = (game) => {
  haze(game);
  const { flood } = game;
  if (!flood || state.has('C3-siren') || state.has(RIVER_FLAG)) return;
  flood.held = true;
  game.when(19, () => {
    state.set('C3-siren');
    audio.sfx('siren');
    void game.wait(900).then(() => game.talk('C3-siren')).then(async () => {
      flood.call();
      game.ui.hint('hint.siren', 7000);
      await game.until(() => flood.running);
      await game.until(() => !flood.running);
      await game.wait(600);
      state.set('C3-flood');
      await game.talk('C3-flood');
    });
  });
};

const boats: Story = (game) => {
  haze(game);
  talkOnce(game, 22, 'C3-boats');
};

const nets: Story = (game) => {
  haze(game);
  talkOnce(game, 17, 'C3-nets');
};

/** Con el río de vuelta, la Draga por fin tiene dónde flotar. */
function floatDredge(game: GameScene): void {
  const y = 18.6 * TILE;
  const hull = game.add.image(24 * TILE, y, ATLAS, 'dredge/idle/0').setDepth(DEPTH.npc);
  hull.setOrigin(0.5, Dredge.feet / hull.height);
  const wheel = game.add.image(0, 0, ATLAS, 'dredge/wheel/0').setDepth(DEPTH.npc + 1);
  listen(game, 'update', () => {
    hull.setY(y + Math.sin(game.time.now / 900) * 2);
    wheel.setPosition(hull.x - Dredge.wheelAt.dx, hull.y - Dredge.wheelAt.dy).setRotation(game.time.now / 1400);
  });
  talkOnce(game, 12, 'C3-dredge-river');
}

const dredgeRoom: Story = (game) => {
  haze(game);
  if (state.has(RIVER_FLAG)) floatDredge(game);
  if (state.has('dredge.dead')) return audio.music('river');
  const { flood } = game;
  if (flood) flood.held = true;
  const boss = addBoss(game, new Dredge(game, Dredge.start(game.room.widthPx), 19 * TILE));
  if (flood) flood.raft = () => boss.refuge;
  boss.onFlood = () => {
    flood?.call();
    game.ui.hint('hint.dredge.flood', 3600);
    // Pasada la crecida, el reloj vuelve a esperar a la Draga.
    void game.until(() => flood?.running ?? true).then(() => game.until(() => !flood?.running)).then(() => {
      if (flood) flood.held = true;
    });
  };
  void bossFight(game, { boss, flag: 'dredge.dead', subtitle: 'boss.dredge.sub', intro: 'C3-dredge', hint: 'hint.dredge', xp: BOSS_XP.major, after: 'river' }).then(async () => {
    await game.talk('C3-dredge-end');
    await teach(game, 'rise');
    game.ui.hint('hint.rise', 8000);
  });
};

export const riverStories: Record<string, Story> = {
  r_lock: lock, r_shoal: shoal, r_boats: boats, r_nets: nets, r_crosses: haze, r_silt: haze, r_dredge: dredgeRoom,
};
