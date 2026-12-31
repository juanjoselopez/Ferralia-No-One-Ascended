/** El suelo del Silo, por casilleros: donde pega la luz se hace vidrio, y el vidrio no aguanta mucho. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import { lacking } from '../../rush/run';
import type { GameScene } from '../../scenes/game';

/** Ocho casilleros de cuatro baldosas. */
export const CELLS = { count: 8, from: 4, w: 4, most: 5, standMs: 720 } as const;

type Cell = 'floor' | 'glass' | 'hole';

export class GlassFloor {
  readonly cells: Cell[] = Array.from({ length: CELLS.count }, () => 'floor');
  private readonly standing: number[] = Array.from({ length: CELLS.count }, () => 0);
  private readonly broken: number[] = [];

  constructor(private readonly game: GameScene, private readonly row: number) {}

  cellAt(x: number): number {
    return Math.floor((x / TILE - CELLS.from) / CELLS.w);
  }

  area(cell: number): readonly [x: number, y: number, w: number, h: number] {
    return [CELLS.from + cell * CELLS.w, this.row, CELLS.w, 4];
  }

  /** Un golpe de luz: el suelo se vuelve vidrio, y el vidrio se rompe. */
  melt(cell: number): void {
    if (this.cells[cell] === 'glass') this.shatter(cell);
    else if (this.cells[cell] === 'floor') this.cells[cell] = 'glass';
  }

  private shatter(cell: number): void {
    const { game } = this;
    if (this.cells[cell] === 'hole' || !game.sys.isActive()) return;
    this.cells[cell] = 'hole';
    this.broken.push(cell);
    game.room.setSolid(this.area(cell), false);
    audio.sfx('crack');
    const x = (CELLS.from + (cell + 0.5) * CELLS.w) * TILE;
    for (let i = 0; i < 6; i++) game.fx.spark(x + (i - 2.5) * 10, this.row * TILE + 4);
    // Siempre queda dónde pararse: el casillero que se rompió primero vuelve a cerrarse.
    // En el boss rush, sin las Botas ni el Impulso no se cruzan dos huecos seguidos: se cierran antes.
    const most = CELLS.most - (lacking('boots') ? 2 : 0) - (lacking('dash') ? 2 : 0);
    if (this.broken.length > most) this.fix(this.broken.shift() ?? 0);
    this.steady();
  }

  private fix(cell: number): void {
    this.cells[cell] = 'floor';
    this.standing[cell] = 0;
    this.game.room.setSolid(this.area(cell), true);
  }

  /** Todo vuelve a su lugar entre una fase y otra. */
  mend(): void {
    if (!this.game.sys.isActive()) return;
    this.broken.length = 0;
    this.cells.forEach((kind, i) => kind !== 'floor' && this.fix(i));
  }

  /** Quien cae vuelve a donde haya suelo, no a donde lo había. */
  private steady(): void {
    const { safe } = this.game.player;
    if (this.cells[this.cellAt(safe.x)] !== 'hole') return;
    const whole = this.cells.map((kind, i) => ({ kind, x: (CELLS.from + (i + 0.5) * CELLS.w) * TILE })).filter(({ kind }) => kind === 'floor');
    whole.push({ kind: 'floor', x: 2.5 * TILE }, { kind: 'floor', x: 37.5 * TILE });
    whole.sort((a, b) => Math.abs(a.x - safe.x) - Math.abs(b.x - safe.x));
    safe.x = whole[0]?.x ?? 2.5 * TILE;
  }

  /** Quedarse parado sobre el vidrio también lo rompe. */
  tread(dt: number): void {
    const { player } = this.game;
    const cell = this.cellAt(player.x);
    if (!player.grounded || this.cells[cell] !== 'glass') return;
    this.standing[cell] = (this.standing[cell] ?? 0) + dt;
    if ((this.standing[cell] ?? 0) > CELLS.standMs) this.shatter(cell);
  }

  draw(art: Phaser.GameObjects.Graphics): void {
    const y = this.row * TILE;
    this.cells.forEach((kind, i) => {
      if (kind !== 'glass') return;
      const [x, , w] = this.area(i);
      const worn = (this.standing[i] ?? 0) / CELLS.standMs;
      art.fillStyle(0x8ae0d8, 0.55).fillRect(x * TILE, y, w * TILE, 9).fillStyle(0xf0fffa, 0.9).fillRect(x * TILE, y, w * TILE, 2);
      art.lineStyle(1, 0x2a5a60, 0.4 + worn * 0.6);
      for (let k = 0; k < 5; k++) art.lineBetween((x + k * 0.8 + 0.3) * TILE, y + 1, (x + k * 0.8 + 0.6 + worn) * TILE, y + 9);
    });
  }
}
