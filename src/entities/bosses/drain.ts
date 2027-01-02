/**
 * El Desagüe: un remolino con cuarenta años de basura en el centro. Tira de Rook toda la pelea.
 * Un barril que llega al medio lo atasca: sube a escupirlo y muestra los dientes.
 */
import type { Element } from '../../config/ailments';
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { overlaps, type Rect } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { geyser } from '../../systems/geyser';
import type { Basin } from '../../systems/basin';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import { tougher } from '../hard';
import type { Finisher } from '../ultimate';

const HP = 90;
const JAM_MS = 4600;
const PULL = { calm: 62, angry: 92 } as const;
/** En Difícil tira más fuerte, ataca casi sin pausa y cada ataque trae más. */
const TOUGH = { pull: 1.25, lurkMs: 650, spewMs: 250, geyserMs: 330, extra: 2 } as const;
/** Ataque final: los chorros barren el pozo de una orilla a la otra y vuelven por los huecos. */
const FLUSH = { stepPx: 62, everyMs: 210, warnMs: 760, backMs: 700 } as const;
/** Radio del remolino donde muerde. */
const BITE_PX = 40;
const BARREL = { everyMs: 3600, max: 3, drift: 16, shove: 175, columns: [10.5, 29.5] } as const;

interface Barrel {
  image: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  hit: { rect: Rect; onHit(): void };
}

export class Drain extends Boss {
  readonly title = 'boss.drain';
  override element: Element | undefined = 'water';
  readonly marks = [0.5];
  private readonly barrels: Barrel[] = [];
  private readonly whirl: Phaser.GameObjects.Graphics;
  private supply = 1400;
  private side = 0;
  private jammed = false;
  private turn = 0;
  private readonly deep: number;

