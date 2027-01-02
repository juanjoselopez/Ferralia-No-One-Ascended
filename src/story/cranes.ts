/** Grúas del Dique: una palanca lleva un pedazo de barco de un lugar a otro. Nada queda atascado: siempre se puede volver a mover. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { CRANE } from '../config/hull';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { type CraneDef, overlaps } from '../core/types';
import type { GameScene } from '../scenes/game';
import { Riding } from '../systems/riding';
import { addShutter, type Shutter } from './devices';

type Leg = readonly [x: number, y: number, speed: number];

export function buildCranes(game: GameScene, defs: readonly CraneDef[]): void {
  defs.forEach((def) => new Crane(game, def));
}

class Crane {
  private spot: number;
  private legs: Leg[] = [];
  /** Lo que falta para que arranque. */
  private wait = 0;
  private readonly piece: Phaser.Types.Physics.Arcade.ImageWithDynamicBody;
  private readonly head: Phaser.GameObjects.Image;
  private readonly rope: Phaser.GameObjects.Graphics;
  private readonly riding: Riding;
  private readonly handles: Phaser.GameObjects.Image[];
  private readonly shutter?: Shutter;
  private readonly lamp?: Phaser.GameObjects.Rectangle;

  constructor(private readonly game: GameScene, private readonly def: CraneDef) {
    const { id, size: [w, h], spots, rail, levers, start = 0 } = def;
    this.spot = (state.data.dials[id] ?? start) % spots.length;
    const [x, y] = this.corner();
    this.piece = game.physics.add.image(x, y, ATLAS, `prop/container/${w}x${h}`).setOrigin(0).setDepth(DEPTH.tiles + 2);
    this.piece.body.setAllowGravity(false).setImmovable(true).setSize(w * TILE, h * TILE).setOffset(0, 0);
    game.physics.add.collider([game.player, ...game.combat.enemies], this.piece, undefined, (actor) => actor !== game.player || !game.player.dropping || !this.moving);
    game.footing.add(this.piece);
    game.barriers.push(this.piece as unknown as Phaser.Physics.Arcade.Image);
    this.rope = game.add.graphics().setDepth(DEPTH.prop + 2);
    this.head = game.add.image(x, rail * TILE, ATLAS, 'prop/cranehead').setDepth(DEPTH.prop + 3);
    // El centro se corre: `Riding` mide desde el medio y la carga se dibuja desde la esquina.
    this.riding = new Riding(game, { get x() { return piece.x + (w * TILE) / 2; }, get y() { return piece.y; }, get body() { return piece.body; } } as Phaser.Types.Physics.Arcade.ImageWithDynamicBody, (w * TILE) / 2 + 3);
    const { piece } = this;
    this.handles = levers.map(([lx, ly]) => game.add.image(lx * TILE, ly * TILE + 1, ATLAS, `prop/cranelever/${this.spot % 2}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 5));
    for (const [lx, ly] of levers) game.combat.hittables.push({ rect: { x: lx * TILE - 13, y: ly * TILE - 38, w: 26, h: 38 }, onHit: () => this.pull() });
    const { plate } = def;
    const under = plate && spots[plate.spot];
    if (plate && under) {
      this.shutter = addShutter(game, ...plate.gate);
      this.lamp = game.add.rectangle((under[0] + w / 2) * TILE, (under[1] + h) * TILE + 1, w * TILE - 6, 4, 0xe8b43a).setStrokeStyle(1, 0x1a1828).setDepth(DEPTH.tiles + 1);
    }
    this.park(true);
    this.drawRail();
    listen(game, 'update', () => this.tick());
  }

  /** La carga está apoyada en su placa. */
  private get pressing(): boolean {
    return this.def.plate?.spot === this.spot;
  }

  private press(down: boolean, now = false): void {
    this.shutter?.set(down, now);
    this.lamp?.setFillStyle(down ? 0x7ae08a : 0xe8b43a);
  }

  private get moving(): boolean {
    return this.legs.length > 0;
  }

  private corner(): readonly [number, number] {
    const [x, y] = this.def.spots[this.spot] ?? [0, 0];
    return [x * TILE, y * TILE];
  }

  /** Riel por el que corre el carro, de punta a punta de sus lugares. */
  private drawRail(): void {
    const { spots, size: [w], rail } = this.def;
    const xs = spots.map(([x]) => (x + w / 2) * TILE);
    const [from, to, y] = [Math.min(...xs) - 26, Math.max(...xs) + 26, rail * TILE - 9];
    this.game.add.graphics().setDepth(DEPTH.prop + 1).fillStyle(0x1a1828).fillRect(from - 1, y - 1, to - from + 2, 6).fillStyle(0xc88a3a).fillRect(from, y, to - from, 4).fillStyle(0xf0c070).fillRect(from, y, to - from, 1);
  }

  private pull(): void {
    if (this.moving) return;
    const { def, game, piece } = this;
    this.claim(false);
    if (this.pressing) this.press(false);
    this.spot = (this.spot + 1) % def.spots.length;
    state.data.dials[def.id] = this.spot;
    state.keep();
    const [x, y] = this.corner();
    // Sube hasta librar todo, cruza y baja.
    const high = Math.min(piece.y, y, (def.rail + 2) * TILE);
    this.legs = [[piece.x, high, CRANE.lift], [x, high, CRANE.travel], [x, y, CRANE.lift]];
    this.handles.forEach((handle) => handle.setFrame(`prop/cranelever/${this.spot % 2}`));
    this.wait = CRANE.warnMs;
    // En marcha solo sostiene desde arriba: no puede aplastar a nadie contra una pared.
    const { checkCollision } = piece.body;
    checkCollision.down = checkCollision.left = checkCollision.right = false;
    audio.sfx('grip');
    audio.sfx('horn');
    game.fx.shake(3, 200);
  }

  private tick(): void {
    const { piece, game, legs: [leg] } = this;
    const { player } = game;
    if (this.wait > 0) {
      piece.setVelocity(0, 0);
      if (!player.frozen) this.wait -= game.game.loop.delta;
      // Tiembla antes de arrancar.
      this.head.setY(this.def.rail * TILE + (Math.floor(this.wait / 40) % 2));
      if (this.wait <= 0) audio.sfx('train');
    } else if (leg && !player.frozen) {
      const [gx, gy, speed] = leg;
      const step = (speed * Math.min(40, game.game.loop.delta)) / 1000;
      const [dx, dy] = [gx - piece.x, gy - piece.y];
      if (Math.abs(dx) + Math.abs(dy) <= step + 0.5) {
        this.legs.shift();
        // `reset` y no `setPosition`: el motor todavía le suma lo que avanzó en este cuadro.
        piece.body.reset(gx, gy);
        if (!this.moving) this.land();
      } else piece.setVelocity(Math.sign(dx) * speed, Math.abs(dx) > 0.5 ? 0 : Math.sign(dy) * speed);
    } else piece.setVelocity(0, 0);
    if (this.riding.tick()) player.carry(piece.body.velocity.x);
    this.head.setX(piece.x + piece.width / 2);
    const top = this.def.rail * TILE;
    this.rope.clear();
    for (const [width, color] of [[3, 0x1a1828], [1, 0xa8b0bc]] as const) for (const side of [-1, 1]) this.rope.lineStyle(width, color).lineBetween(this.head.x + side * 12, top + 6, this.head.x + side * (piece.width / 2 - 8), piece.y + 2);
  }

  private land(): void {
    const { game } = this;
    this.park();
    audio.sfx('clank');
    game.fx.shake(4, 160);
    game.fx.puff(this.piece.x + 10, this.piece.y + this.piece.height - 3, 1);
    game.fx.puff(this.piece.x + this.piece.width - 10, this.piece.y + this.piece.height - 3, 1);
  }

  /** Quieto, es macizo por los cuatro lados. A quien quedó donde se apoya lo deja arriba. */
  private park(now = false): void {
    const { piece, game } = this;
    const { checkCollision } = piece.body;
    checkCollision.down = checkCollision.left = checkCollision.right = checkCollision.up = true;
    this.claim(true);
    if (this.def.plate) this.press(this.pressing, now);
    const box = { x: piece.x, y: piece.y, w: piece.width, h: piece.height };
    const { player } = game;
    if (player.active && overlaps(box, player.hitbox()) && player.y > piece.y + 6) {
      player.body.reset(player.x, piece.y - 1);
      game.fx.puff(player.x, player.y, 1);
    }
  }

  private claim(on: boolean): void {
    const [x, y] = this.def.spots[this.spot] ?? [0, 0];
    this.game.room.claim([x, y, ...this.def.size], on);
  }
}
