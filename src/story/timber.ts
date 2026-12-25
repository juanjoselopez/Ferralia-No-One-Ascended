/** Máquinas del Aserradero y los Tocones: troncos que ruedan, cintas, sierras sobre rieles, contrapesos y argollas. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { LOG } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { halted } from '../core/world';
import type { BladeDef, LatchDef, LogDef, Rect, SlotDef, WeightDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { around } from '../systems/hazards';
import { Riding } from '../systems/riding';
import { addSwitch } from './devices';

export function buildTimber(game: GameScene): void {
  const { logs = [], slots = [], barricades = [], switches = [], belts = [], blades = [], weights = [], rings = [], caps = [] } = game.room.def;
  const open = slots.filter((slot) => addSlot(game, slot));
  const walls = barricades.filter(({ id }) => !state.has(id)).map((wall) => addBarricade(game, wall));
  switches.filter(({ id }) => !state.has(id)).forEach(({ id, x, y }) => addSwitch(game, x * TILE, y * TILE, () => {
    state.set(id);
    state.keep();
  }));
  logs.forEach((log) => addLogs(game, log, { slots: open, walls }));
  belts.forEach((belt) => addBelt(game, belt));
  blades.forEach((blade) => addBlade(game, blade));
  weights.forEach((weight) => addWeights(game, weight));
  rings.forEach(([x, y]) => addRing(game, x, y));
  caps.forEach(([x, y, power]) => addCap(game, x, y, power));
}

// ---------------------------------------------------------------- troncos

/** Lejos de Rook, los troncos caen en silencio. */
const EARSHOT_PX = 330;
const SPLINTERS = 5;

/** Lo que un tronco puede llenar o romper en su camino. */
interface Lane {
  slots: SlotDef[];
  walls: Barricade[];
}

interface Barricade {
  x: number;
  y: number;
  smash(): void;
}

/** Deja caer un tronco cada cierto tiempo. Tiembla el borde antes. */
function addLogs(game: GameScene, { x, y, direction, ms, offset = 0, needs, until, turns }: LogDef, lane: Lane): void {
  let clock = ms - offset;
  let warned = false;
  listen(game, 'update', () => {
    if (game.player.frozen || (until && state.has(until)) || (needs && !state.has(needs))) return;
    clock += game.game.loop.delta;
    const near = Math.abs(game.player.x - x * TILE) < EARSHOT_PX;
    if (!warned && clock > ms - LOG.warnMs) {
      warned = true;
      if (near) audio.sfx('warn');
      game.fx.puff(x * TILE, y * TILE, 1.2);
    }
    if (clock < ms) return;
    clock = 0;
    warned = false;
    rollLog(game, x * TILE, y * TILE, direction, { lane, ...(turns && { turns }) });
  });
}

