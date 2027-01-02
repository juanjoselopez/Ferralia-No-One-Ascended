/** Convierte la definición de una sala en baldosas, objetos y fondos. */
import * as Phaser from 'phaser';
import { DEPTH, TILE, VIEW_H } from '../config/display';
import { ATLAS, TILES } from '../core/assets';
import { listen } from '../core/listen';
import type { RoomDef, Theme, TileRect } from '../core/types';
import { HATCH } from '../config/props';
import { pillarTop } from './pillars';
import { ambientOf, foulWater, propLook } from '../core/world';
import { Backdrop } from './backdrop';
import type { Effects } from './effects';
import { distant, rig } from './rigging';
import { moored, supportGrid } from './supports';

const THEME_ROW: Record<Theme, number> = { scrap: 0, town: 1, dock: 2, sewer: 3, maker: 4, glass: 5, trench: 6, forge: 7, office: 8, river: 9, harbor: 10, gallery: 11, drowned: 12, sluice: 13, stumps: 14, timber: 15, woods: 16, kiln: 17, manor: 18, tar: 19, stilt: 20, tank: 21, ward: 22, burn: 23, pit: 24, quarry: 25, felt: 26, shaft: 27, geode: 28, listen: 29, vein: 30, marsh: 31, mean: 32, hothouse: 33, lab: 34, calm: 35, still: 36, line: 37, noon: 38, grid: 39, coil: 40, cage: 41, crown: 42, strand: 43, stand: 44, dry: 45, weld: 46, hull: 47, flag: 48, posts: 49, bilge: 50, tween: 51, store: 52, books: 53, deckhouse: 54, abyssal: 55, school: 56, avenue: 57, shelter: 58, ascent: 59, supply: 60, silo11: 61, archive: 62, rail12: 63, manse: 64, garden: 65, library: 66, kitchen: 67, salon: 68, nursery: 69, core12: 70 };
/** Disposición de tiles.png: ver tools/art/world.py. */
const SHEET_COLUMNS = 41;
const FILL_START = 16;
const FILL_COUNT = 4;
const PLATFORM_START = 20;
const SPIKE_TILE = 23;
const SUPPORT_START = 24;
/** En cuántos pasos cambia la luz de una sala. */
const DYE_STEPS = 28;
/** Detrás de todo lo que se usa, delante del fondo. */
const SUPPORT_DEPTH = DEPTH.prop - 2;
/** La superficie queda un poco bajo el borde del suelo. */
const LIQUID_DROP_PX = 5;
/** El agua mala de la ciudad se ve mala. La de La Linde se ve preciosa. */
const FOUL_LOOK = {
  sewer: { body: 0x4a7a34, alpha: 0.78, foam: 0xa8d05a, under: 0x6ea040 },
  marsh: { body: 0xd87aa8, alpha: 0.62, foam: 0xffe0f0, under: 0xf0a8c8 },
  /** Los Libros: tinteros del tamaño de un estanque. */
  books: { body: 0x141a3a, alpha: 0.92, foam: 0x5a6ab8, under: 0x2a3468 },
} as const;

export interface Lantern {
  image: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
}

export class Room {
  readonly widthPx: number;
  readonly heightPx: number;
  readonly solidLayer: Phaser.Tilemaps.TilemapLayer;
  readonly platformLayer: Phaser.Tilemaps.TilemapLayer;
  readonly lanterns: Lantern[] = [];
  readonly backdrop: Backdrop;
  private readonly layers: Phaser.Tilemaps.TilemapLayer[] = [];
  private readonly decor: Phaser.GameObjects.Image[] = [];
  /** Escotillas del suelo; `Hatches` las abre y las cierra. */
  readonly hatches: Phaser.GameObjects.Image[] = [];
  private tone = 0xffffff;
  private readonly solid: boolean[][];
  private readonly platform = new Set<string>();
  private readonly spikes = new Set<string>();
  private readonly liquid = new Set<string>();

