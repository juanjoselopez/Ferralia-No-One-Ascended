/** Lo que vive entre cristales y bocinas: Murciélago eco, Colgante y Oyente. */
import { audio } from '../../audio/engine';
import type { GameScene } from '../../scenes/game';
import { rockTint } from '../../story/quarry';
import { panned } from '../../systems/hearing';
import type { Ear, Sound } from '../../systems/noise';
import { Enemy, type Hit, type HitResult } from '../enemy';

// ---------------------------------------------------- Murciélago eco

const BAT = { hoverMs: 2300, swoopMs: 900, speed: 150, sway: 16, replyMs: 260, reply: 230, dizzyMs: 1100, warnMs: 420 } as const;

/** Devuelve cualquier disparo. Justo después de devolverlo queda mareado. */
export class EchoBat extends Enemy implements Ear {
  private clock: number = BAT.hoverMs;
  private mode: 'hover' | 'warn' | 'swoop' | 'dizzy' = 'hover';
  private readonly home: { x: number; y: number };
  private aim = { x: 0, y: 0 };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'echobat/idle/0', { w: 22, h: 18, feet: 28 }, 7);
    this.body.setAllowGravity(false);
    this.home = { x, y };
    this.loop('echobat/idle');
    this.once('destroy', game.noise.add(this));
  }

  /** Un ruido cerca lo hace bajar antes. */
  hear({ x, y }: Sound): void {
    if (this.mode !== 'hover' || this.clock > BAT.hoverMs * 0.7) return;
    this.dive(x, y);
  }

  private dive(x: number, y: number): void {
    this.mode = 'warn';
    this.clock = BAT.warnMs;
    this.aim = { x, y: y - 14 };
    this.loop('echobat/screech');
    audio.sfx('squeak', panned(this.game, this.x, this.y));
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const { player } = this.game;
    if (this.mode === 'swoop') {
      if (this.clock > 0) return;
      return this.settle();
    }
    if (this.mode === 'warn' && this.clock <= 0) {
      const [dx, dy] = [this.aim.x - this.x, this.aim.y - this.y];
      const far = Math.max(1, Math.hypot(dx, dy));
      this.mode = 'swoop';
      this.clock = BAT.swoopMs;
      this.face(dx);
      this.body.setVelocity((dx / far) * BAT.speed * 1.35, (dy / far) * BAT.speed * 1.35);
      return;
    }
    if (this.mode === 'warn' || this.mode === 'dizzy') {
      this.body.setVelocity(0, this.mode === 'dizzy' ? 24 : 0);
      if (this.mode === 'dizzy' && this.clock <= 0) this.settle();
      return;
    }
    this.face(player.x - this.x);
    const rise = this.home.y + Math.sin(this.game.time.now / 420) * BAT.sway - this.y;
    this.body.setVelocity((this.home.x - this.x) * 1.4, rise * 2.4);
    if (this.clock <= 0 && Math.hypot(player.x - this.x, player.y - this.y) < 210) this.dive(player.x, player.y);
  }

  private settle(): void {
    this.mode = 'hover';
    this.clock = BAT.hoverMs;
    this.loop('echobat/idle');
  }

  override takeHit(hit: Hit): HitResult {
    if (hit.kind !== 'shot' || this.mode === 'dizzy') return super.takeHit(hit);
    const { game } = this;
    this.loop('echobat/screech');
    this.stunned = BAT.replyMs;
    this.body.setVelocity(0, 0);
    game.time.delayedCall(BAT.replyMs, () => {
      if (!this.active) return;
      const [dx, dy] = [game.player.x - this.x, game.player.y - 20 - this.y];
      const far = Math.max(1, Math.hypot(dx, dy));
      game.combat.hazards.spit(this.x, this.y - 8, (dx / far) * BAT.reply, (dy / far) * BAT.reply, true);
      audio.sfx('shoot', panned(game, this.x, this.y));
      this.mode = 'dizzy';
      this.clock = BAT.dizzyMs;
      this.loop('echobat/dizzy');
    });
    return 'blocked';
  }
}

