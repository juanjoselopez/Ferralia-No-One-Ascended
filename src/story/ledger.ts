/** Mecanismos del barco de los Tasadores: bultos, rejas con argolla, balanzas, sellos que apagan poderes y puertas de tiza. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { SCALE } from '../config/ledger';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { overlaps, type BanDef, type GrateDef, type LatchDef, type ScaleDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Hittable } from '../systems/combat';
import { Parcel, type Catch } from '../systems/parcels';
import { Riding } from '../systems/riding';
import { addShutter } from './devices';

export function buildLedger(game: GameScene): void {
  const { parcels = [], grates = [], scales = [], chalks = [], ban, rain } = game.room.def;
  grates.forEach((def) => addGrate(game, def));
  chalks.filter(({ id }) => !state.has(id)).forEach((def) => addChalk(game, def));
  // Las balanzas van antes que los bultos: así cada bulto choca también con sus compuertas.
  const plates = scales.flatMap((def) => addScale(game, def));
  const cargo = parcels.map(([x, floor], i) => new Parcel(game, x, floor, i));
  game.catches.push(...cargo);
  listen(game, 'update', () => {
    const dt = Math.min(40, game.game.loop.delta);
    plates.forEach((plate) => plate.weigh(cargo));
    cargo.forEach((parcel) => parcel.tick(dt));
  });
  if (ban && !state.has(ban.id)) addBan(game, ban);
  if (rain) addRain(game);
}

// ------------------------------------------------------------- rejas

/** Barrotes: pasan la cadena, la tiza y los disparos. */
function addGrate(game: GameScene, { id, column, floor, h = 4, tug }: GrateDef): void {
  if (id && state.has(id)) {
    if (tug) game.add.image(tug[0] * TILE, tug[1] * TILE, ATLAS, 'prop/tug/1').setDepth(DEPTH.prop + 3);
    return;
  }
  const x = (column + 0.5) * TILE;
  const pieces = Array.from({ length: Math.ceil(h / 4) }, (_, i) => {
    const bars = game.physics.add.staticImage(x, (floor - 2 - i * 4) * TILE, ATLAS, 'prop/grate').setDepth(DEPTH.prop + 5);
    bars.body.setSize(8, 4 * TILE);
    game.addBarrier(bars as unknown as Phaser.Physics.Arcade.Image);
    return bars;
  });
  if (!tug || !id) return;
  const [tx, ty] = [tug[0] * TILE, tug[1] * TILE];
  const ring = game.add.image(tx, ty, ATLAS, 'prop/tug/0').setDepth(DEPTH.prop + 3);
  const spot: Catch & { active: boolean } = { x: tx, y: ty + 8, feet: ty + 20, active: true, pull: () => {
    spot.active = false;
    state.set(id);
    state.keep();
    ring.setFrame('prop/tug/1');
    audio.sfx('gate');
    game.fx.shake(3, 260);
    pieces.forEach((bars) => {
      bars.body.enable = false;
      game.tweens.add({ targets: bars, y: bars.y - h * TILE + 6, alpha: { value: 0, delay: 380 }, duration: 520, ease: 'Quad.in' });
    });
  } };
  game.catches.push(spot);
}

// ---------------------------------------------------------- balanzas

interface Plate {
  weigh(cargo: readonly Parcel[]): void;
}