  constructor(private readonly scene: Phaser.Scene, readonly def: RoomDef, fx: Effects) {
    this.widthPx = def.width * TILE;
    this.heightPx = def.height * TILE;
    this.solid = this.buildSolid();
    this.backdrop = new Backdrop(scene, def.backdrop, Math.max(0, this.heightPx - VIEW_H));
    this.layer(this.supportTiles()).setDepth(SUPPORT_DEPTH);
    this.solidLayer = this.layer(this.solidTiles());
    this.solidLayer.setCollisionByExclusion([-1]);
    this.platformLayer = this.layer(this.platformTiles());
    // Las plataformas solo chocan al caer sobre ellas.
    this.platformLayer.forEachTile((tile) => {
      const strip = (tile.index % SHEET_COLUMNS) - PLATFORM_START;
      if (strip >= 0 && strip < 3) tile.setCollision(false, false, true, false);
    });
    rig(scene, this, THEME_ROW[def.theme]);
    this.drawProps();
    this.drawLiquids();
    this.drawLanterns(fx);
    this.drawLight();
  }

  private buildSolid(): boolean[][] {
    const { width, height, solids, carve = [] } = this.def;
    const grid = Array.from({ length: height }, () => Array<boolean>(width).fill(false));
    const paint = (rects: RoomDef['solids'], value: boolean) => {
      for (const [x, y, w, h] of rects) {
        for (let row = y; row < Math.min(y + h, height); row++) grid[row]?.fill(value, x, Math.min(x + w, width));
      }
    };
    paint(solids, true);
    paint(carve, false);
    return grid;
  }

  private cell(col: number, row: number): boolean {
    // Fuera de la sala cuenta como sólido para que los bordes no se dibujen.
    const line = this.solid[Math.min(Math.max(row, 0), this.def.height - 1)];
    return line?.[Math.min(Math.max(col, 0), this.def.width - 1)] ?? false;
  }

  private solidTiles(): number[][] {
    const base = THEME_ROW[this.def.theme] * SHEET_COLUMNS;
    return this.solid.map((line, row) =>
      line.map((filled, col) => {
        if (!filled) return -1;
        const mask =
          Number(!this.cell(col, row - 1)) + Number(!this.cell(col + 1, row)) * 2 +
          Number(!this.cell(col, row + 1)) * 4 + Number(!this.cell(col - 1, row)) * 8;
        return base + (mask || FILL_START + ((col * 7 + row * 13) % FILL_COUNT));
      }),
    );
  }

  private supportTiles(): number[][] {
    const base = THEME_ROW[this.def.theme] * SHEET_COLUMNS + SUPPORT_START;
    return supportGrid(this.def, (column, row) => this.cell(column, row)).map((line) => line.map((part) => (part < 0 ? -1 : base + part)));
  }

  private platformTiles(): number[][] {
    const { width, height, platforms = [], spikes = [], theme } = this.def;
    const base = THEME_ROW[theme] * SHEET_COLUMNS;
    const grid = Array.from({ length: height }, () => Array<number>(width).fill(-1));
    for (const [x, y, w] of platforms) {
      for (let i = 0; i < w; i++) {
        const line = grid[y];
        if (line) line[x + i] = base + PLATFORM_START + (i === 0 ? 0 : i === w - 1 ? 2 : 1);
        this.platform.add(`${x + i},${y}`);
      }
    }
    for (const [x, y, w] of spikes) {
      for (let i = 0; i < w; i++) {
        const line = grid[y];
        if (line) line[x + i] = base + SPIKE_TILE;
        this.spikes.add(`${x + i},${y}`);
      }
    }
    return grid;
  }

  private layer(data: number[][]): Phaser.Tilemaps.TilemapLayer {
    const map = this.scene.make.tilemap({ data, tileWidth: TILE, tileHeight: TILE });
    const tileset = map.addTilesetImage(TILES, TILES, TILE, TILE, 0, 0);
    const layer = tileset && map.createLayer(0, tileset, 0, 0);
    if (!layer) throw new Error(`No se pudo dibujar la sala ${this.def.id}`);
    layer.setDepth(DEPTH.tiles);
    this.layers.push(layer as Phaser.Tilemaps.TilemapLayer);
    return layer as Phaser.Tilemaps.TilemapLayer;
  }

