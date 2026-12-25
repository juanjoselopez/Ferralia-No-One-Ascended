/** Lo propio de Pozo Negro: bombas que cabecean, llamaradas por turnos, tablones, suelos agrietados, lámparas y vidrio Hacedor. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { FLARE, GLINT } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { PIT_FLAG } from '../core/world';
import type { FlareDef, LampDef, LatchDef, PumpDef, TileStrip } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Hittable } from '../systems/combat';
import type { Light } from '../systems/gloom';
import { panned } from '../systems/hearing';
import { Riding } from '../systems/riding';
import { platformStrip } from './fixtures';

export function buildRefinery(game: GameScene): void {
  const { pumps = [], flares = [], boards = [], floors = [], glints = [], lamps = [] } = game.room.def;
  pumps.forEach((pump) => addPump(game, pump));
  flares.forEach((flare) => addFlare(game, flare));
  boards.forEach((board) => addBoards(game, board));
  floors.forEach(({ id, strip }) => addDrillFloor(game, strip, id));
  glints.forEach((strip) => addGlint(game, strip));
  lamps.forEach((lamp) => addLamp(game, lamp));
}

// ------------------------------------------------------------- bombas

const PUMP = { ms: 5200, headW: 58, reachPx: 74 } as const;

/** La cabeza de la bomba sube y baja despacio: es una plataforma con ritmo. */
function addPump(game: GameScene, { x, top, travel, floor, ms = PUMP.ms, offset = 0, flip = false }: PumpDef): void {
  const side = flip ? -1 : 1;
  const [cx, high, low] = [x * TILE, top * TILE, (top + travel) * TILE];
  const mid = (high + low) / 2;
  const pivot = { x: cx + side * PUMP.reachPx, y: mid + 4 };
  const tower = game.add.image(pivot.x, floor * TILE + 1, ATLAS, 'prop/pump/tower').setOrigin(0.5, 1).setDepth(DEPTH.prop + 2);
  tower.setScale(1, Math.max(0.5, (floor * TILE - pivot.y) / tower.height));
  const beam = game.add.image(pivot.x, pivot.y, ATLAS, 'prop/pump/beam').setDepth(DEPTH.prop + 3).setFlipX(flip);
  const head = game.physics.add.image(cx, mid, ATLAS, 'prop/pump/head').setOrigin(0.5, 0).setDepth(DEPTH.prop + 4).setFlipX(flip);
  head.body.setAllowGravity(false).setImmovable(true).setSize(PUMP.headW, 10).setOffset((head.width - PUMP.headW) / 2, 3);
  head.body.checkCollision.down = head.body.checkCollision.left = head.body.checkCollision.right = false;
  game.rafts.push(head);
  game.physics.add.collider(game.player, head, undefined, () => !game.player.dropping && game.player.body.velocity.y >= head.body.velocity.y - 1);
  const riding = new Riding(game, head, head.width / 2 + 5);
  const rod = game.add.graphics().setDepth(DEPTH.prop + 1);
  let clock = offset * ms;
  let down = false;
  listen(game, 'update', () => {
    if (!game.player.frozen) clock += game.game.loop.delta;
    const goal = mid - Math.cos((clock / ms) * Math.PI * 2) * (mid - high);
    // Va un poco adelantada: así llega a tiempo sin separarse de los pies.
    head.setVelocityY(game.player.frozen ? 0 : Phaser.Math.Clamp((goal - head.y) * 12, -90, 90));
    riding.tick();
    beam.rotation = Math.atan2(head.y + 12 - pivot.y, side * PUMP.reachPx) * side;
    rod.clear().lineStyle(4, 0x1a1420).lineBetween(cx, head.y + 18, cx, floor * TILE + 40).lineStyle(2, 0x6a6270).lineBetween(cx, head.y + 18, cx, floor * TILE + 40);
    const falling = head.body.velocity.y > 0;
    if (falling && !down && Math.abs(game.player.x - cx) < 200) audio.sfx('creak', panned(game, cx, head.y, 0.5));
    down = falling;
  });
}

// --------------------------------------------------------- llamaradas

/** Columna de fuego con turno propio. Antes de salir, un piloto tiembla en la boca. */
function addFlare(game: GameScene, [column, floor, top, ms, offset]: FlareDef): void {
  const [x, low, high] = [column * TILE, floor * TILE, top * TILE];
  game.add.image(x, low + 1, ATLAS, 'prop/burner').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
  // Con el Pozo cerrado ya no hay qué quemar.
  if (state.has(PIT_FLAG)) return;
  const pilot = game.add.sprite(x, low - 10, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).play('fx/flame').setScale(0.8).setVisible(false);
  const parts: Phaser.GameObjects.Sprite[] = [];
  for (let y = low - 6; y > high + 20; y -= 44) parts.push(game.add.sprite(x, y, ATLAS, 'fx/flare/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).play({ key: 'fx/flare', startFrame: parts.length % 3 }).setVisible(false));
  const light: Light = { x, y: (low + high) / 2, r: Math.max(90, (low - high) * 0.75), on: false };
  game.gloom?.lights.push(light);
  let clock = offset * ms;
  let burning = false;
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    clock = (clock + game.game.loop.delta) % ms;
    const rest = ms - FLARE.warnMs - FLARE.burnMs;
    const on = clock > rest + FLARE.warnMs;
    pilot.setVisible(clock > rest && !on).setAlpha(Math.floor(clock / 60) % 2 ? 1 : 0.6);
    if (on !== burning) {
      burning = light.on = on;
      parts.forEach((part) => part.setVisible(on));
      if (on && Math.abs(game.player.x - x) < 300 && Math.abs(game.player.y - low) < 260) audio.sfx('flare', panned(game, x, low));
    }
    if (!on) return;
    const rect = { x: x - FLARE.halfPx + 4, y: high + 8, w: FLARE.halfPx * 2 - 8, h: low - high - 8 };
    game.combat.hazards.strike(rect, x, 'fire');
    game.gas.ignite(rect);
  });
}