/** Un tronco suelto. Rueda, cae por los bordes y se astilla contra los muros. */
export function rollLog(game: GameScene, x: number, y: number, direction: 1 | -1, { lane = { slots: [], walls: [] }, speed = LOG.speed, turns = 0 }: { lane?: Lane; speed?: number; turns?: number } = {}): void {
  const { slots, walls } = lane;
  const log = game.physics.add.image(x, y, ATLAS, 'prop/log').setDepth(DEPTH.npc + 2);
  log.body.setCircle(LOG.radius, log.width / 2 - LOG.radius, log.height / 2 - LOG.radius);
  game.physics.add.collider(log, game.room.solidLayer);
  // También rueda sobre los troncos que ya hacen de puente.
  game.physics.add.collider(log, game.barriers.filter((barrier) => barrier.active));
  const target = { rect: around(x, y, LOG.radius), onHit: (charged?: boolean) => (charged ? shatter() : audio.sfx('clank')) };
  game.combat.hittables.push(target);
  let falling = 0;
  let stuck = 0;
  const remove = () => {
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    stop();
    log.destroy();
  };
  const shatter = () => {
    for (let i = 0; i < SPLINTERS; i++) game.fx.puff(log.x + (i - 2) * 7, log.y - (i % 2) * 12, 1);
    if (Math.abs(game.player.x - log.x) < EARSHOT_PX) audio.sfx('kill');
    remove();
  };
  const tick = () => {
    if (!log.active) return;
    const { player } = game;
    log.body.moves = !player.frozen;
    if (player.frozen) return;
    const dt = game.game.loop.delta;
    const { blocked, velocity } = log.body;
    log.setVelocityX(direction * speed);
    log.angle += (velocity.x * dt) / 1000 / LOG.radius * 57.3;
    target.rect = around(log.x, log.y, LOG.radius);
    if (blocked.down && falling > 200) {
      if (Math.abs(player.x - log.x) < EARSHOT_PX) audio.sfx('land');
      game.fx.puff(log.x, log.y + LOG.radius, 1);
    }
    falling = velocity.y;
    const slot = slots.find(({ x: sx, y: sy, w }) => log.x > sx * TILE + 6 && log.x < (sx + w) * TILE - 6 && log.y > sy * TILE);
    if (slot) {
      slots.splice(slots.indexOf(slot), 1);
      state.set(slot.id);
      state.keep();
      audio.sfx('gate');
      game.fx.shake(4, 180);
      addBridge(game, slot);
      return remove();
    }
    stuck = (direction > 0 ? blocked.right : blocked.left) ? stuck + dt : 0;
    if (stuck > 30) {
      if (turns-- <= 0) return shatter();
      direction = direction > 0 ? -1 : 1;
      stuck = 0;
    }
    const wall = walls.find((item) => Math.abs(item.x - log.x) < LOG.radius + 14 && Math.abs(item.y - log.y) < 40);
    if (wall) {
      walls.splice(walls.indexOf(wall), 1);
      wall.smash();
      return shatter();
    }
    if (log.x < -40 || log.x > game.room.widthPx + 40 || log.y > game.room.heightPx + 60) return remove();
    // Encima de un tronco se rebota en picada; de lado, aplasta.
    const box: Rect = { x: log.x - 11, y: log.y - 10, w: 22, h: 22 };
    game.combat.hazards.strike(box, log.x - direction * 20);
  };
  const stop = () => game.events.off('update', tick);
  game.events.on('update', tick);
  game.events.once('shutdown', stop);
}

/** Empalizada: aguanta golpes y disparos, pero no un tronco. */
function addBarricade(game: GameScene, { id, column, floor }: LatchDef): Barricade {
  const [x, y] = [(column + 0.5) * TILE, (floor - 2) * TILE];
  const wall = game.physics.add.staticImage(x, y, ATLAS, 'prop/barricade').setDepth(DEPTH.prop + 5);
  wall.body.setSize(TILE, 4 * TILE);
  game.addBarrier(wall as unknown as Phaser.Physics.Arcade.Image);
  const target = { rect: { x: x - 10, y: y - 32, w: 20, h: 64 }, onHit: () => audio.sfx('clank') };
  game.combat.hittables.push(target);
  return { x, y, smash: () => {
    state.set(id);
    state.keep();
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    audio.sfx('boom');
    game.fx.shake(6, 260);
    for (let i = 0; i < 4; i++) game.fx.puff(x, y - 24 + i * 16, 1.6);
    wall.destroy();
  } };
}

/** Hueco donde encaja un tronco. Devuelve true si sigue vacío. */
function addSlot(game: GameScene, slot: SlotDef): boolean {
  if (!state.has(slot.id)) return true;
  addBridge(game, slot);
  return false;
}

/** El tronco atravesado que queda en el hueco: puente firme. */
function addBridge(game: GameScene, { x, y, w }: SlotDef): void {
  const plank = game.physics.add.staticImage((x + w / 2) * TILE, y * TILE + 8, ATLAS, 'prop/logbridge').setDepth(DEPTH.tiles + 1);
  plank.setDisplaySize(w * TILE + 8, plank.height).refreshBody();
  plank.body.setSize(w * TILE, 14);
  // Al ras del suelo: con un píxel de más, el próximo tronco se trabaría.
  plank.body.position.set(x * TILE, y * TILE);
  plank.body.updateCenter();
  game.addBarrier(plank as unknown as Phaser.Physics.Arcade.Image);
}

