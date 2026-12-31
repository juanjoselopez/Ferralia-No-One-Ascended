/**
 * Varga, vicepresidente. Negocia mientras pelea: gas con una mano y el encendedor con la otra.
 * La sala, que es un ascensor, la maneja la historia; aquí solo está lo que hace él.
 */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { panned } from '../../systems/hearing';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';

export type Floor = 1 | 2 | 3;

const HP = 138;
export const CUTS = [0.68, 0.36] as const;
const STEP = { speed: 92, wantPx: 150 } as const;
const CAN = { warnMs: 520, flyMs: 620, w: 104, h: 74, leaveMs: 5200, lightMs: 1500, restMs: 620 } as const;
const CANE = { nearPx: 52, warnMs: 480, reachPx: 62, restMs: 760 } as const;
/** De cerca aguanta poco: se escurre y vuelve a poner distancia. */
const SLIP = { hits: 3, speed: 330, ms: 430 } as const;
const BLAST_DAMAGE = 14;
const BLIND = { speed: 128, shots: 3, everyMs: 300, bullet: 235, restMs: 1300, glowMs: 1700 } as const;
/** Ataque final: llena la sala de gas, salvo a su lado y en un claro, y la enciende entera. Dos veces. */
const OFFER = { rounds: 2, everyMs: 2900, lightMs: 1900, nearPx: 64, gapPx: 46, stepPx: [110, 180] } as const;

export class Varga extends Boss {
  readonly title = 'boss.varga';
  readonly marks = CUTS;
  /** Pasó a la fase siguiente. */
  onCut?: (next: Floor) => void;
  stage: Floor;
  private turn = 0;
  private bruises = 0;
  private readonly glow = { x: 0, y: 0, r: 54, on: false };

  constructor(game: GameScene, x: number, y: number, stage: Floor) {
    super(game, x, y, 'varga/idle/0', { w: 24, h: 46, feet: 71 }, HP);
    this.stage = stage;
    // Camina sobre el suelo agrietado sin caerse: solo baja cuando la historia lo baja.
    this.body.setAllowGravity(false);
    if (stage > 1) this.hp = HP * (CUTS[stage - 2] ?? 1);
    this.loop('varga/idle');
  }

  begin(): void {
    if (this.stage === 3) this.grope();
    else this.deal();
  }

  /** Espera a que la historia termine de mover la sala. */
  hold(): void {
    this.perform(() => this.body.setVelocityX(0), Infinity, 'varga/idle');
  }

  private bound(x: number): number {
    return Math.max(3 * TILE, Math.min(37 * TILE, x));
  }

  // ------------------------------------------------------- la oferta

