/** Lo alto de la represa: el lago, la Dama Corwen y la subida con el muro cediendo. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { RIVER_FLAG } from '../core/world';
import { BOSS_XP } from '../data/skills';
import { Corwen } from '../entities/bosses/corwen';
import { Keeper } from '../entities/bosses/keeper';
import type { GameScene } from '../scenes/game';
import { overrun } from '../systems/pursuit';
import { addBoss, bossFight } from './bosses';
import type { Gate } from './devices';
import { reveal } from './endings';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';

const wind = (game: GameScene): void => game.fx.motes(0xfff0d8, false, 6);

const walk: Story = (game) => {
  wind(game);
  talkOnce(game, 14, 'C3-walk');
};

/** Nivel del agua mientras se abren las ruedas: deja las repisas a un salto. */
const WHEEL_ROW = 14;

const hall: Story = (game) => {
  wind(game);
  const basin = game.water?.basins[0];
  if (state.has('corwen.dead') || !basin) return audio.music('river');
  void run();

  async function run(): Promise<void> {
    if (!basin) return;
    const { player } = game;
    let gates: readonly Gate[] | undefined;
    if (!state.has('corwen.beaten')) {
      const boss = addBoss(game, new Corwen(game, 28 * TILE, 19 * TILE, basin));
      boss.onHalf = () => {
        game.ui.hint('hint.corwen.water', 6000);
        if (game.once('C3-10-two')) void game.talk('C3-10-two');
      };
      gates = await bossFight(game, { boss, flag: 'corwen.beaten', music: 'boss', subtitle: 'boss.corwen.sub', intro: 'C3-10', hint: 'hint.corwen', xp: BOSS_XP.major, quiet: true, more: true });
      state.healFully();
      state.keep();
    }
    player.frozen = true;
    basin.setLevel(WHEEL_ROW);
    audio.sfx('siren');
    game.fx.shake(6, 900);
    const keeper = addBoss(game, new Keeper(game, 26 * TILE, 13 * TILE));
    // Se levantó, y el río también.
    await reveal(game);
    if (game.once('C3-10-three')) await game.talk('C3-10-three');
    await bossFight(game, { boss: keeper, flag: 'wheels.open', music: 'boss', subtitle: 'boss.corwen.sub', hint: 'hint.corwen.wheels', xp: BOSS_XP.minor, quiet: true, more: true, ...(gates ? { gates } : {}) });
    player.frozen = true;
    game.locked = true;
    const corwen = game.things.addPerson('corwen', 24, 12, player.x < 24 * TILE);
    corwen.setPosition(24 * TILE, basin.surface).play('corwen/lever');
    player.face(corwen.x - player.x);
    await reveal(game);
    await game.talk('C3-10-end');
    await teach(game, 'mines');
    state.set('C3-10-end');
    state.set('corwen.dead');
    state.healFully();
    state.save({ room: 'h_wall', spawn: 'left' });
    game.travel({ room: 'h_wall', spawn: 'left', by: 'up' });
  }
};

// ------------------------------------------------------------ la subida

/** Compuertas horizontales y la rueda que abre cada una: hueco (x, fila, ancho) y rueda (x, y). */
const LOCKS = [
  { gap: [31, 88, 6], wheel: [19, 93.4] },
  { gap: [3, 64, 6], wheel: [23, 73.4] },
  { gap: [31, 40, 6], wheel: [17, 49.4] },
  { gap: [3, 16, 6], wheel: [23, 25.4] },
] as const;
const TORRENT = { speed: 54, waitMs: 2200, startRow: 122, leashPx: 220, retreatPx: 150 } as const;

