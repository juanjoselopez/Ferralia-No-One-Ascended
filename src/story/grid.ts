/** Lo propio de la Central: peldaños que laten, arcos, rejas de energía, pararrayos, postes, llaves de reparto y circuitos. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ARC_LINE, FEED, PULSE } from '../config/voltage';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { type ArcDef, type CircuitDef, type FeedDef, overlaps, type Pole, type RodDef, type StepDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { panned } from '../systems/hearing';
import { addRod } from '../systems/storm';
import { addGate, addShutter } from './devices';
import { platformStrip } from './fixtures';

export function buildGrid(game: GameScene): void {
  const { steps = [], arcs = [], fences = [], rods = [], posts = [], cables = [], circuits = [], bridges = [], feed } = game.room.def;
  steps.forEach((step) => addStep(game, step));
  arcs.forEach((arc) => addArc(game, arc));
  fences.forEach(([column, floor]) => addFence(game, column, floor));
  rods.forEach((rod) => addLightningRod(game, rod));
  posts.forEach(([x, floor, pole]) => addPost(game, x, floor, pole));
  if (cables.length) drawCables(game, cables);
  circuits.forEach((circuit) => addStormCircuit(game, circuit));
  bridges.forEach((bridge) => addArcBridge(game, bridge));
  if (feed) addFeed(game, feed);
}

// ----------------------------------------------------------- el pulso

/** Peldaño que sostiene solo con corriente, o solo sin ella. */
function addStep(game: GameScene, [x, y, w, when]: StepDef): void {
  const name = when === 'lit' ? 'prop/pulsestep' : 'prop/shadestep';
  const pieces = platformStrip(game, `${name}/1`, [x, y, w]);
  const { pulse } = game;
  const glow = game.gloom && { x: (x + w / 2) * TILE, y: y * TILE, r: 46, on: true, strength: 0.6 };
  if (glow) game.gloom?.lights.push(glow);
  listen(game, 'update', () => {
    const here = pulse.has(when, PULSE.lateMs);
    // Antes de irse o de volver, parpadea.
    const blink = pulse.wavering && Math.floor(game.time.now / 60) % 2 === 0;
    for (const piece of pieces) {
      piece.body.enable = here;
      piece.setFrame(`${name}/${here !== blink ? 1 : 0}`).setAlpha(here ? (blink ? 0.55 : 1) : blink ? 0.7 : 0.5);
    }
    if (glow) glow.on = here;
  });
}

/** Arco entre dos bornes: quema mientras hay corriente, y se cruza cuando se corta o con el Impulso. */
function addArc(game: GameScene, [column, top, floor, when]: ArcDef): void {
  const [x, y1, y2] = [column * TILE, top * TILE, floor * TILE];
  for (const [y, flip] of [[y1, false], [y2, true]] as const) game.add.image(x, y, ATLAS, 'prop/socket/0').setOrigin(0.5, flip ? 1 : 0).setScale(0.7).setDepth(DEPTH.prop + 5);
  const g = game.add.graphics().setDepth(DEPTH.fx);
  const { pulse, player } = game;
  let side = 1;
  listen(game, 'update', () => {
    g.clear();
    const { worldView } = game.cameras.main;
    const box = { x: x - ARC_LINE.halfPx, y: y1, w: ARC_LINE.halfPx * 2, h: y2 - y1 };
    const touching = overlaps(box, player.hitbox());
    if (!touching) side = Math.sign(player.x - x) || side;
    if (x < worldView.x - 20 || x > worldView.right + 20) return;
    if (!pulse.has(when)) {
      // Un hilo finito avisa que está por volver.
      if (pulse.wavering && Math.floor(game.time.now / 50) % 2) g.lineStyle(1, 0x8ae4ff, 0.8).lineBetween(x, y1 + 20, x, y2 - 20);
      return;
    }
    for (const [width, color] of [[6, 0x4aa8f0], [2, 0xe8fcff]] as const) {
      g.lineStyle(width, color, width > 3 ? 0.55 : 1).beginPath().moveTo(x, y1 + 14);
      for (let y = y1 + 26; y < y2 - 18; y += 13) g.lineTo(x + (Math.random() - 0.5) * 13, y);
      g.lineTo(x, y2 - 14).strokePath();
    }
    if (!touching || player.frozen || player.dashing) return;
    game.combat.hazards.strike(box, x, 'shock');
    player.body.reset(x + side * 18, player.y);
    player.body.setVelocity(side * ARC_LINE.push, ARC_LINE.lift);
  });
}

// ------------------------------------------------- rejas de energía