  /** La luz del lugar. Si el cielo está cambiando, las paredes y los objetos cambian con él. */
  private drawLight(): void {
    const ambient = ambientOf(this.def);
    if (!ambient) return;
    if (!this.backdrop.aging || this.def.ambient) this.dye(ambient);
    else this.scene.time.delayedCall(this.backdrop.agingWait, () => this.dye(ambient, this.backdrop.aging));
  }

  /** Tiñe la sala entera; con `ms`, de a poco. */
  dye(color: number, ms = 0): void {
    const goal = Phaser.Display.Color.ValueToColor(color);
    const white = Phaser.Display.Color.ValueToColor(0xffffff);
    const paint = (part: number): void => {
      const { r, g, b } = Phaser.Display.Color.Interpolate.ColorWithColor(white, goal, DYE_STEPS, part);
      const tint = Phaser.Display.Color.GetColor(r, g, b);
      this.tone = tint;
      this.layers.forEach((layer) => layer.forEachTile((tile) => { tile.tint = tint; }));
      this.decor.forEach((image) => image.setTint(tint));
    };
    if (!ms) return paint(DYE_STEPS);
    for (let part = 1; part <= DYE_STEPS; part++) this.scene.time.delayedCall((ms * part) / DYE_STEPS, () => paint(part));
  }

  /** Suma a la sala un objeto fijo que otro sistema puso, para que tome la luz del lugar como los demás. */
  decorate(image: Phaser.GameObjects.Image): void {
    this.decor.push(image);
    if (this.tone !== 0xffffff) image.setTint(this.tone);
  }

  private drawProps(): void {
    for (const prop of this.def.props ?? []) {
      const far = (prop.alpha ?? 1) < 1 && !prop.front;
      const image = this.scene.add
        .image(Math.round(prop.x * TILE), Math.round(prop.y * TILE) + 1, ATLAS, propLook(prop.frame))
        .setOrigin(0.5, 1)
        .setFlipX(prop.flip ?? false)
        .setDepth(prop.front ? DEPTH.front : DEPTH.prop - (far ? 1 : 0));
      if (prop.frame === HATCH) this.hatches.push(image);
      for (const part of [image, ...pillarTop(this.scene, this, image)]) {
        if (far) part.setTint(distant(prop.alpha ?? 1));
        else this.decor.push(part);
      }
    }
  }

  /** Agua contaminada: un cuerpo translúcido con una superficie que ondula. */
  private drawLiquids(): void {
    const { theme } = this.def;
    const look = theme === 'marsh' || theme === 'books' ? FOUL_LOOK[theme] : FOUL_LOOK.sewer;
    for (const [x, y, w, h] of foulWater(this.def)) {
      for (let col = x; col < x + w; col++) for (let row = y; row < y + h; row++) this.liquid.add(`${col},${row}`);
      const g = this.scene.add.graphics().setDepth(DEPTH.front - 1);
      // Una cámara bajo tierra está llena hasta el techo: ahí no hay superficie que dibujar.
      const sunk = this.cell(x, y - 1) && this.cell(x + w - 1, y - 1);
      const drop = sunk ? 0 : LIQUID_DROP_PX;
      const [left, top, width, height] = [x * TILE, y * TILE + drop, w * TILE, h * TILE - drop];
      listen(this.scene, Phaser.Scenes.Events.PRE_RENDER, () => {
        const { worldView } = this.scene.cameras.main;
        g.clear();
        if (left > worldView.right || left + width < worldView.x) return;
        g.fillStyle(look.body, look.alpha).fillRect(left, top, width, height);
        if (sunk) return;
        for (let px = 0; px < width; px += 4) {
          const lift = Math.round(Math.sin((left + px) / 13 + this.scene.time.now / 420) * 1.6);
          g.fillStyle(look.foam, 1).fillRect(left + px, top + lift - 1, 4, 2);
          g.fillStyle(look.under, 0.9).fillRect(left + px, top + lift + 1, 4, 3);
        }
      });
    }
  }

