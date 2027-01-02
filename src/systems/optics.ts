/**
 * Luz concentrada del Campo de Espejos. Un emisor lanza un rayo recto, los espejos lo doblan
 * en ángulo recto y una celda iluminada abre su compuerta. El rayo hiere; el Impulso lo atraviesa.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { BEAM } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { overlaps, type LightDef, type Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { addShutter, type Shutter } from '../story/devices';

type Tilt = 1 | -1;
type Ray = readonly [dx: number, dy: number];

const DIRECTION: Record<LightDef['emitters'][number][2], Ray> = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const STEP_PX = 4;
const MAX_STEPS = 900;
/** Hacia los lados desde el centro de un espejo o una celda. */
const CATCH_PX = 4;

interface Mirror {
  x: number;
  y: number;
  tilt: Tilt;
  image: Phaser.GameObjects.Image;
}

interface Cell {
  def: LightDef['cells'][number];
  x: number;
  y: number;
  image: Phaser.GameObjects.Image;
  shutter: Shutter;
  lit: boolean;
  /** Energía de un Disparo cargado, en ms. */
  charge: number;
  held: number;
}

export class Optics {
  private readonly mirrors: Mirror[];
  private readonly cells: Cell[];
  private readonly paint: Phaser.GameObjects.Graphics;
  private beams: Rect[] = [];
  /** Tras girar un espejo, el rayo tarda en calentarse. */
  private warm: number = BEAM.warmMs;
  /** Suelta el espejo que Miri sostiene ahora. */
  private release?: (() => void) | undefined;

  constructor(private readonly game: GameScene, private readonly def: LightDef) {
    this.paint = game.add.graphics().setDepth(DEPTH.fx - 1);
    for (const [x, y] of def.emitters) game.add.image(x * TILE, y * TILE, ATLAS, 'prop/emitter').setDepth(DEPTH.prop + 6);
    // Resuelta la celda que dependía de Miri, su espejo ya quedó girado para siempre.
    const fixed = def.cells.some(({ id, hold }) => hold && state.has(id));
    this.mirrors = def.mirrors.map(([x, y, tilt], i) => {
      const distant = def.asked?.mirror === i;
      return this.addMirror(x * TILE, y * TILE, distant && fixed ? (-tilt as Tilt) : tilt, distant);
    });
    this.cells = def.cells.map((cell) => this.addCell(cell));
  }

  private addMirror(x: number, y: number, tilt: Tilt, distant: boolean): Mirror {
    this.game.add.image(x, y, ATLAS, 'prop/pivot').setDepth(DEPTH.prop + 7);
    const image = this.game.add.image(x, y, ATLAS, 'prop/mirror').setDepth(DEPTH.prop + 6).setAngle(tilt * -45);
    const mirror: Mirror = { x, y, tilt, image };
    if (!distant) this.game.combat.hittables.push({ rect: { x: x - 14, y: y - 14, w: 28, h: 28 }, onHit: () => this.turn(mirror) });
    return mirror;
  }

  private addCell(def: LightDef['cells'][number]): Cell {
    const [x, y] = [def.x * TILE, def.y * TILE];
    const shutter = addShutter(this.game, def.gate[0], def.gate[1]);
    const cell: Cell = { def, x, y, image: this.game.add.image(x, y, ATLAS, 'prop/cell/0').setDepth(DEPTH.prop + 6), shutter, lit: false, charge: 0, held: 0 };
    if (state.has(def.id)) {
      shutter.set(true, true);
      cell.image.setFrame('prop/cell/1');
    }
    this.game.combat.hittables.push({ rect: { x: x - 12, y: y - 12, w: 24, h: 24 }, onHit: (charged) => {
      if (charged) cell.charge = BEAM.chargedMs;
    } });
    return cell;
  }

  get tilts(): number[] {
    return this.mirrors.map(({ tilt }) => tilt);
  }

  /** Coloca los espejos de una vez, sin animación. */
  aim(tilts: readonly number[]): void {
    this.mirrors.forEach((mirror, i) => {
      const tilt = tilts[i] === -1 ? -1 : 1;
      if (tilts[i] === undefined) return;
      mirror.tilt = tilt;
      mirror.image.setAngle(tilt * -45);
    });
  }

  turn(mirror: Mirror): void {
    mirror.tilt = mirror.tilt === 1 ? -1 : 1;
    this.warm = 0;
    audio.sfx('clank');
    this.game.fx.spark(mirror.x, mirror.y);
    this.game.tweens.add({ targets: mirror.image, angle: mirror.tilt * -45, duration: 160 });
  }

  /** Miri gira su espejo y lo sostiene un rato. La promesa se cumple cuando lo suelta. */
  ask(ms: number): Promise<void> {
    const mirror = this.distant;
    if (!mirror || this.release) return Promise.resolve();
    this.turn(mirror);
    return new Promise((resolve) => {
      this.release = () => {
        this.release = undefined;
        timer.remove();
        resolve();
      };
      const timer = this.game.time.delayedCall(ms, () => this.letGo());
    });
  }

