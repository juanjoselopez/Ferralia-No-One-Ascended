/** Lo que espera quieto en Verdín hasta que alguien se acerca: Maleza, Asépticos y Reactivos. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { overlaps } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { panned } from '../../systems/hearing';
import { Enemy, type Hit, type HitResult } from '../enemy';

// ------------------------------------------------------------- Maleza

const VINE = { reachPx: 34, warnMs: 330, grabMs: 760, restMs: 1500, snareMs: 760, burn: 3 } as const;

/** Parece una flor cerrada hasta que alguien pasa cerca. El fuego la seca de una vez. */
export class Vine extends Enemy {
  override readonly flammable = true;
  override readonly conductive = false;
  override readonly acidproof = true;
  private mode: 'idle' | 'warn' | 'grab' = 'idle';
  private clock = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'vine/idle/0', { w: 20, h: 40, feet: 58 }, 11);
    this.body.setImmovable(true);
    this.touchDamage = 0;
    this.loop('vine/idle');
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.body.setVelocityX(0);
    const { player } = this.game;
    const close = Math.abs(player.x - this.x) < VINE.reachPx && player.y - this.y < 12 && this.y - player.y < 56;
    if (this.mode === 'idle') {
      if (this.clock > 0 || !close) return;
      this.mode = 'warn';
      this.clock = VINE.warnMs;
      audio.sfx('creak', panned(this.game, this.x, this.y));
      return this.loop('vine/warn');
    }
    if (this.clock > 0) return;
    if (this.mode === 'warn') {
      this.mode = 'grab';
      this.clock = VINE.grabMs;
      this.loop('vine/grab');
      if (close && this.game.combat.hazards.strike(around(this.x, this.y - 26, VINE.reachPx), this.x)) player.snare = VINE.snareMs;
      return;
    }
    this.mode = 'idle';
    this.clock = VINE.restMs;
    this.loop('vine/idle');
  }

  override takeHit(hit: Hit): HitResult {
    return super.takeHit(hit.fire ? { ...hit, damage: hit.damage * VINE.burn } : hit);
  }

  /** Tiene raíces: ni el Viento ni el Garfio la mueven. */
  override blow(): void {
    this.flash(90);
  }

  override drag(): void {
    this.flash(90);
  }
}

// ---------------------------------------------------------- Aséptico

const ASEPTIC = { sway: 10, seePx: 250, warnMs: 620, beamMs: 300, restMs: 1500, drift: 40, grudgeMs: 6000, foeDamage: 7 } as const;

/** Limpiador Hacedor. Solo ve suciedad: quien no lleva ácido encima, para él no está. Su rayo duele y limpia. */
export class Aseptic extends Enemy {
  override readonly acidproof = true;
  private mode: 'drift' | 'warn' | 'beam' = 'drift';
  private clock = 0;
  /** Lo golpearon: por un rato, Rook cuenta como sucio. */
  private grudge = 0;
  private aim = { x: 0, y: 0 };
  private prey?: Enemy | undefined;
  private readonly home: { x: number; y: number };
  private readonly ray: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'aseptic/idle/0', { w: 28, h: 26, feet: 36 }, 13);
    this.body.setAllowGravity(false);
    this.touchDamage = 0;
    this.home = { x, y };
    this.ray = game.add.graphics().setDepth(DEPTH.fx);
    this.once('destroy', () => this.ray.destroy());
    this.loop('aseptic/idle');
  }

  /** Rook, si está sucio; si no, lo más mugriento que haya cerca. */
  private quarry(): { x: number; y: number } | undefined {
    const { player, ailments, combat } = this.game;
    const near = (x: number, y: number) => Math.hypot(x - this.x, y - this.y) < ASEPTIC.seePx;
    this.prey = undefined;
    if ((ailments.tainted || this.grudge > 0) && near(player.x, player.y - 20)) return { x: player.x, y: player.y - 20 };
    this.prey = combat.enemies.find((enemy) => enemy.active && (enemy.venom.on || enemy.kind === 'vial' || enemy.kind === 'vine') && near(enemy.x, enemy.y));
    return this.prey?.middle;
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.grudge -= dt;
    const { time } = this.game;
    if (this.mode === 'drift') {
      const target = this.clock <= 0 ? this.quarry() : undefined;
      const [gx, gy] = [this.home.x + Math.sin(time.now / 2600 + this.home.x) * ASEPTIC.drift, this.home.y + Math.sin(time.now / 700) * ASEPTIC.sway];
      this.body.setVelocity((gx - this.x) * 1.3, (gy - this.y) * 2);
      this.face(this.body.velocity.x);
      if (!target) return;
      this.mode = 'warn';
      this.clock = ASEPTIC.warnMs;
      this.face(target.x - this.x);
      this.loop('aseptic/warn');
      audio.sfx('ping', panned(this.game, this.x, this.y));
      return;
    }
    this.body.setVelocity(0, 0);
    const [ox, oy] = [this.x + this.facing * 8, this.y - 15];
    if (this.mode === 'warn') {
      const now = this.prey?.active ? this.prey.middle : this.prey ? this.aim : { x: this.game.player.x, y: this.game.player.y - 20 };
      // Al final deja de seguir: ahí se esquiva.
      if (this.clock > ASEPTIC.warnMs * 0.35) this.aim = { ...now };
      this.ray.clear().lineStyle(1, 0xf0b84a, 0.7).lineBetween(ox, oy, this.aim.x, this.aim.y);
      if (this.clock > 0) return;
      this.mode = 'beam';
      this.clock = ASEPTIC.beamMs;
      this.loop('aseptic/beam');
      audio.sfx('flare', panned(this.game, this.x, this.y));
      return this.fire(ox, oy);
    }
    this.ray.setAlpha(Math.max(0, this.clock / ASEPTIC.beamMs));
    if (this.clock > 0) return;
    this.ray.clear().setAlpha(1);
    this.mode = 'drift';
    this.clock = ASEPTIC.restMs;
    this.loop('aseptic/idle');
  }

  /** El rayo sigue de largo hasta una pared. Lo que toca, lo limpia. */
  private fire(ox: number, oy: number): void {
    const { room, combat, ailments, fx, player } = this.game;
    const far = Math.max(1, Math.hypot(this.aim.x - ox, this.aim.y - oy));
    const [ux, uy] = [(this.aim.x - ox) / far, (this.aim.y - oy) / far];
    let [x, y] = [ox, oy];
    let struck = false;
    for (let d = 0; d < 420 && !room.isSolid(x, y); d += 9) {
      [x, y] = [ox + ux * d, oy + uy * d];
      const box = around(x, y, 6);
      if (!struck && overlaps(box, player.hitbox())) {
        struck = combat.hazards.strike(box, this.x);
        if (struck) ailments.heal();
        // Con la Guardia, el rayo vuelve entero.
        if (player.parried === this.game.time.now) return combat.shots.reflect(x, y, -ux * 300, -uy * 300), void this.draw(ox, oy, x, y);
      }
      for (const enemy of [...combat.enemies]) if (enemy === this.prey && enemy.active && overlaps(box, enemy.hitbox())) {
        this.prey = undefined;
        enemy.takeHit({ damage: ASEPTIC.foeDamage, x: this.x, y: this.y, kind: 'melee' });
      }
    }
    fx.spark(x, y);
    this.draw(ox, oy, x, y);
  }

  private draw(ox: number, oy: number, x: number, y: number): void {
    this.ray.clear().setAlpha(1).lineStyle(7, 0x9af0e4, 0.6).lineBetween(ox, oy, x, y).lineStyle(3, 0xffffff, 1).lineBetween(ox, oy, x, y);
  }

  override takeHit(hit: Hit): HitResult {
    this.grudge = ASEPTIC.grudgeMs;
    return super.takeHit(hit);
  }
}

