/** Garfio: arriba + Impulso. Se columpia de argollas y ramas, acerca a los livianos y acerca a Rook a los pesados. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { HOOK, ROOK } from '../config/physics';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Enemy } from './enemy';
import type { Player } from './player';

/** Algo que se puede enganchar: un punto fijo o un objeto que reacciona al tirón. */
export interface Anchor {
  x: number;
  y: number;
  /** Si existe, el Garfio tira de él en vez de colgar a Rook. */
  pull?(): void;
}

/** Altura de la mano sobre los pies. */
const HAND_PX = 30;
/** Cada cuánto se revisa si hay un muro en medio. */
const SIGHT_PX = 10;
/** Cuánto pesa la dirección pulsada al elegir argolla. */
const AIM_BONUS_PX = 90;

type Mode = 'idle' | 'swing' | 'zip' | 'miss';

export class Hook {
  /** Conserva el envión tras soltarse, hasta tocar suelo. */
  flung = false;
  private mode: Mode = 'idle';
  private anchor: { x: number; y: number } = { x: 0, y: 0 };
  private length = 0;
  private goal = 0;
  private left = 0;
  private rest = 0;
  private readonly rope: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene, private readonly rook: Player) {
    this.rope = game.add.graphics().setDepth(DEPTH.player - 1);
    listen(game, 'postupdate', () => this.draw());
  }

  get swinging(): boolean {
    return this.mode === 'swing';
  }

  get active(): boolean {
    return this.mode === 'swing' || this.mode === 'zip';
  }

  countDown(dt: number): void {
    this.rest -= dt;
    if (this.mode === 'miss' && (this.left -= dt) <= 0) this.mode = 'idle';
    if (this.rook.grounded && this.mode !== 'swing') this.flung = false;
  }

  /** Suelta la soga sin envión: golpes, cinemáticas y podadoras. */
  cut(): void {
    if (this.mode === 'idle') return;
    this.mode = 'idle';
    this.rest = HOOK.restMs;
    this.rook.body.setAllowGravity(true);
  }

  /** Lanza el Garfio. Devuelve true si la orden era suya, aunque no alcance nada. */
  begin(): boolean {
    const { rook, game } = this;
    if (!state.can('hook') || !input.down('up') || this.rest > 0 || this.active) return false;
    this.rest = HOOK.restMs;
    const ring = this.nearestAnchor();
    if (ring?.pull) {
      this.reach(ring);
      ring.pull();
      return true;
    }
    if (ring) {
      this.anchor = { x: ring.x, y: ring.y };
      this.length = this.distance();
      // Desde el suelo se recoge un poco más de soga, para despegar.
      this.goal = Math.min(HOOK.maxPx, Math.max(HOOK.minPx, this.length * (rook.grounded ? 0.72 : 0.9)));
      this.mode = 'swing';
      rook.airDashUsed = rook.airJumpUsed = false;
      rook.body.setAllowGravity(true).setGravityY(0);
      if (rook.grounded) rook.body.setVelocityY(-150);
      audio.sfx('grip');
      game.fx.spark(ring.x, ring.y);
      return true;
    }
    const foe = this.nearestFoe();
    if (foe) this.catch(foe);
    else this.reach({ x: rook.x + rook.facing * 70, y: rook.y - HAND_PX - 90 });
    return true;
  }

  /** Columpio o tirón en curso. Devuelve true mientras manda sobre el movimiento. */
  tick(dt: number): boolean {
    if (this.mode === 'zip') return this.zip(dt);
    if (this.mode !== 'swing') return false;
    const { rook } = this;
    const { velocity } = rook.body;
    if (!input.down('dash') || input.pressed('jump')) {
      this.release(input.pressed('jump'));
      return true;
    }
    this.length = Math.max(this.goal, this.length - (HOOK.reelSpeed * dt) / 1000);
    const wish = Number(input.down('right')) - Number(input.down('left'));
    rook.face(wish);
    const [rx, ry] = [rook.x - this.anchor.x, rook.y - HAND_PX - this.anchor.y];
    const far = Math.hypot(rx, ry) || 1;
    const [nx, ny] = [rx / far, ry / far];
    // Solo se empuja mientras Rook cuelga por debajo: arriba, la soga no sostiene.
    if (wish && ny > 0.25) {
      velocity.x += wish * ny * HOOK.pump * (dt / 1000);
      velocity.y -= wish * nx * HOOK.pump * (dt / 1000);
    }
    const stretch = far - this.length;
    if (stretch > 0) {
      const outward = velocity.x * nx + velocity.y * ny;
      const correction = -stretch * HOOK.stiffness;
      if (outward > correction) {
        velocity.x += (correction - outward) * nx;
        velocity.y += (correction - outward) * ny;
      }
    }
    const speed = Math.hypot(velocity.x, velocity.y);
    if (speed > HOOK.maxSpeed) rook.body.setVelocity((velocity.x / speed) * HOOK.maxSpeed, (velocity.y / speed) * HOOK.maxSpeed);
    return true;
  }

  private release(jumped: boolean): void {
    const { rook } = this;
    const { velocity } = rook.body;
    this.mode = 'idle';
    this.rest = HOOK.restMs;
    this.flung = true;
    const up = jumped ? Math.min(velocity.y * HOOK.flingFactor, -ROOK.jumpSpeed * 0.86) : Math.min(velocity.y * HOOK.flingFactor, velocity.y < 60 ? HOOK.flingUp : velocity.y);
    rook.leap(-up);
    rook.body.setVelocityX(velocity.x * HOOK.flingFactor);
    audio.sfx('jump');
  }

  private distance(): number {
    return Math.hypot(this.rook.x - this.anchor.x, this.rook.y - HAND_PX - this.anchor.y);
  }

  private clear(x: number, y: number): boolean {
    const { rook, game: { room } } = this;
    const [dx, dy] = [x - rook.x, y - (rook.y - HAND_PX)];
    const far = Math.hypot(dx, dy);
    for (let s = SIGHT_PX; s < far - TILE; s += SIGHT_PX) if (room.isSolid(rook.x + (dx * s) / far, rook.y - HAND_PX + (dy * s) / far)) return false;
    return true;
  }

  private nearestAnchor(): Anchor | undefined {
    const { rook } = this;
    const wish = Number(input.down('right')) - Number(input.down('left')) || rook.facing * 0.4;
    const score = ({ x, y }: Anchor) => Math.hypot(x - rook.x, y - rook.y + HAND_PX) - Math.sign(x - rook.x) * wish * AIM_BONUS_PX;
    return this.game.anchors
      .filter(({ x, y }) => y < rook.y - HAND_PX - 6 && Math.hypot(x - rook.x, y - rook.y + HAND_PX) < HOOK.rangePx && this.clear(x, y))
      .sort((a, b) => score(a) - score(b))[0];
  }

  private nearestFoe(): Enemy | undefined {
    const { rook } = this;
    return this.game.combat.enemies.find((enemy) => {
      const ahead = (enemy.x - rook.x) * rook.facing;
      return enemy.active && !enemy.scripted && ahead > 0 && ahead < HOOK.foePx && Math.abs(enemy.y - rook.y) < 90 && this.clear(enemy.x, enemy.body.center.y);
    });
  }

  private catch(foe: Enemy): void {
    const { rook } = this;
    audio.sfx('grip');
    this.game.fx.spark(foe.x, foe.body.center.y);
    if (foe.body.width * foe.body.height <= HOOK.lightArea) {
      this.reach({ x: foe.x, y: foe.body.center.y });
      foe.drag(rook.x + rook.facing * 26, HOOK.pullSpeed);
      return;
    }
    this.anchor = { x: foe.x, y: foe.body.center.y };
    this.mode = 'zip';
    this.left = HOOK.pullMs;
    foe.drag(foe.x, 0);
  }

  private zip(dt: number): boolean {
    const { rook, anchor } = this;
    this.left -= dt;
    const [dx, dy] = [anchor.x - rook.x, anchor.y - rook.y + 20];
    const far = Math.hypot(dx, dy) || 1;
    if (this.left <= 0 || far < 30) {
      this.cut();
      rook.body.setVelocity(Math.sign(dx) * 80, -120);
      return false;
    }
    rook.body.setAllowGravity(false).setVelocity((dx / far) * HOOK.pullSpeed, (dy / far) * HOOK.pullSpeed);
    return true;
  }

  /** La soga sale, no encuentra dónde y vuelve. */
  private reach(to: { x: number; y: number }): void {
    this.anchor = { x: to.x, y: to.y };
    this.mode = 'miss';
    this.left = HOOK.missMs;
    audio.sfx('slash');
  }

  private draw(): void {
    this.rope.clear();
    if (this.mode === 'idle') return;
    const { rook, anchor } = this;
    const [x, y] = [Math.round(rook.x + rook.facing * 4), Math.round(rook.y - HAND_PX)];
    this.rope.lineStyle(3, 0x1a1228).lineBetween(x, y, anchor.x, anchor.y).lineStyle(1, 0xf2d7b0).lineBetween(x, y, anchor.x, anchor.y);
    this.rope.fillStyle(0x1a1228).fillCircle(anchor.x, anchor.y, 4).fillStyle(0xd8a03c).fillCircle(anchor.x, anchor.y, 2.5);
  }
}
