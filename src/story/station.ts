/** Sucesos de las salas habitadas y de las que dejaron los Hacedores en el Subsuelo. */
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { state } from '../core/state';
import type { EnemyKind } from '../core/types';
import type { GameScene } from '../scenes/game';
import { addLightPlatforms, addMemory, addNode, dropGate } from './devices';
import { campHole } from './cut';
import { headcount } from './headcount';
import type { Story } from './index';
import { riverGate } from './riverbed';
import { drips, talkOnce } from './undercity';

const lock: Story = (game) => {
  drips(game);
  riverGate(game);
  talkOnce(game, 37, 'C1-lock');
};

/** Quienes viven abajo reciben a Rook; después, un descanso junto a la estufa. */
const camp: Story = (game) => {
  game.fx.motes(0xffc070, true, 5);
  game.fx.glow(34 * TILE, 18 * TILE, 1.3);
  if (headcount(game)) return campHole(game);
  campHole(game);
  const met = state.has('C1-camp');
  if (!met) {
    const tula = game.things.addPerson('tula', 47.5, 19);
    game.when(53, () => void welcome(tula));
  }
  if (!state.has('C1-camp-rest')) game.when(37, () => void rest());

  async function welcome(tula: Phaser.GameObjects.Sprite): Promise<void> {
    await game.talk('C1-camp');
    state.set('C1-camp');
    tula.destroy();
    const def = game.room.def.npcs?.find((npc) => npc.id === 'tula');
    if (def) game.things.addNpc(def);
    game.ui.hint('hint.notebook', 7000);
  }

  async function rest(): Promise<void> {
    if (!game.miri || !game.once('C1-camp-rest')) return;
    const { player, miri } = game;
    player.frozen = true;
    player.face(-1);
    player.pose('rook/kneel');
    await miri.runTo(player.x - 30);
    miri.face(1);
    game.ui.letterbox(true);
    await game.wait(700);
    await game.ui.talk('C1-camp-rest');
    game.ui.letterbox(false);
    player.frozen = false;
  }
};

/** Tres marcas de nivel, cada una más abajo: el descubrimiento se arma caminando. */
const station: Story = (game) => {
  game.fx.motes(0xb8fff0, false, 6);
  talkOnce(game, 115, 'C1-station');
  talkOnce(game, 106, 'C1-gauge-1');
  talkOnce(game, 67, 'C1-gauge-2');
  talkOnce(game, 14, 'C1-gauge-3');
  addMemory(game, 52, 19, 'C1-memory-1');
  forceMemory(game, 51, 'C1-memory-1');
};

/** Las grabaciones que sostienen la trama se escuchan al pasar, aunque nadie las busque. */
export function forceMemory(game: GameScene, column: number, id: string): void {
  if (state.has(id)) return;
  game.when(column, () => {
    if (!game.once(id)) return;
    audio.sfx('eco');
    void game.talk(id);
  });
}

const LIGHT_MS = 9000;

const archive: Story = (game) => {
  game.fx.motes(0xb8fff0, false, 6);
  talkOnce(game, 36, 'C1-archive');
  addMemory(game, 27, 23, 'C1-memory-2');
  void game.until(() => game.player.grounded && Math.abs(game.player.y - 23 * TILE) < 2 && game.player.x > 26 * TILE).then(() => {
    if (!game.once('C1-memory-2')) return undefined;
    audio.sfx('eco');
    return game.talk('C1-memory-2');
  });
  addNode(game, 34, 20.6, LIGHT_MS, addLightPlatforms(game, [[34, 20, 5], [27, 17, 5], [20, 15, 5]]));
};

const webs: Story = (game) => {
  drips(game);
  talkOnce(game, 85, 'C1-webs');
  talkOnce(game, 28, 'C1-webs-bag');
};

const shrine: Story = (game) => {
  game.fx.motes(0xffe0a0, true, 5);
  addMemory(game, 33, 17, 'C1-memory-3');
  if (state.has('C1-shrine')) return;
  game.when(34, () => void arrive());

  async function arrive(): Promise<void> {
    const { player, miri, ui } = game;
    player.frozen = true;
    ui.letterbox(true);
    if (miri) {
      await miri.runTo(player.x - 34);
      miri.face(-1);
    }
    await game.wait(600);
    await ui.talk('C1-shrine');
    state.set('C1-shrine');
    await game.wait(900);
    audio.sfx('eco');
    miri?.face(1);
    await ui.talk('C1-memory-3');
    state.set('C1-memory-3');
    state.keep();
    ui.letterbox(false);
    player.frozen = false;
  }
};

/** Oleadas de la bodega: tipo de enemigo y columna. */
const WAVES: readonly (readonly [EnemyKind, number])[][] = [
  [['rat', 26], ['rat', 52], ['collector', 30]],
  [['tallyman', 24], ['collector', 54]],
  [['meter', 26], ['collector', 48], ['rat', 34], ['rat', 56]],
];

const vault: Story = (game) => {
  drips(game);
  talkOnce(game, 67, 'C1-vault');
  if (state.has('vault.clear')) return;
  game.when(46, () => void trap());

  async function trap(): Promise<void> {
    game.locked = true;
    const gates = [18, 60].map((column) => dropGate(game, column, 25));
    if (game.once('C1-vault-trap')) await game.talk('C1-vault-trap');
    audio.music('chase');
    for (const wave of WAVES) {
      for (const [kind, column] of wave) {
        const enemy = game.spawn(kind, column, 25);
        game.fx.puff(enemy.x, enemy.y - 12, 1.4);
      }
      audio.sfx('warn');
      await game.until(() => game.combat.enemies.length === 0);
      await game.wait(600);
    }
    state.set('vault.clear');
    state.keep();
    gates.forEach((gate) => gate.open());
    game.locked = false;
    audio.music('sewer');
    await game.talk('C1-vault-end');
  }
};

export const stationStories: Record<string, Story> = { u_lock: lock, u_camp: camp, u_station: station, u_archive: archive, u_webs: webs, u_shrine: shrine, u_vault: vault };
