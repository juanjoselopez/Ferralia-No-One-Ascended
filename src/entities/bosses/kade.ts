/**
 * Ferro Kade, en tres fases. Gala: abre la cola y manda paredes de luz. Tarifa: compra las arañas de la sala, y cada una lo cura.
 * Apagón: se corta todo, y resulta que le tiene pánico a la oscuridad. Dispara a cualquier ruido.
 */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import type { Sound } from '../../systems/noise';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';
import { curtain, nextGap } from '../../systems/finale';
import { orb } from '../enemies/current';

const HP = 236;
const PHASES = [0.68, 0.34] as const;
const WALK = { speed: 74, ms: 820, nearPx: 60 } as const;
const CANE = { warnMs: 340, ms: 320, reach: 62 } as const;
const WALL = { warnMs: 720, speed: 215, high: 9, everyMs: 620 } as const;
const PLUMES = { warnMs: 430, count: 5, speed: 200 } as const;
const BUY = { warnMs: 640, everyTurns: 4 } as const;
/** Ataque final: el telón cae sobre toda la sala menos un claro, que se corre cada vez. */
const DRAPE = { rounds: 5, everyMs: 1150, warnMs: 1050, half: 44, stepPx: 100 } as const;
const FEAR = { stepMs: 700, speed: 62, reactMs: 330, burst: 3, everyMs: 170, speedPx: 250, soundPx: 60, calmMs: 1300 } as const;

/** Lo que la sala le presta: las arañas de luz. Las arma la historia de la sala. */
export interface Chandeliers {
  /** Enciende la que esté apagada y más lejos de Rook. Devuelve false si ya están todas. */
  buy(): boolean;
  readonly lit: number;
}

export class Kade extends Boss {
  readonly title = 'boss.kade';
  readonly marks = [PHASES[0], PHASES[1]];
  onPhase?: (phase: 2 | 3) => void;
  lamps?: Chandeliers;
  private phase: 1 | 2 | 3 = 1;
  private turn = 0;
  private healed = 0;
  /** Último ruido que oyó, a oscuras. */
  private heard?: { x: number; y: number } | undefined;
  private calm = 0;

  constructor(game: GameScene, x: number, private readonly floor: number) {
    super(game, x, floor, 'kade/idle/0', { w: 34, h: 72, feet: 116 }, HP);
    this.element = 'shock';
    this.loop('kade/idle');
    game.noise.add({ get x() { return 0; }, get y() { return 0; }, hear: (sound) => this.listen(sound) });
  }

  begin(): void {
    this.stroll();
  }

  override tick(dt: number): void {
    if (this.phase === 2 && !this.game.player.frozen && this.hp > 0) this.heal(dt);
    this.calm -= dt;
    super.tick(dt);
  }

  /** Cada araña encendida le devuelve vida, sin pasar de donde empezó la fase. */
  private heal(dt: number): void {
    this.healed += dt * (this.lamps?.lit ?? 0);
    if (this.healed < 1000) return;
    this.healed = 0;
    if (this.vigor < PHASES[0]) this.hp = Math.min(this.maxHp * PHASES[0], this.hp + this.maxHp * 0.007);
  }

  private get edge(): boolean {
    return this.facing > 0 ? this.x > 36 * TILE : this.x < 4 * TILE;
  }

  // ------------------------------------------------------ gala y tarifa

  protected override finisher(): Finisher | undefined {
    if (this.phase === 3) return undefined;
    const { game, floor } = this;
    return { name: 'ult.kade', poses: ['kade/fan', 'kade/fan', 'kade/idle'], ms: DRAPE.rounds * DRAPE.everyMs + 300, cast: (cue) => {
      let gap = game.player.x;
      for (let i = 0; i < DRAPE.rounds; i++) cue(i * DRAPE.everyMs, () => {
        gap = nextGap(gap, DRAPE.stepPx, this.x, game.room.widthPx);
        audio.sfx('tick');
        curtain(game, { gap, half: DRAPE.half, floor, warnMs: DRAPE.warnMs, color: 0xb070ff });
      });
    } };
  }

