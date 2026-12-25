/** Lo propio de Verdín: charcos, duchas, piletas con llaves, canillas que gotean, espuma vieja, calmante y espejos rotos. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { CALM, SHOWER } from '../config/liquids';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { type LatchDef, overlaps, type Rect, type RelayDef, type SpoutDef, type TileRect, type TileStrip } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Blow, Hittable } from '../systems/combat';
import { panned } from '../systems/hearing';
import { addBrew } from './brew';
import { addGate } from './devices';

export function buildLaboratory(game: GameScene): void {
  const { puddles = [], showers = [], brews = [], spouts = [], foams = [], calms = [], relays = [] } = game.room.def;
  puddles.forEach((strip) => addPuddle(game, strip));
  showers.forEach(([x, floor]) => addShower(game, x, floor));
  brews.forEach((brew) => addBrew(game, brew));
  spouts.forEach((spout) => addSpout(game, spout));
  foams.forEach((foam) => addFoam(game, foam));
  if (calms.length) addCalm(game, calms);
  relays.forEach((relay) => addRelay(game, relay));
}

// ------------------------------------------------------------ charcos

/** Brilla y respira: se ve de lejos dónde no conviene pisar. */
function addPuddle(game: GameScene, [column, row, w]: TileStrip): void {
  const [x, floor, width] = [column * TILE, row * TILE, w * TILE];
  game.spills.pool(x + width / 2, floor, width / 2 - 3);
  const g = game.add.graphics().setDepth(DEPTH.item);
  game.gloom?.lights.push({ x: x + width / 2, y: floor - 6, r: 40 + width / 3, on: true, strength: 0.5 });
  const bubbles = Array.from({ length: Math.max(2, Math.round(w / 2)) }, (_, i) => ({ at: ((i + 0.5) * 0.618) % 1, phase: i * 1.7 }));
  listen(game, 'update', () => {
    const { worldView } = game.cameras.main;
    g.clear();
    if (x > worldView.right || x + width < worldView.x) return;
    const clock = game.time.now / 1000;
    g.fillStyle(0x4e9a34, 0.95).fillEllipse(x + width / 2, floor + 1, width - 4, 7);
    g.fillStyle(0xa8e85a, 0.9).fillEllipse(x + width / 2, floor, width - 10, 4 + Math.sin(clock * 2) * 0.8);
    for (const { at, phase } of bubbles) {
      const life = (clock * 0.7 + phase) % 1.6;
      if (life < 1) g.fillStyle(0xe0ffb0, 1 - life).fillCircle(x + 8 + at * (width - 16), floor - 2 - life * 14, 2.2 - life);
    }
  });
}

// ------------------------------------------------------------- duchas

function addShower(game: GameScene, column: number, row: number): void {
  const [x, floor] = [column * TILE, row * TILE];
  const image = game.add.image(x, floor + 1, ATLAS, 'prop/washer/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
  // El agua cae a la derecha del caño.
  const under = x + 5;
  let held = 0;
  let drip = 0;
  listen(game, 'update', () => {
    const { player, ailments, fx } = game;
    const dt = game.game.loop.delta;
    const inside = !player.frozen && Math.abs(player.x - under) < SHOWER.halfPx && Math.abs(player.y - floor) < 60;
    if (inside && !held) audio.sfx('splash', panned(game, x, floor, 0.5));
    image.setFrame(inside ? 'prop/washer/1' : 'prop/washer/0');
    if (!inside) return void (held = 0);
    const before = held;
    held += dt;
    drip -= dt;
    if (drip < 0) {
      drip = 90;
      fx.drip(under + (Math.random() - 0.5) * 18, floor - 40, 0xa8e0fa);
    }
    if (before < SHOWER.ms && held >= SHOWER.ms) {
      ailments.wash();
      audio.sfx('pickup');
      game.eco?.celebrate();
    }
  });
}

// ------------------------------------------------- canillas que gotean

const SPOUT = { warnMs: 520, fallMs: 380 } as const;

/** Avisa con una gota que se hincha y deja caer un chorro: lo que toque el suelo se queda ahí. */
function addSpout(game: GameScene, [liquid, column, row, ms, offset]: SpoutDef): void {
  const [x, y] = [column * TILE, row * TILE];
  game.add.image(x, y - 4, ATLAS, 'prop/spout').setOrigin(0.5, 0).setDepth(DEPTH.prop + 6);
  const drop = game.add.image(x, y + 20, ATLAS, 'fx/drop/0').setDepth(DEPTH.fx).setTint({ green: 0xa8e85a, blue: 0x8ad8ff, white: 0xffffff }[liquid]).setScale(0);
  let clock = offset * ms;
  let fell = false;
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    clock += game.game.loop.delta;
    if (clock >= ms) [clock, fell] = [clock - ms, false];
    const rest = ms - SPOUT.warnMs - SPOUT.fallMs;
    if (clock < rest) return void drop.setScale(0);
    if (clock < rest + SPOUT.warnMs) return void drop.setPosition(x, y + 21).setScale(((clock - rest) / SPOUT.warnMs) * 1.9);
    if (fell) return;
    const floor = game.room.supportBelow(x, y + 24);
    const t = (clock - rest - SPOUT.warnMs) / SPOUT.fallMs;
    drop.setPosition(x, y + 21 + (floor - y - 26) * t * t).setScale(1.7);
    if (liquid === 'green') game.combat.hazards.strike({ x: x - 6, y: drop.y - 8, w: 12, h: 16 }, x, 'poison');
    if (t < 0.94) return;
    fell = true;
    drop.setScale(0);
    if (Math.abs(game.player.x - x) < 420) game.spills.pour(liquid, x, floor - 4, ms * 0.8);
  });
}

