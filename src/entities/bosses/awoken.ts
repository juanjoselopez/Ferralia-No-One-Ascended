/**
 * El Metal que Despertó: una zapadora Hacedora que sigue cavando hacia cualquier ruido.
 * Solo se la puede herir atascada: hay que hacer sonar una columna para que choque contra ella.
 */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { panned } from '../../systems/hearing';
import type { Ear, Sound } from '../../systems/noise';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 112;
const LURK = { ms: 1300, angryMs: 950, freshMs: 2600 } as const;
const CHARGE = { warnMs: 880, speed: 360, digMs: 620, reachPx: 46, high: 58 } as const;
const ERUPT = { warnMs: 860, ms: 900, halfPx: 34, high: 96 } as const;
const STUCK = { ms: 3700, nearPx: 46 } as const;
const OFF_PX = 74;

export class Awoken extends Boss implements Ear {
  readonly title = 'boss.awoken';
  readonly marks = [0.5];
  onHalf?: () => void;
  /** Atascada: el núcleo queda a la vista. */
  stuck = false;
  private heard = { x: 0, ago: 9e9 };
  private half = false;
  private turn = 0;
  private readonly floor: number;

  /** `pillars`: columnas donde se atasca, en px. */
  constructor(game: GameScene, x: number, y: number, private readonly pillars: readonly number[], private readonly onCrash: (pillar: number) => void) {
    super(game, x, y, 'awoken/run/0', { w: 74, h: 52, feet: 70 }, HP);
    this.floor = y;
    this.body.setAllowGravity(false);
    // Viaja por dentro de la roca: nada la detiene, salvo una columna.
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false);
    this.touchDamage = 0;
    this.once('destroy', game.noise.add(this));
    this.loop('awoken/run');
  }

  begin(): void {
    this.lurk();
  }

  hear({ x, source }: Sound): void {
    if (source !== this) this.heard = { x, ago: 0 };
  }

  override tick(dt: number): void {
    this.heard.ago += dt;
    super.tick(dt);
  }

  /** Hacia dónde va: el último ruido, o a ciegas si nadie hizo ninguno. */
  private aim(): number {
    const { widthPx } = this.game.room;
    const x = this.heard.ago < LURK.freshMs ? this.heard.x : (0.2 + Math.random() * 0.6) * widthPx;
    return Math.max(4 * TILE, Math.min(widthPx - 4 * TILE, x));
  }

  /** Dentro de la roca. Se oye por dónde anda. */
  private lurk(): void {
    this.stuck = false;
    this.touchDamage = 0;
    this.setVisible(false).setAngle(0).setDepth(DEPTH.npc + 1);
    this.body.setVelocity(0, 0);
    this.body.reset(-OFF_PX, this.floor);
    let growl = 0;
    this.perform((dt) => {
      growl -= dt;
      if (growl < 0) {
        growl = 420;
        audio.sfx('dig', { pan: Math.sin(this.time / 300), gain: 0.8 });
        this.game.fx.shake(2, 200);
      }
      if (this.time > 0) return;
      this.turn++;
      if (this.half && this.turn % 2) this.erupt();
      else this.charge();
    }, this.half ? LURK.angryMs : LURK.ms);
  }

  // ------------------------------------------------- desde un costado

  private charge(): void {
    const { game } = this;
    const goal = this.aim();
    // Entra por el lado más lejano: necesita carrera.
    const side = goal > game.room.widthPx / 2 ? -1 : 1;
    const wall = side < 0 ? TILE : game.room.widthPx - TILE;
    audio.sfx('warn', panned(game, wall, this.floor));
    this.body.reset(side < 0 ? -OFF_PX : game.room.widthPx + OFF_PX, this.floor);
    this.face(-side);
    this.perform(() => {
      if (Math.random() < 0.4) game.fx.puff(wall - side * 8, this.floor - 10 - Math.random() * 44, 0.8);
      if (this.time > 0) return;
      this.setVisible(true);
      this.touchDamage = 1;
      audio.sfx('drillroar');
      this.perform(() => {
        this.body.setVelocityX(this.facing * CHARGE.speed);
        const nose = this.x + this.facing * 34;
        const pillar = this.pillars.find((x) => Math.abs(goal - x) < STUCK.nearPx && Math.abs(nose - x) < 14);
        if (pillar !== undefined) return this.jam(pillar);
        if ((goal - this.x) * this.facing > 0 && this.time > 0) return;
        this.dig();
      }, 3200, 'awoken/run');
    }, CHARGE.warnMs);
  }

  /** Llegó y no había nada: muerde el aire y vuelve a la roca. */
  private dig(): void {
    this.perform(() => {
      this.body.setVelocityX(0);
      this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - CHARGE.reachPx, y: this.y - CHARGE.high, w: CHARGE.reachPx, h: CHARGE.high }, this.x);
      if (this.time <= 0) this.sink();
    }, CHARGE.digMs, 'awoken/dig');
  }

  private sink(): void {
    this.touchDamage = 0;
    this.setDepth(DEPTH.tiles - 1);
    audio.sfx('dig');
    this.perform(() => {
      this.body.setVelocity(0, 190);
      if (Math.random() < 0.5) this.game.fx.puff(this.x + (Math.random() - 0.5) * 60, this.floor - 4, 0.8);
      if (this.time <= 0) this.lurk();
    }, 460, 'awoken/dig');
  }

  // ------------------------------------------------------- desde abajo

  private erupt(): void {
    const { game } = this;
    const goal = this.aim();
    const mark = game.add.image(goal, this.floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setScale(1.8, 1);
    audio.sfx('warn', panned(game, goal, this.floor));
    this.perform(() => {
      mark.setAlpha(Math.floor(this.time / 80) % 2 ? 0.4 : 1);
      if (Math.random() < 0.5) game.fx.puff(goal + (Math.random() - 0.5) * 50, this.floor - 4, 0.8);
      if (this.time > 0) return;
      mark.destroy();
      audio.sfx('drillroar');
      game.fx.shake(7, 260);
      this.setVisible(true).setAngle(this.facing > 0 ? -90 : 90).setDepth(DEPTH.tiles - 1);
      this.body.reset(goal, this.floor + 30);
      const pillar = this.pillars.find((x) => Math.abs(goal - x) < STUCK.nearPx);
      this.perform(() => {
        this.body.setVelocityY(this.y > this.floor - 26 ? -260 : 0);
        game.combat.hazards.strike({ x: goal - ERUPT.halfPx, y: this.floor - ERUPT.high, w: ERUPT.halfPx * 2, h: ERUPT.high }, goal);
        if (this.time > 0) return;
        this.setAngle(0);
        if (pillar !== undefined) this.jam(pillar);
        else this.sink();
      }, ERUPT.ms * 0.5, 'awoken/run');
    }, ERUPT.warnMs);
  }

  private jam(pillar: number): void {
    this.stuck = true;
    this.touchDamage = 0;
    this.setAngle(0).setDepth(DEPTH.npc + 1);
    this.body.reset(pillar - this.facing * 40, this.floor);
    audio.sfx('boom');
    this.game.fx.shake(8, 320);
    this.onCrash(pillar);
    this.perform(() => {
      this.body.setVelocity(0, 0);
      if (this.time <= 0) this.sink();
    }, this.half ? STUCK.ms * 0.85 : STUCK.ms, 'awoken/stuck');
  }

  override shock(): void {
    if (this.stuck) this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    if (!this.visible) return 'ignored';
    if (!this.stuck) return 'blocked';
    const result = super.takeHit(hit);
    if (this.hp > 0 && this.vigor <= 0.5 && !this.half) {
      this.half = true;
      this.onHalf?.();
    }
    return result;
  }
}
