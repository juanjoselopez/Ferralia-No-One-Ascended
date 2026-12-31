/**
 * Rattigan sin su máquina: fase final. Pequeño y veloz, trepa a los muros, se lanza en diagonal
 * y arroja medidores. Cada ataque lo deja sin aliento: esa es la ventana.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { TILE, VIEW_W } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { PERSON_FEET } from '../actor';
import { drop } from '../../systems/finale';
import { Boss } from '../boss';
import type { Finisher } from '../ultimate';

const HP = 34;
const WALL_X = [1.9 * TILE, VIEW_W - 1.9 * TILE] as const;
const WALL_ROW = 10;
const FLOOR_Y = 19 * TILE;
/** Ataque final: medidores que caen, uno tras otro, donde Rook está parado. */
const CHASE = { count: 11, everyMs: 280, warnMs: 680, half: 13 } as const;

export class King extends Boss {
  readonly title = 'boss.rattigan2';
  override element: Element | undefined = 'poison';
  private turn = 0;
  private thrown = 0;

  constructor(game: GameScene, x: number) {
    super(game, x, FLOOR_Y, 'rattigan/idle/0', { w: 18, h: 36, feet: PERSON_FEET }, HP);
    this.loop('rattigan/idle');
  }

  begin(): void {
    this.choose();
  }

  /** Con menos vida, descansa menos y encadena más. */
  private get tired(): boolean {
    return this.vigor < 0.5;
  }

  protected override finisher(): Finisher {
    const { game } = this;
    return { name: 'ult.king', poses: ['rattigan/wind', 'rattigan/throw', 'rattigan/tired'], ms: CHASE.count * CHASE.everyMs + CHASE.warnMs, cast: (cue) => {
      for (let i = 0; i < CHASE.count; i++) cue(i * CHASE.everyMs, () => drop(game, game.player.x, FLOOR_Y, { frame: 'fx/disc/0', warnMs: CHASE.warnMs, half: CHASE.half }));
    } };
  }

  private choose(): void {
    if (this.unleash(() => this.choose())) return;
    this.turn++;
    this.body.setAllowGravity(true);
    this.face(this.towardsPlayer());
    if (this.turn % 3 === 0) this.dash(this.tired ? 2 : 1);
    else if (this.turn % 3 === 1) this.climb();
    else this.hurl();
  }

  private rest(ms: number): void {
    this.touchDamage = 0;
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      this.touchDamage = 1;
      this.choose();
    }, this.tired ? ms * 0.75 : ms, 'rattigan/tired');
  }

  /** Embestida a ras de suelo. */
  private dash(times: number): void {
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time > 0) return;
      audio.sfx('dash');
      this.perform(() => {
        this.body.setVelocityX(this.facing * 330);
        if (this.time % 60 < 17) this.game.fx.ghost(this);
        const wall = this.facing > 0 ? this.x > WALL_X[1] - 6 : this.x < WALL_X[0] + 6;
        if (this.time > 0 && !wall) return;
        this.body.setVelocityX(0);
        this.face(this.towardsPlayer());
        if (times > 1) this.dash(times - 1);
        else this.rest(1200);
      }, 900, 'rattigan/lunge');
    }, 460, 'rattigan/wind');
  }

  /** Salta al muro más lejano, espera colgado y se lanza sobre Rook. */
  private climb(): void {
    const target = this.game.player.x < VIEW_W / 2 ? WALL_X[1] : WALL_X[0];
    const from = { x: this.x, y: this.y };
    this.body.setAllowGravity(false);
    this.face(target - this.x);
    audio.sfx('jump');
    const ms = 620;
    this.perform(() => {
      const k = Math.min(1, 1 - this.time / ms);
      const y = from.y + (WALL_ROW * TILE - from.y) * k - Math.sin(k * Math.PI) * 26;
      this.body.reset(from.x + (target - from.x) * k, y);
      if (this.time <= 0) this.cling();
    }, ms, 'rattigan/jump');
  }

  private cling(): void {
    audio.sfx('grip');
    this.perform(() => {
      this.body.setVelocity(0, 0);
      if (this.time < 380 && this.time > 340) audio.sfx('warn');
      if (this.time > 0) return;
      this.pounce();
    }, this.tired ? 620 : 850, 'rattigan/wall');
  }

  private pounce(): void {
    const { player } = this.game;
    const dx = player.x - this.x;
    const dy = Math.max(60, player.y - this.y);
    const length = Math.hypot(dx, dy);
    this.face(dx);
    this.body.setVelocity((dx / length) * 400, (dy / length) * 400);
    audio.sfx('dash');
    this.perform(() => {
      if (!this.body.blocked.down && this.time > 0) return;
      this.body.setAllowGravity(true);
      this.game.fx.puff(this.x, this.y, 1.3);
      this.game.fx.shake(4, 140);
      if (this.tired) for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 20, FLOOR_Y, side);
      this.rest(1100);
    }, 1400, 'rattigan/lunge');
  }

  /** Tres medidores en arco, con sitio para pasar entre ellos. */
  private hurl(): void {
    this.thrown = 0;
    const count = this.tired ? 5 : 3;
    audio.sfx('warn');
    this.perform(() => {
      this.body.setVelocityX(0);
      const due = Math.floor((count * 240 + 420 - this.time) / 240) - 1;
      if (due > this.thrown && this.thrown < count) {
        this.thrown++;
        this.game.combat.hazards.disc(this.x + this.facing * 12, this.y - 34, this.game.player.x + (this.thrown - (count + 1) / 2) * 62, FLOOR_Y);
      }
      if (this.time <= 0) this.rest(700);
    }, count * 240 + 420, 'rattigan/throw');
  }
}
