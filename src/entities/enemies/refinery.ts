/** Enemigos de la Refinería Pozo Negro que no nacen encendidos: el Alquitrán y el Farolero. Los demás están en fiery.ts. */
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { overlaps } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { flame } from '../../systems/furnace';
import { around } from '../../systems/hazards';
import { Enemy, type Hit, type HitResult } from '../enemy';

// ---------------------------------------------------------- Alquitrán

const TAR = { nearPx: 150, riseMs: 620, speed: 34, spitMs: 2300, warnMs: 560, snareMs: 950 } as const;
/** Encendido: corre, se lanza y lo que escupe deja llamas. */
const ABLAZE = { speed: 118, spitMs: 1100, flameMs: 1500, lastFlames: 3 } as const;

/**
 * Un charco que se levanta. Lo que escupe no hiere, pero pega los pies. Helado, se quiebra de un golpe.
 * Una chispa lo enciende: se consume solo, pero mientras tanto es mucho más peligroso.
 */
export class Tar extends Enemy {
  override readonly flammable: boolean = true;
  override readonly conductive = true;
  override readonly volatile = true;
  private up = false;
  private clock = 900;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'tar/hide/0', { w: 26, h: 28, feet: 44 }, 11);
    this.touchDamage = 0;
    this.loop('tar/hide');
  }

  protected act(dt: number): void {
    const { player } = this.game;
    this.clock -= dt;
    const dx = player.x - this.x;
    const ablaze = this.burning.on;
    this.element = ablaze ? 'fire' : undefined;
    if (ablaze) this.burning.start();
    if (!this.up) {
      if (!ablaze && Math.abs(dx) > TAR.nearPx || Math.abs(player.y - this.y) > 80) return;
      this.up = true;
      this.clock = TAR.riseMs;
      this.loop('tar/rise');
      audio.sfx('bubble');
      return;
    }
    if (this.anims.currentAnim?.key === 'tar/rise') {
      if (this.clock > 0) return;
      this.touchDamage = 1;
      this.clock = TAR.spitMs / 2;
    }
    if (this.anims.currentAnim?.key === 'tar/spit') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.spit();
      this.clock = ablaze ? ABLAZE.spitMs : TAR.spitMs;
    }
    this.face(dx);
    this.loop('tar/run');
    this.body.setVelocityX(this.canStep() ? this.facing * (ablaze ? ABLAZE.speed : TAR.speed) : 0);
    if (this.clock > 0) return;
    this.clock = TAR.warnMs;
    this.loop('tar/spit');
  }

  private spit(): void {
    const { game, facing } = this;
    const hot = this.burning.on;
    const sprite = game.add.sprite(this.x + facing * 14, this.y - 26, ATLAS, hot ? 'fx/flame/0' : 'fx/tarblob/0').setDepth(DEPTH.fx);
    let [vy, left] = [-150, 1500];
    const vx = facing * Math.min(170, Math.max(70, Math.abs(game.player.x - this.x)));
    audio.sfx('bubble');
    game.combat.hazards.list.push({ sprite, light: true, tick: (dt) => {
      vy += (420 * dt) / 1000;
      left -= dt;
      sprite.x += (vx * dt) / 1000;
      sprite.y += (vy * dt) / 1000;
      const { player } = game;
      if (player.vulnerable && overlaps(around(sprite.x, sprite.y, 7), player.hitbox())) {
        if (hot) player.hurt(1, sprite.x - vx, true, 'fire');
        else player.snare = Math.max(player.snare, TAR.snareMs);
        game.fx.puff(sprite.x, sprite.y, 1);
        return false;
      }
      if (!game.room.isSolid(sprite.x, sprite.y)) return left > 0;
      game.fx.puff(sprite.x, sprite.y, 0.8);
      if (hot) flame(game, sprite.x, game.room.floorBelow(sprite.x, sprite.y - 12), ABLAZE.flameMs);
      return false;
    } });
  }

  /** Si cae ardiendo, el charco sigue ardiendo un momento. */
  protected override die(): void {
    if (this.active && this.burning.on) for (let i = 0; i < ABLAZE.lastFlames; i++) flame(this.game, this.x + (i - 1) * 16, this.y, ABLAZE.flameMs);
    super.die();
  }

  override takeHit(hit: Hit): HitResult {
    // En el suelo es solo una mancha.
    if (!this.up) return 'ignored';
    return super.takeHit(hit);
  }
}

