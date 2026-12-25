/**
 * Dr. Fango. Tira frascos al suelo, y lo que cae se queda y se mezcla. En la segunda mitad abre las tres llaves:
 * la sala se inunda y se pelea sobre la espuma.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { LIQUID_TINT } from '../../config/liquids';
import type { Liquid } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { FoamStep } from '../../systems/mixture';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 158;
const WALK = { speed: 78, ms: 1000, keepPx: 130 } as const;
const THROW = { warnMs: 460, everyMs: 330 } as const;
const SIP = { ms: 1500, bonus: 1.6, everyTurns: 4, rushMs: 5200 } as const;
const HOP = { x: 190, y: -330 } as const;
const STOMP = { warnMs: 420 } as const;
/** Filas que sube el líquido y lo que tarda; dónde flotan los bloques de espuma y cuánto tarda en volver uno deshecho. */
const FLOOD = { high: 30, ms: 2600, floats: [9, 20, 31], floatPx: 46, backMs: 5200 } as const;
/** Qué tira, en orden. Las parejas que se mezclan caen seguidas. */
const ORDERS: readonly (readonly Liquid[])[] = [['green'], ['white', 'green', 'blue'], ['green', 'blue'], ['blue', 'green', 'green'], ['white', 'blue', 'green']];

interface Float {
  x: number;
  step?: FoamStep | undefined;
  back: number;
}

