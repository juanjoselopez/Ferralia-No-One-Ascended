/**
 * La Hilandera, segundo subjefe. Colgada es casi intocable: hay que disparar hacia arriba
 * hasta cortar su cable, o esquivar la caída y golpearla mientras se recupera.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { COLOR, DEPTH, TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 40;
/** Disparos que aguanta el cable. */
const WIRE_HP = 5;
const PERCH_ROW = 8.5;
const LEFT = 5 * TILE;
const RIGHT = 35 * TILE;

export class Weaver extends Boss {
  readonly title = 'boss.weaver';
  override element: Element | undefined = 'poison';
  private readonly wire;
  private wireHp = WIRE_HP;
  private hanging = true;
  private turn = 0;
  private shots = 0;

  constructor(game: GameScene, x: number) {
    super(game, x, PERCH_ROW * TILE, 'weaver/idle/0', { w: 58, h: 52, feet: 86 }, HP);
    this.body.setAllowGravity(false);
    this.wire = game.add.graphics().setDepth(DEPTH.enemy - 1);
    this.once('destroy', () => this.wire.destroy());
    this.loop('weaver/idle');
  }

  begin(): void {
    this.stalk();
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (this.game.player.frozen) this.body.setVelocity(0, 0);
    this.wire.clear();
    if (this.hanging) this.wire.lineStyle(2, this.wireHp > 2 ? COLOR.grey : COLOR.red).lineBetween(this.x, 5 * TILE, this.x, this.y - 70);
  }

  /** Persigue desde arriba y elige entre escupir y caer. */
  private stalk(): void {
    this.hanging = true;
    this.touchDamage = 1;
    this.perform(() => {
      const target = Math.min(RIGHT, Math.max(LEFT, this.game.player.x));
      const dx = target - this.x;
      this.body.setVelocity(Math.abs(dx) > 8 ? Math.sign(dx) * (90 + (1 - this.vigor) * 60) : 0, 0);
      if (this.time > 0) return;
      this.turn++;
      if (this.turn % 3 === 2) this.spray();
      else this.warn();
    }, 1300, 'weaver/idle');
  }

  private spray(): void {
    this.shots = 0;
    this.perform(() => {
      this.body.setVelocity(0, 0);
      const due = Math.floor((1300 - this.time) / 330);
      if (due > this.shots && this.shots < 3) {
        this.shots++;
        // Abanico con huecos: hay sitio para quedarse entre dos hilos.
        for (const vx of [-150, -50, 50, 150]) this.game.combat.hazards.spit(this.x, this.y - 10, vx + (this.shots % 2 ? 0 : 50), 170);
      }
      if (this.time <= 0) this.stalk();
    }, 1300);
    audio.sfx('warn');
  }

  private warn(): void {
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocity(Math.sin(this.time / 14) * 60, 0);
      if (this.time <= 0) this.fall(false);
    }, 520, 'weaver/fall');
  }

  private fall(cut: boolean): void {
    this.body.setVelocity(0, 420);
    if (cut) this.hanging = false;
    this.perform(() => {
      if (!this.body.blocked.down && this.time > 0) return;
      this.game.fx.shake(6, 200);
      this.game.fx.puff(this.x, this.y, 1.6);
      audio.sfx('boom');
      if (!cut) for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 34, this.y, side);
      this.body.setVelocity(0, 0);
      // Con el cable cortado queda aturdida mucho más tiempo.
      this.touchDamage = cut ? 0 : 1;
      this.perform(() => this.time <= 0 && this.climb(), cut ? 2600 : 1100, cut ? 'weaver/stun' : 'weaver/stay');
    }, 1600, 'weaver/fall');
  }

  private climb(): void {
    this.hanging = true;
    this.wireHp = WIRE_HP;
    this.touchDamage = 1;
    this.perform(() => {
      this.body.setVelocity(0, -170);
      if (this.y <= PERCH_ROW * TILE) this.stalk();
    }, 0, 'weaver/idle');
  }

  override shock(): void {
    // La descarga sube por el cable: afloja un tramo, pero no basta por sí sola.
    if (this.hanging && this.wireHp > 1) this.wireHp = Math.max(1, this.wireHp - 2);
    this.flash(140);
  }

  override takeHit(hit: Hit): HitResult {
    const high = this.hanging && this.y < 15 * TILE;
    if (!high) return super.takeHit(hit);
    this.wireHp--;
    if (this.wireHp > 0) return 'blocked';
    audio.sfx('clank');
    this.fall(true);
    return 'hurt';
  }
}
