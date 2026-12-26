/**
 * Agua. Un caimán del que solo se ve la máscara sobre la superficie. Salta a morder y, si falla, queda en seco.
 * La cadena lo saca del tanque. A media vida lo vacía y pelea en el fondo, hasta que vuelve a llenarlo.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 150;
const SWIM = { speed: 92, ms: 1500, depthPx: 16 } as const;
const LUNGE = { warnMs: 620, up: 452, bitePx: 34 } as const;
const BEACH = { ms: 2100, factor: 1.6 } as const;
const SPOUT = { warnMs: 460, count: 5, up: 330, spread: 62 } as const;
const RUN = { warnMs: 560, speed: 262, ms: 1500, stunMs: 1500 } as const;
const SNAP = { warnMs: 340, ms: 320, reachPx: 82 } as const;
/** Cada cuánto lo puede volver a sacar la cadena, y cuánto dura el tanque vacío. */
const HAULED_MS = 7000;
const DRY_TURNS = 4;

export class Agua extends Boss {
  readonly title = 'boss.water';
  readonly marks = [0.5];
  onHalf?: () => void;
  private half = false;
  private turn = 0;
  private mode: 'wet' | 'beached' | 'dry' = 'wet';
  private hauled = -HAULED_MS;
  private dryLeft = 0;

  /** `shores` son las columnas donde empieza y termina el tanque; `rims`, la fila de la orilla. */
  constructor(game: GameScene, x: number, y: number, private readonly shores: readonly [number, number], private readonly rim: number, private readonly bed: number) {
    super(game, x, y, 'agua/swim/0', { w: 60, h: 34, feet: 66 }, HP);
    this.element = 'water';
    this.body.setAllowGravity(false);
    this.loop('agua/swim');
  }

  begin(): void {
    this.prowl();
  }

  /** Con la máscara afuera del agua, la cadena lo alcanza. */
  override get graspable(): boolean {
    return this.mode === 'wet' && this.time > 0 && this.game.time.now - this.hauled > HAULED_MS && this.body.velocity.y === 0;
  }

  override disarm(): boolean {
    this.hauled = this.game.time.now;
    const { player } = this.game;
    const side = Math.sign(player.x - this.x) || 1;
    this.leap(side * Math.min(330, Math.abs(player.x - this.x) * 1.5 + 60), 330);
    return true;
  }

  private get surface(): number {
    return this.game.water?.basins[0]?.surface ?? this.bed * TILE;
  }

  private get inTank(): boolean {
    return this.x > this.shores[0] * TILE && this.x < this.shores[1] * TILE;
  }

  // ------------------------------------------------------------- mojado

  /** Va por debajo, con la máscara justo sobre el agua. */
  private prowl(): void {
    this.mode = 'wet';
    this.touchDamage = 1;
    this.setAngle(0);
    this.body.setAllowGravity(false).setVelocity(0, 0);
    this.perform(() => {
      const { player } = this.game;
      const [from, to] = [this.shores[0] * TILE + 40, this.shores[1] * TILE - 40];
      const goal = Math.max(from, Math.min(to, player.x));
      const gap = goal - this.x;
      this.face(gap);
      this.setY(this.surface + 36 + Math.sin(this.game.time.now / 300) * 2);
      this.body.setVelocity(Math.abs(gap) > 8 ? this.facing * SWIM.speed : 0, 0);
      if (this.time > 0) return;
      const turn = this.turn++;
      if (this.half && turn % 5 === 4) return this.drain();
      if (turn % 3 === 2) this.spout();
      else this.lunge();
    }, this.half ? SWIM.ms * 0.7 : SWIM.ms, 'agua/swim');
  }

  /** Se hunde, burbujea debajo de Rook y salta. */
  private lunge(): void {
    const { player } = this.game;
    const ashore = player.x < this.shores[0] * TILE || player.x > this.shores[1] * TILE;
    this.perform(() => {
      const [from, to] = [this.shores[0] * TILE + 34, this.shores[1] * TILE - 34];
      const goal = Math.max(from, Math.min(to, player.x));
      this.body.setVelocity((goal - this.x) * 6, 0);
      this.setY(Math.min(this.surface + 74, this.y + 2));
      if (Math.random() < 0.3) this.game.fx.puff(this.x + (Math.random() - 0.5) * 34, this.surface, 0.6);
      if (this.time > 0) return;
      // Hacia la orilla el salto es largo; hacia una plataforma, alto.
      this.leap(ashore ? Math.sign(player.x - this.x) * Math.min(260, Math.abs(player.x - this.x) * 1.35 + 40) : (player.x - this.x) * 0.8, ashore ? LUNGE.up * 0.82 : LUNGE.up);
    }, LUNGE.warnMs, 'agua/warn');
  }