  /** Guarda distancia y habla. Si se le acercan, usa el bastón. */
  private deal(): void {
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const away = Math.abs(dx) < STEP.wantPx - 20 ? -this.facing : Math.abs(dx) > STEP.wantPx + 60 ? this.facing : 0;
      const stuck = away && this.bound(this.x + away * 20) !== this.x + away * 20;
      this.body.setVelocityX(stuck ? 0 : away * STEP.speed);
      this.loop(away && !stuck ? 'varga/run' : 'varga/idle');
      if (Math.abs(dx) < CANE.nearPx && Math.abs(this.game.player.y - this.y) < 50) return this.cane();
      if (this.time > 0 || this.unleash(() => this.deal())) return;
      this.turn++;
      this.spray();
    }, this.stage === 1 ? 1100 : 800);
  }

  protected override finisher(): Finisher | undefined {
    // A oscuras no ve a quién ofrecerle nada.
    if (this.stage === 3) return undefined;
    const { game } = this;
    return { name: 'ult.varga', poses: ['varga/raise', 'varga/flick', 'varga/tired'], ms: OFFER.rounds * OFFER.everyMs, cast: (cue) => {
      for (let round = 0; round < OFFER.rounds; round++) {
        cue(round * OFFER.everyMs, () => this.flood());
        cue(round * OFFER.everyMs + OFFER.lightMs - 450, () => audio.sfx('warn'));
        cue(round * OFFER.everyMs + OFFER.lightMs, () => game.gas.ignite({ x: 0, y: this.y - CAN.h, w: game.room.widthPx, h: CAN.h }));
      }
    } };
  }

  /** Gas por todo el piso, con un claro al alcance de Rook. */
  private flood(): void {
    const { game } = this;
    const [near, far] = OFFER.stepPx;
    const step = near + Math.random() * (far - near);
    const { x } = game.player;
    const clear = this.bound(x + (x < 20 * TILE ? 1 : -1) * step);
    audio.sfx('bubble');
    const open = [[this.x - OFFER.nearPx, this.x + OFFER.nearPx], [clear - OFFER.gapPx, clear + OFFER.gapPx]].sort((a, b) => (a[0] ?? 0) - (b[0] ?? 0));
    let from: number = 2 * TILE;
    for (const [left = 0, right = 0] of [...open, [38 * TILE, 38 * TILE]]) {
      const wide = left - from;
      const parts = Math.max(1, Math.round(wide / CAN.w));
      if (wide > 12) for (let i = 0; i < parts; i++) game.gas.add({ x: from + (wide / parts) * i, y: this.y - CAN.h, w: wide / parts, h: CAN.h }, Infinity, CAN.leaveMs);
      from = Math.max(from, right);
    }
    const mark = game.add.triangle(clear, this.y - 60, 0, 0, 14, 0, 7, 10, 0xbff4e0).setDepth(DEPTH.light);
    game.tweens.add({ targets: mark, y: this.y - 52, duration: 260, yoyo: true, repeat: 3, onComplete: () => mark.destroy() });
  }

  /** Se escabulle hacia donde haya más sala, aunque tenga que pasar por delante de Rook. */
  private slip(): void {
    this.bruises = 0;
    this.touchDamage = 0;
    const away = this.x < this.game.player.x ? -1 : 1;
    const way = this.bound(this.x + away * 90) === this.x + away * 90 ? away : -away;
    this.face(way);
    audio.sfx('dash');
    this.perform(() => {
      this.body.setVelocityX(this.bound(this.x + way * 8) === this.x + way * 8 ? way * SLIP.speed : 0);
      if (this.time > 0) return;
      this.touchDamage = 1;
      if (this.unleash(() => this.deal())) return;
      this.turn++;
      this.spray();
    }, SLIP.ms, 'varga/run');
  }

  private cane(): void {
    this.body.setVelocityX(0);
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const { facing } = this;
      audio.sfx('slashHeavy');
      this.game.combat.hazards.strike({ x: facing > 0 ? this.x : this.x - CANE.reachPx, y: this.y - 46, w: CANE.reachPx, h: 46 }, this.x);
      this.perform(() => this.time <= 0 && this.deal(), CANE.restMs, 'varga/swing');
    }, CANE.warnMs, 'varga/raise');
  }

  /** Lanza una lata que se abre en una nube; después le tira el encendedor. Se le puede ganar de mano. */
  private spray(): void {
    const { game } = this;
    this.body.setVelocityX(0);
    this.face(this.towardsPlayer());
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const goal = this.bound(game.player.x + game.player.body.velocity.x * 0.25);
      this.toss(goal, 'fx/can/0', CAN.flyMs, () => {
        audio.sfx('bubble');
        game.gas.add({ x: goal - CAN.w / 2, y: this.y - CAN.h, w: CAN.w, h: CAN.h }, Infinity, CAN.leaveMs);
      });
      if (this.stage === 2 && this.turn % 2 === 0) {
        const other = this.bound(goal + (goal > this.x ? -1 : 1) * 120);
        this.toss(other, 'fx/can/0', CAN.flyMs + 200, () => game.gas.add({ x: other - CAN.w / 2, y: this.y - CAN.h, w: CAN.w, h: CAN.h }, Infinity, CAN.leaveMs));
      }
      this.perform(() => {
        if (this.time > 0) return;
        audio.sfx('warn');
        this.toss(goal, 'fx/lighter/0', 480, () => undefined, true);
        this.perform(() => this.time <= 0 && this.deal(), CAN.restMs, 'varga/swing');
      }, CAN.flyMs + CAN.lightMs * (this.stage === 1 ? 1 : 0.8), 'varga/flick');
    }, CAN.warnMs, 'varga/raise');
  }

  private toss(goal: number, frame: string, ms: number, land: () => void, fire = false): void {
    const { game } = this;
    const [x0, y0] = [this.x + this.facing * 14, this.y - 40];
    const sprite = game.add.sprite(x0, y0, ATLAS, frame).setDepth(DEPTH.fx);
    let time = 0;
    game.combat.hazards.list.push({ sprite, fire, tick: (dt) => {
      time += dt;
      const k = Math.min(1, time / ms);
      sprite.setPosition(x0 + (goal - x0) * k, y0 + (this.y - 10 - y0) * k - Math.sin(k * Math.PI) * 60);
      sprite.angle += dt * 0.8;
      if (fire && game.gas.ignite(around(sprite.x, sprite.y, 12))) return false;
      if (k < 1) return true;
      land();
      return false;
    } });
  }

  // -------------------------------------------------------- sin luz

  /** Corre a ciegas y dispara a lo que oye. El encendedor lo delata de a ratos. */
  private grope(): void {
    const { game } = this;
    game.gloom?.lights.push(this.glow);
    this.once('destroy', () => (this.glow.on = false));
    this.stumble();
  }

  private stumble(): void {
    const { player } = this.game;
    const goal = this.bound(player.x + (Math.random() - 0.5) * 320);
    let step = 0;
    this.perform((dt) => {
      const dx = goal - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > 10 ? this.facing * BLIND.speed : 0);
      this.loop('varga/run');
      step -= dt;
      if (step < 0) {
        step = 250;
        audio.sfx('step', panned(this.game, this.x, this.y));
      }
      Object.assign(this.glow, { x: this.x, y: this.y - 34, on: this.game.time.now % (BLIND.glowMs * 2) < BLIND.glowMs });
      if (Math.abs(dx) > 10 && this.time > 0) return;
      this.shootBlind();
    }, 2200);
  }

  private shootBlind(): void {
    this.body.setVelocityX(0);
    this.face(this.towardsPlayer());
    this.glow.on = true;
    audio.sfx('warn', panned(this.game, this.x, this.y));
    this.perform(() => {
      Object.assign(this.glow, { x: this.x + this.facing * 12, y: this.y - 34 });
      if (this.time > 0) return;
      let shots = 0;
      this.perform(() => {
        const due = BLIND.shots * BLIND.everyMs - this.time;
        if (due > shots * BLIND.everyMs && shots < BLIND.shots) {
          shots++;
          const y = this.y - 14 - (shots % 2) * 22;
          this.game.combat.hazards.spit(this.x + this.facing * 20, y, this.facing * BLIND.bullet, 0, true);
          this.game.gloom?.flash(this.x + this.facing * 20, y, 90, 200);
          audio.sfx('shoot', panned(this.game, this.x, this.y));
        }
        if (this.time > 0) return;
        this.perform(() => this.time <= 0 && this.stumble(), BLIND.restMs, 'varga/tired');
      }, BLIND.shots * BLIND.everyMs, 'varga/shoot');
    }, 640, 'varga/raise');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    // Entre un piso y otro no está en la sala.
    if (!this.visible) return 'ignored';
    const result = super.takeHit(hit.blast ? { ...hit, damage: BLAST_DAMAGE } : hit);
    const cut = CUTS[this.stage - 1];
    if (this.hp > 0 && this.stage < 3 && cut !== undefined && this.vigor <= cut) {
      this.hp = HP * cut;
      this.stage = (this.stage + 1) as Floor;
      this.hold();
      this.bruises = 0;
      this.onCut?.(this.stage);
      return result;
    }
    if (this.hp > 0 && this.stage < 3 && !hit.blast && !this.ultimate.busy && ++this.bruises >= SLIP.hits) this.slip();
    return result;
  }
}
