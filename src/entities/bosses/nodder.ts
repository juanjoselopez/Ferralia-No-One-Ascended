/**
 * El Cabeceador: una bomba de petróleo que se soltó de su base y sigue picoteando el suelo.
 * Cada picotazo destapa gas. Su chapa casi no se abolla, pero la explosión que él mismo prepara sí la abre.
 * En Difícil ese gas envenena y se arrastra hacia Rook, y el Cabeceador aprende a encenderlo: quedarse cerca deja de ser gratis.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Cloud } from '../../systems/gas';
import { hard, tougher } from '../hard';
import type { Finisher } from '../ultimate';

const HP = 78;
const WALK = 48;
const PECK = { warnMs: 700, reach: [54, 150], half: 20, restMs: 620 } as const;
/** En Difícil camina más rápido, llega más lejos y apunta adonde Rook va a estar: escapar del gas en línea recta no alcanza. */
const CHASE = { pace: 1, reachPx: 0, leadMs: 0 } as const;
const CHASE_HARD = { pace: 1.5, reachPx: 40, leadMs: 380 } as const;
const VENT = { w: 86, h: 82, ms: 7600, most: 3, hunts: 0 } as const;
/** El gas de Difícil: más ancho, más agujeros abiertos a la vez, y avanza a paso lento. */
const VENT_HARD = { w: 100, h: 82, ms: 8600, most: 4, hunts: 20 } as const;
/** Chispazo: aviso, desde dónde sale la chispa y cuánto se queda quieto después. */
const SPARK = { warnMs: 720, highPx: 84, aheadPx: 30, restMs: 520 } as const;
/** Ataque final: el campo se parte en columnas; respiran las impares, estallan, y después las pares. */
const FIELD = { slotPx: 76, gapPx: 6, high: 120, waves: 5, everyMs: 1250, burnMs: 980 } as const;
/** Lo que pasa a través de la chapa, y lo que hace una explosión. */
const ARMOR = 0.34;
const BLAST = { damage: 13, stunMs: 2500 } as const;
const EDGE = 4 * TILE;

