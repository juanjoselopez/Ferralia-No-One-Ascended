/** La subida, capítulo 11.2: el agua viene detrás, y por primera vez la ciudad entera se enciende por delante. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH, TILE, VIEW_H, VIEW_W } from '../config/display';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { label } from '../ui/widgets';
import { overrun } from '../systems/pursuit';
import type { Story } from './index';

/** El agua no perdona, pero espera: nunca queda tan lejos que no se la oiga. */
const FLOOD = { waitMs: 2600, speed: 58, rush: 150, farPx: 250, nearPx: 90, ease: 0.62, backPx: 120, toss: 520, shieldMs: 1300 } as const;
const HOUSE = { from: 168, to: 10, step: 4, aheadPx: 210, w: 13, h: 19, columns: [2.6, 6, 9.4, 33.2, 36.6, 40] } as const;
/** Los dos edificios entre los que se sube, en columnas; en el medio se ve la ciudad. */
const WALLS = [[1, 11.6], [32, 11]] as const;
/** La ciudad empieza a oscuras y se va encendiendo con quien sube. */
const DUSK = { color: 0x081a30, from: 0.74, to: 0.12 } as const;
const COUNTED = 941;
const TOP = 24;

interface Window {
  x: number;
  y: number;
  glow: number;
  lit: boolean;
}

/** Ventanas a los costados del pozo. Cada una es alguien. */
class Facade {
  private readonly windows: Window[] = [];
  private readonly art: Phaser.GameObjects.Graphics;
  private readonly tally: Phaser.GameObjects.BitmapText;
  private readonly dusk: Phaser.GameObjects.Rectangle;
  count = 0;

  constructor(private readonly game: GameScene) {
    this.dusk = game.add.rectangle(0, 0, VIEW_W, VIEW_H, DUSK.color).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.prop - 5);
    const dark = game.add.graphics().setDepth(DEPTH.prop - 3);
    for (const [x, w] of WALLS) {
      dark.fillStyle(0x14304a, 1).fillRect(x * TILE, 0, w * TILE, game.room.heightPx);
      for (let y = 0; y < game.room.heightPx; y += HOUSE.step * TILE) dark.fillStyle(0x1e4260, 1).fillRect(x * TILE, y + 40, w * TILE, 3).fillStyle(0x0c2034, 1).fillRect(x * TILE, y + 43, w * TILE, 2);
      const inner = x > 20 ? x * TILE : (x + w) * TILE - 4;
      dark.fillStyle(0x2a5474, 1).fillRect(inner, 0, 4, game.room.heightPx);
    }
    for (let row = HOUSE.from; row > HOUSE.to; row -= HOUSE.step) for (const column of HOUSE.columns) {
      if (game.room.isSolid(column * TILE + 6, row * TILE + 8)) continue;
      const [x, y] = [Math.round(column * TILE), row * TILE];
      this.windows.push({ x, y, glow: 0, lit: false });
      dark.fillStyle(0x0e2a40, 0.85).fillRect(x - 2, y - 2, HOUSE.w + 4, HOUSE.h + 4).fillStyle(0x1c4058, 1).fillRect(x, y, HOUSE.w, HOUSE.h);
    }
    this.art = game.add.graphics().setDepth(DEPTH.prop - 2);
    this.tally = label(game, 0, 0, '', COLOR.gold).setDepth(DEPTH.fx + 2).setOrigin(0.5, 1);
  }

  /** Se encienden delante de quien sube, en orden. */
  tick(dt: number, eyes: number): void {
    const view = this.game.cameras.main.worldView;
    const waiting = this.windows.filter(({ lit, y }) => !lit && y > eyes - HOUSE.aheadPx);
    const next = waiting[0];
    if (next) {
      next.lit = true;
      this.count = Math.round((this.windows.filter(({ lit }) => lit).length / this.windows.length) * COUNTED);
      if (this.count % 3 === 0) audio.sfx('glint');
    }
    this.dusk.setAlpha(DUSK.to + (DUSK.from - DUSK.to) * (1 - this.count / COUNTED));
    this.art.clear();
    for (const window of this.windows) {
      if (!window.lit) continue;
      window.glow = Math.min(1, window.glow + dt / 260);
      const { x, y, glow } = window;
      if (y > view.bottom + 30 || y < view.y - 30) continue;
      this.art.fillStyle(0xffe08a, glow * 0.16).fillRect(x - 7, y - 7, HOUSE.w + 14, HOUSE.h + 14);
      this.art.fillStyle(0xffd878, glow).fillRect(x, y, HOUSE.w, HOUSE.h).fillStyle(0xfff6d0, glow).fillRect(x + 2, y + 2, HOUSE.w - 4, 7);
      this.art.fillStyle(0x7a5a3a, glow).fillRect(x + 6, y, 1, HOUSE.h).fillRect(x, y + 10, HOUSE.w, 1);
    }
    const { eco } = this.game;
    this.tally.setVisible(Boolean(eco) && this.count > 4);
    if (eco) this.tally.setText(String(this.count)).setPosition(Math.round(eco.x), Math.round(eco.y) - 12);
  }

  hush(): void {
    this.tally.destroy();
  }
}