  /** A Miri se le suelta antes de tiempo: el espejo vuelve a su sitio. */
  letGo(): void {
    const mirror = this.distant;
    if (!mirror || !this.release) return;
    this.turn(mirror);
    this.release();
  }

  /** El espejo lejano queda girado para siempre, y con él la celda que alumbra. */
  fix(id: string): void {
    const mirror = this.distant;
    if (mirror && !this.release) this.turn(mirror);
    this.release?.();
    this.settle(id);
  }

  private get distant(): Mirror | undefined {
    return this.mirrors[this.def.asked?.mirror ?? -1];
  }

  /** Da por resuelta una celda para siempre. */
  private settle(id: string): void {
    state.set(id);
    state.keep();
  }

  tick(dt: number): void {
    this.warm += dt;
    const lit = this.trace();
    this.draw();
    for (const cell of this.cells) this.tickCell(cell, lit.has(cell), dt);
    if (this.warm < BEAM.warmMs) return;
    this.burn();
  }

  private tickCell(cell: Cell, lit: boolean, dt: number): void {
    if (state.has(cell.def.id)) {
      if (!cell.lit) this.light(cell, true);
      return;
    }
    cell.charge -= dt;
    const on = lit || cell.charge > 0;
    cell.held = on ? cell.held + dt : 0;
    if (on !== cell.lit && (!on || cell.held > 260)) this.light(cell, on);
    if (cell.lit && !cell.def.hold) this.settle(cell.def.id);
  }

  private light(cell: Cell, on: boolean): void {
    cell.lit = on;
    cell.image.setFrame(on ? 'prop/cell/1' : 'prop/cell/0');
    cell.shutter.set(on);
    if (on) this.game.fx.spark(cell.x, cell.y);
  }

  /** Sigue cada rayo hasta un sólido y devuelve las celdas que toca. */
  private trace(): Set<Cell> {
    const { room } = this.game;
    const lit = new Set<Cell>();
    this.beams = [];
    for (const [column, row, direction] of this.def.emitters) {
      let [dx, dy] = DIRECTION[direction];
      let [x, y] = [column * TILE, row * TILE];
      let [fromX, fromY] = [x, y];
      let last: Mirror | undefined;
      const close = (): void => {
        this.beams.push({ x: Math.min(fromX, x) - 3, y: Math.min(fromY, y) - 3, w: Math.abs(x - fromX) + 6, h: Math.abs(y - fromY) + 6 });
      };
      for (let i = 0; i < MAX_STEPS; i++) {
        x += dx * STEP_PX;
        y += dy * STEP_PX;
        const at = (item: { x: number; y: number }) => Math.abs(item.x - x) < CATCH_PX && Math.abs(item.y - y) < CATCH_PX;
        const cell = this.cells.find(at);
        if (cell) lit.add(cell);
        const mirror = this.mirrors.find((item) => item !== last && at(item));
        if (mirror) {
          [x, y] = [mirror.x, mirror.y];
          close();
          [fromX, fromY] = [x, y];
          [dx, dy] = mirror.tilt === 1 ? [-dy, -dx] : [dy, dx];
          last = mirror;
        }
        if (cell || room.isSolid(x, y) || x < 0 || y < 0 || x > room.widthPx || y > room.heightPx) break;
      }
      close();
    }
    return lit;
  }

  private draw(): void {
    const hot = this.warm >= BEAM.warmMs;
    const pulse = Math.sin(this.game.time.now / 60) * 0.12;
    this.paint.clear();
    for (const { x, y, w, h } of this.beams) {
      if (!hot) {
        this.paint.fillStyle(0xfff0b0, 0.5).fillRect(x + 2.5, y + 2.5, w - 5, h - 5);
        continue;
      }
      this.paint.fillStyle(0xffe08a, 0.32 + pulse).fillRect(x - 2, y - 2, w + 4, h + 4);
      this.paint.fillStyle(0xfff4c8, 0.9).fillRect(x + 1, y + 1, w - 2, h - 2).fillStyle(0xffffff, 1).fillRect(x + 2, y + 2, w - 4, h - 4);
    }
  }

  private burn(): void {
    const { player, combat } = this.game;
    for (const beam of this.beams) {
      if (overlaps(beam, player.hitbox())) player.hurt(1, beam.w > beam.h ? player.x + player.facing : beam.x + beam.w / 2, true, 'fire');
      for (const enemy of [...combat.enemies]) {
        if (enemy.scripted || !enemy.active || !overlaps(beam, enemy.hitbox())) continue;
        enemy.takeHit({ damage: 9, x: beam.x, y: beam.y, kind: 'shot' });
      }
    }
  }

  /** Punto del rayo más cercano; las polillas lo buscan. */
  nearest(x: number, y: number): { x: number; y: number } | undefined {
    return this.beams.map((beam) => ({ x: Math.min(beam.x + beam.w, Math.max(beam.x, x)), y: Math.min(beam.y + beam.h, Math.max(beam.y, y)) }))
      .sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
  }
}
