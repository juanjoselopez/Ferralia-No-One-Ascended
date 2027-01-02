/** Mecanismos que usan varias salas: compuertas, interruptores y barreras. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { overlaps, type TileStrip } from '../core/types';
import type { GameScene } from '../scenes/game';

export interface Gate {
  open(): void;
}

const GATE = { dropPx: 5 * TILE, fallMs: 340, riseMs: 500 } as const;

/** Compuerta que cae detrás de Rook y cierra la arena. */
export function dropGate(game: GameScene, column: number, floorRow: number): Gate {
  const gate = addGate(game, column, floorRow, true);
  audio.sfx('gate');
  return gate;
}

/** Compuerta de 4 baldosas de alto que sube al abrirse. */
export function addGate(game: GameScene, column: number, floorRow: number, falling = false): Gate {
  const x = (column + 0.5) * TILE;
  const y = (floorRow - 2) * TILE;
  const door = game.physics.add.staticImage(x, y, ATLAS, 'prop/gate').setDepth(DEPTH.prop + 5);
  door.body.setSize(TILE, 4 * TILE);
  game.addBarrier(door as unknown as Phaser.Physics.Arcade.Image);
  /** Apenas por encima de lo que se ve. */
  const above = (): number => game.cameras.main.worldView.y - door.height;
  // Ya frena desde el primer momento, pero se la ve caer: la hoja baja desde arriba y levanta polvo al llegar.
  if (falling) game.tweens.add({ targets: door, y: { from: Math.min(y - GATE.dropPx, above()), to: y }, duration: GATE.fallMs, ease: 'Quad.in', onComplete: () => {
    game.fx.shake(4, 200);
    game.fx.puff(x, floorRow * TILE - 4, 1);
  } });
  let opened = false;
  return {
    open: () => {
      if (opened) return;
      opened = true;
      door.body.enable = false;
      audio.sfx('gate');
      game.fx.shake(3, 300);
      // Si sobre el marco no hay techo macizo donde guardarse, la hoja asomaría flotando: sigue de largo hasta salir de la vista.
      const housed = game.room.isSolid(x, y - 5.5 * TILE);
      game.tweens.add({ targets: door, y: housed ? y - 4 * TILE + 4 : Math.min(y - GATE.dropPx, above()), duration: housed ? GATE.riseMs : GATE.riseMs * 1.5, ease: 'Quad.in', onComplete: () => door.setVisible(housed) });
    },
  };
}

export interface Shutter {
  /** `now` evita el sonido y el movimiento al entrar a la sala. */
  set(open: boolean, now?: boolean): void;
}

/** Compuerta que sube y baja cuantas veces haga falta. `stops` dice cuándo frena a Rook, si no es siempre. */
export function addShutter(game: GameScene, column: number, floorRow: number, stops?: () => boolean): Shutter {
  const x = (column + 0.5) * TILE;
  const y = (floorRow - 2) * TILE;
  const door = game.physics.add.staticImage(x, y, ATLAS, 'prop/gate').setDepth(DEPTH.prop + 5);
  door.body.setSize(TILE, 4 * TILE);
  game.addBarrier(door as unknown as Phaser.Physics.Arcade.Image, stops);
  return {
    set: (open, now = false) => {
      door.body.enable = !open;
      if (!now) audio.sfx('gate');
      game.tweens.killTweensOf(door);
      game.tweens.add({ targets: door, y: open ? y - 4 * TILE + 4 : y, duration: now ? 0 : 320 });
    },
  };
}

/** Vidrio grueso que solo cede ante un Disparo cargado. */
export function addPane(game: GameScene, id: string, column: number, floorRow: number): void {
  if (state.has(id)) return;
  const x = (column + 0.5) * TILE;
  const y = (floorRow - 2) * TILE;
  const pane = game.physics.add.staticImage(x, y, ATLAS, 'prop/pane').setDepth(DEPTH.prop + 5);
  pane.body.setSize(TILE, 4 * TILE);
  game.addBarrier(pane as unknown as Phaser.Physics.Arcade.Image);
  const target = { rect: { x: x - 10, y: y - 32, w: 20, h: 64 }, onHit: (charged?: boolean) => {
    if (!charged) return audio.sfx('clank');
    state.set(id);
    state.keep();
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    pane.destroy();
    audio.sfx('boom');
    game.fx.shake(5, 200);
    for (let i = 0; i < 4; i++) game.fx.boom(x, y - 24 + i * 16, 0.8);
  } };
  game.combat.hittables.push(target);
}

