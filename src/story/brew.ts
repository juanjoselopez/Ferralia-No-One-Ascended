/** Piletas de la Sala de mezclas: cada llave vierte un líquido, y la tercera vez se vacía sola. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { BUBBLE, LIQUID_TINT, POOL } from '../config/liquids';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { type BrewDef, type LatchDef, type Liquid, overlaps, type Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { panned } from '../systems/hearing';
import { Bubble, FoamRaft, FoamStep, Fume, type Product } from '../systems/mixture';

const FUME_EVERY_MS = 2600;
/** Lo que tarda el ácido en comerse una reja. */
const MELT_MS = 1100;
const TAP_REST_MS = 700;
const BRAWL_PX = 72;

export function addBrew(game: GameScene, { pool: [column, w, rim, depth], taps, lift, melts }: BrewDef): void {
  const [left, top, width, bottom] = [column * TILE, rim * TILE, w * TILE, (rim + depth) * TILE];
  const center = left + width / 2;
  const g = game.add.graphics().setDepth(DEPTH.front - 1);
  const wheels = new Map<Liquid, Phaser.GameObjects.Image>();
  let held: Liquid[] = [];
  /** De 0 a 1: cuánto se llenó. */
  let level = 0;
  let clock = 0;
  let acid = 0;
  let solid: Product | undefined;
  const lock = melts && !state.has(melts.id) ? addRust(game, melts) : undefined;

  const drain = (): void => {
    if (held.length) audio.sfx('splash', panned(game, center, top));
    held = [];
    solid?.destroy();
    solid = undefined;
    for (const [liquid, wheel] of wheels) wheel.setFrame(`prop/brewvalve/${liquid}/0`);
  };

  const pour = (liquid: Liquid): void => {
    // La misma llave otra vez, o una tercera, la vacía.
    if (held.includes(liquid)) return drain();
    if (held.length === 2) drain();
    level = held.length ? level : 0;
    held.push(liquid);
    wheels.get(liquid)?.setFrame(`prop/brewvalve/${liquid}/1`);
    clock = 0;
    acid = 0;
    const mix = [...held].sort().join();
    solid?.destroy();
    solid = undefined;
    if (mix === 'green,white') {
      game.fx.puff(center, bottom - 14, 2.4);
      audio.sfx('freeze', panned(game, center, top));
      return void game.time.delayedCall(420, drain);
    }
    if (mix === 'blue,white') solid = new FoamRaft(game, center, top - 2, lift * TILE);
    if (mix === 'white') solid = new FoamStep(game, center, top - 3 * TILE + 6, Infinity, 1);
    audio.sfx('splash', panned(game, center, top));
  };

  for (const [liquid, x, y] of taps) addTap(game, liquid, x, y, wheels, () => {
    // Pelear al lado de una llave abierta no la cierra: ese golpe era para otro.
    const brawl = held.includes(liquid) && game.combat.enemies.some((enemy) => enemy.active && Math.abs(enemy.x - x * TILE) < BRAWL_PX && Math.abs(enemy.y - y * TILE) < BRAWL_PX);
    if (!brawl) pour(liquid);
  });

  listen(game, 'update', () => {
    const dt = game.game.loop.delta;
    level = held.length ? Math.min(1, level + dt / POOL.fillMs) : Math.max(0, level - dt / POOL.drainMs);
    draw();
    if (solid && !solid.tick(dt)) solid = undefined;
    if (game.player.frozen || !held.length || level < 1) return;
    clock -= dt;
    const mix = [...held].sort().join();
    const surface: Rect = { x: left + 2, y: top + 6, w: width - 4, h: bottom - top - 6 };
    if (held.includes('green') && !held.includes('white') && overlaps(surface, game.player.hitbox())) game.spills.touch();
    if (mix === 'green' && lock) {
      acid += dt;
      lock.eat(acid / MELT_MS);
    }
    if (clock > 0) return;
    if (mix === 'blue') {
      clock = BUBBLE.everyMs;
      game.spills.grow(new Bubble(game, center + (Math.random() - 0.5) * Math.max(0, width - 48), top + 10, lift * TILE));
    } else if (mix === 'blue,green') {
      clock = FUME_EVERY_MS;
      for (const way of [-1, 1]) game.spills.grow(new Fume(game, center + way * (width / 2 + 14), top, way));
    }
  });

  /** Cuerpo, superficie y una marca propia: burbujas, rayas o puntos, para quien no distingue los colores. */
  function draw(): void {
    g.clear();
    if (level <= 0) return;
    const last = held.at(-1) ?? 'green';
    const { body, top: shine, mark } = LIQUID_TINT[held.length === 2 && held.includes('blue') ? (held.find((liquid) => liquid !== 'blue') ?? last) : last];
    const high = (bottom - top - 7) * level;
    const y = bottom - high;
    const now = game.time.now;
    g.fillStyle(body, 0.82).fillRect(left, y, width, high);
    for (let px = 0; px < width; px += 4) g.fillStyle(shine, 1).fillRect(left + px, y + Math.round(Math.sin((left + px) / 11 + now / 380) * 1.4) - 1, 4, 3);
    for (let i = 0; i < w * 1.4; i++) {
      const x = left + 6 + ((i * 0.618) % 1) * (width - 12);
      const up = ((now / 26 + i * 37) % Math.max(8, high - 6));
      g.fillStyle(mark, 0.85);
      if (last === 'green') g.fillCircle(x, bottom - up, 1.8);
      else if (last === 'blue') g.fillRect(x - 4, bottom - up, 8, 1);
      else g.fillRect(x, y + 8 + ((i * 13) % Math.max(4, high - 10)), 2, 2);
    }
  }
}