  private leap(vx: number, up: number): void {
    audio.sfx('splash');
    audio.sfx('roar');
    for (let i = 0; i < 4; i++) this.game.fx.puff(this.x + (i - 1.5) * 16, this.surface, 1.1);
    this.face(vx);
    this.setY(this.surface - 2);
    this.body.setAllowGravity(true).setVelocity(vx, -up);
    this.perform(() => {
      this.setAngle(Math.max(-38, Math.min(38, this.body.velocity.y * 0.11 * this.facing)));
      if (this.body.velocity.y < 0) return;
      if (this.grounded) return this.beach();
      if (this.inTank && this.y > this.surface + 26) {
        audio.sfx('splash');
        this.game.fx.puff(this.x, this.surface, 1.6);
        this.prowl();
      }
    }, 9999, 'agua/leap');
  }

  /** En seco: la panza al aire y nada que hacer. */
  private beach(): void {
    this.mode = 'beached';
    this.touchDamage = 0;
    this.setAngle(0);
    this.body.setVelocityX(0);
    this.game.fx.shake(5, 180);
    audio.sfx('rubble');
    this.perform(() => {
      if (this.time > 0) return;
      if (this.surface >= this.bed * TILE - 8) return this.stalk();
      // Vuelve al agua de un salto.
      const middle = ((this.shores[0] + this.shores[1]) / 2) * TILE;
      this.leap(Math.sign(middle - this.x) * 210, 250);
      this.mode = 'wet';
      this.touchDamage = 1;
    }, BEACH.ms, 'agua/beach');
  }

  /** Chorros que suben y caen en abanico. */
  private spout(): void {
    this.perform(() => {
      this.body.setVelocity(0, 0);
      if (this.time > 0) return;
      const { player } = this.game;
      const aim = (player.x - this.x) * 0.9;
      for (let i = 0; i < SPOUT.count; i++) bead(this.game, this.x + this.facing * 26, this.surface - 14, aim + (i - 2) * SPOUT.spread, -SPOUT.up - (i % 2) * 40, { frame: 'fx/bubble/0', gravity: 640, radius: 8 });
      audio.sfx('jet');
      this.prowl();
    }, SPOUT.warnMs, 'agua/warn');
  }

  // --------------------------------------------------------------- seco

  /** Abre el fondo: el agua se va, y se la oye caer en la sentina de los presos. */
  private drain(): void {
    this.game.water?.basins[0]?.setLevel(this.bed + 0.6);
    audio.sfx('wheel');
    this.dryLeft = DRY_TURNS;
    this.perform(() => {
      this.setY(Math.min(this.bed * TILE, this.surface + 36));
      this.body.setVelocity(0, 0);
      if (this.surface < this.bed * TILE - 6) return;
      this.body.setAllowGravity(true);
      this.stalk();
    }, 9999, 'agua/warn');
  }

  private stalk(): void {
    this.mode = 'dry';
    this.touchDamage = 1;
    this.setAngle(0);
    this.body.setAllowGravity(true);
    if (this.dryLeft-- <= 0) return this.refill();
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > 70 ? this.facing * 74 : 0);
      if (this.time > 0) return;
      if (Math.abs(dx) < 84) this.snap();
      else this.rush();
    }, 620, 'agua/run');
  }

  /** Corre hasta la pared. Si no encuentra a nadie, encuentra la pared. */
  private rush(): void {
    this.body.setVelocityX(0);
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      this.perform(() => {
        this.body.setVelocityX(this.facing * RUN.speed);
        if (Math.random() < 0.3) this.game.fx.puff(this.x - this.facing * 30, this.y - 4, 0.7);
        const wall = this.body.blocked.left || this.body.blocked.right;
        if (!wall && this.time > 0) return;
        this.body.setVelocityX(0);
        if (!wall) return this.stalk();
        this.game.fx.shake(6, 220);
        audio.sfx('quake');
        this.mode = 'beached';
        this.touchDamage = 0;
        this.perform(() => {
          if (this.time <= 0) this.stalk();
        }, RUN.stunMs, 'agua/beach');
      }, RUN.ms, 'agua/run');
    }, RUN.warnMs, 'agua/snap');
  }

  private snap(): void {
    this.body.setVelocityX(0);
    this.perform(() => {
      if (this.time > 0) return;
      this.game.combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - SNAP.reachPx, y: this.y - 38, w: SNAP.reachPx, h: 38 }, this.x);
      audio.sfx('clank');
      this.perform(() => {
        if (this.time <= 0) this.stalk();
      }, SNAP.ms, 'agua/run');
    }, SNAP.warnMs, 'agua/snap');
  }

  /** Vuelve a llenar el tanque. Quien no suba a la orilla, nada. */
  private refill(): void {
    this.game.water?.basins[0]?.setLevel(this.rim + 1);
    audio.sfx('siren');
    this.body.setVelocityX(0);
    this.perform(() => {
      if (this.game.water?.basins[0]?.moving) return;
      this.prowl();
    }, 9999, 'agua/warn');
  }

  // ------------------------------------------------------------- golpes

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(this.mode === 'beached' ? { ...hit, damage: hit.damage * BEACH.factor } : hit);
    if (this.half || this.vigor > 0.5 || this.hp <= 0) return result;
    this.half = true;
    this.onHalf?.();
    return result;
  }

  resume(): void {
    this.turn = 4;
    if (this.inTank && this.mode === 'wet') this.prowl();
    else this.beach();
  }
}