/** Dos platos y una aguja. Mientras no cuadre, el más pesado queda abajo. */
function addScale(game: GameScene, { id, a, b, load = [0, 0], travel = 1.6, column, floor }: ScaleDef): Plate[] {
  const gate = addShutter(game, column, floor);
  let done = state.has(id);
  gate.set(done, true);
  const half = (SCALE.plateW * TILE) / 2;
  const plates = [a, b].map(([x, y]) => {
    const plate = game.physics.add.image(x * TILE, y * TILE, ATLAS, 'prop/plate').setOrigin(0.5, 0).setDepth(DEPTH.prop + 4);
    plate.body.setAllowGravity(false).setImmovable(true).setSize(SCALE.plateW * TILE - 2, 8).setOffset(1, 0);
    plate.body.checkCollision.down = plate.body.checkCollision.left = plate.body.checkCollision.right = false;
    game.physics.add.collider(game.player, plate, undefined, () => !game.player.dropping && game.player.body.velocity.y >= Math.min(0, plate.body.velocity.y) - 1);
    game.rafts.push(plate);
    return { plate, x: x * TILE, home: y * TILE, riding: new Riding(game, plate, half + 2) };
  });
  // Lo que ya viene cargado se ve: pesas de hierro, una por unidad.
  load.forEach((count, side) => {
    for (let i = 0; i < count; i++) {
      const weight = game.add.image(0, 0, ATLAS, 'prop/weight').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
      listen(game, 'postupdate', () => weight.setPosition((plates[side]?.x ?? 0) + (i - (count - 1) / 2) * 20, (plates[side]?.plate.y ?? 0) + 1));
    }
  });
  const cx = ((a[0] + b[0]) / 2) * TILE;
  const top = (Math.min(a[1], b[1]) - 7) * TILE;
  const ropes = game.add.graphics().setDepth(DEPTH.prop + 2);
  game.add.image(cx, top, ATLAS, 'prop/balance').setOrigin(0.5, 0.3).setDepth(DEPTH.prop + 3);
  const needle = game.add.image(cx, top + 10, ATLAS, 'prop/needle').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4);
  let settled = 0;
  const weigh = (cargo: readonly Parcel[]) => {
    const dt = Math.min(40, game.game.loop.delta);
    const sums = plates.map(({ plate, x }, side) => {
      let total = load[side] ?? 0;
      for (const parcel of cargo) {
        if (Math.abs(parcel.x - x) > half || Math.abs(parcel.feet - plate.y) > 14) continue;
        // Con una punta afuera todavía no pesa: si bajara, se trabaría con el borde.
        if (parcel.settle(plate.y, x, half)) total += parcel.ridden ? 2 : 1;
      }
      return total;
    });
    plates.forEach(({ riding }, side) => {
      if (riding.tick()) sums[side] = (sums[side] ?? 0) + 1;
    });
    const tilt = Math.max(-1, Math.min(1, (sums[0] ?? 0) - (sums[1] ?? 0)));
    plates.forEach(({ plate, home }, side) => {
      const goal = home + tilt * (side ? -1 : 1) * travel * TILE;
      const gap = goal - plate.y;
      // Al ras del piso tiene que quedar justo: un píxel de menos es un escalón.
      if (Math.abs(gap) < 1.5) plate.setVelocityY(0).setY(goal);
      else plate.setVelocityY(Math.sign(gap) * Math.max(14, Math.min(SCALE.speed, Math.abs(gap) * 8)));
    });
    needle.setAngle(needle.angle + (tilt * -32 - needle.angle) * Math.min(1, dt / 140));
    ropes.clear();
    plates.forEach(({ plate, x }) => {
      for (const [width, color] of [[3, 0x1a1828], [1, 0xc8b890]] as const) {
        ropes.lineStyle(width, color);
        for (const d of [-1, 1]) ropes.lineBetween(plate.x + d * (half - 4), plate.y + 2, x, top + 6);
        ropes.lineBetween(x, top + 6, cx, top + 2);
      }
    });
    if (done) return;
    // Vacía también cuadra, pero no prueba nada.
    const square = tilt === 0 && (sums[0] ?? 0) > 0;
    settled = square ? settled + dt : 0;
    if (settled < SCALE.settleMs) return;
    done = true;
    state.set(id);
    state.keep();
    audio.sfx('ping');
    gate.set(true);
  };
  return [{ weigh }];
}

// ------------------------------------------------- sellos y puertas de tiza