/** Pared de luz: frena a todos, salvo a quien cruza en fase. */
export function addFence(game: GameScene, column: number, row: number): void {
  const [x, y] = [(column + 0.5) * TILE, (row - 2) * TILE];
  const image = game.physics.add.staticImage(x, y, ATLAS, 'prop/phasebar/0').setDepth(DEPTH.fx);
  image.setDisplaySize(22, 4 * TILE);
  image.body.setSize(10, 4 * TILE);
  image.body.updateCenter();
  game.time.addEvent({ delay: 90, loop: true, callback: () => image.setFrame(image.frame.name.endsWith('0') ? 'prop/phasebar/1' : 'prop/phasebar/0') });
  game.gloom?.lights.push({ x, y, r: 74, on: true, strength: 0.8 });
  let told = 0;
  const crossing = () => game.player.phasing;
  game.physics.add.collider(game.player, image, () => {
    if (game.time.now < told) return;
    told = game.time.now + 1400;
    audio.sfx('zap', panned(game, x, y, 0.5));
    if (!state.can('phase')) game.ui.toast('ui.fence');
  }, () => !crossing());
  game.combat.enemies.forEach((enemy) => game.physics.add.collider(enemy, image));
  let inside = false;
  listen(game, 'update', () => {
    const now = crossing() && Math.abs(game.player.x - x) < 14 && Math.abs(game.player.y - y - 30) < 60;
    if (now && !inside) {
      audio.sfx('zap', panned(game, x, y));
      game.volts.zap(x, y - 30, x, y + 30, 1.3);
    }
    inside = now;
  });
}

// ---------------------------------------------- pararrayos y postes

function addLightningRod(game: GameScene, { gate: latch, ...rod }: RodDef): void {
  if (!latch) return void addRod(game, rod);
  const [x, floor] = [rod.x * TILE, rod.floor * TILE];
  // El cable que baja hasta la compuerta.
  const [gx, gy] = [(latch.column + 0.5) * TILE, (latch.floor - 4) * TILE];
  const wire = game.add.graphics().setDepth(DEPTH.prop + 1);
  const paint = (lit: boolean) => wire.clear().lineStyle(3, 0x1a1428).lineBetween(x, floor - 6, gx, floor - 6).lineBetween(gx, floor - 6, gx, gy).lineStyle(1, lit ? 0x9ae8ff : 0x8a5a3c).lineBetween(x, floor - 6, gx, floor - 6).lineBetween(gx, floor - 6, gx, gy);
  const done = state.has(latch.id);
  const gate = done ? undefined : addGate(game, latch.column, latch.floor);
  paint(done);
  addRod(game, rod, () => {
    if (state.has(latch.id)) return;
    state.set(latch.id);
    state.keep();
    paint(true);
    game.volts.zap(x, floor - 8, gx, gy);
    gate?.open();
  });
}

