/** Un estanque: su nivel cambia con una rueda o al abrirle el tapón, y las compuertas aguantan el agua. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { WATER } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { WaterDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { addShutter, type Shutter } from '../story/devices';
import type { Blow } from './combat';

export const COLOR = { body: 0x2f8fb0, deep: 0x1c5a86, top: 0xd8fbff, shine: 0x7fdcea } as const;
/** Lo que se junta en el fondo de un barco. */
const BLACK = { body: 0x1c2426, deep: 0x0c1214, top: 0x7a8a84, shine: 0x3c4a48 } as const;

/** Tramo vertical por donde puede pasar el agua, en px. */
interface Hollow {
  from: number;
  to: number;
}

interface Leaf {
  column: number;
  floorRow: number;
  shut: boolean;
  shutter: Shutter;
}

export class Basin {
  /** Altura de la superficie, en px. */
  surface: number;
  private goal: number;
  /** Tramos huecos de cada columna: el agua no se dibuja sobre lo macizo. */
  private readonly hollows: Hollow[][];
  private readonly bottom: number;
  private readonly wheels: Phaser.GameObjects.Image[];
  private readonly shutters: Leaf[];

  constructor(private readonly game: GameScene, readonly def: WaterDef) {
    const drained = def.plug && state.has(def.plug.id);
    this.goal = this.surface = (drained ? (def.other ?? def.level) : def.level) * TILE;
    this.hollows = Array.from({ length: def.w }, (_, i) => this.probe(def.x + i));
    this.bottom = Math.max(...this.hollows.flat().map(({ to }) => to));
    this.wheels = (def.wheels ?? []).map(([x, y]) => this.addWheel(x * TILE, y * TILE));
    this.shutters = (def.shutters ?? []).map(([column, floorRow]) => ({ column, floorRow, shut: true, shutter: addShutter(game, column, floorRow) }));
    this.work(true);
    if (def.plug && !drained) this.addPlug(def.plug.id, def.plug.x * TILE);
  }

  /** Recorre una columna hacia abajo y anota por dónde puede haber agua. */
  private probe(column: number): Hollow[] {
    const { room } = this.game;
    const { level, other = level } = this.def;
    const x = (column + 0.5) * TILE;
    const found: Hollow[] = [];
    let row = Math.floor(Math.min(level, other));
    // Un jefe puede subir el agua más de lo previsto: también cuenta el hueco de arriba.
    while (row > 0 && !room.isSolid(x, (row - 1) * TILE)) row--;
    for (let from = row; row <= room.def.height; row++) {
      if (row < room.def.height && !room.isSolid(x, row * TILE)) continue;
      if (row > from) found.push({ from: from * TILE, to: row * TILE });
      from = row + 1;
      // Bajo el nivel más bajo, lo primero macizo es el fondo.
      if (row >= Math.max(level, other) - 1) break;
    }
    return found;
  }

  private addWheel(x: number, y: number): Phaser.GameObjects.Image {
    this.game.combat.hittables.push({ rect: { x: x - 16, y: y - 16, w: 32, h: 32 }, onHit: () => this.turn() });
    this.game.things.addCrank(x, y, () => this.turn(), () => !this.moving);
    return this.game.add.image(x, y, ATLAS, 'prop/sluicewheel').setDepth(DEPTH.prop + 5);
  }

  /** Una compuerta aguanta el agua: baja apenas empieza a subir y se abre cuando ya no queda. */
  private work(now = false): void {
    const { player } = this.game;
    for (const leaf of this.shutters) {
      const dry = Math.min(this.surface, this.goal) > leaf.floorRow * TILE - 6;
      if (leaf.shut !== dry && !now) continue;
      leaf.shut = !dry;
      leaf.shutter.set(dry, now);
      // Si cae justo sobre Rook, lo deja del lado del agua.
      const x = (leaf.column + 0.5) * TILE;
      if (!dry && player && Math.abs(player.x - x) < TILE && Math.abs(player.y - (leaf.floorRow - 2) * TILE) < 3 * TILE) player.setX(x + (x < (this.def.x + this.def.w / 2) * TILE ? 1 : -1) * TILE);
    }
  }