/** Un sello en la pared: mientras esté, en esta sala no funciona lo que dice. */
function addBan(game: GameScene, { id, x, y }: BanDef): void {
  const seal = game.add.image(x * TILE, y * TILE, ATLAS, 'prop/ban').setDepth(DEPTH.prop + 3);
  const cloud = game.fx.glow(seal.x, seal.y, 0.9);
  let left = 3;
  const crumble = () => {
    if (state.has(id)) return;
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    state.set(id);
    state.banned = [];
    state.keep();
    seal.destroy();
    cloud.destroy();
    for (let i = 0; i < 5; i++) game.fx.puff(x * TILE + (i - 2) * 9, y * TILE + (i % 2) * 8, 1);
    game.fx.levelUp(game.player);
    game.ui.toast('ui.unban');
  };
  const target: Hittable = { rect: { x: seal.x - 18, y: seal.y - 18, w: 36, h: 36 }, onHit: () => {
    audio.sfx('chalk');
    game.fx.spark(seal.x, seal.y);
    game.tweens.add({ targets: seal, angle: { from: -5, to: 5 }, duration: 60, yoyo: true, repeat: 1, onComplete: () => seal.setAngle(0) });
    if (--left <= 0) crumble();
  } };
  game.combat.hittables.push(target);
  const spot: Catch & { active: boolean } = { x: seal.x, y: seal.y, feet: seal.y + 16, active: true, pull: () => {
    spot.active = false;
    crumble();
  } };
  game.catches.push(spot);
  game.time.delayedCall(1100, () => game.ui.hint('hint.ban', 7000));
}

/** Una puerta tapiada con tiza. La borra el agua, o una ráfaga del Chip de Viento. */
function addChalk(game: GameScene, { id, column, floor }: LatchDef): void {
  const [x, y] = [(column + 0.5) * TILE, (floor - 2) * TILE];
  const wall = game.physics.add.staticImage(x, y, ATLAS, 'prop/chalkwall').setDepth(DEPTH.prop + 5);
  wall.body.setSize(TILE, 4 * TILE);
  game.addBarrier(wall as unknown as Phaser.Physics.Arcade.Image);
  const target: Hittable = { rect: { x: x - 9, y: y - 32, w: 18, h: 64 }, onHit: () => {
    audio.sfx('chalk');
    game.fx.puff(x, y, 0.8);
    game.ui.hint('hint.chalkwall', 4500);
  } };
  game.combat.hittables.push(target);
  const erase = (): boolean => {
    if (state.has(id)) return false;
    state.set(id);
    state.keep();
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    wall.destroy();
    audio.sfx('dissolve');
    for (let i = 0; i < 4; i++) game.fx.puff(x, y - 24 + i * 16, 1.1);
    return true;
  };
  game.wipes.push((area) => overlaps(area, target.rect) && erase());
  listen(game, 'update', () => {
    if (!state.has(id) && game.water?.at(x, y + 20)) erase();
  });
}

// ------------------------------------------------------------- lluvia

const RAIN = { drops: 90, speed: 620, slant: -150, long: 13 } as const;

/** Lluvia por delante de todo. No moja a Rook como un estado: solo borra la tiza. */
function addRain(game: GameScene): void {
  const g = game.add.graphics().setDepth(DEPTH.front + 1);
  const drops = Array.from({ length: RAIN.drops }, () => ({ x: Math.random(), y: Math.random(), k: 0.7 + Math.random() * 0.6 }));
  listen(game, 'prerender', () => {
    const view = game.cameras.main.worldView;
    const time = game.time.now / 1000;
    g.clear().lineStyle(1, 0xb8d0e8, 0.42);
    for (const { x, y, k } of drops) {
      const [w, h] = [view.width + 80, view.height + 40];
      const px = view.x - 40 + ((((x * w + time * RAIN.slant * k - view.x * 0.4) % w) + w) % w);
      const py = view.y - 20 + ((y * h + time * RAIN.speed * k) % h);
      g.lineBetween(px, py, px + (RAIN.slant / RAIN.speed) * RAIN.long, py + RAIN.long);
    }
  });
}
