/**
 * GARM-7, el primer jefe. Cada fase examina algo aprendido:
 * saltar y golpear, disparar al núcleo y, al final, atravesar el fuego con el Impulso.
 */
import { audio } from '../audio/engine';
import { TILE, VIEW_W } from '../config/display';
import { BOSS_TELEGRAPH_MS } from '../config/physics';
import type { Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { drop, lanes } from '../systems/finale';
import { Enemy, type Hit, type HitResult } from './enemy';
import { type Finisher, Ultimate } from './ultimate';

const FEET = 98;
const FLOOR_Y = 19 * TILE;
/** Altura de los pies cuando está trepado en la grúa. */
const PERCH_Y = 7.5 * TILE;
const LEFT = 78;
const RIGHT = VIEW_W - 78;
const HP = { hunt: 24, artillery: 14, fury: 26 } as const;

/** Ataque final: tres pasadas de misiles que cruzan el andén, cada una en los huecos de la anterior. */
const CARPET = { stepPx: 64, everyMs: 70, passMs: 1050, warnMs: 800, half: 15 } as const;

export type GarmPhase = keyof typeof HP;
type Move = (dt: number) => void;

export class Garm extends Enemy {
  override readonly scripted = true;
  override readonly conductive = false;
  readonly title = 'boss.garm';
  readonly maxHp: number;
  /** Se llama una vez cuando la fase llega a cero. */
  onPhaseEnd?: () => void;
  private move: Move = () => undefined;
  private time = 0;
  private pattern = 0;
  private charges = 0;
  private ended = false;
  private readonly ultimate = new Ultimate(this.game, this);

  constructor(game: GameScene, x: number, public phase: GarmPhase) {
    super(game, x, FLOOR_Y, 'garm/idle/0', { w: 72, h: 44, feet: FEET }, HP[phase]);
    this.maxHp = HP[phase];
    this.face(-1);
    this.loop('garm/idle');
  }

  /** Empieza a pelear. */
  begin(): void {
    this.rest(500);
  }

  override tick(dt: number): void {
    if (this.ended || this.game.player.frozen) {
      this.body.setVelocityX(0);
      return;
    }
    this.time -= dt;
    this.ultimate.tick(dt);
    this.move(dt);
  }

  protected act(): void {
    // GARM-7 usa sus propios movimientos en lugar de la rutina común.
  }

  private go(move: Move, ms: number): void {
    this.move = move;
    this.time = ms;
  }

  private rest(ms: number): void {
    this.body.setVelocityX(0);
    this.loop('garm/idle');
    this.go(() => {
      this.face(this.towardsPlayer());
      if (this.time <= 0) this.next();
    }, ms);
  }

  private carpet(): Finisher {
    const { game } = this;
    return { name: 'ult.garm', poses: ['garm/rear', 'garm/howl', 'garm/stun'], ms: CARPET.passMs * 3 + 500, cast: (cue) => {
      for (const pass of [0, 1, 2]) {
        const spots = lanes(game, CARPET.stepPx, pass % 2 ? CARPET.stepPx / 2 : 0);
        if (pass % 2) spots.reverse();
        spots.forEach((x, i) => cue(pass * CARPET.passMs + i * CARPET.everyMs, () => drop(game, x, FLOOR_Y, { frame: 'fx/missile/0', warnMs: CARPET.warnMs, half: CARPET.half, turn: Math.PI / 2 })));
        cue(pass * CARPET.passMs, () => audio.sfx('missile'));
      }
    } };
  }

  private next(): void {
    if (this.phase !== 'artillery' && this.ultimate.ready) {
      this.go(() => this.body.setVelocityX(0), Infinity);
      return this.ultimate.begin(this.carpet(), () => this.rest(350));
    }
    this.pattern++;
    if (this.phase === 'artillery') return this.prowl();
    if (this.phase === 'fury') {
      const step = this.pattern % 4;
      if (step === 1 || step === 3) return this.sweepFire();
      if (step === 2) return this.charge(2);
      return this.bite();
    }
    if (this.pattern % 3 === 0 || Math.abs(this.game.player.x - this.x) < 80) return this.bite();
    return this.charge(1);
  }

  private telegraph(then: () => void, ms: number = BOSS_TELEGRAPH_MS): void {
    this.body.setVelocityX(0);
    this.face(this.towardsPlayer());
    this.loop('garm/wind');
    audio.sfx('warn');
    this.go(() => {
      if (this.time <= 0) then();
    }, ms);
  }

  /** Embestida: si choca con el muro queda aturdido. */
  private charge(times: number): void {
    this.charges = times;
    this.telegraph(() => {
      this.loop('garm/run');
      this.anims.timeScale = 1.6;
      this.go(() => {
        this.body.setVelocityX(this.facing * 330);
        const atWall = this.facing > 0 ? this.x >= RIGHT : this.x <= LEFT;
        if (!atWall && this.time > 0) return;
        this.anims.timeScale = 1;
        this.game.fx.shake(7, 220);
        audio.sfx('boom');
        this.charges--;
        if (this.charges > 0) return this.charge(this.charges);
        this.stun(this.phase === 'fury' ? 1300 : 1700);
      }, 2200);
    }, times === 1 && this.charges < 2 && this.phase === 'fury' ? 380 : 650);
  }

  private stun(ms: number): void {
    this.body.setVelocityX(-this.facing * 60);
    this.loop('garm/stun');
    this.go((dt) => {
      this.body.setVelocityX(this.body.velocity.x * Math.max(0, 1 - dt / 120));
      if (this.time <= 0) this.rest(350);
    }, ms);
  }

  private bite(): void {
    this.telegraph(() => {
      this.loop('garm/bite');
      audio.sfx('slash');
      this.body.setVelocityX(this.facing * 230);
      this.go(() => {
        this.keepInside();
        if (this.time <= 0) this.rest(750);
      }, 260);
    });
  }

  /** Fase 2: sube a la grúa. Solo se le alcanza disparando hacia arriba. */
  async climb(): Promise<void> {
    this.phase = 'artillery';
    this.move = () => undefined;
    this.body.setAllowGravity(false).setVelocity(0, 0);
    this.loop('garm/rear');
    await this.leap(VIEW_W / 2, PERCH_Y, 700);
    audio.sfx('clank');
    this.game.fx.shake(4, 200);
  }

  private leap(x: number, y: number, ms: number): Promise<void> {
    const from = { x: this.x, y: this.y };
    return new Promise((resolve) => {
      this.scene.tweens.addCounter({
        from: 0, to: 1, duration: ms,
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          this.setPosition(from.x + (x - from.x) * k, from.y + (y - from.y) * k - Math.sin(k * Math.PI) * 40);
        },
        onComplete: () => {
          this.body.reset(x, y);
          resolve();
        },
      });
    });
  }

  /** Camina por la grúa hacia Rook y luego dispara. */
  private prowl(): void {
    this.loop('garm/run');
    this.anims.timeScale = 0.7;
    this.go(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > 20 ? Math.sign(dx) * 62 : 0);
      this.keepInside();
      if (this.time > 0) return;
      this.anims.timeScale = 1;
      this.volley();
    }, 1500);
  }

  private volley(): void {
    this.body.setVelocityX(0);
    this.loop('garm/howl');
    audio.sfx('warn');
    let fired = 0;
    this.go(() => {
      // Tres misiles: uno a Rook y dos que cierran la huida.
      const due = Math.floor((1000 - this.time) / 260);
      if (fired < 3 && due > fired) {
        const offset = [0, 64, -64][fired] ?? 0;
        this.game.combat.hazards.missile(this.x + this.facing * 30, this.y - 78, this.game.player.x + offset);
        fired++;
      }
      if (this.time <= 0) this.rest(500);
    }, 1000);
  }

  /** Va a un extremo y barre el andén con fuego, demasiado alto para saltarlo. */
  private sweepFire(): void {
    const toRight = this.x < VIEW_W / 2;
    const corner = toRight ? LEFT : RIGHT;
    this.loop('garm/run');
    this.go(() => {
      const dx = corner - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.sign(dx) * 260);
      if (Math.abs(dx) > 8 && this.time > 0) return;
      this.body.setVelocityX(0);
      this.face(toRight ? 1 : -1);
      this.loop('garm/howl');
      audio.sfx('roar');
      this.go(() => {
        if (this.time > 0) return;
        this.game.combat.hazards.fireWall(this.x + this.facing * 52, this.facing, toRight ? VIEW_W - 24 : 24);
        this.go(() => {
          if (this.time <= 0) this.rest(700);
        }, 1700);
      }, 800);
    }, 1800);
  }

  private keepInside(): void {
    if (this.x < LEFT && this.body.velocity.x < 0) this.body.setVelocityX(0);
    if (this.x > RIGHT && this.body.velocity.x > 0) this.body.setVelocityX(0);
  }

  /** En la grúa, solo el núcleo es vulnerable. */
  private core(): Rect {
    return { x: this.x + this.facing * 14 - 26, y: this.y - 62, w: 52, h: 48 };
  }

  override takeHit(hit: Hit): HitResult {
    if (this.ended) return 'ignored';
    if (this.phase === 'artillery') {
      const core = this.core();
      if (hit.kind !== 'shot' || hit.x < core.x || hit.x > core.x + core.w) return 'blocked';
    }
    this.hp = Math.max(0, this.hp - hit.damage);
    this.flash(50);
    if (this.hp <= 0) {
      this.ended = true;
      this.body.setVelocity(0, 0);
      this.anims.timeScale = 1;
      this.ultimate.stop();
      this.game.combat.hazards.clear();
      this.onPhaseEnd?.();
    }
    return 'hurt';
  }

  /** Cambia de fase conservando el mismo cuerpo. */
  refill(phase: GarmPhase): void {
    this.phase = phase;
    this.hp = HP[phase];
    (this as { maxHp: number }).maxHp = HP[phase];
    this.pattern = 0;
    this.ended = false;
  }

  /** Cae de la grúa y rompe el andén. */
  async slam(x: number): Promise<void> {
    this.loop('garm/rear');
    await this.leap(x, FLOOR_Y, 520);
    this.loop('garm/slam');
  }

  collapse(): void {
    this.touchDamage = 0;
    this.game.combat.retire(this);
    this.body.setAllowGravity(true);
    this.loop('garm/dead');
  }
}