  /** El tapón del fondo solo cede ante una mina. */
  private addPlug(id: string, x: number): void {
    const { game } = this;
    const image = game.add.image(x, this.bottom + 1, ATLAS, 'prop/plug').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
    const target = { rect: { x: x - 20, y: this.bottom - 22, w: 40, h: 26 }, onHit: (_charged?: boolean, blow?: Blow) => {
      if (blow !== 'mine') return;
      game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
      state.set(id);
      state.keep();
      image.destroy();
      this.setLevel(this.def.other ?? this.def.level);
    } };
    game.combat.hittables.push(target);
  }

  private turn(): void {
    const { level, other = level } = this.def;
    if (this.moving) return audio.sfx('clank');
    this.wheels.forEach((wheel) => this.game.tweens.add({ targets: wheel, angle: wheel.angle + 270, duration: 700 }));
    this.setLevel(this.goal === level * TILE ? other : level);
  }

  get moving(): boolean {
    return Math.abs(this.surface - this.goal) > 1;
  }

  /** Cambia de nivel, en filas. `speed` permite que un jefe lo mueva más rápido. */
  setLevel(row: number, now = false): void {
    this.goal = row * TILE;
    if (now) this.surface = this.goal;
    else {
      audio.sfx('splash');
      this.game.fx.shake(2, 500);
    }
  }

  /** Vuelve a un nivel guardado por el modo desarrollador. */
  resume({ surface = this.surface, goal = this.goal }: { surface?: number; goal?: number }): void {
    Object.assign(this, { surface, goal });
    this.work(true);
  }

  covers(x: number): boolean {
    return x > this.def.x * TILE && x < (this.def.x + this.def.w) * TILE;
  }

  /** El punto está bajo la superficie y sobre el fondo. */
  holds(x: number, y: number): boolean {
    return this.covers(x) && y > this.surface && (this.hollows[Math.floor(x / TILE) - this.def.x] ?? []).some(({ from, to }) => y > from && y < to + 8);
  }

  get empty(): boolean {
    return this.surface > this.bottom - 6;
  }

  tick(dt: number): void {
    this.work();
    if (!this.moving) {
      this.surface = this.goal;
      return;
    }
    this.surface += (Math.sign(this.goal - this.surface) * WATER.levelSpeed * dt) / 1000;
  }

  draw(back: Phaser.GameObjects.Graphics, front: Phaser.GameObjects.Graphics, time: number): void {
    const { x, w } = { x: this.def.x * TILE, w: this.def.w * TILE };
    const view = this.game.cameras.main.worldView;
    if (this.empty || x > view.right || x + w < view.x) return;
    const foul = this.def.foulUntil !== undefined && !state.has(this.def.foulUntil);
    const look = foul ? BLACK : COLOR;
    const y = Math.round(this.surface);
    const same = (one: Hollow[], two: Hollow[] = []) => one.length === two.length && one.every(({ from, to }, i) => from === two[i]?.from && to === two[i]?.to);
    // Se juntan las columnas vecinas que tienen los mismos huecos.
    this.hollows.forEach((column, i) => {
      if (i > 0 && same(column, this.hollows[i - 1])) return;
      let end = i + 1;
      while (end < this.hollows.length && same(column, this.hollows[end])) end++;
      for (const { from, to } of column) {
        const top = Math.max(from, y);
        if (to <= top) continue;
        back.fillStyle(look.deep, foul ? 0.8 : 0.55).fillRect(x + i * TILE, top, (end - i) * TILE, to - top);
        front.fillStyle(look.body, foul ? 0.62 : 0.3).fillRect(x + i * TILE, top + 2, (end - i) * TILE, to - top - 2);
      }
    });
    const drift = ((this.def.flow ?? 0) * time) / 1000;
    for (let i = 0; i < w; i += 8) {
      if (x + i + 8 < view.x || x + i > view.right || !this.hollows[Math.floor(i / TILE)]?.some(({ from, to }) => from <= y && to > y)) continue;
      const lift = Math.round(Math.sin((x + i - drift) / 19 + time / 500) * 1.5);
      front.fillStyle(look.top, 0.9).fillRect(x + i, y + lift, 8, 2);
      front.fillStyle(look.shine, 0.4).fillRect(x + i, y + lift + 2, 8, 3);
    }
    if (!this.def.flow) return;
    // Rayas que corren con la corriente.
    for (let i = 0; i < w; i += 46) {
      const at = x + ((((i + drift * 1.4) % w) + w) % w);
      front.fillStyle(look.top, 0.28).fillRect(at, y + 12 + ((i / 46) % 3) * 14, Math.min(20, x + w - at), 2);
    }
  }
}