  constructor(game: GameScene, x: number, y: number, private readonly basin: Basin) {
    super(game, x, y + 40, 'drain/shut/0', { w: 84, h: 66, feet: 90 }, HP);
    this.deep = y + 40;
    this.body.setAllowGravity(false);
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false).setDepth(DEPTH.tiles - 1);
    this.touchDamage = 0;
    this.whirl = game.add.graphics().setDepth(DEPTH.front);
    this.once('destroy', () => {
      this.whirl.destroy();
      this.barrels.forEach((barrel) => this.discard(barrel));
    });
    this.loop('drain/shut');
  }

  private get angry(): boolean {
    return this.vigor <= 0.5;
  }

  begin(): void {
    this.setCollideWorldBounds(false);
    this.lurk();
  }

  protected override act(dt: number): void {
    super.act(dt);
    this.pull();
    this.tickBarrels(dt);
    this.drawWhirl();
  }

  /** Arrastra a quien esté en el agua y muerde a quien llega al centro. */
  private pull(): void {
    const { player, combat } = this.game;
    if (this.jammed || player.wade.medium !== 'water') return;
    const gap = this.x - player.x;
    const near = 1 - Math.min(1, Math.abs(gap) / 260) * 0.45;
    player.wind += Math.sign(gap) * (this.angry ? PULL.angry : PULL.calm) * near * tougher<number>(1, TOUGH.pull);
    if (Math.abs(gap) > BITE_PX) return;
    if (!combat.hazards.strike({ x: this.x - BITE_PX, y: this.basin.surface - 10, w: BITE_PX * 2, h: 60 }, this.x)) return;
    // El propio mordisco lo escupe hacia una orilla.
    player.leap(420);
    player.body.setVelocityX(-Math.sign(gap || 1) * 260);
  }

  // -------------------------------------------------------------- barriles

  private tickBarrels(dt: number): void {
    this.supply -= dt;
    if (this.supply <= 0 && this.barrels.length < BARREL.max && !this.jammed) {
      this.supply = BARREL.everyMs;
      this.drop();
    }
    for (const barrel of [...this.barrels]) {
      const { image } = barrel;
      const afloat = image.y > this.basin.surface - 2;
      barrel.vy = afloat ? (this.basin.surface - image.y) * 5 : barrel.vy + dt * 0.7;
      const drift = Math.sign(this.x - image.x) * BARREL.drift * (this.angry ? 1.6 : 1);
      if (afloat) barrel.vx += (drift - barrel.vx) * Math.min(1, dt / 900);
      image.y += (barrel.vy * dt) / 1000;
      image.x = Math.min(32 * TILE, Math.max(8 * TILE, image.x + (barrel.vx * dt) / 1000));
      image.setAngle(Math.sin(this.game.time.now / 260 + image.x) * 7);
      barrel.hit.rect = { x: image.x - 17, y: image.y - 22, w: 34, h: 40 };
      if (this.jammed || Math.abs(image.x - this.x) > 26 || !afloat) continue;
      this.discard(barrel);
      this.jam();
    }
  }

  private drop(): void {
    const { game } = this;
    const x = (BARREL.columns[this.side++ % 2] ?? 10) * TILE;
    const image = game.add.image(x, 2 * TILE, ATLAS, 'prop/float').setDepth(DEPTH.front - 2);
    const barrel: Barrel = { image, vx: 0, vy: 0, hit: { rect: { x: 0, y: 0, w: 0, h: 0 }, onHit: () => {
      barrel.vx = (image.x > game.player.x ? 1 : -1) * BARREL.shove;
      audio.sfx('clank');
      game.fx.spark(image.x, image.y);
    } } };
    game.combat.hittables.push(barrel.hit);
    game.combat.buoys.push(image);
    this.barrels.push(barrel);
  }

  private discard(barrel: Barrel): void {
    const drop = <T>(list: T[], item: T) => list.includes(item) && list.splice(list.indexOf(item), 1);
    drop(this.barrels, barrel);
    drop(this.game.combat.hittables as unknown[], barrel.hit);
    drop(this.game.combat.buoys, barrel.image);
    this.game.fx.puff(barrel.image.x, barrel.image.y, 1.2);
    barrel.image.destroy();
  }

  // --------------------------------------------------------------- ataques

  private moveTo(y: number): void {
    this.body.reset(this.x, y);
  }

  /** «Cuarenta años de una vez»: barre de orilla a orilla, y de vuelta por donde no había pasado. */
  protected override finisher(): Finisher {
    const { game } = this;
    const { stepPx, everyMs, warnMs, backMs } = FLUSH;
    const spots: number[] = [];
    for (let x = 2.5 * TILE; x < game.room.widthPx - 2 * TILE; x += stepPx) spots.push(x);
    // Empieza por la orilla más lejana a Rook: hay tiempo de verlo venir.
    if (game.player.x < this.x) spots.reverse();
    const sweep = spots.length * everyMs;
    const top = (x: number): number => (this.basin.covers(x) ? this.basin.surface : this.basin.surface - 3);
    return { name: 'ult.drain', poses: ['drain/open', 'drain/shut', 'drain/shut'], ms: sweep * 2 + backMs + warnMs + 500, cast: (cue) => {
      spots.forEach((x, i) => cue(i * everyMs, () => geyser(game, x, top(x), warnMs)));
      [...spots].reverse().forEach((x, i) => cue(sweep + backMs + i * everyMs, () => geyser(game, x - stepPx / 2, top(x), warnMs)));
    } };
  }

  private lurk(): void {
    this.jammed = false;
    if (this.unleash(() => this.lurk())) return;
    const ms = tougher<number>(1100, TOUGH.lurkMs);
    const from = this.y;
    this.perform(() => {
      const past = ms - this.time;
      this.moveTo(from + (this.deep - from) * Math.min(1, past / 300));
      if (this.time > 0) return;
      this.turn++;
      if (this.turn % 3 === 0) this.tide();
      else if (this.turn % 2) this.geysers();
      else this.spew();
    }, ms, 'drain/shut');
  }

  /** Escupe lo que tragó. */
  private spew(): void {
    let shots = 0;
    const most = (this.angry ? 4 : 3) + tougher<number>(0, TOUGH.extra);
    const everyMs = tougher<number>(340, TOUGH.spewMs);
    audio.sfx('warn');
    this.perform(() => {
      const past = 2200 - this.time;
      if (past > 520 + shots * everyMs && shots < most) {
        shots++;
        audio.sfx('shoot');
        const { player, combat } = this.game;
        combat.hazards.disc(this.x, this.basin.surface - 6, player.x + (shots - 2) * 30, player.y - 8);
      }
      if (this.time <= 0) this.lurk();
    }, 2200);
  }

  /** Chorros que suben bajo Rook, uno tras otro. */
  private geysers(): void {
    const count = (this.angry ? 4 : 3) + tougher<number>(0, TOUGH.extra);
    const everyMs = tougher<number>(420, TOUGH.geyserMs);
    let burst = 0;
    this.perform(() => {
      const past = 700 + count * everyMs - this.time;
      if (past > burst * everyMs && burst < count) {
        burst++;
        geyser(this.game, this.game.player.x, this.basin.surface, 620);
      }
      if (this.time <= 0) this.lurk();
    }, 700 + count * everyMs);
  }

  /** Se traga el agua de golpe: el nivel baja y vuelve. */
  private tide(): void {
    audio.sfx('warn');
    const { level } = this.basin.def;
    this.basin.setLevel(level + (this.angry ? 3 : 2));
    let back = false;
    this.perform(() => {
      if (!back && this.time < 1500) {
        back = true;
        this.basin.setLevel(level);
        geyser(this.game, this.game.player.x, this.basin.surface, 700);
      }
      if (this.time <= 0) this.lurk();
    }, 3300);
  }

  private jam(): void {
    this.jammed = true;
    audio.sfx('gate');
    this.game.fx.shake(8, 300);
    this.basin.setLevel(this.basin.def.level);
    const from = this.y;
    this.perform(() => {
      const past = JAM_MS - this.time;
      const top = this.basin.surface + 34;
      this.moveTo(from + (top - from) * Math.min(1, past / 260) + Math.sin(past / 70) * (this.time < 900 ? 2.5 : 0.8));
      if (Math.random() < 0.15) this.game.fx.puff(this.x + (Math.random() - 0.5) * 70, this.basin.surface, 1);
      if (this.time <= 0) this.lurk();
    }, JAM_MS, 'drain/open');
  }

  private drawWhirl(): void {
    const { whirl, x } = this;
    const y = this.basin.surface;
    whirl.clear();
    if (this.jammed) return;
    const { now } = this.game.time;
    for (let k = 5; k > 0; k--) {
      const w = k * 24;
      const start = now / (120 + k * 30) + k;
      whirl.lineStyle(2, k % 2 ? 0xd8fbff : 0x7fdcea, 0.7).beginPath();
      for (let i = 0; i <= 10; i++) {
        const a = start + (i / 10) * 4.2;
        const [px, py] = [x + Math.cos(a) * w, y + 5 + Math.sin(a) * k * 2.6];
        if (i) whirl.lineTo(px, py);
        else whirl.moveTo(px, py);
      }
      whirl.strokePath();
    }
    whirl.fillStyle(0x0a1c2c, 0.85).fillEllipse(x, y + 6, 44, 11);
  }

  override shock(): void {
    this.flash(120);
  }

  override hitbox(): Rect {
    return this.jammed ? super.hitbox() : { x: this.x, y: this.deep + 900, w: 1, h: 1 };
  }

  override takeHit(hit: Hit): HitResult {
    return this.jammed && overlaps(this.hitbox(), super.hitbox()) ? super.takeHit(hit) : 'ignored';
  }
}