// ------------------------------------------------- cintas, sierras y pesos

const BELT_FRAME_PX = 48;

/** Cinta transportadora: empuja a quien la pisa, igual que un viento. */
function addBelt(game: GameScene, [x, y, w, speed]: readonly [number, number, number, number]): void {
  const belt = game.add.tileSprite(x * TILE, y * TILE - 1, w * TILE, 14, ATLAS, 'prop/belt').setOrigin(0).setDepth(DEPTH.tiles + 2);
  for (const end of [x, x + w]) game.add.image(end * TILE, y * TILE + 6, ATLAS, 'prop/roller').setDepth(DEPTH.tiles + 3);
  if (halted(game.room.def)) return;
  listen(game, 'update', () => {
    const { player } = game;
    if (player.frozen) return;
    belt.tilePositionX = (belt.tilePositionX - (speed * game.game.loop.delta) / 1000) % BELT_FRAME_PX;
    const on = (feetX: number, feetY: number) => Math.abs(feetY - y * TILE) < 3 && feetX > x * TILE - 4 && feetX < (x + w) * TILE + 4;
    if (player.grounded && on(player.x, player.y)) player.wind += speed;
    for (const enemy of game.combat.enemies) if (enemy.grounded && !enemy.scripted && on(enemy.x, enemy.y)) enemy.x += (speed * 0.6 * game.game.loop.delta) / 1000;
  });
}

const BLADE = { radius: 12, stopMs: 2600 } as const;

/** Sierra que recorre su riel de ida y vuelta. La Chispa la frena un momento. */
function addBlade(game: GameScene, { path, speed }: BladeDef): void {
  const points = path.map(([x, y]) => ({ x: x * TILE, y: y * TILE }));
  const [first] = points;
  if (!first || points.length < 2) return;
  const g = game.add.graphics().setDepth(DEPTH.prop + 2);
  for (const [width, color] of [[5, 0x1a1228], [2, 0x6a7090]] as const) {
    g.lineStyle(width, color).beginPath().moveTo(first.x, first.y);
    points.slice(1).forEach(({ x, y }) => g.lineTo(x, y));
    g.strokePath();
  }
  const blade = game.add.image(first.x, first.y, ATLAS, 'prop/blade').setDepth(DEPTH.npc + 3);
  let at = 1;
  let step = 1;
  let still = 0;
  const conductor = { x: first.x, y: first.y, energize: () => (still = BLADE.stopMs) };
  game.eco?.conductors.push(conductor);
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    const dt = game.game.loop.delta;
    still -= dt;
    if (still > 0) {
      blade.setTint(0x9ae4ff);
      return;
    }
    blade.clearTint().angle += dt * 0.9;
    const goal = points[at];
    if (!goal) return;
    const far = Math.hypot(goal.x - blade.x, goal.y - blade.y);
    const move = (speed * dt) / 1000;
    if (far <= move) {
      blade.setPosition(goal.x, goal.y);
      if (at + step < 0 || at + step >= points.length) step = -step;
      at += step;
    } else {
      blade.setPosition(blade.x + ((goal.x - blade.x) / far) * move, blade.y + ((goal.y - blade.y) / far) * move);
    }
    conductor.x = blade.x;
    conductor.y = blade.y;
    game.combat.hazards.strike(around(blade.x, blade.y, BLADE.radius), blade.x);
  });
}

const WEIGHT = { speed: 74, topPx: 34, restMs: 700, backSpeed: 52 } as const;

