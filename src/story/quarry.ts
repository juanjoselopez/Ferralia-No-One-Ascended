/** Lo propio de Veta Hueca: techo suelto, puntales, vagonetas y las rocas que abren las Cargas y el Martillo. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { CART, GRAVITY, LOOSE, NOISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { overlaps, type CartDef, type Rect, type StrutDef, type Theme } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Hittable } from '../systems/combat';
import { panned } from '../systems/hearing';
import { addBreakable } from './waterworks';

export function buildQuarry(game: GameScene): void {
  const { loose = [], struts = [], carts = [], marks = [], hardrocks = [] } = game.room.def;
  loose.forEach(([x, y, w]) => {
    for (let i = 0; i < w; i += 2) game.rocks.push(new LooseRock(game, (x + i + 1) * TILE, y * TILE));
  });
  struts.forEach((strut) => addStrut(game, strut));
  carts.forEach((cart) => addCart(game, cart));
  const wall = (column: number, floor: number) => [[column * TILE, (floor - 4) * TILE] as const];
  marks.forEach(({ id, column, floor }) => addBreakable(game, id, 'seismic', 'prop/markrock', wall(column, floor), [TILE, 4 * TILE]));
  hardrocks.forEach(({ id, column, floor }) => addBreakable(game, id, 'hammer', 'prop/hardrock', wall(column, floor), [TILE, 4 * TILE]));
}

// -------------------------------------------------------- techo suelto

const ROCK_HALF = 13;
/** El techo toma el color de la roca de cada zona. */
export const rockTint = (game: GameScene): number => ({ geode: 0xa89cf0, vein: 0xd89090 } as Partial<Record<Theme, number>>)[game.room.def.theme] ?? 0xffffff;

/** Un trozo de techo. Si lo alcanza un ruido, tiembla, cae y al rato se vuelve a juntar. */
export class LooseRock {
  private readonly image: Phaser.GameObjects.Image;
  private mode: 'hang' | 'warn' | 'fall' | 'gone' = 'hang';
  private left = 0;
  private vy = 0;
  readonly y: number;

  constructor(private readonly game: GameScene, readonly x: number, private readonly top: number) {
    this.y = top + 10;
    this.image = game.add.image(x, top - 2, ATLAS, `prop/looserock/${Math.floor(x / TILE) % 3}`).setOrigin(0.5, 0).setDepth(DEPTH.tiles + 1).setTint(rockTint(game));
    const forget = game.noise.add(this);
    this.image.once('destroy', forget);
    listen(game, 'update', () => this.tick(Math.min(40, game.game.loop.delta)));
  }

  get hanging(): boolean {
    return this.mode === 'hang';
  }

  hear(): void {
    if (this.mode === 'hang') this.loosen();
  }

  /** Empieza a caer, con aviso. `delay` escalona varias. */
  loosen(delay = Math.random() * 120): void {
    if (this.mode !== 'hang') return;
    this.mode = 'warn';
    this.left = LOOSE.warnMs + delay;
    audio.sfx('creak', panned(this.game, this.x, this.y, 0.7));
  }

  private tick(dt: number): void {
    const { image, game } = this;
    if (game.player.frozen && this.mode !== 'fall') return;
    this.left -= dt;
    if (this.mode === 'warn') {
      image.x = this.x + (Math.floor(this.left / 40) % 2 ? 1 : -1);
      if (Math.random() < dt / 90) game.fx.puff(this.x + (Math.random() - 0.5) * 24, this.top + 14, 0.35);
      if (this.left > 0) return;
      this.mode = 'fall';
      this.vy = 40;
      image.x = this.x;
      return;
    }
    if (this.mode === 'fall') return this.fall(dt);
    if (this.mode === 'gone' && this.left <= 0) {
      this.mode = 'hang';
      image.setPosition(this.x, this.top - 2).setVisible(true).setAlpha(0);
      game.tweens.add({ targets: image, alpha: 1, duration: 500 });
    }
  }

