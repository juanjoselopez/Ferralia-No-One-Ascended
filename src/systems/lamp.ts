/**
 * El Foco de Eco: un cono de luz fría hacia donde mira Rook. Un solo lado a la vez.
 * Encendido, Eco no usa Chispa ni chips; en su lugar suelta un Destello y se queda un momento sin luz.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { BLINDSIDE, LAMP } from '../config/physics';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from './input';

/** Se conserva entre salas: nadie quiere volver a encenderlo en cada puerta. */
const carried = { on: false };
/** Cada cuánto se mira si hay un muro en el camino de la luz, en px. */
const STEP_PX = 14;
/** Radio del aro que muestra que la luz está haciendo efecto. */
const RING_PX = 19;

export class Lamp {
  /** Alguien le tapa el ojo a Eco. */
  covered = false;
  /** Cuánto falta para que vuelva la luz tras un Destello. */
  private out = 0;
  private tilt = 0;
  private side = 1;
  private edge = 0;
  private readonly rays: Phaser.GameObjects.Graphics;
  /** Lo que debe reaccionar a un Destello. */
  readonly onBurst: ((x: number, y: number) => void)[] = [];
  /** Dónde está haciendo efecto la luz en este cuadro, y cuánto lleva. */
  private readonly warmed: { x: number; y: number; k: number; tint: number }[] = [];

  constructor(private readonly game: GameScene) {
    this.rays = game.add.graphics().setDepth(DEPTH.front + 2);
    listen(game, 'prerender', () => this.draw());
  }

  get on(): boolean {
    return carried.on && state.can('lamp') && !state.ecoSleeps;
  }

  /** Da luz en este momento. */
  get shining(): boolean {
    return this.on && !this.covered && this.out <= 0;
  }

  /** Se apagó por el Destello y está por volver. */
  get flickering(): boolean {
    return this.on && !this.covered && this.out > 0 && this.out < LAMP.warnMs;
  }

  /** Eco está sin luz, por un Destello o porque se la taparon. */
  get blind(): boolean {
    return this.on && (this.covered || this.out > 0);
  }

  /** El siguiente golpe de llave pega doble. Se gasta al usarlo. */
  spendEdge(): number {
    if (this.edge <= 0 || !state.skill('blindside')) return 1;
    this.edge = 0;
    return BLINDSIDE.factor;
  }

  set(on: boolean): void {
    carried.on = on;
  }

  toggle(): void {
    if (!state.can('lamp') || state.ecoSleeps) return;
    carried.on = !carried.on;
    audio.sfx(carried.on ? 'lampOn' : 'lampOff');
  }

  /** De dónde sale la luz. */
  get source(): { x: number; y: number } {
    const { player, eco } = this.game;
    return { x: eco?.x ?? player.x, y: (eco?.y ?? player.y - 50) + 4 };
  }

  get angle(): number {
    return this.side > 0 ? this.tilt : Math.PI - this.tilt;
  }

  tick(dt: number): void {
    const { player } = this.game;
    if (!player.frozen) this.out -= dt;
    this.edge -= dt;
    const goal = player.frozen ? 0 : (Number(input.down('down')) - Number(input.down('up'))) * LAMP.tilt;
    const turn = Math.min(1, dt / LAMP.turnMs);
    this.tilt += (goal - this.tilt) * turn;
    this.side += (player.facing - this.side) * Math.min(1, turn * 1.6);
  }

  /** Aparta todo lo que vive en la oscuridad y deja a Eco sin luz. */
  burst(): void {
    if (!this.shining) return void audio.sfx('lampOff');
    const { game } = this;
    const { x, y } = this.source;
    this.out = LAMP.outMs;
    this.edge = BLINDSIDE.ms;
    audio.sfx('burst');
    game.fx.whiteout(140);
    game.gloom?.flash(x, y, LAMP.burstPx * 1.3, 620);
    // El círculo crece de radio, no de escala: así la línea sigue siendo fina.
    const ring = game.add.circle(x, y, 12).setStrokeStyle(2, 0xe8fbff).setDepth(DEPTH.light);
    game.tweens.add({ targets: ring, radius: LAMP.burstPx, alpha: 0, duration: 420, ease: 'Quad.out', onComplete: () => ring.destroy() });
    [...this.onBurst].forEach((react) => react(x, y));
  }

  /** El punto está dentro del cono y no hay un muro en medio. */
  aims(x: number, y: number): boolean {
    if (!this.shining) return false;
    const from = this.source;
    const [dx, dy] = [x - from.x, y - from.y];
    const far = Math.hypot(dx, dy);
    if (far > LAMP.reachPx) return false;
    if (far > 26) {
      const off = Math.abs(Math.atan2(Math.sin(Math.atan2(dy, dx) - this.angle), Math.cos(Math.atan2(dy, dx) - this.angle)));
      // De cerca el cono es angosto: se perdona un poco más.
      if (off > LAMP.spread + 14 / far) return false;
    }
    for (let d = STEP_PX; d < far - STEP_PX; d += STEP_PX) if (this.game.room.isSolid(from.x + (dx * d) / far, from.y + (dy * d) / far)) return false;
    return true;
  }

  /** Lo llama quien reacciona a la luz: se dibuja un aro que se completa. Sin aro, alumbrar ahí no hace nada. */
  warm(x: number, y: number, k: number, tint = 0xe8fbff): void {
    if (k > 0.04) this.warmed.push({ x, y, k: Math.min(1, k), tint });
  }

  private drawWarmed(): void {
    const { rays } = this;
    for (const { x, y, k, tint } of this.warmed) {
      rays.lineStyle(3, 0x0d0a18, 0.55).strokeCircle(x, y, RING_PX).lineStyle(2, tint, 0.95).beginPath();
      rays.arc(x, y, RING_PX, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k).strokePath();
      rays.lineStyle(1, tint, 0.5 * k).strokeCircle(x, y, RING_PX + 5 - 5 * k);
    }
    this.warmed.length = 0;
  }

  /** Haz tenue por encima de todo, para que también se note en salas claras. */
  private draw(): void {
    this.rays.clear();
    this.drawWarmed();
    if (!this.on || this.covered || !this.game.eco) return;
    if (!this.shining && !(this.flickering && Math.floor(this.out / 80) % 3 === 0)) return;
    const { x, y } = this.source;
    const { angle, rays } = this;
    for (const [spread, alpha] of [[1, 0.06], [0.66, 0.07], [0.3, 0.07]] as const) {
      const reach = LAMP.reachPx * (this.game.gloom ? 0.96 : 0.8);
      const [a, b] = [angle - LAMP.spread * spread, angle + LAMP.spread * spread];
      rays.fillStyle(0xd8f4ff, alpha).fillTriangle(x, y, x + Math.cos(a) * reach, y + Math.sin(a) * reach, x + Math.cos(b) * reach, y + Math.sin(b) * reach);
    }
  }
}
