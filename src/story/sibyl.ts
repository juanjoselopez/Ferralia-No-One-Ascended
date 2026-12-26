/** El Archivo, capítulo 11.2: un pasillo con nombres, una luz que sigue despierta y una radio que llama todas las noches a la misma hora. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import type { Story } from './index';
import { LightWall } from './lightwall';
import { release } from './stands';
import { talkOnce } from './undercity';

const FLOOR = 26;
const hall: Story = (game) => talkOnce(game, 36, 'C11-hall');

/** Dónde está la luz que queda, según con quién habla. En px. */
const SEAT = { home: [26 * TILE, 16 * TILE], door: [20 * TILE, 17 * TILE], eco: [17 * TILE, 21 * TILE], low: [23 * TILE, 21.4 * TILE], radio: [36 * TILE, 20 * TILE] } as const;
/** Hasta dónde alumbra ella, y cuánto alumbran entre todas las que se acuerdan. En px. */
const SHINE = { own: 150, wall: 250 } as const;

/** SIBYL no tiene cara. Tiene una luz, y se le nota todo. */
class Watcher {
  private readonly orb: Phaser.GameObjects.Container;
  private readonly halo: Phaser.GameObjects.Image;

  constructor(private readonly game: GameScene) {
    const [x, y] = SEAT.home;
    this.halo = game.fx.glow(x, y, 1.7).setDepth(DEPTH.prop + 7);
    const light = { x, y, r: SHINE.own, on: true };
    game.gloom?.lights.push(light);
    const core = game.add.circle(0, 0, 8, 0xfff4c8);
    const heart = game.add.circle(0, 0, 4, 0xffffff);
    const ring = game.add.circle(0, 0, 13).setStrokeStyle(2, 0xffd878, 0.9);
    this.orb = game.add.container(x, y, [ring, core, heart]).setDepth(DEPTH.prop + 8);
    listen(game, 'update', () => {
      const beat = Math.sin(game.time.now / 620);
      ring.setScale(1 + beat * 0.08);
      this.halo.setPosition(this.orb.x, this.orb.y).setAlpha(0.72 + beat * 0.08);
      Object.assign(light, { x: this.orb.x, y: this.orb.y });
    });
  }

  to(seat: keyof typeof SEAT, ms = 1300): void {
    const [x, y] = SEAT[seat];
    this.game.tweens.add({ targets: this.orb, x, y, duration: ms, ease: 'Sine.inOut' });
  }
}

const archive: Story = (game) => {
  const watcher = new Watcher(game);
  const wall = new LightWall(game, 26 * TILE, 14.6 * TILE);
  if (state.has('C11-call')) {
    watcher.to('radio', 10);
    return game.ui.hint('hint.rise11', 6000);
  }
  const { player, ui, cameras: { main } } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  void game.wait(900).then(async () => {
    await player.walkTo(15 * TILE);
    main.stopFollow().pan(24 * TILE, 18.75 * TILE, 2000, 'Sine.easeInOut');
    await game.wait(1500);
    // Gira hacia la puerta.
    watcher.to('door', 1700);
    audio.sfx('hum');
    await game.wait(1900);
    await meeting(game, watcher, wall);
    await fourteenth(game, watcher);
    main.startFollow(player, true, 0.14, 0.16, 0, 34);
    release(game);
    audio.music('uprun');
    ui.hint('hint.rise11', 6000);
  });
};

/** Lo que el juego vino diciendo desde el título. */
async function meeting(game: GameScene, watcher: Watcher, wall: LightWall): Promise<void> {
  const { ui, player } = game;
  audio.music('archive');
  await ui.talk('C11-05', (line) => {
    if (line === 7) watcher.to('eco');
    if (line === 13) watcher.to('door');
  });
  await player.walkTo(20 * TILE);
  await game.wait(500);
  audio.music('none');
  await ui.talk('C11-05-212', (line) => line === 6 && watcher.to('home', 2400));
  await game.wait(2600);
  audio.music('archive');
  const memory = { x: 26 * TILE, y: 19 * TILE, r: SHINE.wall, on: false };
  game.gloom?.lights.push(memory);
  await ui.talk('C11-05-why', (line) => {
    memory.on = line < 5;
    if (line === 1) wall.show('river');
    if (line === 2) wall.show('tap');
    if (line === 3) wall.show('city');
    if (line === 4) wall.darken(520);
  });
  player.pose('rook/sit');
  wall.clear();
  await game.wait(1500);
  watcher.to('low', 1800);
  await ui.talk('C11-05-name', (line) => line === 9 && watcher.to('low', 900));
  state.set('C11-05');
}

/** La llamada. Cuatro minutos después no queda nada de lo que había. */
async function fourteenth(game: GameScene, watcher: Watcher): Promise<void> {
  const { ui, player, cameras: { main } } = game;
  await game.wait(700);
  await ui.talk('C11-radio', (line) => {
    if (line !== 2) return;
    player.pose('rook/idle');
    player.face(1);
    watcher.to('radio');
  });
  audio.music('none');
  void player.walkTo(35 * TILE);
  main.pan(32 * TILE, main.midPoint.y, 1500, 'Sine.easeInOut');
  const dial = game.fx.glow(38 * TILE, (FLOOR - 1.6) * TILE, 0.8, true);
  audio.sfx('hum');
  await game.wait(2300);
  audio.sfx('step');
  await game.wait(900);
  await ui.talk('C11-call', (line) => {
    if (line === 8) audio.music('chamber');
  });
  await ui.talk(state.has('night.13') ? 'C11-call-sign' : 'C11-call-sign-short', (line) => {
    if (line === 2 && state.has('night.13')) audio.sfx('clank');
  });
  audio.music('none');
  await game.wait(600);
  audio.sfx('knock');
  await game.wait(420);
  audio.sfx('knock');
  await ui.talk('C11-call-end', (line) => {
    if (line === 2) audio.sfx('crack');
    if (line !== 4) return;
    audio.sfx('boom');
    dial.setAlpha(0.15);
  });
  state.set('C11-call');
  await game.wait(1500);
  audio.sfx('quake');
  game.fx.shake(4, 900);
  await ui.talk('C11-07', (line) => {
    if (line === 3) void copy(game);
  });
  state.set('C11-07');
  state.healFully();
  state.save({ room: 'ar_sibyl', spawn: 'right' });
}

/** Un cristal se desprende de la pared, y cabe en un abrigo. */
async function copy(game: GameScene): Promise<void> {
  const { player } = game;
  const shard = game.add.image(player.x + 40, 8 * TILE, ATLAS, 'item/crystal/0').setDepth(DEPTH.fx);
  const shine = game.fx.glow(shard.x, shard.y, 0.7, true);
  audio.sfx('glint');
  await new Promise<void>((resolve) => game.tweens.add({ targets: [shard, shine], x: player.x + 6, y: player.y - 20, duration: 1500, ease: 'Sine.inOut', onComplete: () => resolve() }));
  shard.destroy();
  shine.destroy();
  audio.sfx('pickup');
}

export const sibylStories: Record<string, Story> = { ar_hall: hall, ar_sibyl: archive };