  private fall(dt: number): void {
    const { image, game } = this;
    this.vy = Math.min(460, this.vy + (GRAVITY * dt) / 1000);
    image.y += (this.vy * dt) / 1000;
    const rect: Rect = { x: this.x - ROCK_HALF, y: image.y, w: ROCK_HALF * 2, h: 22 };
    let struck = game.combat.hazards.strike(rect, this.x + (game.player.x < this.x ? 1 : -1));
    for (const enemy of [...game.combat.enemies]) {
      if (!enemy.active || !overlaps(rect, enemy.hitbox())) continue;
      enemy.takeHit({ damage: LOOSE.damage, x: this.x, y: image.y, kind: 'shot', heavy: true, rubble: true });
      struck = true;
    }
    if (!struck && image.y + 20 < game.room.supportBelow(this.x, image.y + 4) && image.y < game.room.heightPx) return;
    this.mode = 'gone';
    this.left = LOOSE.backMs;
    image.setVisible(false);
    audio.sfx('rubble', panned(game, this.x, image.y));
    game.fx.puff(this.x - 8, image.y + 16, 1);
    game.fx.puff(this.x + 8, image.y + 14, 0.8);
    game.noise.emit({ x: this.x, y: image.y, power: LOOSE.power, source: this, harsh: true });
    game.rubble.forEach((react) => react(this.x, image.y + 20));
  }
}

// ----------------------------------------------------------- puntales

const SLAB = { speed: 380, damage: 24 } as const;
const STRUT_PX = 64;

/** Un golpe parte el puntal y la losa se viene abajo. */
/** En las Naves de soldadura lo que cuelga es chapa, no piedra. */
const SLAB_LOOK: Partial<Record<Theme, string>> = { weld: 'prop/container/3x1', dry: 'prop/container/3x1' };

