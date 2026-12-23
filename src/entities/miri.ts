/** Miri acompaña a Rook: corre detrás, salta los desniveles y se cubre si hay peligro. */
import { DEPTH } from '../config/display';
import type { GameScene } from '../scenes/game';
import { Actor, PERSON_FEET } from './actor';

const FOLLOW_GAP = 34;
const RUN_SPEED = 168;
const JUMP_SPEED = 375;
/** Si queda más lejos que esto, da un salto largo hasta Rook. */
const LEASH_X = 250;
const LEASH_Y = 60;
const STUCK_MS = 700;
const DANGER_RADIUS = 78;

export type MiriMode = 'follow' | 'stay' | 'hack' | 'lever';

export class Miri extends Actor {
  mode: MiriMode = 'follow';
  /** Golpes recibidos durante la escolta. */
  hits = 0;
  private stuck = 0;
  private leaping = false;
  private recover = 0;

  constructor(private readonly game: GameScene, x: number, y: number) {
    super(game, x, y, 'miri/idle/0', { w: 14, h: 34, feet: PERSON_FEET });
    this.setDepth(DEPTH.miri);
  }

  tick(dt: number): void {
    if (this.leaping) return;
    this.recover -= dt;
    if (this.recover > 0) return this.loop('miri/scared');
    if (this.mode === 'follow') return this.follow(dt);
    this.body.setVelocityX(0);
    this.loop({ stay: 'miri/idle', hack: 'miri/hack', lever: 'miri/lever' }[this.mode]);
  }

  private follow(dt: number): void {
    const rook = this.game.player;
    const dx = rook.x - rook.facing * FOLLOW_GAP - this.x;
    const far = Math.abs(rook.x - this.x) > LEASH_X || Math.abs(rook.y - this.y) > LEASH_Y;
    this.stuck = far ? this.stuck + dt : 0;
    if (this.stuck > STUCK_MS && rook.grounded && this.game.isFirmGround(rook.x, rook.y)) {
      void this.leapTo(rook.safe.x, rook.safe.y);
      return;
    }

    const danger = this.game.combat.nearestEnemy(this.x, this.y - 16, DANGER_RADIUS);
    if (danger && this.grounded && Math.abs(rook.x - this.x) < 160) {
      this.body.setVelocityX(0);
      this.face(danger.x - this.x);
      return this.loop('miri/scared');
    }
    const moving = Math.abs(dx) > 14;
    this.body.setVelocityX(moving ? Math.sign(dx) * RUN_SPEED : 0);
    if (moving) this.face(dx);
    else this.face(rook.x - this.x);
    const blocked = this.body.blocked.left || this.body.blocked.right;
    const gapAhead = moving && this.grounded && !this.game.isFirmGround(this.x + Math.sign(dx) * 18, this.y);
    if (this.grounded && ((moving && blocked) || gapAhead)) this.body.setVelocityY(-JUMP_SPEED);
    if (!this.grounded) return this.loop(this.body.velocity.y < 0 ? 'miri/jump' : 'miri/fall');
    this.loop(Math.abs(this.body.velocity.x) > 12 ? 'miri/run' : 'miri/idle');
  }

  /** Salto en arco que nunca falla: evita que quede atrapada. */
  leapTo(x: number, y: number, ms = 420): Promise<void> {
    this.leaping = true;
    this.stuck = 0;
    this.body.setEnable(false);
    this.face(x - this.x);
    this.loop('miri/jump');
    const from = { x: this.x, y: this.y };
    const height = 46 + Math.max(0, from.y - y) * 0.4;
    return new Promise((resolve) => {
      this.scene.tweens.addCounter({
        from: 0,
        to: 1,
        duration: ms,
        onUpdate: (tween) => {
          const k = tween.getValue() ?? 1;
          this.setPosition(from.x + (x - from.x) * k, from.y + (y - from.y) * k - Math.sin(k * Math.PI) * height);
          if (k > 0.5) this.loop('miri/fall');
        },
        onComplete: () => {
          this.body.setEnable(true);
          this.body.reset(x, y);
          this.leaping = false;
          resolve();
        },
      });
    });
  }

  /** Camina hasta un punto durante una cinemática. */
  async runTo(x: number): Promise<void> {
    this.mode = 'stay';
    this.face(x - this.x);
    const ms = (Math.abs(x - this.x) / RUN_SPEED) * 1000;
    this.recover = 0;
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({ targets: this, x, duration: ms, onUpdate: () => this.loop('miri/run'), onComplete: () => resolve() });
    });
    this.body.reset(x, this.y);
  }

  hurt(): void {
    if (this.recover > 0 || this.leaping) return;
    this.hits++;
    this.recover = 1400;
    this.body.setVelocityX(0);
    this.flash();
  }
}
