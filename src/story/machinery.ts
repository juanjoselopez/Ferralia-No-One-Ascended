/** Maquinaria de Crisol: cadenas que llevan carga, palancas que las invierten, prensas y sellos de raíz o cera. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { halted } from '../core/world';
import type { ChainDef, PressDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { Riding } from '../systems/riding';

export function buildMachinery(game: GameScene): void {
  const { chains = [], levers = [], presses = [], seals = [] } = game.room.def;
  const reversed = new Map<string, number>();
  levers.forEach(({ id, x, y }) => addLever(game, x * TILE, y * TILE, () => reversed.set(id, -(reversed.get(id) ?? 1))));
  chains.forEach((chain) => addChain(game, chain, () => (chain.lever ? (reversed.get(chain.lever) ?? 1) : 1)));
  presses.forEach((press) => addPress(game, press));
  seals.forEach(({ id, column, floor }) => addSeal(game, id, column, floor));
}

/** Altura de la bandeja dentro del dibujo. */
const PAN_PX = 46;
/** Cerca de los extremos la carga entra y sale del muro. */
const FADE_PX = 26;

/** Bandejas a distancia fija que recorren un tramo y vuelven a empezar. */
function addChain(game: GameScene, { from, to, gap, speed }: ChainDef, sense: () => number): void {
  const [x1, y1, x2, y2] = [from[0] * TILE, from[1] * TILE, to[0] * TILE, to[1] * TILE];
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [ux, uy] = [(x2 - x1) / length, (y2 - y1) / length];
  const step = gap * TILE;
  const g = game.add.graphics().setDepth(DEPTH.prop - 1);
  g.lineStyle(3, 0x1e1a2c).lineBetween(x1, y1 - PAN_PX, x2, y2 - PAN_PX).lineStyle(1, 0x6a7090);
  for (let s = 0; s < length; s += 8) g.strokeRect(x1 + ux * s - 2, y1 + uy * s - PAN_PX - 1, 4, 3);
  Array.from({ length: Math.floor(length / step) }, (_, i) => i * step).forEach((start) => {
    let s = start;
    const place = () => [x1 + ux * s, y1 + uy * s - PAN_PX] as const;
    const pan = game.physics.add.image(...place(), ATLAS, 'prop/carrier').setOrigin(0.5, 0).setDepth(DEPTH.prop + 4);
    pan.body.setAllowGravity(false).setImmovable(true).setSize(50, 10).setOffset(1, PAN_PX);
    pan.body.checkCollision.down = pan.body.checkCollision.left = pan.body.checkCollision.right = false;
    game.rafts.push(pan);
    game.physics.add.collider(game.player, pan, undefined, () => !game.player.dropping && game.player.body.velocity.y >= pan.body.velocity.y - 1);
    const riding = new Riding(game, pan, 30, PAN_PX);
    listen(game, 'update', () => {
      const pace = speed * sense();
      s = (pan.x - x1) * ux + (pan.y + PAN_PX - y1) * uy;
      if (s > length || s < 0) {
        s = s < 0 ? length - 1 : 1;
        pan.body.reset(...place());
      }
      pan.setVelocity(ux * pace, uy * pace).setAlpha(Math.min(1, Math.min(s, length - s) / FADE_PX + 0.15));
      riding.tick();
    });
  });
}

function addLever(game: GameScene, x: number, y: number, onFlip: () => void): void {
  const image = game.add.image(x, y + 1, ATLAS, 'prop/lever/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
  let on = false;
  let rest = 0;
  game.combat.hittables.push({ rect: { x: x - 14, y: y - 34, w: 28, h: 34 }, onHit: () => {
    if (game.time.now < rest) return;
    rest = game.time.now + 350;
    on = !on;
    image.setFrame(on ? 'prop/lever/1' : 'prop/lever/0');
    audio.sfx('gate');
    game.fx.spark(x, y - 24);
    onFlip();
  } });
}

const PRESS = { warnMs: 480, fallMs: 130, downMs: 520, riseMs: 760 } as const;

/** Cae a plomo cada cierto tiempo. Tiembla antes. */
function addPress(game: GameScene, [column, floor, top, ms, offset]: PressDef): void {
  const x = column * TILE;
  const [low, high] = [floor * TILE + 1, top * TILE];
  const rod = game.add.rectangle(x, 0, 10, 10, 0x4a5068).setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
  const head = game.add.image(x, high, ATLAS, 'prop/press').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4);
  let clock = offset;
  if (halted(game.room.def)) return;
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    const before = clock;
    clock = (clock + game.game.loop.delta) % ms;
    const fall = ms - PRESS.downMs - PRESS.riseMs - PRESS.fallMs;
    const land = fall + PRESS.fallMs;
    const near = Math.abs(game.player.x - x) < 260 && Math.abs(game.player.y - low) < 200;
    let y = high;
    if (clock > land + PRESS.downMs) y = low + (high - low) * ((clock - land - PRESS.downMs) / PRESS.riseMs);
    else if (clock > land) y = low;
    else if (clock > fall) y = high + (low - high) * ((clock - fall) / PRESS.fallMs) ** 2;
    head.setPosition(x + (clock > fall - PRESS.warnMs && clock < fall ? (Math.floor(clock / 40) % 2) * 2 - 1 : 0), y);
    rod.setPosition(x, y - 40).setDisplaySize(10, Math.max(1, y - 40 - (high - 60)));
    if (before <= land && clock > land && near) {
      audio.sfx('boom');
      game.fx.shake(3, 120);
      game.fx.puff(x - 24, low - 4);
      game.fx.puff(x + 24, low - 4);
    }
    if (clock > fall + 40 && clock < land + 80) game.combat.hazards.strike({ x: x - 23, y: y - 24, w: 46, h: 24 }, x);
  });
}

/** Raíz o cera que solo cede al fuego: la Chispa con brasa o un Disparo cargado con brasa. */
export function addSeal(game: GameScene, id: string, column: number, floor: number): void {
  if (state.has(id)) return;
  const x = (column + 0.5) * TILE;
  const y = floor * TILE;
  const root = game.physics.add.staticImage(x, y - 2 * TILE, ATLAS, 'prop/root').setDepth(DEPTH.prop + 5);
  root.body.setSize(TILE, 4 * TILE);
  game.addBarrier(root as unknown as Phaser.Physics.Arcade.Image);
  let burning = false;
  const burn = (): void => {
    if (burning) return;
    if (!state.can('ember')) return audio.sfx('clank');
    burning = true;
    state.set(id);
    state.keep();
    audio.sfx('missile');
    const flames = [8, 24, 40, 56].map((up, i) => game.add.sprite(x + (i % 2 ? 3 : -3), y - up + 10, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).play({ key: 'fx/flame', delay: i * 70 }));
    game.tweens.add({ targets: root, alpha: 0, duration: 760, onComplete: () => {
      root.destroy();
      flames.forEach((flame) => flame.destroy());
      game.fx.puff(x, y - 20, 1.6);
    } });
  };
  game.eco?.conductors.push({ x, y: y - 24, chip: 'ember', energize: burn });
  game.combat.hittables.push({ rect: { x: x - 10, y: y - 64, w: 20, h: 64 }, onHit: (charged?: boolean) => (charged ? burn() : audio.sfx('clank')) });
}