/** El agua sube detrás de Rook; Gully abre camino desde el otro lado del muro. */
const wall: Story = (game) => {
  wind(game);
  if (state.has(RIVER_FLAG)) return game.travel({ room: 's_square', spawn: 'beacon', by: 'fade' });
  game.locked = true;
  LOCKS.forEach(({ gap: [x, y, w], wheel }) => addHatch(game, x, y, w, wheel[0] * TILE, wheel[1] * TILE));
  let top: number = TORRENT.startRow * TILE;
  let wait: number = TORRENT.waitMs;
  let quake = 0;
  const g = game.add.graphics().setDepth(DEPTH.front + 2);
  listen(game, 'update', () => {
    const { player, fx } = game;
    const { delta } = game.game.loop;
    if (player.frozen) return;
    wait -= delta;
    quake -= delta;
    if (wait < 0) top = Math.min(top - (TORRENT.speed * delta) / 1000, player.y + TORRENT.leashPx);
    if (quake < 0) {
      quake = 1100 + Math.random() * 900;
      fx.shake(4, 320);
      fx.puff(player.x + (Math.random() - 0.5) * 320, player.y - 150, 1.4);
    }
    if (player.y - 8 < top) return;
    if (overrun(player, player.x, 'water')) top = player.y + TORRENT.retreatPx;
    if (state.data.hp > 0) player.leap(470);
  });
  listen(game, 'prerender', () => {
    const view = game.cameras.main.worldView;
    const { now } = game.time;
    g.clear();
    if (top > view.bottom + 10) return;
    g.fillStyle(0x4a9ab4, 0.82).fillRect(view.x, top, view.width, Math.max(0, view.bottom - top) + 4);
    for (let i = 0; i < view.width; i += 10) g.fillStyle(i % 20 ? 0xffffff : 0xc8f0f8, 0.95).fillRect(view.x + i, top - 4 + Math.sin(i / 17 + now / 90) * 4, 10, 8);
  });
  if (!state.has('C3-wall')) void game.wait(600).then(async () => {
    await game.talk('C3-wall');
    state.set('C3-wall');
  });
  void game.until(() => game.player.y < 13 * TILE && game.player.x > 32 * TILE && game.player.grounded && !game.player.frozen).then(() => void crown(game));
};

/** Arriba: el río pasa de largo, Miri llama por la radio y recién entonces se cambia de lugar. */
async function crown(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  state.set(RIVER_FLAG);
  state.healFully();
  state.save({ room: 'u_canal', spawn: 'left' });
  audio.sfx('boom');
  game.fx.shake(7, 1400);
  game.fx.whiteout(420);
  audio.music('none');
  await game.wait(1500);
  ui.letterbox(true);
  audio.music('river');
  await game.wait(900);
  await ui.talk('C3-wall-top');
  await game.wait(500);
  await ui.interlude('room.u_canal', 'time.dawn');
  ui.letterbox(false);
  game.travel({ room: 'u_canal', spawn: 'left', by: 'fade' });
}

function addHatch(game: GameScene, x: number, y: number, w: number, wx: number, wy: number): void {
  const plates = [0, 3].filter((dx) => dx < w).map((dx) => {
    const plate = game.physics.add.staticImage((x + dx) * TILE, y * TILE, ATLAS, 'prop/hatchplate').setOrigin(0).setDepth(DEPTH.tiles + 1).refreshBody();
    game.addBarrier(plate as unknown as Phaser.Physics.Arcade.Image);
    return plate;
  });
  const image = game.add.image(wx, wy, ATLAS, 'prop/sluicewheel').setScale(1.3).setDepth(DEPTH.prop + 5);
  let done = false;
  const open = (): void => {
    if (done) return;
    done = true;
    audio.sfx('gate');
    game.fx.shake(5, 260);
    image.setTint(0x8affc0);
    game.tweens.add({ targets: image, angle: 540, duration: 700 });
    plates.forEach((plate, i) => {
      plate.body.enable = false;
      game.tweens.add({ targets: plate, x: plate.x + (i ? 1 : -1) * 3 * TILE, alpha: 0, duration: 420 });
    });
  };
  game.combat.hittables.push({ rect: { x: wx - 22, y: wy - 22, w: 44, h: 46 }, onHit: open });
  game.things.addCrank(wx, wy, open, () => !done);
}

export const crestStories: Record<string, Story> = { h_walk: walk, h_ledger: wind, h_hall: hall, h_wall: wall };
