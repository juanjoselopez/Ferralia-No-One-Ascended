/**
 * Rattigan, jefe del capítulo 1, sobre una máquina hecha de medidores robados: fases 1 y 2.
 * A media vida cierra la coraza: solo la Chispa de Eco vuelve a abrirla. La fase 3 está en king.ts.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { TILE, VIEW_W } from '../../config/display';
import { BOSS_TELEGRAPH_MS } from '../../config/physics';
import type { GameScene } from '../../scenes/game';
import { lacking } from '../../rush/run';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';
import { lanes } from '../../systems/finale';

const HP = 60;
const LEFT = 60;
const RIGHT = VIEW_W - 60;
const OPEN_MS = 3600;
/** Boss rush sin la Chispa: lo que pasa a través de la armadura cerrada. */
const SHUT = 0.45;
/** Ataque final: abre todas las tuberías, en tres tandas que se alternan. */
const CUTOFF = { stepPx: 76, everyMs: 950, warnMs: 850 } as const;

export class Rattigan extends Boss {
  readonly title = 'boss.rattigan';
  override element: Element | undefined = 'poison';
  readonly marks = [0.5];
  /** Al llegar a media vida, antes de cerrar la coraza. */
  onHalf?: () => void;
  armored = false;
  private halved = false;
  private turn = 0;
  private struck = false;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'rattigan-mech/idle/0', { w: 54, h: 66, feet: 105 }, HP);
    this.loop('rattigan-mech/idle');
    this.face(1);
  }

  begin(): void {
    this.approach();
  }

  /** Camina hacia Rook y ataca según la distancia. */
  approach(): void {
    this.perform(() => {
      const distance = Math.abs(this.game.player.x - this.x);
      this.face(this.towardsPlayer());
      this.body.setVelocityX(distance > 78 ? this.facing * (this.armored ? 74 : 60) : 0);
      this.loop(this.body.velocity.x ? 'rattigan-mech/walk' : 'rattigan-mech/idle');
      if (this.time > 0 || this.unleash(() => this.approach())) return;
      this.turn++;
      this.body.setVelocityX(0);
      if (this.halved && this.turn % 3 === 0) this.whistle();
      else if (distance < 130 && this.turn % 2) this.wind();
      else this.leap(this.halved ? 2 : 1);
    }, this.halved ? 650 : 900);
  }

  protected override finisher(): Finisher {
    const { game } = this;
    return { name: 'ult.rattigan', poses: ['rattigan-mech/wind', 'rattigan-mech/wind', 'rattigan-mech/stun'], ms: CUTOFF.everyMs * 2 + CUTOFF.warnMs + 520, cast: (cue) => {
      for (const round of [0, 1, 2]) cue(round * CUTOFF.everyMs, () => {
        audio.sfx('gate');
        for (const x of lanes(game, CUTOFF.stepPx, round % 2 ? CUTOFF.stepPx / 2 : 0)) game.combat.hazards.jet(x, CUTOFF.warnMs);
      });
    } };
  }

  private wind(): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      this.struck = false;
      audio.sfx('slash');
      this.body.setVelocityX(this.facing * 250);
      this.perform(() => this.swipe(), 300, 'rattigan-mech/swipe');
    }, BOSS_TELEGRAPH_MS, 'rattigan-mech/wind');
  }

  private swipe(): void {
    const reach = { x: this.facing > 0 ? this.x : this.x - 72, y: this.y - 54, w: 72, h: 50 };
    if (!this.struck && this.game.combat.hazards.strike(reach, this.x)) this.struck = true;
    if (this.time > 0) return;
    this.body.setVelocityX(0);
    this.perform(() => this.time <= 0 && this.approach(), 750, 'rattigan-mech/slam');
  }

  private leap(times: number): void {
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const target = Math.min(RIGHT, Math.max(LEFT, this.game.player.x));
      this.body.setVelocity((target - this.x) * 1.05, -470);
      audio.sfx('jump');
      this.perform(() => {
        if (!this.body.blocked.down || this.time > 2350) return;
        this.body.setVelocityX(0);
        this.game.fx.shake(8, 240);
        audio.sfx('boom');
        for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 34, this.y, side);
        this.perform(() => {
          if (this.time <= 0) return times > 1 ? this.leap(times - 1) : this.approach();
        }, times > 1 ? 420 : 900, 'rattigan-mech/slam');
      }, 2500, 'rattigan-mech/leap');
    }, 480, 'rattigan-mech/stun');
  }

  /** Abre las tuberías del techo: caen chorros sobre marcas en el suelo. */
  private whistle(): void {
    audio.sfx('warn');
    const from = this.game.player.x;
    const gap = 5.5 * TILE;
    for (let k = -3; k <= 3; k++) this.game.combat.hazards.jet(from + k * gap, 700 + Math.abs(k) * 170);
    this.perform(() => this.time <= 0 && this.approach(), 1500, 'rattigan-mech/wind');
  }

  override shock(): void {
    if (!this.armored) return;
    this.armored = false;
    this.clearTint();
    this.flash(200);
    this.body.setVelocityX(0);
    this.game.fx.boom(this.x, this.y - 40, 1.4);
    this.perform(() => {
      if (this.time > 0) return;
      this.close();
      this.approach();
    }, OPEN_MS, 'rattigan-mech/stun');
  }

  close(): void {
    this.armored = true;
    audio.sfx('gate');
    this.setTint(0xa8c8ff);
  }

  override flash(ms = 70): void {
    super.flash(ms);
    this.scene.time.delayedCall(ms + 10, () => this.active && this.armored && this.setTint(0xa8c8ff));
  }

  override takeHit(hit: Hit): HitResult {
    // Sin la Chispa no hay cómo abrirla: en el boss rush, algo de cada golpe pasa.
    if (this.armored && !lacking('spark')) return 'blocked';
    const result = super.takeHit(this.armored ? { ...hit, damage: hit.damage * SHUT } : hit);
    if (!this.halved && this.vigor <= 0.5 && this.hp > 0) {
      this.halved = true;
      this.perform(() => this.body.setVelocityX(0), 0, 'rattigan-mech/idle');
      this.onHalf?.();
    }
    return result;
  }
}