// ----------------------------------------------------------- Colgante

const DANGLER = { warnMs: 460, speed: 54, stunMs: 800 } as const;

/** Parece una estalactita. Quien pasa callado por debajo no lo despierta. */
export class Dangler extends Enemy implements Ear {
  private mode: 'hang' | 'warn' | 'fall' | 'crawl' = 'hang';
  private clock = 0;
  private readonly root: number;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'dangler/hang/0', { w: 20, h: 30, feet: 42 }, 8);
    this.body.setAllowGravity(false);
    this.touchDamage = 0;
    this.root = x;
    this.loop('dangler/hang');
    this.setTint(rockTint(game));
    this.once('destroy', game.noise.add(this));
  }

  hear(): void {
    if (this.mode !== 'hang') return;
    this.mode = 'warn';
    this.clock = DANGLER.warnMs;
    audio.sfx('creak', panned(this.game, this.x, this.y));
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (this.mode === 'warn') {
      this.x = this.root + (Math.floor(this.clock / 45) % 2 ? 1 : -1);
      if (this.clock > 0) return;
      this.mode = 'fall';
      this.touchDamage = 1;
      this.body.setAllowGravity(true);
      this.loop('dangler/fall');
      return;
    }
    if (this.mode === 'fall') {
      if (!this.grounded) return;
      this.mode = 'crawl';
      this.stunned = DANGLER.stunMs;
      audio.sfx('rubble', panned(this.game, this.x, this.y));
      this.game.fx.puff(this.x, this.y - 6, 1.2);
      this.loop('dangler/run');
      return;
    }
    if (this.mode !== 'crawl') return;
    this.face(this.game.player.x - this.x);
    this.body.setVelocityX(this.canStep() ? this.facing * DANGLER.speed : 0);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.mode === 'hang') this.hear();
    return super.takeHit(hit);
  }
}

// ------------------------------------------------------------- Oyente

const LISTENER = { warnMs: 640, restMs: 1700, power: 330, shot: 190 } as const;

/** Guardia Hacedor con cabeza de bocina. No se mueve: si oye algo, da la alarma y dispara hacia allá. */
export class Listener extends Enemy implements Ear {
  private clock = 0;
  private heard?: Sound | undefined;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'listener/idle/0', { w: 24, h: 40, feet: 54 }, 12);
    this.touchDamage = 0;
    this.body.setImmovable(true);
    this.loop('listener/idle');
    this.once('destroy', game.noise.add(this));
  }

  hear(sound: Sound): void {
    if (this.heard || this.clock > 0 || this.stunned > 0) return;
    this.heard = sound;
    this.clock = LISTENER.warnMs;
    this.face(sound.x - this.x);
    this.loop('listener/alarm');
    audio.sfx('alarm', panned(this.game, this.x, this.y));
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.body.setVelocityX(0);
    if (this.clock > 0 || !this.heard) return;
    const { x, y } = this.heard;
    const { game } = this;
    this.heard = undefined;
    this.clock = LISTENER.restMs;
    this.loop('listener/idle');
    game.noise.emit({ x: this.x, y: this.y - 30, power: LISTENER.power, source: this, harsh: true });
    const way = Math.atan2(y - 10 - (this.y - 34), x - this.x);
    for (const turn of [-0.22, 0, 0.22]) game.combat.hazards.spit(this.x + this.facing * 14, this.y - 34, Math.cos(way + turn) * LISTENER.shot, Math.sin(way + turn) * LISTENER.shot, true);
    audio.sfx('horn', panned(game, this.x, this.y));
  }

  /** De frente rebota; por la espalda no se lo espera. */
  override takeHit(hit: Hit): HitResult {
    const front = (hit.x - this.x) * this.facing > 0;
    if (front && !hit.heavy) return 'blocked';
    return super.takeHit(front ? hit : { ...hit, damage: hit.damage * 2 });
  }
}
