/**
 * El Auditor. No tiene apuro. Primero hace inventario: traza rayas que estallan en orden y apaga poderes con un dedo.
 * Después cobra por mitades, Debe y Haber. Al final usa lo que quitó, y se nota que no es suyo.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';
import { lanes } from '../../systems/finale';

const HP = 380;
const WALK = { speed: 50, ms: 940, nearPx: 70 } as const;
const LINES = { warnMs: 300, everyMs: 150, waitMs: 560, stepMs: 210, reach: 74, w: 26, tall: 92 } as const;
const TOUCH = { warnMs: 520, ms: 360, reachPx: 92 } as const;
const TRADE = { warnMs: 760, afterMs: 330 } as const;
const LEDGER = { warnMs: 1500, hitMs: 420, everyMs: 1500, middle: 20 } as const;
/** Lo de Rook, en otras manos. */
const BORROWED = { shotWarnMs: 420, shots: 4, everyMs: 190, speed: 330, dashWarnMs: 380, dash: 420, dashMs: 420, poundWarnMs: 560, restMs: 420 } as const;
const RIPOSTE = { factor: 1.5, ms: 1400 } as const;

/** Ataque final: tacha la cubierta entera, renglón por medio, y después los que faltaban. */
const CLOSING = { rounds: 4, everyMs: 900, warnMs: 950, stepPx: 72 } as const;

const CHALK = 0xf0e8d8;

type Stage = 1 | 2 | 3;