  /** Cuelga los faroles de un cable con comba. */
  private drawLanterns(fx: Effects): void {
    for (const [x1, x2, y, count] of this.def.lanterns ?? []) {
      // Atada a un poste, la punta va al medio de su baldosa.
      const [from, to] = [x1, x2].map((x) => (moored((column, row) => this.cell(column, row), x, y) ? x : Math.floor(x) + 0.5)) as [number, number];
      const point = (k: number) => ({ x: (from + (to - from) * k) * TILE, y: y * TILE + Math.sin(k * Math.PI) * 20 });
      const cable = this.scene.add.graphics().setDepth(DEPTH.prop + 1).lineStyle(1, 0x2a1e38);
      cable.beginPath();
      for (let i = 0; i <= 24; i++) {
        const { x, y: py } = point(i / 24);
        if (i) cable.lineTo(x, py);
        else cable.moveTo(x, py);
      }
      cable.strokePath();
      for (let i = 0; i < count; i++) {
        const { x, y: py } = point((i + 0.5) / count);
        const image = this.scene.add.image(x, py - 1, ATLAS, 'prop/lantern/on').setOrigin(0.5, 0).setDepth(DEPTH.prop + 2);
        const glow = fx.glow(x, py + 14, 0.75).setDepth(DEPTH.prop + 3);
        this.scene.tweens.add({ targets: image, angle: { from: -3, to: 3 }, duration: 1500 + i * 130, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
        this.scene.tweens.add({ targets: glow, alpha: { from: 0.36, to: 0.5 }, duration: 900 + i * 90, yoyo: true, repeat: -1 });
        this.lanterns.push({ image, glow });
      }
    }
  }

  /** Quita o repone un trozo macizo durante una pelea. */
  setSolid([x, y, w, h]: TileRect, on: boolean): void {
    for (let row = y; row < Math.min(y + h, this.def.height); row++) {
      for (let col = x; col < x + w; col++) {
        const line = this.solid[row];
        if (line) line[col] = on;
        const tile = this.solidLayer.getTileAt(col, row, true);
        tile?.setVisible(on);
        tile?.setCollision(on);
      }
    }
  }

  /** Marca un lugar como macizo sin dibujarlo ahí: lo usa lo que se mueve, como la carga de una grúa. */
  claim([x, y, w, h]: TileRect, on: boolean): void {
    for (let row = y; row < Math.min(y + h, this.def.height); row++) this.solid[row]?.fill(on, x, x + w);
  }

  // ----------------------------------------------------------- consultas

  isSolid(x: number, y: number): boolean {
    return this.cell(Math.floor(x / TILE), Math.floor(y / TILE));
  }

  isPlatform(x: number, y: number): boolean {
    return this.platform.has(`${Math.floor(x / TILE)},${Math.floor(y / TILE)}`);
  }

  isSpike(x: number, y: number): boolean {
    return this.spikes.has(`${Math.floor(x / TILE)},${Math.floor(y / TILE)}`);
  }

  isLiquid(x: number, y: number): boolean {
    return this.liquid.has(`${Math.floor(x / TILE)},${Math.floor(y / TILE)}`);
  }

  /** Como `floorBelow`, pero también cuenta las plataformas. El agua y el vacío no sostienen a nadie: devuelve la altura de la sala. */
  supportBelow(x: number, y: number): number {
    for (let row = Math.max(0, Math.floor(y / TILE)); row < this.def.height; row++) {
      const top = row * TILE;
      if (this.isLiquid(x, top)) return this.heightPx;
      if (this.cell(Math.floor(x / TILE), row) || this.isPlatform(x, top)) return top;
    }
    return this.heightPx;
  }

  /** Altura del primer suelo debajo de un punto. */
  floorBelow(x: number, y: number): number {
    for (let row = Math.floor(y / TILE); row < this.def.height; row++) if (this.cell(Math.floor(x / TILE), row)) return row * TILE;
    return this.heightPx;
  }
}