export class Nodder extends Boss {
  readonly title = 'boss.nodder';
  override element: Element | undefined = 'fire';
  readonly marks = [0.5];
  private open = 0;
  private pecks = 0;
  private vents = 0;
  private sets = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'nodder/idle/0', { w: 62, h: 66, feet: 112 }, HP);
    this.loop('nodder/idle');
  }

  private get angry(): boolean {
    return this.vigor <= 0.5;
  }

  private get chase(): Record<keyof typeof CHASE, number> {
    return tougher<Record<keyof typeof CHASE, number>>(CHASE, CHASE_HARD);
  }

  begin(): void {
    this.stalk(700);
  }

  private stalk(ms = 1300): void {
    this.pecks = (this.angry ? 2 : 1) + tougher<number>(0, 1);
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const far = Math.abs(dx) > 46;
      this.body.setVelocityX(far ? this.facing * WALK * (this.angry ? 1.35 : 1) * this.chase.pace : 0);
      this.loop(far ? 'nodder/run' : 'nodder/idle');
      if (this.time > 0 || this.unleash(() => this.settle())) return;
      this.raise();
    }, tougher(ms, ms * 0.7));
  }

  /** Levanta la cabeza y marca dónde va a caer. */
  private raise(): void {
    const { game } = this;
    this.face(this.towardsPlayer());
    this.body.setVelocityX(0);
    const [near, far] = PECK.reach;
    const { reachPx, leadMs } = this.chase;
    const ahead = game.player.x + (game.player.body.velocity.x * leadMs) / 1000;
    const reach = Math.max(near, Math.min(far + reachPx, Math.abs(ahead - this.x)));
    const x = Math.max(2 * TILE, Math.min(game.room.widthPx - 2 * TILE, this.x + this.facing * reach));
    const mark = game.add.image(x, this.y - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setScale(1.5, 1);
    game.tweens.add({ targets: mark, alpha: 0.3, duration: 120, yoyo: true, repeat: -1 });
    audio.sfx('creak');
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      mark.destroy();
      this.peck(x);
    }, PECK.warnMs * (this.angry ? 0.82 : 1), 'nodder/raise');
    this.once('destroy', () => mark.destroy());
  }

  private peck(x: number): void {
    const { game } = this;
    audio.sfx('boom');
    game.fx.shake(6, 220);
    game.fx.puff(x, this.y - 6, 1.6);
    game.combat.hazards.strike({ x: x - PECK.half, y: this.y - 74, w: PECK.half * 2, h: 74 }, x - this.facing * 12);
    this.vent(x);
    if (this.angry || hard()) for (const side of [-1, 1] as const) game.combat.hazards.wave(x + side * 16, this.y, side);
    this.pecks--;
    this.perform(() => {
      if (this.time > 0) return;
      if (this.pecks > 0) return this.raise();
      const cloud = hard() && this.sets++ % 2 === 0 ? this.nearestCloud() : undefined;
      if (cloud) this.spark(cloud);
      else this.stalk();
    }, PECK.restMs, 'nodder/peck');
  }

  /** La nube encendible más cerca de Rook. */
  private nearestCloud(): Cloud | undefined {
    const { gas, player } = this.game;
    const far = ({ rect }: Cloud): number => Math.abs(rect.x + rect.w / 2 - player.x);
    return gas.clouds.filter((cloud) => !cloud.gone && cloud.fuse <= 0 && cloud.full >= 0.5).sort((a, b) => far(a) - far(b))[0];
  }

  /** Chispazo: raspa la cabeza y prende su propio gas. Si la nube lo alcanza a él, también lo paga. */
  private spark(cloud: Cloud): void {
    const { game } = this;
    const middle = (): number => cloud.rect.x + cloud.rect.w / 2;
    this.body.setVelocityX(0);
    this.face(middle() - this.x);
    const head = { x: this.x + this.facing * SPARK.aheadPx, y: this.y - SPARK.highPx };
    const mark = game.add.image(middle(), this.y - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setScale(2, 1).setTint(0xff9a4a);
    this.once('destroy', () => mark.destroy());
    audio.sfx('warn');
    this.perform(() => {
      mark.x = middle();
      if (Math.random() < 0.35) game.fx.spark(head.x, head.y);
      if (this.time > 0) return;
      mark.destroy();
      audio.sfx('flare');
      game.combat.hazards.ember(head.x, head.y, middle(), this.y - 20);
      this.perform(() => {
        if (this.time <= 0) this.stalk();
      }, SPARK.restMs, 'nodder/idle');
    }, SPARK.warnMs, 'nodder/raise');
  }

  /** «El campo respira»: se traga el gas suelto y lo devuelve por todo el suelo, por turnos. */
  protected override finisher(): Finisher {
    const { game } = this;
    const { gas, room: { widthPx } } = game;
    const { slotPx, gapPx, high, waves, everyMs, burnMs } = FIELD;
    const count = Math.floor((widthPx - 2 * TILE) / slotPx);
    const start = (widthPx - count * slotPx) / 2;
    const slots = Array.from({ length: count }, (_, i) => ({ x: start + i * slotPx + gapPx / 2, y: this.y - high, w: slotPx - gapPx, h: high }));
    return { name: 'ult.nodder', poses: ['nodder/raise', 'nodder/peck', 'nodder/stuck'], ms: waves * everyMs + 300, gather: () => gas.clouds.forEach((cloud) => (cloud.gone = true)), spent: () => (this.open = BLAST.stunMs), cast: (cue) => {
      for (let wave = 0; wave < waves; wave++) {
        const lit = slots.filter((_, i) => i % 2 === wave % 2);
        cue(wave * everyMs, () => {
          audio.sfx('creak');
          game.fx.shake(4, 200);
          lit.forEach((rect) => gas.add({ ...rect }, Infinity, everyMs));
        });
        cue(wave * everyMs + burnMs, () => lit.forEach((rect) => gas.ignite(rect)));
      }
    } };
  }

  /** Se le pasó el cansancio del ataque final. */
  private settle(): void {
    this.open = 0;
    this.stalk();
  }

  /** El agujero respira gas un rato. */
  private vent(x: number): void {
    const vent = tougher<Record<keyof typeof VENT, number>>(VENT, VENT_HARD);
    if (this.vents >= vent.most) return;
    this.vents++;
    const { game } = this;
    const hole = game.add.image(x, this.y + 1, ATLAS, 'prop/leak').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
    const cloud = game.gas.add({ x: x - vent.w / 2, y: this.y - vent.h, w: vent.w, h: vent.h }, Infinity, vent.ms);
    if (vent.hunts) cloud.hunts = vent.hunts;
    void game.until(() => cloud.gone === true).then(() => {
      this.vents--;
      if (hole.active) game.tweens.add({ targets: hole, alpha: 0, duration: 500, onComplete: () => hole.destroy() });
    });
  }

  private reel(): void {
    this.open = BLAST.stunMs;
    audio.sfx('gate');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (Math.random() < 0.12) this.game.fx.puff(this.x + (Math.random() - 0.5) * 60, this.y - 60, 0.9);
      if (this.time > 0) return;
      this.open = 0;
      // Se aleja del borde antes de volver a picotear.
      if (this.x < EDGE) this.x = EDGE;
      this.stalk();
    }, BLAST.stunMs, 'nodder/stuck');
  }

  /** Aturdido por una explosión: recibe todo. */
  get exposed(): boolean {
    return this.open > 0;
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    // Mientras el campo arde no le entra su propio fuego: si no, el ataque se cortaría solo.
    if (hit.blast && this.ultimate.busy && !this.exposed) return 'ignored';
    if (hit.blast) {
      const fresh = !this.exposed;
      const result = super.takeHit({ ...hit, damage: fresh ? BLAST.damage : hit.damage });
      if (this.hp > 0 && fresh) this.reel();
      return result;
    }
    return super.takeHit(this.exposed ? hit : { ...hit, damage: hit.damage * ARMOR });
  }
}
