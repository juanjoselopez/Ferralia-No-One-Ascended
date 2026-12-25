/**
 * El Cabeceador: una bomba de petróleo que se soltó de su base y sigue picoteando el suelo.
 * Cada picotazo destapa gas. Su chapa casi no se abolla, pero la explosión que él mismo prepara sí la abre.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 78;
const WALK = 48;
const PECK = { warnMs: 700, reach: [54, 150], half: 20, restMs: 620 } as const;
const VENT = { w: 86, h: 82, ms: 7600, most: 3 } as const;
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

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'nodder/idle/0', { w: 62, h: 66, feet: 112 }, HP);
    this.loop('nodder/idle');
  }

  private get angry(): boolean {
    return this.vigor <= 0.5;
  }

  begin(): void {
    this.stalk(700);
  }

  private stalk(ms = 1300): void {
    this.pecks = this.angry ? 2 : 1;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const far = Math.abs(dx) > 46;
      this.body.setVelocityX(far ? this.facing * WALK * (this.angry ? 1.35 : 1) : 0);
      this.loop(far ? 'nodder/run' : 'nodder/idle');
      if (this.time <= 0) this.raise();
    }, ms);
  }

  /** Levanta la cabeza y marca dónde va a caer. */
  private raise(): void {
    const { game } = this;
    this.face(this.towardsPlayer());
    this.body.setVelocityX(0);
    const [near, far] = PECK.reach;
    const reach = Math.max(near, Math.min(far, Math.abs(game.player.x - this.x)));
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
    if (this.angry) for (const side of [-1, 1] as const) game.combat.hazards.wave(x + side * 16, this.y, side);
    this.pecks--;
    this.perform(() => {
      if (this.time > 0) return;
      if (this.pecks > 0) this.raise();
      else this.stalk();
    }, PECK.restMs, 'nodder/peck');
  }

  /** El agujero respira gas un rato. */
  private vent(x: number): void {
    if (this.vents >= VENT.most) return;
    this.vents++;
    const { game } = this;
    const hole = game.add.image(x, this.y + 1, ATLAS, 'prop/leak').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
    const cloud = game.gas.add({ x: x - VENT.w / 2, y: this.y - VENT.h, w: VENT.w, h: VENT.h }, Infinity, VENT.ms);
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
    if (hit.blast) {
      const fresh = !this.exposed;
      const result = super.takeHit({ ...hit, damage: fresh ? BLAST.damage : hit.damage });
      if (this.hp > 0 && fresh) this.reel();
      return result;
    }
    return super.takeHit(this.exposed ? hit : { ...hit, damage: hit.damage * ARMOR });
  }
}
