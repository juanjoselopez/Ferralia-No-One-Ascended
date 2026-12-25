/**
 * El Montón: un ermitaño blando y asustado que se viste con lo que cae del techo.
 * Cada golpe le quita una piedra; cada derrumbe cercano le da otras. Desnudo, una piedra le duele como a cualquiera.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 120;
const ARMOR = { start: 4, angry: 5, most: 7, gatherPx: 104, stripMs: 300, grow: 0.045 } as const;
const REST_MS = 820;
const ROLL = { warnMs: 660, speed: 250, turns: 1, dizzyMs: 1200 } as const;
const SLAM = { warnMs: 700, restMs: 800 } as const;
const QUAKE = { warnMs: 760, rocks: 3 } as const;
const BARE = { ms: 4200, speed: 158, most: 9, rubble: 12 } as const;
const DRESS_MS = 850;

export class Heap extends Boss {
  readonly title = 'boss.heap';
  readonly marks = [0.5];
  onHalf?: () => void;
  /** Piedras que lleva encima. */
  armor: number = ARMOR.start;
  bare = false;
  private turn = 0;
  private half = false;
  private strip = 0;
  private readonly gather = (x: number, y: number): void => this.collect(x, y);

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'heap/idle/0', { w: 54, h: 54, feet: 76 }, HP);
    this.dress('heap/idle');
    game.rubble.push(this.gather);
    this.once('destroy', () => game.rubble.splice(game.rubble.indexOf(this.gather), 1));
  }

  begin(): void {
    this.think();
  }

  override tick(dt: number): void {
    this.strip -= dt;
    super.tick(dt);
  }

  private dress(pose: string): void {
    this.setScale(0.82 + this.armor * ARMOR.grow);
    this.loop(pose);
  }

  private think(): void {
    this.touchDamage = 1;
    this.dress('heap/idle');
    this.perform(() => {
      this.body.setVelocityX(0);
      this.face(this.towardsPlayer());
      if (this.time > 0) return;
      const next = this.turn++ % 3;
      if (next === 0) this.roll(ROLL.turns + Number(this.half));
      else if (next === 1) this.slam();
      else this.quake();
    }, this.half ? REST_MS * 0.7 : REST_MS);
  }

  private roll(turns: number): void {
    audio.sfx('warn');
    // Rueda hacia donde oyó algo; si no, hacia Rook.
    const { noise, player } = this.game;
    this.face((noise.calm < 1200 ? player.x : (noise.last?.x ?? player.x)) - this.x || 1);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      audio.sfx('roll');
      let left = turns;
      this.perform(() => {
        this.body.setVelocityX(this.facing * ROLL.speed);
        const wall = this.facing > 0 ? this.x > this.game.room.widthPx - 3.2 * TILE : this.x < 3.2 * TILE;
        if (!wall && this.time > 0) return;
        audio.sfx('boom');
        this.game.fx.shake(6, 220);
        this.loosen(this.x, 2);
        this.face(-this.facing);
        if (left-- > 0 && this.time > 0) return;
        this.dizzy();
      }, 4200, 'heap/roll');
    }, ROLL.warnMs, 'heap/curl');
  }

  private dizzy(): void {
    this.touchDamage = 0;
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.think();
    }, ROLL.dizzyMs, 'heap/dizzy');
  }

  private slam(): void {
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      audio.sfx('boom');
      this.game.fx.shake(6, 200);
      for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 34, this.y, side);
      this.perform(() => this.time <= 0 && this.think(), SLAM.restMs, 'heap/idle');
    }, SLAM.warnMs, 'heap/raise');
  }

  /** Tiembla a propósito: quiere que caigan piedras cerca suyo. */
  private quake(): void {
    audio.sfx('creak');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.game.fx.shake(4, 420);
      this.loosen(this.x, QUAKE.rocks + Number(this.half));
      this.perform(() => this.time <= 0 && this.think(), 1100, 'heap/idle');
    }, QUAKE.warnMs, 'heap/raise');
  }

  private loosen(x: number, count: number): void {
    [...this.game.rocks].filter((rock) => rock.hanging).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)).slice(0, count).forEach((rock, i) => rock.loosen(i * 130));
  }

  private collect(x: number, y: number): void {
    if (!this.active || this.bare || this.hp <= 0 || Math.hypot(x - this.x, y - this.y) > ARMOR.gatherPx || this.armor >= ARMOR.most) return;
    this.armor++;
    audio.sfx('rubble');
    this.setScale(0.82 + this.armor * ARMOR.grow);
  }

  /** Sin piedras: corre a buscar más. */
  private undress(): void {
    this.bare = true;
    this.touchDamage = 0;
    audio.sfx('squeak');
    this.game.fx.puff(this.x, this.y - 30, 2);
    this.setScale(1);
    // Corre de pared a pared: hay que alcanzarlo, no esperarlo en el rincón.
    this.face(-this.towardsPlayer());
    this.perform(() => {
      if (this.facing > 0 ? this.x > this.game.room.widthPx - 3.4 * TILE : this.x < 3.4 * TILE) this.face(-this.facing);
      this.body.setVelocityX(this.facing * BARE.speed);
      if (this.time > 0) return;
      this.perform(() => {
        this.body.setVelocityX(0);
        if (this.time > 0) return;
        this.bare = false;
        this.armor = this.half ? ARMOR.angry : ARMOR.start;
        this.think();
      }, DRESS_MS, 'heap/gather');
    }, BARE.ms, 'heap/bare');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.bare) {
      const result = super.takeHit({ ...hit, damage: hit.rubble ? BARE.rubble : Math.min(BARE.most, hit.damage) });
      if (this.hp > 0 && this.vigor <= 0.5 && !this.half) {
        this.half = true;
        this.onHalf?.();
      }
      return result;
    }
    if (hit.rubble) return 'ignored';
    if (this.strip > 0) return 'blocked';
    this.strip = ARMOR.stripMs;
    this.armor -= hit.heavy ? 2 : 1;
    this.setScale(0.82 + Math.max(0, this.armor) * ARMOR.grow);
    this.game.fx.puff(this.x + (Math.random() - 0.5) * 40, this.y - 30, 1);
    if (this.armor <= 0) this.undress();
    return this.armor > 0 ? 'blocked' : 'hurt';
  }

  resume(): void {
    this.think();
  }
}