/** Sube a la vista. Quien se deja alcanzar recibe un golpe y un empujón hacia arriba. */
class Torrent {
  y: number;
  stopped = false;
  private left = 0;
  private speed = 0;
  private readonly art: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene, floor: number) {
    this.y = floor * TILE + 60;
    this.left = FLOOD.waitMs;
    this.art = game.add.graphics().setDepth(DEPTH.front);
  }

  tick(dt: number): void {
    const { player, fx } = this.game;
    this.left -= dt;
    if (this.left <= 0 && !this.stopped && !player.frozen) {
      const far = this.y - player.y;
      const wish = far > FLOOD.farPx ? FLOOD.rush : far < FLOOD.nearPx ? FLOOD.speed * FLOOD.ease : FLOOD.speed;
      this.speed += (wish - this.speed) * Math.min(1, dt / 400);
      this.y -= (this.speed * dt) / 1000;
      if (player.y - 6 > this.y) this.bite();
    }
    this.draw();
    if (Math.random() < dt / 420) fx.puff(this.game.cameras.main.worldView.x + Math.random() * 640, this.y - 2, 0.7);
  }

  private bite(): void {
    const { player, fx } = this.game;
    overrun(player, player.x);
    player.leap(FLOOD.toss);
    player.shield(FLOOD.shieldMs);
    fx.bubbles(player.x, player.y - 8, 14);
    fx.shake(5, 260);
    audio.sfx('splash');
    // La ola rompe, y tarda en juntarse otra vez.
    this.y += FLOOD.backPx;
    this.speed = 0;
  }

  private draw(): void {
    const { art, game } = this;
    const view = game.cameras.main.worldView;
    const { now } = game.time;
    art.clear();
    if (this.y > view.bottom + 20) return;
    const bottom = view.bottom + 20;
    const crest = (x: number, k: number): number => this.y + Math.sin(x / 31 + now / 210 + k) * 5 + Math.sin(x / 13 - now / 130) * 2.4;
    for (const [k, color, alpha, drop] of [[0, 0x1e6a94, 0.82, 0], [2, 0x103e62, 0.7, 26]] as const) {
      art.fillStyle(color, alpha).beginPath().moveTo(view.x, bottom);
      for (let x = view.x; x <= view.right + 8; x += 8) art.lineTo(x, crest(x, k) + drop);
      art.lineTo(view.right + 8, bottom).closePath().fillPath();
    }
    art.lineStyle(3, 0xf0fcff, 0.95).beginPath();
    for (let x = view.x; x <= view.right + 8; x += 8) (x === view.x ? art.moveTo(x, crest(x, 0)) : art.lineTo(x, crest(x, 0)));
    art.strokePath();
    for (let i = 0; i < 26; i++) {
      const x = view.x + ((i * 97 + now * 0.06 * (1 + (i % 3))) % 660);
      art.fillStyle(0xe6f8ff, 0.7).fillRect(x, crest(x, 0) + 5 + ((i * 13 + now * 0.03) % 40), 2 + (i % 3) * 2, 2);
    }
  }
}

const climb: Story = (game) => {
  const { player, ui } = game;
  const facade = new Facade(game);
  const torrent = new Torrent(game, 172);
  listen(game, 'update', () => {
    const dt = Math.min(40, game.game.loop.delta);
    torrent.tick(dt);
    facade.tick(dt, player.y);
  });
  if (game.once('C11-run')) void ui.bark('C11-run');
  else ui.hint('hint.rise11', 5000);
  void game.until(() => player.y < TOP * TILE && player.grounded && !player.frozen).then(() => summit(game, facade, torrent));
};

/** Arriba se ve el cielo. Abajo quedó todo encendido. */
async function summit(game: GameScene, facade: Facade, torrent: Torrent): Promise<void> {
  const { player, ui, cameras: { main } } = game;
  torrent.stopped = true;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  facade.hush();
  audio.music('chamber');
  main.stopFollow();
  const { x, y } = main.midPoint;
  main.pan(x, y + 620, 3800, 'Sine.easeInOut');
  game.tweens.add({ targets: torrent, y: torrent.y + 900, duration: 3600, ease: 'Sine.inOut' });
  await game.wait(5000);
  await ui.talk('C11-run-end');
  main.pan(x, y, 2200, 'Sine.easeInOut');
  await game.wait(2300);
  state.set('C11-run-end');
  state.healFully();
  state.save({ room: 'la_ruin', spawn: 'start' });
  audio.music('none');
  ui.letterbox(false);
  await ui.interlude('room.la_ruin', 'time.after11');
  game.travel({ room: 'la_ruin', spawn: 'start', by: 'fade' });
}

export const uprunStories: Record<string, Story> = { up_run: climb };