export class Auditor extends Boss {
  readonly title = 'boss.auditor';
  readonly marks = [0.66, 0.33];
  onStage?: (stage: Stage) => void;
  private stage: Stage = 1;
  private turn = 0;
  private open = false;
  /** Cobro por mitades: reloj, lado que toca y si ya avisó. */
  private account = { clock: 0, side: 1 as 1 | -1, warned: false };
  private readonly wash: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, private readonly floor: number) {
    super(game, x, floor, 'auditor/idle/0', { w: 22, h: 50, feet: 70 }, HP);
    this.wash = game.add.graphics().setDepth(DEPTH.front);
    this.once('destroy', () => this.wash.destroy());
    this.loop('auditor/idle');
  }

  override get graspable(): boolean {
    return true;
  }

  begin(): void {
    this.walk();
  }

  // ------------------------------------------------------------ turnos

  protected override finisher(): Finisher {
    const { game } = this;
    return { name: 'ult.auditor', poses: ['auditor/gloves', 'auditor/trace', 'auditor/slam'], ms: (CLOSING.rounds - 1) * CLOSING.everyMs + CLOSING.warnMs + 260, gather: () => {
      // Mientras cierra la cuenta no cobra por mitades.
      this.wash.clear();
      Object.assign(this.account, { clock: 0, warned: false });
    }, spent: () => (this.open = true), cast: (cue) => {
      for (let round = 0; round < CLOSING.rounds; round++) cue(round * CLOSING.everyMs, () => lanes(game, CLOSING.stepPx, round % 2 ? CLOSING.stepPx / 2 : 0).forEach((x) => this.line(x, CLOSING.warnMs)));
    } };
  }

  private walk(): void {
    this.open = false;
    this.perform((dt) => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > WALK.nearPx ? this.facing * WALK.speed * (this.stage === 3 ? 1.5 : 1) : 0);
      if (this.stage === 2) this.collect(dt);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      if (this.unleash(() => this.walk())) return;
      const turn = this.turn++;
      if (Math.abs(dx) < WALK.nearPx + 12 && turn % 2) return this.touch();
      if (this.stage === 3) return [() => this.shoot(), () => this.rush(), () => this.pound()][turn % 3]?.();
      if (turn % 3 === 2) return this.trade();
      this.trace();
    }, this.stage === 1 ? WALK.ms : WALK.ms * 0.7, 'auditor/run');
  }

  private rest(ms: number): void {
    this.perform((dt) => {
      this.body.setVelocityX(0);
      if (this.stage === 2) this.collect(dt);
      if (this.time <= 0) this.walk();
    }, ms, 'auditor/idle');
  }

  /** Una raya que estalla hacia arriba después de `ms`. */
  private line(x: number, ms: number): void {
    const at = Math.max(2 * TILE, Math.min(38 * TILE, x));
    const mark = this.game.add.image(at, this.floor, ATLAS, 'fx/tally/0').setDepth(DEPTH.fx).setOrigin(0.5, 0.9);
    this.game.tweens.add({ targets: mark, scaleY: { from: 0.2, to: 1 }, duration: 120 });
    audio.sfx('chalk');
    const { hazards } = this.game.combat;
    const { source } = hazards;
    this.game.time.delayedCall(ms, () => {
      mark.destroy();
      if (!this.active || this.hp <= 0) return;
      const burst = this.game.add.sprite(at, this.floor + 2, ATLAS, 'fx/chalkburst/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).play('fx/chalkburst');
      this.game.time.delayedCall(260, () => burst.destroy());
      audio.sfx('zap');
      if (hazards.strike({ x: at - LINES.w / 2, y: this.floor - LINES.tall, w: LINES.w, h: LINES.tall }, at, source)) this.game.embargo.mark(this);
    });
  }

  /** Rayas en fila: estallan en el orden en que las hizo. */
  private trace(): void {
    const { player } = this.game;
    const count = 4 + (this.stage === 2 ? 1 : 0);
    // Unas veces hacia Rook; otras, desde Rook hacia atrás: hay que mirar cuál fue la primera.
    const inward = this.turn % 2 === 0;
    const from = player.x;
    const step = LINES.reach * (inward ? this.facing : -this.facing);
    let made = 0;
    this.perform(() => {
      if (this.time > 0) return;
      const k = inward ? made - (count - 1) : made;
      this.line(from + k * step * 0.62, LINES.waitMs + (count - made) * LINES.everyMs + made * LINES.stepMs);
      this.time = LINES.everyMs;
      if (++made >= count) this.rest(LINES.waitMs + count * LINES.stepMs * 0.7);
    }, LINES.warnMs, 'auditor/trace');
  }

  /** Señala. Lo que señala deja de funcionar. */
  private touch(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const hit = this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - TOUCH.reachPx, y: this.y - 48, w: TOUCH.reachPx, h: 30 }, this.x);
      audio.sfx('chalk');
      if (hit) this.game.embargo.mark(this);
      this.open = !hit;
      this.rest(hit ? TOUCH.ms : RIPOSTE.ms * 0.6);
      this.loop('auditor/point');
    }, TOUCH.warnMs, 'auditor/gloves');
  }

  /** Marca el suelo bajo los dos. Cambia de lugar con Rook, y la raya que dejó estalla. */
  private trade(): void {
    const { player, fx } = this.game;
    const rings = [this, player].map((who) => this.game.add.image(who.x, this.floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setTint(CHALK));
    audio.sfx('chalk');
    this.perform(() => {
      rings[0]?.setX(this.x);
      rings[1]?.setX(player.x);
      if (this.time > 0) return;
      rings.forEach((ring) => ring.destroy());
      const [mine, theirs] = [{ x: this.x, y: this.y }, { x: player.x, y: player.y }];
      fx.boom(mine.x, mine.y - 24, 0.7);
      fx.boom(theirs.x, theirs.y - 24, 0.7);
      audio.sfx('swap');
      this.body.reset(theirs.x, Math.min(this.floor, theirs.y));
      player.body.reset(mine.x, mine.y);
      player.settle(0);
      this.line(mine.x, TRADE.afterMs);
      this.line(mine.x + (mine.x < 20 * TILE ? 1 : -1) * LINES.reach * 0.6, TRADE.afterMs + LINES.stepMs);
      this.rest(700);
    }, this.stage === 1 ? TRADE.warnMs : TRADE.warnMs * 0.8, 'auditor/point');
  }

  /** Debe y Haber: cobra de un lado por vez, sin dejar de hacer lo demás. */
  private collect(dt: number): void {
    const { account } = this;
    account.clock += dt;
    this.wash.clear();
    const from = account.side > 0 ? LEDGER.middle * TILE : 0;
    const flash = account.clock > LEDGER.everyMs;
    if (flash) {
      if (!account.warned) audio.sfx('alarm');
      account.warned = true;
      const beat = 0.12 + 0.12 * Math.abs(Math.sin(account.clock / 90));
      this.wash.fillStyle(0xf0503a, beat).fillRect(from, 0, LEDGER.middle * TILE, this.floor);
    }
    if (account.clock < LEDGER.everyMs + LEDGER.warnMs) return;
    this.wash.clear();
    const flare = this.game.add.rectangle(from, 0, LEDGER.middle * TILE, this.floor, 0xf0e8d8, 0.7).setOrigin(0).setDepth(DEPTH.front);
    this.game.tweens.add({ targets: flare, alpha: 0, duration: LEDGER.hitMs, onComplete: () => flare.destroy() });
    audio.sfx('stamp');
    this.game.fx.shake(5, 180);
    this.game.combat.hazards.strike({ x: from, y: 0, w: LEDGER.middle * TILE, h: this.floor }, this.game.player.x - account.side);
    Object.assign(account, { clock: 0, warned: false, side: -account.side });
  }

  // ------------------------------------------------- lo que no es suyo

  private shoot(): void {
    let left: number = BORROWED.shots;
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      if (left-- <= 0) return this.rest(BORROWED.restMs);
      const { player } = this.game;
      const [x, y] = [this.x + this.facing * 24, this.y - 34];
      const aim = Math.atan2(player.y - 20 - y, player.x - x);
      bead(this.game, x, y, Math.cos(aim) * BORROWED.speed, Math.sin(aim) * BORROWED.speed, { frame: 'fx/shot/0' });
      audio.sfx('shoot');
      this.time = BORROWED.everyMs;
    }, BORROWED.shotWarnMs, 'auditor/shoot');
  }

  private rush(times = 2): void {
    this.face(this.game.player.x - this.x);
    audio.sfx('grip');
    this.perform(() => {
      if (this.time > 0) return;
      audio.sfx('dash');
      this.perform(() => {
        this.body.setVelocityX(this.facing * BORROWED.dash);
        this.game.fx.ghost(this);
        if (this.time > 0) return;
        this.body.setVelocityX(0);
        if (times > 1) return this.rush(times - 1);
        this.open = true;
        this.rest(RIPOSTE.ms * 0.7);
      }, BORROWED.dashMs, 'auditor/dash');
    }, BORROWED.dashWarnMs, 'auditor/gloves');
  }

  private pound(): void {
    this.perform(() => {
      if (this.time > 0) return;
      const { hazards } = this.game.combat;
      hazards.strike({ x: this.x - 56, y: this.y - 40, w: 112, h: 40 }, this.x);
      for (const side of [-1, 1] as const) hazards.wave(this.x + side * 30, this.y, side);
      audio.sfx('quake');
      this.game.fx.shake(7, 220);
      this.open = true;
      this.rest(RIPOSTE.ms);
      this.loop('auditor/slam');
    }, BORROWED.poundWarnMs, 'auditor/raise');
  }

  // ------------------------------------------------------------- golpes

  /** Con el Canje queda donde estaba Rook, y tarda en encontrar por dónde iba. */
  override swapTo(x: number, feet: number): void {
    this.body.reset(x, Math.min(feet, this.floor));
    this.open = true;
    this.rest(RIPOSTE.ms * 0.6);
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(this.open ? { ...hit, damage: hit.damage * RIPOSTE.factor } : hit);
    const next: Stage = this.vigor > 0.66 ? 1 : this.vigor > 0.33 ? 2 : 3;
    if (this.hp <= 0) this.wash.clear();
    if (next <= this.stage || this.hp <= 0) return result;
    this.stage = next;
    this.wash.clear();
    this.onStage?.(next);
    return result;
  }

  resume(): void {
    this.turn = 0;
    Object.assign(this.account, { clock: 0, warned: false });
    this.walk();
  }
}