// ----------------------------------------------------------- Farolero

const LAMPER = { speed: 92, fleeMs: 5200, restMs: 1500, swoopMs: 900 } as const;

/** Le roba la luz a Eco y huye con ella en la bolsa: por eso se lo puede seguir. */
export class Lamper extends Enemy {
  private clock = 0;
  private holding = false;
  /** No suelta la luz por las buenas, y no se aleja demasiado de Rook. */
  greedy = false;
  private rest = 0;
  private readonly home: { x: number; y: number };
  private readonly light = { x: 0, y: 0, r: 86, on: false };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'lamper/idle/0', { w: 20, h: 26, feet: 40 }, 6);
    this.body.setAllowGravity(false);
    this.home = { x, y };
    game.gloom?.lights.push(this.light);
    this.once('destroy', () => this.drop());
  }

  private drop(): void {
    this.light.on = false;
    if (this.holding) this.game.lamp.covered = false;
    this.holding = false;
  }

  protected act(dt: number): void {
    this.clock += dt;
    this.rest -= dt;
    const { lamp, eco, player } = this.game;
    const sway = Math.sin(this.clock / 220) * 34;
    Object.assign(this.light, { x: this.x, y: this.y - 16 });
    if (this.holding) {
      this.loop('lamper/steal');
      if (this.greedy) return this.lead(sway);
      const away = this.x > player.x ? 1 : -1;
      const wall = this.body.blocked.left || this.body.blocked.right;
      this.face(away);
      this.body.setVelocity(wall ? -away * 120 : away * LAMPER.speed, (player.y - 58 - this.y) * 0.9 + sway);
      if (this.clock < LAMPER.fleeMs) return;
      this.drop();
      this.rest = LAMPER.restMs * 2;
      return;
    }
    this.loop('lamper/idle');
    // Antes del Foco vive de lámparas viejas: lleva una encendida, y es la única luz del lugar.
    this.light.on = !lamp.on;
    // Sin luz que robar, solo revolotea en su sitio.
    const wants = lamp.shining && eco && this.rest <= 0 && Math.hypot(eco.x - this.x, eco.y - this.y) < 250;
    const goal = wants ? { x: eco.x, y: eco.y + 12 } : { x: this.home.x, y: this.home.y };
    const far = Math.hypot(goal.x - this.x, goal.y - this.y) || 1;
    this.face(goal.x - this.x);
    this.body.setVelocity(((goal.x - this.x) / far) * Math.min(LAMPER.speed, far * 2), ((goal.y - this.y) / far) * Math.min(LAMPER.speed, far * 2) + sway * 0.5);
    if (!wants || far > 16) return;
    this.holding = this.light.on = true;
    lamp.covered = true;
    this.clock = 0;
    audio.sfx('lampOff');
    this.game.eco?.fret();
  }

  /** Va siempre un poco adelante, a la derecha: su bolsa muestra el camino. */
  private lead(sway: number): void {
    const { player } = this.game;
    const goal = player.x + 104;
    this.face(1);
    this.body.setVelocity(Math.max(-LAMPER.speed, Math.min(LAMPER.speed * 1.8, (goal - this.x) * 3)), (player.y - 66 - this.y) * 1.4 + sway * 0.5);
  }

  override shock(ms: number): void {
    this.drop();
    super.shock(ms);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.holding) {
      this.drop();
      this.rest = LAMPER.restMs * 2;
      audio.sfx('lampOn');
    }
    return super.takeHit(hit);
  }
}
