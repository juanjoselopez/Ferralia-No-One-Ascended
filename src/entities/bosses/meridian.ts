/**
 * MERIDIAN: la certeza. No quiere hacer daño; le da la cuenta.
 * 1. Tiene cinco cargas para ocho tramos de suelo, y las mueve. Las tres que faltan las lleva puestas. 2. Tira donde ya pasó una vez: SIBYL lo muestra un segundo antes.
 * 3. Duda. Eco pasa lista, y por cada pueblo que contesta cae una carga. Hay ocho puertas.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import type { Socket } from '../../systems/shares';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const FLOOR = 19 * TILE;
const CELL = { count: 8, from: 2 * TILE, w: 4.5 * TILE } as const;
const HP = [120, 150, 8] as const;
const HIGH = FLOOR - 128;
const LOW = FLOOR - 58;
const SPARE = 3;
const MOVE = { everyMs: 4300, warnMs: 1050, graceMs: 420 } as const;
const OPEN_MS = 6800;
const BEAM = { warnMs: 1000, liveMs: 380, halfPx: 26 } as const;
const ROLL = { everyMs: 3000, reachPx: 26 } as const;

interface Beam {
  x: number;
  left: number;
  live: number;
  ghost?: Phaser.GameObjects.Image;
}

export class Meridian extends Boss {
  readonly title = 'boss.meridian';
  private goal = { x: 320, y: HIGH };
  private beams: Beam[] = [];
  /** Cargas que lleva puestas. */
  private ring = SPARE;
  private exposed = 0;
  private shift = 0;
  private next: { from: number; to: number; left: number } | undefined;
  private burnt = 0;
  private beat = 0;
  private wave = 0;
  /** Tercera fase: las que ya cayeron y nadie levantó. */
  private drops: Phaser.GameObjects.Image[] = [];
  private roll = 0;
  private called = 0;
  private readonly art: Phaser.GameObjects.Graphics;
  onCall?: (n: number) => void;

  constructor(game: GameScene, readonly phase: 0 | 1 | 2, private readonly cells: readonly Socket[]) {
    super(game, 320, HIGH, 'meridian/calm/0', { w: 54, h: 54, feet: 78 }, HP[phase]);
    if (phase === 2) {
      this.hp = HP[2];
      (this as { maxHp: number }).maxHp = HP[2];
    }
    this.body.setAllowGravity(false);
    this.touchDamage = 0;
    this.art = game.add.graphics().setDepth(DEPTH.fx - 1);
    if (game.shares && phase === 0) game.shares.taker = () => this.yieldOne();
    this.once('destroy', () => {
      this.art.destroy();
      this.beams.forEach(({ ghost }) => ghost?.destroy());
      this.drops.forEach((drop) => drop.destroy());
      if (game.shares) delete game.shares.taker;
    });
  }

  static center(cell: number): number {
    return CELL.from + (cell + 0.5) * CELL.w;
  }

  begin(): void {
    this.shift = MOVE.everyMs * 0.6;
    this.beat = 1800;
    this.roll = 900;
    this.perform(() => undefined, 1e9, this.phase === 2 ? 'meridian/doubt' : 'meridian/calm');
  }

  private cellOf(x: number): number {
    return Math.max(0, Math.min(CELL.count - 1, Math.floor((x - CELL.from) / CELL.w)));
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active) return;
    const { player } = this.game;
    const alive = this.hp > 0 && !player.frozen;
    this.body.setVelocity(alive ? (this.goal.x - this.x) * 2.2 : 0, alive ? (this.goal.y - this.y) * 2.8 : 0);
    if (alive) {
      if (this.phase === 0) this.certainty(dt);
      else if (this.phase === 1) this.record(dt);
      else this.doubt(dt);
      this.fireBeams(dt);
    }
    this.draw();
  }

  // ---------------------------------------------------------- la certeza

  private certainty(dt: number): void {
    const { player, combat } = this.game;
    if (this.exposed > 0) {
      this.exposed -= dt;
      this.goal = { x: 320, y: LOW };
      if (this.exposed <= 0) this.recount();
      return;
    }
    // Baja cada tanto a mirar de cerca: ahí se le puede sacar una de las que lleva.
    const down = Math.floor(this.game.time.now / 3600) % 2 === 0;
    this.goal = { x: player.x, y: down ? LOW - 6 : HIGH };
    this.tread(dt);
    this.shift -= dt;
    if (this.next) {
      this.next.left -= dt;
      if (this.next.left <= 0) {
        const { from, to } = this.next;
        this.next = undefined;
        if (this.cells[from]?.on && !this.cells[to]?.on) {
          this.cells[from].set(false);
          this.cells[to]?.set(true);
          audio.sfx('gate');
        }
      }
    } else if (this.shift <= 0) {
      this.shift = MOVE.everyMs * (0.6 + 0.4 * this.vigor);
      const here = this.cellOf(player.x);
      const lit = this.cells.flatMap(({ on }, i) => (on ? [i] : []));
      const dark = this.cells.flatMap(({ on }, i) => (on ? [] : [i]));
      const from = lit.includes(here) ? here : lit[Math.floor(Math.random() * lit.length)];
      const to = dark[Math.floor(Math.random() * dark.length)];
      if (from !== undefined && to !== undefined) this.next = { from, to, left: MOVE.warnMs };
      audio.sfx('tick');
    }
    this.beat -= dt;
    if (this.beat > 0) return;
    this.beat = 2300 * (0.65 + 0.35 * this.vigor);
    this.volley(combat.enemies.length ? 5 : 5, 150);
  }

  /** El suelo sin carga no sostiene: quema a quien se queda. */
  private tread(dt: number): void {
    const { player } = this.game;
    const dark = player.grounded && !this.cells[this.cellOf(player.x)]?.on;
    this.burnt = dark ? this.burnt + dt : 0;
    if (this.burnt < MOVE.graceMs) return;
    this.burnt = -500;
    player.hurt(1, player.x + 1, false, 'shock');
  }

  /** Le sacan una de las que lleva. */
  private yieldOne(): boolean {
    const { player } = this.game;
    if (this.ring <= 0 || this.exposed > 0 || this.hp <= 0 || Math.abs(player.x - this.x) > 74 || this.y < HIGH + 26) return false;
    this.ring--;
    this.game.fx.spark(this.x, this.y - 30);
    audio.sfx('eco');
    return true;
  }

  /** Los ocho tramos con luz: no le queda con qué cubrirse. */
  settle(): void {
    if (this.phase !== 0 || this.exposed > 0 || !this.cells.every(({ on }) => on)) return;
    this.exposed = OPEN_MS;
    this.next = undefined;
    this.ring = 0;
    audio.sfx('maker');
    this.game.fx.shake(5, 300);
    this.loop('meridian/doubt');
  }

  private recount(): void {
    this.ring = SPARE;
    this.loop('meridian/calm');
    audio.sfx('hum');
    [...this.cells].sort(() => Math.random() - 0.5).slice(0, SPARE).forEach((cell) => cell.set(false));
  }

  private volley(n: number, speed: number): void {
    const { player } = this.game;
    const base = Math.atan2(player.y - 20 - this.y + 30, player.x - this.x);
    audio.sfx('glint');
    for (let i = 0; i < n; i++) {
      const angle = base + (i - (n - 1) / 2) * 0.3;
      bead(this.game, this.x + Math.cos(angle) * 36, this.y - 30 + Math.sin(angle) * 36, Math.cos(angle) * speed, Math.sin(angle) * speed, { frame: 'fx/ember/0', lastMs: 3200, radius: 6 });
    }
  }

  // --------------------------------------------------------- el registro

  private record(dt: number): void {
    this.goal = { x: 320 + Math.sin(this.game.time.now / 1500) * 190, y: this.beams.length ? HIGH : LOW };
    this.beat -= dt;
    if (this.beat > 0) return;
    this.wave++;
    const quick = this.vigor < 0.5;
    this.beat = quick ? 2700 : 3400;
    // Tres formas de caer: uno de cada dos, un barrido, o todos menos dos.
    const all = Array.from({ length: CELL.count }, (_, i) => i);
    const kind = this.wave % 3;
    if (kind === 1) all.filter((i) => i % 2 === this.wave % 2).forEach((i) => this.foretell(i, 0));
    else if (kind === 2) all.forEach((i) => this.foretell(this.wave % 2 ? i : CELL.count - 1 - i, i * 190));
    else {
      const safe = Math.floor(Math.random() * (CELL.count - 1));
      all.filter((i) => i !== safe && i !== safe + 1).forEach((i) => this.foretell(i, 0));
    }
  }

  /** Una silueta donde ya cayó una vez. */
  private foretell(cell: number, wait: number): void {
    const x = Meridian.center(cell);
    const ghost = this.game.add.image(x, FLOOR + 1, ATLAS, `fx/maker12/${cell % 3}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 6).setAlpha(0);
    this.game.tweens.add({ targets: ghost, alpha: 0.85, delay: wait, duration: 220 });
    this.beams.push({ x, left: BEAM.warnMs + wait, live: BEAM.liveMs, ghost });
  }

  private fireBeams(dt: number): void {
    this.beams = this.beams.filter((beam) => {
      beam.left -= dt;
      if (beam.left > 0) return true;
      if (beam.live === BEAM.liveMs) {
        audio.sfx('flare');
        this.game.fx.shake(4, 140);
        beam.ghost?.destroy();
      }
      beam.live -= dt;
      this.game.combat.hazards.strike({ x: beam.x - BEAM.halfPx, y: 32, w: BEAM.halfPx * 2, h: FLOOR - 32 }, beam.x, { might: 2 });
      return beam.live > 0;
    });
  }

  // ------------------------------------------------------------- la duda

  private doubt(dt: number): void {
    const { player, shares } = this.game;
    this.goal = { x: 320 + Math.sin(this.game.time.now / 700) * 220, y: HIGH - 8 + Math.sin(this.game.time.now / 460) * 18 };
    this.roll -= dt;
    // Siempre hay una más en camino, pero nunca más de dos en el suelo.
    if (this.roll <= 0 && this.called < CELL.count && this.drops.length < 2) {
      this.roll = ROLL.everyMs;
      this.onCall?.(this.called++);
      const x = 64 + Math.random() * 512;
      const drop = this.game.add.image(x, 40, ATLAS, 'fx/share/0').setDepth(DEPTH.fx);
      this.game.tweens.add({ targets: drop, y: FLOOR - 16, duration: 900, ease: 'Bounce.out' });
      this.drops.push(drop);
    }
    this.drops = this.drops.filter((drop) => {
      if (!shares || shares.held || Math.abs(drop.x - player.x) > ROLL.reachPx || Math.abs(drop.y - player.y + 18) > 46) return true;
      shares.held = true;
      audio.sfx('pickup');
      drop.destroy();
      return false;
    });
    this.beat -= dt;
    if (this.beat > 0) return;
    this.beat = 1250;
    this.wave++;
    // Sin orden: a veces donde está Rook, a veces en cualquier lado.
    if (this.wave % 2) this.volley(3 + (this.wave % 3), 185);
    else for (const cell of new Set([this.cellOf(player.x), Math.floor(Math.random() * CELL.count)])) {
      this.beams.push({ x: Meridian.center(cell), left: 760, live: BEAM.liveMs });
    }
  }

  /** Otra puerta con luz. */
  answered(): void {
    if (this.phase !== 2 || this.hp <= 0) return;
    this.game.fx.whiteout(140);
    audio.sfx('chime1');
    super.takeHit({ damage: 1, x: this.x, y: this.y, kind: 'melee' });
  }

  override takeHit(hit: Hit): HitResult {
    if (this.phase === 2 || (this.phase === 0 && this.exposed <= 0)) return 'blocked';
    return super.takeHit(hit);
  }

  // -------------------------------------------------------------- dibujo

  private draw(): void {
    const { art } = this;
    const { now } = this.game.time;
    art.clear();
    if (this.phase === 0) this.cells.forEach(({ on }, i) => {
      const x = CELL.from + i * CELL.w;
      const leaving = this.next?.from === i && Math.floor(now / 90) % 2 === 0;
      art.fillStyle(on && !leaving ? 0xffe8a8 : 0x3a1440, on ? 0.9 : 0.95).fillRect(x + 1, FLOOR - 1, CELL.w - 2, 5);
      if (!on) for (let k = 0; k < 4; k++) art.fillStyle(0xc85a9a, 0.4).fillRect(x + 8 + k * 17 + Math.sin(now / 200 + k) * 3, FLOOR - 6 - ((now / 24 + k * 9) % 18), 2, 5);
    });
    for (let i = 0; i < this.ring && this.phase === 0; i++) {
      const angle = now / 640 + (i * Math.PI * 2) / SPARE;
      art.fillStyle(0xffd060, 0.35).fillCircle(this.x + Math.cos(angle) * 52, this.y - 26 + Math.sin(angle) * 17, 11).fillStyle(0xfff6d8, 1).fillCircle(this.x + Math.cos(angle) * 52, this.y - 26 + Math.sin(angle) * 17, 5);
    }
    for (const { x, left, live, ghost } of this.beams) {
      if (left > 0) {
        if (!ghost || left < 420) art.fillStyle(0xffd070, 0.16 + 0.12 * Math.sin(now / 40)).fillRect(x - BEAM.halfPx, 32, BEAM.halfPx * 2, FLOOR - 32);
        continue;
      }
      const k = live / BEAM.liveMs;
      art.fillStyle(0xffe090, 0.4 * k).fillRect(x - BEAM.halfPx, 32, BEAM.halfPx * 2, FLOOR - 32).fillStyle(0xffffff, 0.95 * k).fillRect(x - BEAM.halfPx * 0.5, 32, BEAM.halfPx, FLOOR - 32);
    }
  }
}
