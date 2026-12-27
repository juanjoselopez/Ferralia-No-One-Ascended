/**
 * Muestra Nueve: un gel que copia lo último que tocó. Pelea con las armas que Rook tenga en la mano.
 * Cuando Rook cambia de arma, tiene que volver a armarse, y mientras lo hace no se puede defender.
 */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { state } from '../../core/state';
import type { Rect } from '../../core/types';
import type { MeleeId, RangedId } from '../../data/skills';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 150;
const HUNT = { speed: 132, ms: 1150, angryMs: 760, nearPx: 62, farPx: 150 } as const;
const MELT = { ms: 1150, bonus: 1.9, coolMs: 2600 } as const;
/** Con forma, lo que le pega se hunde en el gel. */
const SOFT = 0.62;
const DODGE = { speed: 320, ms: 210, coolMs: 2400 } as const;
/** Después de la mitad, cada golpe deja una copia que lo repite. */
const ECHO_MS = 520;
const DISC = { speed: 235, outMs: 760 } as const;

/** Un golpe: aviso, tramo que hiere, alcance y cuánto avanza. */
interface Swing {
  warnMs: number;
  ms: number;
  reach: number;
  high: number;
  step: number;
  pose: string;
}

const SWINGS: Record<MeleeId, readonly Swing[]> = {
  wrench: [
    { warnMs: 300, ms: 190, reach: 46, high: 46, step: 60, pose: 'nine/slash' },
    { warnMs: 90, ms: 190, reach: 50, high: 50, step: 60, pose: 'nine/slash2' },
    { warnMs: 170, ms: 260, reach: 60, high: 62, step: 90, pose: 'nine/slash3' },
  ],
  lance: [{ warnMs: 420, ms: 300, reach: 86, high: 34, step: 260, pose: 'nine/pierce' }],
  maul: [{ warnMs: 700, ms: 340, reach: 70, high: 66, step: 20, pose: 'nine/pound' }],
};

export const ninePose = (key: string): string => state.data.bronya ? `bronya/${key}` : key;

