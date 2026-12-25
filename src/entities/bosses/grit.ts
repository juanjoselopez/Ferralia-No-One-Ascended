/**
 * Grit, supervisor. Casi no ve: pelea contra el ruido. De frente, si te oyó, no hay golpe que entre.
 * El canto de un cristal le parte los oídos y lo deja de espaldas.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import type { Ear, Sound } from '../../systems/noise';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 104;
const LISTEN = { ms: 1300, angryMs: 850 } as const;
const WALK = { speed: 138, atPx: 40, mostMs: 2600 } as const;
const PICK = { warnMs: 430, reachPx: 62, restMs: 620 } as const;
const PLANT = { warnMs: 640, restMs: 700, againMs: 480 } as const;
/** Cuánto dura en guardia después de oír algo. */
const GUARD_MS = 1100;
const EARS = { ms: 2300, bonus: 1.5, coolMs: 4600 } as const;

export class Grit extends Boss implements Ear {
  readonly title = 'boss.grit';
  readonly marks = [0.5];
  onHalf?: () => void;
  /** Se tapa los oídos. */
  open = false;
  private heard = { x: 0, ago: 9e9 };
  private half = false;
  private turn = 0;
  private cool = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'grit/idle/0', { w: 26, h: 44, feet: 62 }, HP);
    this.heard.x = x;
    this.once('destroy', game.noise.add(this));
    game.chimes.forEach((chime) => chime.onRing.push(() => this.wince(chime.x)));
    this.loop('grit/idle');
  }

  begin(): void {
    this.listen();
  }

  hear({ x, source }: Sound): void {
    if (source) return;
    this.heard = { x, ago: 0 };
  }

  override tick(dt: number): void {
    this.heard.ago += dt;
    this.cool -= dt;
    super.tick(dt);
  }

  private get guarding(): boolean {
    return !this.open && this.heard.ago < GUARD_MS;
  }

  /** Quieto, con la trompetilla en la oreja. El silencio lo pone nervioso. */
  private listen(): void {
    this.open = false;
    this.touchDamage = 1;
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.heard.ago < 300) return this.stalk();
      if (this.time > 0) return;
      this.turn++;
      this.plant(this.half ? 1 : 0);
    }, this.half ? LISTEN.angryMs : LISTEN.ms, 'grit/listen');
  }

  private stalk(): void {
    this.perform(() => {
      const far = this.heard.x - this.x;
      this.face(far);
      this.body.setVelocityX(this.facing * WALK.speed * (this.half ? 1.2 : 1));
      if (Math.abs(far) < WALK.atPx || this.time <= 0) this.swing(this.half ? 2 : 1);
    }, WALK.mostMs, 'grit/run');
  }

  private swing(left: number): void {
    this.body.setVelocityX(0);
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      const { facing } = this;
      audio.sfx('slashHeavy');
      this.game.combat.hazards.strike({ x: facing > 0 ? this.x : this.x - PICK.reachPx, y: this.y - 52, w: PICK.reachPx, h: 52 }, this.x);
      this.perform(() => {
        this.body.setVelocityX(0);
        if (this.time > 0) return;
        if (left <= 1) return this.turn++ % 2 ? this.plant(this.half ? 1 : 0) : this.listen();
        this.face(-facing);
        this.swing(left - 1);
      }, left > 1 ? 220 : PICK.restMs, 'grit/swing');
    }, left > 1 || !this.half ? PICK.warnMs : PICK.warnMs * 0.8, 'grit/raise');
  }

  /** Clava una carga: la onda va por el suelo hacia los dos lados. */
  private plant(again: number): void {
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.wave();
      if (again) this.game.time.delayedCall(PLANT.againMs, () => this.active && this.hp > 0 && !this.game.player.frozen && this.wave());
      this.perform(() => this.time <= 0 && this.listen(), PLANT.restMs + again * PLANT.againMs, 'grit/plant2');
    }, PLANT.warnMs, 'grit/plant');
  }

  private wave(): void {
    const { game } = this;
    audio.sfx('quake');
    game.fx.shake(5, 200);
    for (const side of [-1, 1] as const) game.combat.hazards.wave(this.x + side * 22, this.y, side);
    if (!this.half) return;
    [...game.rocks].filter((rock) => rock.hanging).sort((a, b) => Math.abs(a.x - game.player.x) - Math.abs(b.x - game.player.x)).slice(0, 2).forEach((rock, i) => rock.loosen(i * 160));
  }

  /** Un cristal cantó: suelta todo y se tapa los oídos, mirando hacia él. */
  private wince(x: number): void {
    if (this.hp <= 0 || this.cool > 0 || this.open || this.game.player.frozen) return;
    this.open = true;
    this.cool = EARS.coolMs + EARS.ms;
    this.touchDamage = 0;
    this.face(x - this.x || 1);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.listen();
    }, EARS.ms, 'grit/ears');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const front = (hit.x - this.x) * this.facing > 0;
    if (front && this.guarding && !hit.rubble) return 'blocked';
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage, 10) * (this.open ? EARS.bonus : 1) });
    if (this.hp > 0 && this.vigor <= 0.5 && !this.half) {
      this.half = true;
      this.perform(() => this.body.setVelocityX(0), Infinity, 'grit/listen');
      this.onHalf?.();
    }
    return result;
  }

  resume(): void {
    this.cool = 1200;
    this.setX(Math.max(3 * TILE, Math.min(37 * TILE, this.x)));
    this.plant(1);
  }
}