  private stroll(): void {
    if (this.phase === 3) return this.tremble();
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const go = Math.abs(dx) > WALK.nearPx && !this.edge;
      this.body.setVelocityX(go ? this.facing * WALK.speed : 0);
      this.loop(go ? 'kade/walk' : 'kade/idle');
      if (this.time > 0 || this.unleash(() => this.stroll())) return;
      const turn = this.turn++;
      if (this.phase === 2 && turn % BUY.everyTurns === 0 && this.shop()) return;
      if (Math.abs(dx) < WALK.nearPx + 20) return this.cane();
      if (turn % 2) return this.plumes();
      this.gala(this.phase === 1 ? 1 : 2);
    }, WALK.ms * (this.phase === 2 ? 0.75 : 1), 'kade/walk');
  }

  private cane(): void {
    this.body.setVelocityX(0);
    audio.sfx('grip');
    this.perform(() => {
      if (this.time > 0) return;
      const { facing } = this;
      audio.sfx('slashHeavy');
      this.game.fx.spark(this.x + facing * 44, this.floor - 34);
      this.game.combat.hazards.strike({ x: facing > 0 ? this.x : this.x - CANE.reach, y: this.floor - 66, w: CANE.reach, h: 66 }, this.x);
      this.perform(() => {
        if (this.time <= 0) this.stroll();
      }, CANE.ms, 'kade/shot');
    }, CANE.warnMs, 'kade/warn');
  }

  /** Paredes de luz que cruzan la sala. Solo el Impulso de fase las atraviesa. */
  private gala(walls: number): void {
    this.body.setVelocityX(0);
    audio.sfx('warn');
    let left = walls;
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      if (left-- <= 0) return this.stroll();
      this.wall(this.x + this.facing * 26, this.facing);
      this.time = WALL.everyMs;
    }, WALL.warnMs, 'kade/fan');
  }

  private wall(x: number, direction: 1 | -1): void {
    const { game, floor } = this;
    const { hazards } = game.combat;
    const { source } = hazards;
    const high = WALL.high * TILE;
    const sprite = game.add.sprite(x, floor, ATLAS, 'prop/phasebar/0').setOrigin(0.5, 1).setDepth(DEPTH.fx);
    sprite.setDisplaySize(24, high);
    const glow = game.fx.glow(x, floor - high / 2, 1.4);
    audio.sfx('zap');
    let flick = 0;
    hazards.list.push({ sprite, extra: glow, tick: (dt) => {
      sprite.x += (direction * WALL.speed * dt) / 1000;
      glow.x = sprite.x;
      flick += dt;
      sprite.setFrame(`prop/phasebar/${Math.floor(flick / 80) % 2}`).setDisplaySize(24, high);
      hazards.strike({ x: sprite.x - 7, y: floor - high, w: 14, h: high }, sprite.x - direction * 20, source);
      return sprite.x > TILE && sprite.x < 39 * TILE;
    } });
  }

  private plumes(): void {
    this.body.setVelocityX(0);
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      const { player } = this.game;
      const [x, y] = [this.x + this.facing * 20, this.floor - 58];
      const aim = Math.atan2(player.y - 22 - y, player.x - x);
      for (let i = 0; i < PLUMES.count; i++) {
        const angle = aim + (i - (PLUMES.count - 1) / 2) * 0.24;
        this.plume(x, y, Math.cos(angle) * PLUMES.speed, Math.sin(angle) * PLUMES.speed);
      }
      audio.sfx('slash');
      this.perform(() => {
        if (this.time <= 0) this.stroll();
      }, 420, 'kade/shot');
    }, PLUMES.warnMs, 'kade/fan');
  }

  private plume(x: number, y: number, vx: number, vy: number): void {
    const { hazards } = this.game.combat;
    hazards.spit(x, y, vx, vy);
    hazards.list.at(-1)?.sprite.setTexture(ATLAS, 'fx/plume/1').setScale(0.8).setRotation(Math.atan2(vy, vx) + Math.PI / 2);
  }

  /** Compra una araña. Devuelve false si no queda ninguna por comprar. */
  private shop(): boolean {
    if (!this.lamps || this.lamps.lit >= 4) return false;
    this.body.setVelocityX(0);
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      this.lamps?.buy();
      this.perform(() => {
        if (this.time <= 0) this.stroll();
      }, 380, 'kade/buy');
    }, BUY.warnMs, 'kade/buy');
    return true;
  }

  // ------------------------------------------------------------ apagón

  private listen({ x, y, power }: Sound): void {
    if (this.phase !== 3 || this.hp <= 0 || this.calm > 0 || power < FEAR.soundPx) return;
    this.heard = { x, y };
  }

  /** Tiembla y da pasos cortos sin saber hacia dónde. Si algo suena, dispara ahí. */
  private tremble(): void {
    let way: 1 | -1 = this.x > 20 * TILE ? -1 : 1;
    let step: number = FEAR.stepMs;
    this.heard = undefined;
    this.perform((dt) => {
      if (this.heard) return this.panic(this.heard);
      step -= dt;
      if (step <= 0) {
        step = FEAR.stepMs;
        way = Math.random() < 0.5 || this.edge ? (way === 1 ? -1 : 1) : way;
      }
      this.face(way);
      this.body.setVelocityX(this.edge ? 0 : way * FEAR.speed);
    }, Infinity, 'kade/dark');
  }

  private panic({ x, y }: { x: number; y: number }): void {
    this.heard = undefined;
    this.body.setVelocityX(0);
    this.face(x - this.x);
    audio.sfx('warn');
    let left: number = FEAR.burst;
    this.perform(() => {
      if (this.time > 0) return;
      if (left-- <= 0) {
        this.calm = FEAR.calmMs;
        return this.tremble();
      }
      const from = { x: this.x + this.facing * 16, y: this.floor - 50 };
      const aim = Math.atan2(y - from.y, x - from.x) + (Math.random() - 0.5) * 0.2;
      orb(this.game, from.x, from.y, Math.cos(aim) * FEAR.speedPx, Math.sin(aim) * FEAR.speedPx);
      this.game.gloom?.flash(from.x, from.y, 110, 260);
      audio.sfx('zap');
      this.time = FEAR.everyMs;
    }, FEAR.reactMs, 'kade/dark');
  }

  // ------------------------------------------------------------- golpes

  override takeHit(hit: Hit): HitResult {
    const before = this.hp;
    const floor = this.phase === 3 ? 0 : this.maxHp * (PHASES[this.phase - 1] ?? 0);
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage, Math.max(0.1, before - floor + 0.1)) });
    const next = this.phase === 1 && this.vigor <= PHASES[0] ? 2 : this.phase === 2 && this.vigor <= PHASES[1] ? 3 : undefined;
    if (next && this.hp > 0) {
      this.phase = next;
      this.turn = 0;
      this.game.combat.hazards.clear();
      this.onPhase?.(next);
    }
    // El golpe que recibe también le dice dónde está Rook.
    if (this.phase === 3) this.calm = Math.min(this.calm, 0);
    return result;
  }

  resume(): void {
    this.stroll();
  }
}