// ------------------------------------------------- tablones y suelos

/** Tablones de Caída Verde: solo los vuela una explosión. */
function addBoards(game: GameScene, { id, column, floor }: LatchDef): void {
  if (state.has(id)) return;
  const [x, y] = [column * TILE, (floor - 4) * TILE];
  const wall = game.physics.add.staticImage(x, y, ATLAS, 'prop/boards').setOrigin(0).setDepth(DEPTH.tiles + 1).refreshBody();
  game.addBarrier(wall as unknown as Phaser.Physics.Arcade.Image);
  const rect = { x: x - 2, y, w: TILE + 4, h: 4 * TILE };
  const target: Hittable = { rect, onHit: () => audio.sfx('clank') };
  game.combat.hittables.push(target);
  game.gas.targets.push({ rect, run: () => {
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    state.set(id);
    state.keep();
    audio.sfx('boom');
    for (const dy of [12, 32, 52]) game.fx.puff(x + 8, y + dy, 1.5);
    wall.destroy();
  } });
}

/** Suelo agrietado: el Taladro lo atraviesa sin frenarse. Sin `id` vuelve a estar entero al regresar; con `holds`, aguanta mientras lo diga. */
export function addDrillFloor(game: GameScene, [column, row, w]: TileStrip, id?: string, holds?: () => boolean): void {
  if (id && state.has(id)) return;
  const [x, y] = [column * TILE, row * TILE];
  const pieces = Array.from({ length: Math.round(w / 3) }, (_, i) => {
    const piece = game.physics.add.staticImage(x + i * 3 * TILE, y, ATLAS, 'prop/drillfloor').setOrigin(0).setDepth(DEPTH.tiles + 1).refreshBody();
    game.addBarrier(piece as unknown as Phaser.Physics.Arcade.Image);
    return piece;
  });
  const target: Hittable = { rect: { x, y: y - 2, w: w * TILE, h: TILE }, onHit: (_charged, blow) => {
    if (blow !== 'drill') return;
    if (holds?.()) return audio.sfx('clank');
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    if (id) {
      state.set(id);
      state.keep();
    }
    audio.sfx('boom');
    game.fx.shake(5, 200);
    pieces.forEach((piece) => {
      game.fx.puff(piece.x + 24, piece.y + 8, 1.5);
      game.barriers.splice(game.barriers.indexOf(piece as unknown as Phaser.Physics.Arcade.Image), 1);
      piece.destroy();
    });
  } };
  game.combat.hittables.push(target);
}

// ---------------------------------------------------- vidrio y lámparas

/** Apagado apenas brilla; con luz se endurece, y aguanta un momento después. */
function addGlint(game: GameScene, strip: TileStrip): void {
  for (const plank of platformStrip(game, 'prop/glint', strip)) {
    const [x, y] = [plank.x + 24, plank.y + 5];
    let left = 0;
    plank.body.enable = false;
    listen(game, 'update', () => {
      const before = left > 0;
      left = game.lamp.aims(x, y) || game.lamp.aims(x - 18, y) || game.lamp.aims(x + 18, y) ? GLINT.holdMs : left - game.game.loop.delta;
      plank.body.enable = left > 0;
      if (left > 0 && !before) audio.sfx('glint', panned(game, x, y, 0.8));
      const twinkle = 0.1 + Math.max(0, Math.sin(game.time.now / 420 + x)) * 0.14;
      plank.setAlpha(left <= 0 ? twinkle : left < GLINT.fadeMs ? (Math.floor(left / 90) % 2 ? 0.45 : 0.9) : 1);
      plank.setDepth(left > 0 ? DEPTH.tiles + 1 : DEPTH.front + 2);
    });
  }
}

export interface WallLamp {
  light: Light;
  /** Enciende o apaga; `quiet` no suena. */
  set(on: boolean, quiet?: boolean): void;
}

const LAMP_R = 104;

/** Lámpara de pared con cadena: se prende con el botón de hablar o de un golpe. */
export function addLamp(game: GameScene, { x, y, on = false, until }: LampDef): WallLamp {
  const [px, py] = [x * TILE, y * TILE];
  const image = game.add.image(px, py, ATLAS, 'prop/walllamp/0').setDepth(DEPTH.prop + 5);
  const glow = game.fx.glow(px, py + 4, 0.8);
  const light: Light = { x: px, y: py + 8, r: LAMP_R, on: false };
  game.gloom?.lights.push(light);
  const lamp: WallLamp = { light, set: (lit, quiet = false) => {
    if (light.on !== lit && !quiet) audio.sfx(lit ? 'lampOn' : 'lampOff', panned(game, px, py));
    light.on = lit;
    image.setFrame(lit ? 'prop/walllamp/1' : 'prop/walllamp/0');
    glow.setVisible(lit);
  } };
  lamp.set(on || Boolean(until && state.has(until)), true);
  game.lamps.push(lamp);
  const floor = game.room.floorBelow(px, py + 8);
  game.things.add({ x: px, y: floor, range: 20, label: 'ui.light', ready: () => !light.on, run: () => lamp.set(true) });
  game.combat.hittables.push({ rect: { x: px - 10, y: py - 14, w: 20, h: 28 }, onHit: () => lamp.set(true) });
  return lamp;
}