/** Rueda que se abre a golpes. El dibujo del centro repite la marca del líquido. */
function addTap(game: GameScene, liquid: Liquid, column: number, row: number, wheels: Map<Liquid, Phaser.GameObjects.Image>, onTurn: () => void): void {
  const [x, floor] = [column * TILE, row * TILE];
  const image = game.add.image(x, floor + 1, ATLAS, `prop/brewvalve/${liquid}/0`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  wheels.set(liquid, image);
  let rest = 0;
  const turn = (): void => {
    if (game.time.now < rest) return;
    rest = game.time.now + TAP_REST_MS;
    audio.sfx('wheel', panned(game, x, floor));
    game.tweens.add({ targets: image, scale: { from: 1.2, to: 1 }, duration: 240, ease: 'Back.out' });
    onTurn();
  };
  game.combat.hittables.push({ rect: { x: x - 14, y: floor - 46, w: 28, h: 46 }, onHit: turn });
}

/** Reja comida por el óxido: el ácido termina el trabajo. */
function addRust(game: GameScene, { id, column, floor }: LatchDef): { eat(part: number): void } {
  const [x, y] = [(column + 0.5) * TILE, (floor - 2) * TILE];
  const door = game.physics.add.staticImage(x, y, ATLAS, 'prop/gate').setDepth(DEPTH.prop + 5).setTint(0xc87a4a);
  door.body.setSize(TILE, 4 * TILE);
  game.addBarrier(door as unknown as Phaser.Physics.Arcade.Image);
  let gone = false;
  return { eat: (part) => {
    if (gone) return;
    door.setAlpha(1 - part * 0.7);
    if (Math.random() < 0.12) game.fx.puff(x + (Math.random() - 0.5) * 12, y + (Math.random() - 0.5) * 56, 0.6);
    if (part < 1) return;
    gone = true;
    state.set(id);
    state.keep();
    audio.sfx('freeze', panned(game, x, y));
    game.barriers.splice(game.barriers.indexOf(door as unknown as Phaser.Physics.Arcade.Image), 1);
    door.destroy();
    game.eco?.celebrate();
  } };
}