export class Fango extends Boss {
  readonly title = 'boss.fango';
  readonly marks = [0.5];
  onHalf?: () => void;
  private half = false;
  private turn = 0;
  private quick = 0;
  private sipping = false;
  /** Fila de la superficie, en px sobre el suelo. */
  private level = 0;
  private readonly floats: Float[] = FLOOD.floats.map((column) => ({ x: column * TILE, back: 0 }));
  private readonly water: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, private readonly floor: number) {
    super(game, x, floor, 'fango/idle/0', { w: 30, h: 46, feet: 68 }, HP);
    this.element = 'poison';
    this.water = game.add.graphics().setDepth(DEPTH.front - 1);
    this.once('destroy', () => {
      this.water.destroy();
      this.floats.forEach(({ step }) => step?.destroy());
    });
    this.loop('fango/idle');
  }

  begin(): void {
    this.stroll();
  }

  override tick(dt: number): void {
    this.quick -= dt;
    this.drawFlood();
    if (this.half && !this.game.player.frozen && this.hp > 0) this.tickFlood(dt);
    super.tick(dt * (this.quick > 0 ? 1.25 : 1));
  }

  // ------------------------------------------------------------ turnos

  private stroll(): void {
    this.sipping = false;
    this.touchDamage = 1;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const wish = Math.abs(dx) < WALK.keepPx * 0.55 ? -this.facing : Math.abs(dx) > WALK.keepPx ? this.facing : 0;
      const edge = wish > 0 ? this.x > 37 * TILE : this.x < 3 * TILE;
      this.body.setVelocityX(edge || this.half ? 0 : wish * WALK.speed);
      this.loop(Math.abs(this.body.velocity.x) > 5 ? 'fango/run' : 'fango/idle');
      if (this.time > 0) return;
      const turn = this.turn++;
      if (turn % SIP.everyTurns === SIP.everyTurns - 1) return this.sip();
      if (Math.abs(dx) < 70 || (this.half && turn % 2)) return this.hop();
      this.hurl([...(ORDERS[turn % ORDERS.length] ?? ['green'])]);
    }, this.half ? WALK.ms * 0.6 : WALK.ms, 'fango/run');
  }

  private hurl(left: Liquid[]): void {
    audio.sfx('warn');
    this.body.setVelocityX(0);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.toss(left);
    }, THROW.warnMs, 'fango/wind');
  }

  private toss(left: Liquid[]): void {
    const liquid = left.shift();
    if (!liquid) return this.stroll();
    const { game } = this;
    const { player } = game;
    this.face(player.x - this.x);
    // El blanco cae corto y no busca a Rook: es un escalón. Los otros dos, adonde va a estar.
    const lead = liquid === 'white' ? (Math.random() - 0.5) * 120 : player.body.velocity.x * 0.35;
    const tx = Math.max(2 * TILE, Math.min(38 * TILE, player.x + lead));
    game.combat.hazards.flask(liquid, this.x + this.facing * 12, this.y - 46, tx, this.half ? player.y - 6 : this.floor - 6, 0.72);
    audio.sfx('grip');
    this.anims.play('fango/throw');
    if (this.half && liquid === 'green') game.time.delayedCall(720, () => this.active && this.melt(tx));
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.toss(left);
    }, THROW.everyMs, 'fango/throw');
  }

  /** Salta: de un bloque a otro si la sala está inundada, o encima de Rook. */
  private hop(): void {
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      const { player } = this.game;
      const spots = this.floats.filter(({ step, x }) => step && Math.abs(x - this.x) > 60);
      const goal = this.half ? (spots[Math.floor(Math.random() * spots.length)]?.x ?? player.x) : player.x;
      const flight = (2 * -HOP.y) / this.game.physics.world.gravity.y;
      this.face(goal - this.x);
      this.body.setVelocity(Math.max(-HOP.x * 1.6, Math.min(HOP.x * 1.6, (goal - this.x) / flight)), HOP.y);
      audio.sfx('jump');
      this.perform(() => {
        this.loop(this.body.velocity.y < 0 ? 'fango/jump' : 'fango/fall');
        if (this.time > 1500 || !this.landed) return;
        this.body.setVelocityX(0);
        audio.sfx('quake');
        this.game.fx.shake(5, 180);
        if (!this.half) for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 20, this.y, side);
        this.stroll();
      }, 1700, 'fango/jump');
    }, STOMP.warnMs, 'fango/wind');
  }

  /** Prueba su propia muestra. No le duele nada, y por eso baja la guardia. */
  private sip(): void {
    this.sipping = true;
    this.touchDamage = 0;
    audio.sfx('bubble');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.quick = SIP.rushMs;
      this.stroll();
    }, SIP.ms, 'fango/sip');
  }

  // -------------------------------------------------------- inundación

  /** Con el agua alta se para sobre la espuma: su cuerpo no choca con ella, así que se la busca aquí. */
  private get landed(): boolean {
    return this.grounded || (this.half && this.y >= this.perch - 2 && this.body.velocity.y >= 0);
  }

  private get perch(): number {
    return this.floor - FLOOD.floatPx + 6;
  }

  private tickFlood(dt: number): void {
    this.level = Math.min(FLOOD.high, this.level + (FLOOD.high * dt) / FLOOD.ms);
    const { player } = this.game;
    if (player.y > this.floor - this.level + 8 && player.grounded) this.game.spills.touch();
    for (const float of this.floats) {
      if (float.step) {
        float.step.tick(0);
        continue;
      }
      float.back -= dt;
      if (float.back <= 0) float.step = new FoamStep(this.game, float.x, this.floor - FLOOD.floatPx, Infinity, 0.9);
    }
    // Él también flota: no baja de la altura de la espuma.
    if (this.level >= FLOOD.high && this.y > this.perch) {
      this.setY(this.perch);
      this.body.setVelocityY(Math.min(0, this.body.velocity.y));
      this.body.setAllowGravity(false);
    } else this.body.setAllowGravity(true);
  }

  /** El ácido deshace la espuma que toca. Al rato vuelve a juntarse. */
  private melt(x: number): void {
    const float = this.floats.find((item) => item.step && Math.abs(item.x - x) < 54);
    if (!float) return;
    float.step?.destroy();
    float.step = undefined;
    float.back = FLOOD.backMs;
    audio.sfx('freeze');
  }

  private drawFlood(): void {
    const { water, level, floor, game } = this;
    water.clear();
    if (level <= 0) return;
    const { body, top } = LIQUID_TINT.green;
    const y = floor - level;
    water.fillStyle(body, 0.72).fillRect(TILE, y, 38 * TILE, level);
    for (let px = 0; px < 38 * TILE; px += 4) water.fillStyle(top, 1).fillRect(TILE + px, y + Math.round(Math.sin(px / 13 + game.time.now / 360) * 1.6) - 1, 4, 3);
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage, 12) * (this.sipping ? SIP.bonus : 1) });
    if (this.hp > 0 && this.vigor <= 0.5 && !this.half) {
      this.perform(() => this.body.setVelocityX(0), Infinity, 'fango/lever');
      this.onHalf?.();
    }
    return result;
  }

  /** Abre las tres llaves. */
  resume(): void {
    this.half = true;
    this.game.spills.clear();
    audio.sfx('splash');
    this.game.fx.shake(5, 700);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.stroll();
    }, 1100, 'fango/lever');
  }
}