/** Interruptor colgante: se activa con un golpe o un disparo. */
export function addSwitch(game: GameScene, x: number, y: number, onHit: () => void): void {
  const image = game.add.image(x, y, ATLAS, 'prop/switch/0').setDepth(DEPTH.prop + 5);
  let used = false;
  game.combat.hittables.push({
    rect: { x: x - 10, y: y - 6, w: 20, h: 20 },
    onHit: () => {
      if (used) return;
      used = true;
      image.setFrame('prop/switch/1');
      game.fx.spark(x, y + 6);
      audio.sfx('clank');
      onHit();
    },
  });
}

export interface Node {
  lit: boolean;
  light(): void;
}

/** Nodo que Eco enciende con su Chispa. Si `ms` es finito, se apaga solo. */
export function addNode(game: GameScene, column: number, row: number, ms: number, onChange: (lit: boolean) => void): Node {
  const x = column * TILE;
  const y = row * TILE;
  const image = game.add.image(x, y, ATLAS, 'prop/node/0').setDepth(DEPTH.prop + 5);
  const glow = game.fx.glow(x, y, 0.6).setVisible(false);
  let left = 0;
  const node: Node = { lit: false, light: () => {
    left = ms;
    set(true);
  } };
  const set = (lit: boolean) => {
    if (node.lit === lit) return;
    node.lit = lit;
    image.setFrame(lit ? 'prop/node/1' : 'prop/node/0').setAlpha(1);
    glow.setVisible(lit);
    onChange(lit);
  };
  game.eco?.conductors.push({ x, y, energize: node.light });
  listen(game, 'update', () => {
    if (!node.lit || ms === Infinity || game.player.frozen) return;
    left -= game.game.loop.delta;
    // Parpadea cuando está por apagarse.
    if (left < 2000) image.setAlpha(Math.floor(left / 140) % 2 ? 0.5 : 1);
    if (left <= 0) set(false);
  });
  return node;
}

/** Plataformas de luz sólida: solo existen mientras su nodo está encendido. */
export function addLightPlatforms(game: GameScene, strips: readonly TileStrip[]): (on: boolean) => void {
  const pieces = strips.map(([x, y, w]) => {
    const piece = game.physics.add.staticImage(x * TILE, y * TILE, ATLAS, 'prop/light').setOrigin(0).setDepth(DEPTH.tiles + 1);
    piece.setDisplaySize(w * TILE, 10).refreshBody();
    piece.body.checkCollision.down = false;
    piece.body.checkCollision.left = false;
    piece.body.checkCollision.right = false;
    game.physics.add.collider(game.player, piece);
    return piece;
  });
  const set = (on: boolean) => {
    for (const piece of pieces) {
      piece.body.enable = on;
      piece.setAlpha(on ? 0.9 : 0.14);
    }
  };
  set(false);
  return set;
}

/** Terminal con una grabación que Eco sabe leer. */
export function addMemory(game: GameScene, column: number, row: number, talk: string): void {
  const x = column * TILE;
  const y = row * TILE;
  game.add.image(x, y + 1, ATLAS, 'prop/terminal').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
  game.fx.glow(x, y - 28, 0.4, true);
  game.things.add({
    x, y, range: 24, label: 'ui.recall', tall: 52, mark: () => (state.has(talk) ? undefined : 'look'),
    run: async () => {
      audio.sfx('eco');
      state.set(talk);
      await game.talk(talk);
    },
  });
}

/** Rayo vertical que solo se cruza con el Impulso. */
export function addBeam(game: GameScene, column: number, topRow: number, bottomRow: number): void {
  const x = column * TILE;
  const top = topRow * TILE;
  const height = (bottomRow - topRow) * TILE;
  const beam = game.add.image(x, top, ATLAS, 'prop/beam/0').setOrigin(0.5, 0).setDepth(DEPTH.fx);
  beam.setDisplaySize(12, height);
  game.time.addEvent({ delay: 90, loop: true, callback: () => beam.setFrame(beam.frame.name.endsWith('0') ? 'prop/beam/1' : 'prop/beam/0').setDisplaySize(12, height) });
  let side = 0;
  listen(game, 'update', () => {
    const { player } = game;
    const touching = overlaps({ x: x - 5, y: top, w: 10, h: height }, player.hitbox());
    if (!touching) {
      side = Math.sign(player.x - x) || 1;
      return;
    }
    if (player.dashing) return;
    // Sin Impulso, el rayo empuja de vuelta incluso si Rook es invulnerable.
    player.hurt(1, x);
    player.body.reset(x + side * 16, player.y);
    player.body.setVelocity(side * 140, -120);
  });
}