/** Contrapesos: la que carga a Rook baja y la otra sube lo mismo. Vacías, vuelven a quedar parejas. */
function addWeights(game: GameScene, { a, b, travel }: WeightDef): void {
  const limit = travel * TILE;
  let shift = 0;
  let empty = 0;
  const rope = game.add.graphics().setDepth(DEPTH.prop + 1);
  const pans = ([[a, 1], [b, -1]] as const).map(([[x, y], sign]) => {
    const pan = game.physics.add.image(x * TILE, y * TILE, ATLAS, 'prop/pan').setOrigin(0.5, 0).setDepth(DEPTH.prop + 4);
    pan.body.setAllowGravity(false).setImmovable(true).setSize(pan.width - 4, 10).setOffset(2, 0);
    pan.body.checkCollision.down = pan.body.checkCollision.left = pan.body.checkCollision.right = false;
    game.rafts.push(pan);
    game.physics.add.collider(game.player, pan, undefined, () => !game.player.dropping && game.player.body.velocity.y >= pan.body.velocity.y - 1);
    return { pan, sign, rest: y * TILE, riding: new Riding(game, pan, pan.width / 2 + 5) };
  });
  const top = Math.min(a[1], b[1]) * TILE - limit - WEIGHT.topPx;
  listen(game, 'update', () => {
    const { player } = game;
    const loaded = pans.filter(({ riding }) => riding.tick())[0];
    empty = loaded ? 0 : empty + game.game.loop.delta;
    const left = pans[0];
    if (left) shift = left.pan.y - left.rest;
    // Nadie encima: el sistema busca su equilibrio, y siempre se puede volver a intentar.
    const level = Math.abs(shift) < 1.5 || empty < WEIGHT.restMs ? 0 : -Math.sign(shift) * Math.min(WEIGHT.backSpeed, Math.abs(shift) * 20);
    const pace = player.frozen ? 0 : loaded ? loaded.sign * WEIGHT.speed : level;
    const free = pace > 0 ? shift < limit : shift > -limit;
    pans.forEach(({ pan, sign }) => pan.setVelocityY(free ? pace * sign : 0));
    rope.clear().lineStyle(3, 0x1a1228);
    for (const { pan } of pans) rope.lineBetween(pan.x, top, pan.x, pan.y);
    rope.lineBetween(a[0] * TILE, top, b[0] * TILE, top).lineStyle(1, 0xc8b890);
    for (const { pan } of pans) rope.lineBetween(pan.x, top, pan.x, pan.y);
    rope.lineBetween(a[0] * TILE, top, b[0] * TILE, top);
  });
  for (const [x] of [a, b]) game.add.image(x * TILE, top, ATLAS, 'prop/pulley').setDepth(DEPTH.prop + 2);
}

// ------------------------------------------------------- argollas y hongos

/** Punto donde se engancha el Garfio. En el bosque es una rama. */
export function addRing(game: GameScene, x: number, y: number): void {
  const frame = game.room.def.theme === 'woods' ? 'prop/branch' : 'prop/ring';
  game.add.image(x * TILE, y * TILE, ATLAS, frame).setDepth(DEPTH.prop + 5);
  game.anchors.push({ x: x * TILE, y: y * TILE });
}

const CAP = { power: 500, halfPx: 24, heightPx: 22 } as const;

/** Hongo enorme: quien cae encima sale disparado. */
function addCap(game: GameScene, x: number, y: number, power: number = CAP.power): void {
  const cap = game.add.image(x * TILE, y * TILE + 1, ATLAS, 'prop/mushroom').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  listen(game, 'update', () => {
    const { player } = game;
    if (player.frozen || player.body.velocity.y <= 0) return;
    const rise = y * TILE - player.y;
    if (Math.abs(player.x - cap.x) > CAP.halfPx || rise > CAP.heightPx || rise < 0) return;
    player.leap(power);
    player.airDashUsed = player.airJumpUsed = false;
    audio.sfx('boing');
    game.tweens.add({ targets: cap, scaleY: { from: 0.55, to: 1 }, scaleX: { from: 1.25, to: 1 }, duration: 420, ease: 'Elastic.out' });
  });
}