export class Nine extends Boss {
  readonly title = 'boss.nine';
  readonly marks = [0.5];
  onHalf?: () => void;
  private half = false;
  private melee: MeleeId = state.melee;
  private ranged: RangedId = state.ranged;
  private open = false;
  private cool = 0;
  private dodge: number = DODGE.coolMs;
  private turn = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, ninePose('nine/idle/0'), { w: 16, h: 36, feet: 62 }, HP);
    this.setAlpha(0.86);
    this.loop('nine/idle');
  }

  override loop(key: string): void { super.loop(ninePose(key)); }

  begin(): void {
    this.hunt();
  }

  override tick(dt: number): void {
    this.cool -= dt;
    this.dodge -= dt;
    const changed = state.melee !== this.melee || state.ranged !== this.ranged;
    if (changed && !this.open && this.cool <= 0 && this.hp > 0 && !this.game.player.frozen) this.melt();
    super.tick(dt);
  }

  // ----------------------------------------------------------- moverse

  private hunt(): void {
    this.open = false;
    this.touchDamage = 1;
    this.perform(() => {
      const { player, combat } = this.game;
      const dx = player.x - this.x;
      const far = Math.abs(dx);
      this.face(dx);
      const incoming = this.dodge <= 0 && combat.shots.tracers.some(({ x, y }) => Math.abs(x - this.x) < 90 && Math.abs(y - this.y + 20) < 30);
      if (incoming && this.grounded) return this.leap();
      this.body.setVelocityX(far > HUNT.nearPx - 14 ? this.facing * HUNT.speed : 0);
      this.loop(this.grounded ? (far > HUNT.nearPx - 14 ? 'nine/run' : 'nine/idle') : this.body.velocity.y < 0 ? 'nine/jump' : 'nine/fall');
      // Si Rook está arriba, sube como subiría Rook.
      if (player.y < this.y - 40 && this.grounded && far < 120 && this.time < 500) this.body.setVelocityY(-430);
      if (far < HUNT.nearPx && Math.abs(player.y - this.y) < 44 && this.grounded) return this.strike(0);
      if (this.time > 0) return;
      if (far > HUNT.farPx && this.turn++ % 3 !== 2) return this.shoot();
      this.rush();
    }, this.half ? HUNT.angryMs : HUNT.ms, 'nine/run');
  }

  private leap(): void {
    this.dodge = DODGE.coolMs;
    this.body.setVelocity(this.facing * 120, -400);
    audio.sfx('jump');
  }

  private rush(): void {
    audio.sfx('dash');
    this.perform(() => {
      this.body.setVelocityX(this.facing * DODGE.speed);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      this.strike(0);
    }, DODGE.ms, 'nine/dash');
  }

  // ------------------------------------------------------------ golpes

  private strike(link: number): void {
    const chain = SWINGS[this.melee];
    const swing = chain[link];
    if (!swing) return this.breathe();
    if (link === 0) audio.sfx('warn');
    this.body.setVelocityX(0);
    this.anims.stop();
    this.setFrame(ninePose(`${swing.pose}/0`));
    this.perform(() => {
      if (this.time > 0) return;
      audio.sfx(link === chain.length - 1 ? 'slashHeavy' : 'slash');
      this.anims.play(ninePose(swing.pose));
      const box = this.reach(swing);
      let hit = false;
      if (this.half) this.repeat(swing, box);
      this.perform(() => {
        this.body.setVelocityX(this.facing * swing.step);
        if (!hit) hit = this.game.combat.hazards.strike(this.reach(swing), this.x, this.melee === 'lance' ? 'fire' : undefined);
        if (this.time > 0) return;
        this.body.setVelocityX(0);
        if (this.melee === 'maul') this.quake(this.x + this.facing * 40);
        this.strike(link + 1);
      }, swing.ms);
    }, swing.warnMs);
  }

  private reach({ reach, high }: Swing): Rect {
    return { x: this.facing > 0 ? this.x : this.x - reach, y: this.y - high, w: reach, h: high };
  }

  private quake(x: number): void {
    audio.sfx('quake');
    this.game.fx.shake(6, 200);
    for (const side of [-1, 1] as const) this.game.combat.hazards.wave(x, this.y, side);
  }

  /** Copia de la copia: se queda atrás y repite el golpe un momento después. */
  private repeat({ pose }: Swing, box: Rect): void {
    const { game, x, y, facing } = this;
    const ghost = game.add.sprite(x, y, ATLAS, ninePose(`${pose}/0`)).setOrigin(this.originX, this.originY).setFlipX(facing < 0).setDepth(DEPTH.enemy - 1).setAlpha(0.4);
    game.time.delayedCall(ECHO_MS, () => {
      if (!ghost.active) return;
      ghost.play(ninePose(pose)).setAlpha(0.7);
      audio.sfx('slash');
      if (this.active && this.hp > 0 && !game.player.frozen) game.combat.hazards.strike(box, x, { might: 1 });
      game.tweens.add({ targets: ghost, alpha: 0, duration: 260, onComplete: () => ghost.destroy() });
    });
  }

  private breathe(): void {
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.hunt();
    }, this.half ? 260 : 460, 'nine/idle');
  }

  // ---------------------------------------------------------- disparos

  private shoot(): void {
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      if (this.ranged === 'saw') this.disc();
      else this.volley(this.half ? 4 : 3);
    }, 380, 'nine/shoot');
  }

  private volley(left: number): void {
    if (left <= 0) return this.breathe();
    const { hazards } = this.game.combat;
    hazards.spit(this.x + this.facing * 18, this.y - 20, this.facing * 250, 0, true);
    audio.sfx('shoot');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.volley(left - 1);
    }, 190, 'nine/shoot');
  }

  /** Su sierra también va y vuelve. */
  private disc(): void {
    const { game, facing } = this;
    const sprite = game.add.sprite(this.x + facing * 14, this.y - 20, ATLAS, 'fx/sawdisc/0').setDepth(DEPTH.fx).setTint(0x9af0e4).play('fx/sawdisc');
    audio.sfx('slash');
    let left: number = DISC.outMs;
    game.combat.hazards.list.push({ sprite, tick: (dt) => {
      left -= dt;
      const back = left < 0;
      const [dx, dy] = back ? [this.x - sprite.x, this.y - 20 - sprite.y] : [facing, 0];
      const far = Math.hypot(dx, dy) || 1;
      sprite.x += ((dx / far) * DISC.speed * dt) / 1000;
      sprite.y += ((dy / far) * DISC.speed * dt) / 1000;
      if (!back && game.room.isSolid(sprite.x + facing * 12, sprite.y)) left = 0;
      game.combat.hazards.strike(around(sprite.x, sprite.y, 9), sprite.x, { might: 1 });
      return this.active && !(back && far < 18);
    } });
    this.breathe();
  }

  // --------------------------------------------------------- deshacerse

  /** Pierde la forma para copiar lo nuevo. */
  private melt(): void {
    this.open = true;
    this.touchDamage = 0;
    this.body.setVelocity(0, 0);
    audio.sfx('dissolve');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.melee = state.melee;
      this.ranged = state.ranged;
      this.cool = MELT.coolMs;
      audio.sfx('form');
      this.game.fx.puff(this.x, this.y - 20, 1.2);
      this.hunt();
    }, MELT.ms, 'nine/melt');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage, 11) * (this.open ? MELT.bonus : SOFT) });
    if (this.hp > 0 && this.vigor <= 0.5 && !this.half) {
      this.half = true;
      this.perform(() => this.body.setVelocityX(0), Infinity, 'nine/melt');
      this.onHalf?.();
    }
    return result;
  }

  resume(): void {
    this.setX(Math.max(3 * TILE, Math.min(37 * TILE, this.x)));
    this.hunt();
  }
}