/** Poste que contagia su signo: basta con golpearlo o pasar rozándolo. */
function addPost(game: GameScene, column: number, row: number, pole: Pole): void {
  const [x, floor] = [column * TILE, row * TILE];
  game.add.image(x, floor + 1, ATLAS, `prop/polepost/${pole}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  game.gloom?.lights.push({ x, y: floor - 46, r: 60, on: true, strength: 0.8 });
  const charge = () => game.polarity?.set(pole);
  game.combat.hittables.push({ rect: { x: x - 12, y: floor - 62, w: 24, h: 62 }, onHit: charge });
  listen(game, 'update', () => {
    const { player } = game;
    if (!player.frozen && Math.abs(player.x - x) < 9 && Math.abs(player.y - floor) < 30) charge();
  });
}

function drawCables(game: GameScene, cables: NonNullable<GameScene['room']['def']['cables']>): void {
  const g = game.add.graphics().setDepth(DEPTH.prop + 3);
  for (const [x1, y1, x2, y2] of cables) {
    const line = [x1 * TILE, y1 * TILE, x2 * TILE, y2 * TILE] as const;
    g.lineStyle(4, 0x141026).lineBetween(...line).lineStyle(1.5, 0xc8d4e8).lineBetween(...line);
    for (const [x, y] of [[line[0], line[1]], [line[2], line[3]]] as const) g.fillStyle(0x141026).fillCircle(x, y, 6).fillStyle(0xe0b04a).fillCircle(x, y, 4);
  }
}

// ----------------------------------------------------- la línea dos

/** Cada llave y lo que alimenta van del mismo color. */
const FEED_TINT = [0xffe0a0, 0xa0f0c0, 0xf0b0d8, 0xa0d0ff] as const;

/** Llaves de reparto. Si se piden más de las que alcanzan, el hospital parpadea y la última se cae sola. */
function addFeed(game: GameScene, { capacity, lamp, breakers }: FeedDef): void {
  const [lx, ly] = [lamp[0] * TILE, lamp[1] * TILE];
  const board = game.add.image(lx, ly + 1, ATLAS, 'prop/lineboard/1').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  const order: number[] = [];
  let trip: Phaser.Time.TimerEvent | undefined;
  const units = breakers.map(({ x, y, also, on = false, gates = [], steps = [] }, i) => {
    const handles = [[x, y] as const, ...(also ? [also] : [])];
    const images = handles.map(([hx, hy]) => game.add.image(hx * TILE, hy * TILE + 1, ATLAS, 'prop/breaker/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6).setTint(FEED_TINT[i % FEED_TINT.length] ?? 0xffffff));
    const tint = FEED_TINT[i % FEED_TINT.length] ?? 0xffffff;
    const shutters = gates.map(([column, floor]) => {
      game.add.rectangle((column + 0.5) * TILE, floor * TILE - 4 * TILE - 5, 14, 6, tint).setDepth(DEPTH.prop + 6);
      return addShutter(game, column, floor);
    });
    const pieces = steps.flatMap((strip) => platformStrip(game, 'prop/pulsestep/1', strip));
    let up = on;
    const show = (now = false) => {
      images.forEach((image) => image.setFrame(`prop/breaker/${up ? 1 : 0}`));
      shutters.forEach((shutter) => shutter.set(up, now));
      pieces.forEach((piece) => {
        piece.body.enable = up;
        piece.setFrame(`prop/pulsestep/${up ? 1 : 0}`).setAlpha(up ? 1 : 0.5);
      });
    };
    if (up) order.push(i);
    show(true);
    return { get up() { return up; }, set: (next: boolean) => {
      if (up === next) return;
      up = next;
      if (up) order.push(i);
      else order.splice(order.indexOf(i), 1);
      show();
    }, rects: handles.map(([hx, hy]) => ({ x: hx * TILE - 13, y: hy * TILE - 52, w: 26, h: 52 })) };
  });
  const check = () => {
    trip?.remove();
    trip = undefined;
    board.clearTint().setFrame('prop/lineboard/1');
    if (order.length <= capacity) return;
    board.setFrame('prop/lineboard/2');
    audio.sfx('warn');
    if (game.once('C8-overload')) void game.ui.bark('C8-overload');
    trip = game.time.delayedCall(FEED.tripMs, () => {
      const last = order.at(-1);
      if (last !== undefined) units[last]?.set(false);
      audio.sfx('zap');
      check();
    });
  };
  // Una serie de golpes seguidos cuenta como uno: si no, la llave sube y vuelve a bajar.
  let touched = 0;
  units.forEach((unit) => unit.rects.forEach((rect) => game.combat.hittables.push({ rect, onHit: () => {
    const again = game.time.now < touched;
    touched = game.time.now + FEED.againMs;
    if (again) return;
    unit.set(!unit.up);
    audio.sfx('clank');
    check();
  } })));
}

// -------------------------------------------------------- circuitos

/** Nodos que solo responden al Chip de Tormenta: el rayo salta de uno al siguiente. */
function addStormCircuit(game: GameScene, { id, column, floor, nodes }: CircuitDef): void {
  const done = state.has(id);
  const images = nodes.map(([x, y]) => game.add.image(x * TILE, y * TILE, ATLAS, `prop/stormnode/${done ? 1 : 0}`).setDepth(DEPTH.prop + 6));
  if (done) return;
  const gate = addGate(game, column, floor);
  const [first] = images;
  if (!first) return;
  let used = false;
  game.eco?.conductors.push({ x: first.x, y: first.y, chip: 'storm', ready: () => state.can('storm') && !used, energize: () => {
    used = true;
    images.forEach((image, i) => game.time.delayedCall(i * 170, () => {
      const before = images[i - 1];
      if (before) game.volts.zap(before.x, before.y, image.x, image.y);
      image.setFrame('prop/stormnode/1');
      audio.sfx('zap', panned(game, image.x, image.y));
      if (i < images.length - 1) return;
      state.set(id);
      state.keep();
      gate.open();
    }));
  } });
}

/** Dos o más terminales: el Disparo cargado golpea una y la Cadena de arco salta hasta las otras. */
function addArcBridge(game: GameScene, { id, column, floor, nodes }: CircuitDef): void {
  const done = state.has(id);
  const images = nodes.map(([x, y]) => game.add.image(x * TILE, y * TILE, ATLAS, `prop/arcnode/${done ? 1 : 0}`).setDepth(DEPTH.prop + 6));
  if (done) return;
  const gate = addGate(game, column, floor);
  let used = false;
  for (const image of images) game.combat.hittables.push({ rect: { x: image.x - 14, y: image.y - 14, w: 28, h: 28 }, onHit: (charged) => {
    if (used) return;
    if (!charged || !state.can('arc')) return audio.sfx('clank');
    used = true;
    const path = [image, ...images.filter((item) => item !== image)];
    path.forEach((node, i) => {
      const before = path[i - 1];
      if (before) game.volts.zap(before.x, before.y, node.x, node.y, 1.4, 420);
      node.setFrame('prop/arcnode/1');
    });
    audio.sfx('zap');
    state.set(id);
    state.keep();
    gate.open();
  } });
}