// ---------------------------------------------------------- Reactivo

const REAGENT = { hopMs: 1150, hop: 96, up: -210, phaseMs: 2100, blinkMs: 420 } as const;

/** Late entre dos estados. Rayado, solo cede a golpes; con círculos, solo a disparos. Lo equivocado lo divide. */
export class Reagent extends Enemy {
  override readonly acidproof = true;
  private clock: number = REAGENT.hopMs;
  private phase: number;
  private readonly skin: string;

  constructor(game: GameScene, x: number, y: number, private readonly small = false) {
    super(game, x, y, small ? 'reagent-s/gold/0' : 'reagent/gold/0', small ? { w: 20, h: 16, feet: 27 } : { w: 30, h: 24, feet: 37 }, small ? 5 : 15);
    this.skin = small ? 'reagent-s' : 'reagent';
    this.phase = (Math.floor(x / TILE) % 2) * (REAGENT.phaseMs + REAGENT.blinkMs);
  }

  /** `calm` es el parpadeo entre un estado y otro. */
  private get state3(): 'gold' | 'sky' | 'calm' {
    const turn = REAGENT.phaseMs + REAGENT.blinkMs;
    const now = this.phase % (turn * 2);
    if (now % turn > REAGENT.phaseMs) return 'calm';
    return now < turn ? 'gold' : 'sky';
  }

  override tick(dt: number): void {
    this.phase += dt;
    if (this.active) this.loop(`${this.skin}/${this.state3}`);
    super.tick(dt);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (!this.grounded) return;
    this.body.setVelocityX(0);
    if (this.clock > 0) return;
    this.clock = REAGENT.hopMs * (this.small ? 0.75 : 1);
    this.face(this.game.player.x - this.x);
    if (!this.canStep() && !this.small) this.face(-this.facing);
    this.body.setVelocity(this.facing * REAGENT.hop, REAGENT.up);
  }

  override takeHit(hit: Hit): HitResult {
    const now = this.state3;
    const right = now === 'calm' || hit.blast || (now === 'gold' ? hit.kind !== 'shot' : hit.kind === 'shot');
    if (right) return super.takeHit(hit);
    audio.sfx('bubble', panned(this.game, this.x, this.y));
    if (!this.small) this.split();
    return 'blocked';
  }

  private split(): void {
    const { game, x, y } = this;
    game.fx.puff(x, y - 12, 1.4);
    for (const side of [-1, 1] as const) {
      const half = game.adopt(new Reagent(game, x + side * 10, y - 6, true));
      half.element = this.element;
      half.body.setVelocity(side * 120, -200);
    }
    game.combat.retire(this);
    this.destroy();
  }
}