function addStrut(game: GameScene, { id, x, floor, slab: [sx, sy, w], drop }: StrutDef): void {
  const fallen = Boolean(id && state.has(id));
  const [left, top, bottom] = [sx * TILE, sy * TILE, drop * TILE];
  const pieces = Array.from({ length: Math.round(w / 3) }, (_, i) => {
    const piece = game.physics.add.image(left + i * 3 * TILE, fallen ? bottom : top, ATLAS, SLAB_LOOK[game.room.def.theme] ?? 'prop/slab').setOrigin(0).setDepth(DEPTH.tiles + 1);
    piece.body.setAllowGravity(false).setImmovable(true);
    game.addBarrier(piece);
    return piece;
  });
  const height = floor * TILE - top - TILE;
  const stump = game.add.image(x * TILE, floor * TILE + 1, ATLAS, 'prop/strut/1').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4).setVisible(fallen);
  if (fallen) return;
  // Un puntal alto son varios, uno sobre otro.
  const posts = Array.from({ length: Math.ceil(height / STRUT_PX) }, (_, i) => game.add.image(x * TILE, floor * TILE + 1 - Math.min(i * STRUT_PX, height - STRUT_PX), ATLAS, 'prop/strut/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4));
  const target: Hittable = { rect: { x: x * TILE - 8, y: floor * TILE - height, w: 16, h: height }, onHit: () => {
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    posts.forEach((post) => post.destroy());
    stump.setVisible(true);
    audio.sfx('crack');
    game.fx.puff(stump.x, floor * TILE - height / 2, 1);
    if (id) {
      state.set(id);
      state.keep();
    }
    void game.wait(220).then(() => pieces.forEach((piece) => piece.setVelocityY(SLAB.speed)));
  } };
  game.combat.hittables.push(target);
  let landed = false;
  listen(game, 'update', () => {
    const lead = pieces[0];
    if (landed || !lead?.body.velocity.y) return;
    const rect: Rect = { x: left, y: lead.y + 8, w: w * TILE, h: 18 };
    if (overlaps(rect, game.player.hitbox()) && game.player.y > lead.y + 20) game.player.hurt(1, game.player.x + 1, false);
    for (const enemy of [...game.combat.enemies]) if (enemy.active && overlaps(rect, enemy.hitbox()) && enemy.y > lead.y + 16) enemy.takeHit({ damage: SLAB.damage, x: enemy.x + 1, y: lead.y, kind: 'melee', heavy: true, rubble: true });
    if (lead.y < bottom - 4) return;
    landed = true;
    pieces.forEach((piece) => piece.body.reset(piece.x, bottom));
    settle(game, left, bottom, w * TILE);
  });
}

/** La losa ya está en el suelo: polvo, ruido, y nadie queda debajo. */
function settle(game: GameScene, x: number, y: number, w: number): void {
  const { player } = game;
  audio.sfx('rubble');
  game.fx.shake(5, 200);
  for (let i = 0; i <= w; i += 24) game.fx.puff(x + i, y + 14, 1);
  game.noise.emit({ x: x + w / 2, y, power: NOISE.charged });
  if (player.x > x - 8 && player.x < x + w + 8 && player.y > y + 4 && player.y - 40 < y + TILE) player.body.reset(player.x < x + w / 2 ? x - 12 : x + w + 12, player.y);
}

// ---------------------------------------------------------- vagonetas

const CART_W = 52;

/** Arranca con el peso de Rook, espera al final y vuelve sola. */
function addCart(game: GameScene, { from, to, y, speed = CART.speed }: CartDef): void {
  const [start, end, rail] = [from * TILE, to * TILE, y * TILE];
  const way = Math.sign(end - start);
  drawRail(game, Math.min(start, end) - 30, Math.max(start, end) + 30, rail);
  const cart = game.physics.add.image(start, rail - 22, ATLAS, 'prop/cart').setOrigin(0.5, 0).setDepth(DEPTH.front);
  cart.body.setAllowGravity(false).setImmovable(true).setSize(CART_W, 10).setOffset((cart.width - CART_W) / 2, 2);
  cart.body.checkCollision.down = cart.body.checkCollision.left = cart.body.checkCollision.right = false;
  game.rafts.push(cart);
  const { player } = game;
  game.physics.add.collider(player, cart, undefined, () => player.body.velocity.y >= 0 && !player.dropping);
  let idle = 0;
  let squeal = 0;
  listen(game, 'update', () => {
    const dt = game.game.loop.delta;
    const aboard = player.grounded && Math.abs(player.x - cart.x) < CART_W / 2 + 6 && Math.abs(player.y - cart.y - 2) < 8;
    idle = aboard ? 0 : idle + dt;
    const goal = aboard ? end : idle > CART.restMs ? start : cart.x;
    const far = goal - cart.x;
    const wish = player.frozen || Math.abs(far) < 3 ? 0 : Math.sign(far) * (aboard ? speed : speed * 1.4);
    cart.setVelocityX(Phaser.Math.Linear(cart.body.velocity.x, wish, Math.min(1, dt / 220)));
    if (Math.abs(far) < 3 && !wish) cart.setVelocityX(0);
    squeal -= dt;
    if (Math.abs(cart.body.velocity.x) < 40 || squeal > 0) return;
    squeal = 420;
    audio.sfx('wheel', panned(game, cart.x, cart.y, 0.7));
    game.noise.emit({ x: cart.x + way * 10, y: cart.y, power: NOISE.land });
  });
}

function drawRail(game: GameScene, x1: number, x2: number, y: number): void {
  const g = game.add.graphics().setDepth(DEPTH.prop + 3);
  g.lineStyle(3, 0x2a1e22).lineBetween(x1, y + 6, x2, y + 6);
  for (let x = x1 + 8; x < x2; x += 18) g.fillStyle(0x5a4030).fillRect(x, y + 6, 8, 5);
  g.lineStyle(1.5, 0xb0a498).lineBetween(x1, y + 5, x2, y + 5);
  for (let x = x1 + 24; x < x2 - 10; x += 96) {
    const floor = Math.min(game.room.floorBelow(x, y + 16), y + 200);
    if (floor > y + 20) g.lineStyle(4, 0x3a2a2a).lineBetween(x, y + 10, x - 8, floor).lineBetween(x, y + 10, x + 8, floor);
  }
}
