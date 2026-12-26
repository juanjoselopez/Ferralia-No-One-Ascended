/** Viajar colgado de un cable: basta con pasar la mano cerca. Se suelta saltando, y siempre va hacia abajo. */
import { audio } from '../audio/engine';
import { CABLE } from '../config/voltage';
import { TILE } from '../config/display';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import type { Player } from './player';

interface Line {
  /** De la punta alta a la baja. */
  x: number;
  y: number;
  dx: number;
  dy: number;
  long: number;
}

export class CableRide {
  private readonly lines: Line[];
  private line?: Line | undefined;
  /** Por dónde va, en px desde la punta alta. */
  private at = 0;
  private speed = 0;
  private rest = 0;

  constructor(private readonly game: GameScene, private readonly rook: Player) {
    this.lines = (game.room.def.cables ?? []).map(([x1, y1, x2, y2]) => {
      const [from, to] = y1 <= y2 ? [[x1, y1], [x2, y2]] : [[x2, y2], [x1, y1]];
      const [x, y] = [(from?.[0] ?? 0) * TILE, (from?.[1] ?? 0) * TILE];
      const [dx, dy] = [(to?.[0] ?? 0) * TILE - x, (to?.[1] ?? 0) * TILE - y];
      const long = Math.hypot(dx, dy) || 1;
      return { x, y, dx: dx / long, dy: dy / long, long };
    });
  }

  get active(): boolean {
    return this.line !== undefined;
  }

  countDown(dt: number): void {
    this.rest -= dt;
  }

  /** Suelta la mano sin más. */
  drop(): void {
    if (!this.line) return;
    this.line = undefined;
    this.rest = CABLE.againMs;
    this.rook.body.setAllowGravity(true);
  }

  /** Devuelve true mientras va colgado. */
  tick(dt: number): boolean {
    if (!this.line) this.grab();
    const { line, rook } = this;
    if (!line) return false;
    if (input.pressed('jump') || input.pressed('down')) {
      const hop = !input.pressed('down');
      const { x } = rook.body.velocity;
      this.drop();
      if (hop) rook.leap(CABLE.hop);
      rook.body.setVelocityX(x);
      if (hop) audio.sfx('jump');
      return false;
    }
    this.speed = Math.min(CABLE.maxSpeed, this.speed + CABLE.accel * (0.35 + line.dy * 2) * (dt / 1000));
    this.at += (this.speed * dt) / 1000;
    if (this.at >= line.long) {
      this.drop();
      rook.body.setVelocity(line.dx * this.speed, line.dy * this.speed * 0.4);
      return false;
    }
    rook.face(line.dx);
    // Se corrige hacia el cable en vez de saltar a él: la cámara no da tirones.
    const [x, y] = [line.x + line.dx * this.at, line.y + line.dy * this.at + CABLE.handPx];
    rook.body.setAllowGravity(false).setGravityY(0).setVelocity(line.dx * this.speed + (x - rook.x) * 9, line.dy * this.speed + (y - rook.y) * 14);
    if (rook.body.blocked.left || rook.body.blocked.right || rook.body.blocked.down) {
      if (this.at > CABLE.gripPx * 3) this.drop();
    }
    if (Math.random() < dt / 160) this.game.fx.spark(x, y - CABLE.handPx);
    return this.active;
  }

  private grab(): void {
    const { rook } = this;
    if (this.rest > 0 || rook.grounded || rook.body.velocity.y < -240 || input.down('down')) return;
    const [hx, hy] = [rook.x, rook.y - CABLE.handPx];
    for (const line of this.lines) {
      const at = (hx - line.x) * line.dx + (hy - line.y) * line.dy;
      const off = Math.abs((hx - line.x) * line.dy - (hy - line.y) * line.dx);
      if (at < 0 || at > line.long - TILE || off > CABLE.gripPx) continue;
      this.line = line;
      this.at = at;
      this.speed = Math.max(CABLE.minSpeed, rook.body.velocity.x * Math.sign(line.dx) * 0.8);
      rook.airDashUsed = rook.airJumpUsed = false;
      audio.sfx('grip');
      audio.sfx('zip');
      return;
    }
  }
}