// ------------------------------------------------------- espuma vieja

const FOAM_OPENERS: ReadonlySet<Blow | undefined> = new Set<Blow>(['mine', 'seismic']);

/** Se endureció hace años. La vuelan las minas; el ácido la deshace. */
function addFoam(game: GameScene, { id, column, floor }: LatchDef): void {
  if (state.has(id)) return;
  const [x, y] = [(column + 0.5) * TILE, floor * TILE];
  const wall = game.physics.add.staticImage(x, y - 2 * TILE, ATLAS, 'prop/foamwall').setDepth(DEPTH.tiles + 1);
  wall.body.setSize(TILE, 4 * TILE);
  game.addBarrier(wall as unknown as Phaser.Physics.Arcade.Image);
  const target: Hittable = { rect: { x: x - TILE, y: y - 4 * TILE, w: TILE * 2, h: 4 * TILE }, onHit: (_charged, blow) => {
    if (FOAM_OPENERS.has(blow)) return burst();
    audio.sfx('knock');
    game.fx.puff(x, y - 30, 0.6);
    game.ui.hint('hint.foam', 4000);
  } };
  game.combat.hittables.push(target);
  const eater = { rect: target.rect, run: burst };
  game.spills.eaters.push(eater);

  function burst(): void {
    if (state.has(id)) return;
    game.spills.eaters.splice(game.spills.eaters.indexOf(eater), 1);
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    state.set(id);
    state.keep();
    audio.sfx('boom');
    game.fx.shake(5, 200);
    for (const up of [6, 24, 42, 58]) game.fx.puff(x + (up % 5) - 2, y - up, 1.5);
    game.barriers.splice(game.barriers.indexOf(wall as unknown as Phaser.Physics.Arcade.Image), 1);
    wall.destroy();
  }
}

// ---------------------------------------------------------- calmante

/** Aire rosado y tranquilo. No quita vida: quita el apuro, y de paso todo lo demás. */
function addCalm(game: GameScene, zones: readonly TileRect[]): void {
  const rects = zones.map(([x, y, w, h]): Rect => ({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE }));
  const puffs = rects.flatMap((rect) => Array.from({ length: Math.ceil((rect.w * rect.h) / 2600) }, (_, i) => {
    const [x, y] = [rect.x + ((i * 0.618) % 1) * rect.w, rect.y + (((i * 0.382) % 1) * 0.8 + 0.15) * rect.h];
    return { image: game.add.image(x, y, ATLAS, `fx/calm/${i % 2}`).setDepth(DEPTH.front + 1).setAlpha(0.42).setScale(1 + ((i * 0.37) % 0.7)), x, y, phase: i * 1.6 };
  }));
  let cure = 0;
  let told = false;
  listen(game, 'update', () => {
    const { player, ailments, time } = game;
    for (const { image, x, y, phase } of puffs) image.setPosition(x + Math.sin(time.now / 1500 + phase) * 16, y + Math.cos(time.now / 1900 + phase) * 7);
    if (player.frozen || !rects.some((rect) => overlaps(rect, player.hitbox()))) return;
    player.drowsy = 160;
    if (!told && game.once('calm.felt')) game.ui.hint('hint.calm', 8000);
    told = true;
    cure -= game.game.loop.delta;
    if (cure > 0) return;
    cure = CALM.cureMs;
    if (ailments.soothe()) audio.sfx('glint');
  });
}

// ------------------------------------------------------- espejos rotos

const RELAY = { everyMs: 2600, warnMs: 600, speed: 210 } as const;

/** El rayo sale, pero el espejo que lo devolvía ya no está. Con la Guardia, Rook hace de espejo. */
function addRelay(game: GameScene, { id, column, floor, from, direction }: RelayDef): void {
  const [x, y] = [from[0] * TILE, from[1] * TILE];
  game.add.image(x, y, ATLAS, 'prop/horn').setDepth(DEPTH.prop + 5).setFlipX(direction > 0).setTint(0xd8f4f0);
  const glow = game.fx.glow(x + direction * 10, y, 0.7, true).setVisible(state.has(id));
  if (state.has(id)) return;
  const gate = addGate(game, column, floor);
  let clock = 0;
  let open = false;
  const target: Hittable = { rect: { x: x - 16, y: y - 20, w: 32, h: 40 }, onHit: (_charged, blow) => {
    if (blow !== 'mirror') return audio.sfx('clank');
    if (open) return;
    open = true;
    state.set(id);
    state.keep();
    glow.setVisible(true);
    gate.open();
    game.fx.whiteout(120);
    game.eco?.celebrate();
  } };
  game.combat.hittables.push(target);
  listen(game, 'update', () => {
    if (open || game.player.frozen || Math.abs(game.player.x - x) > 460) return;
    // Sin la Guardia no hay con qué devolverlo: se ve que funciona, pero no molesta a quien pasa.
    if (!state.can('mirror')) return void glow.setVisible(Math.floor(game.time.now / 700) % 4 === 0);
    clock += game.game.loop.delta;
    glow.setVisible(clock > RELAY.everyMs - RELAY.warnMs && Math.floor(clock / 80) % 2 === 0);
    if (clock < RELAY.everyMs) return;
    clock = 0;
    audio.sfx('glint', panned(game, x, y));
    game.combat.hazards.spit(x + direction * 18, y, direction * RELAY.speed, 0, true);
  });
}
