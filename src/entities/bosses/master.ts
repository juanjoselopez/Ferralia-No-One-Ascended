/**
 * El Espejista Mayor. Se reparte en reflejos idénticos: solo el verdadero proyecta sombra.
 * Romper un reflejo suelta esquirlas; la Chispa los borra a todos por un momento.
 */
import type { Element } from '../../config/ailments';
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import type { Hittable } from '../../systems/combat';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 54;
const SLOTS = [6, 13, 20, 27, 34] as const;
const FEET = 90;
const HOVER_PX = 12;
const APPEAR_MS = 620;
const CAST_MS = 950;
const REST_MS = 1700;
const SPARK_IMMUNE_MS = 6500;

interface Fake {
  sprite: Phaser.GameObjects.Sprite;
  target: Hittable;
}

export class Mirrormaster extends Boss {
  readonly title = 'boss.master';
  override element: Element | undefined = 'fire';
  readonly marks = [0.5];
  private fakes: Fake[] = [];
  private readonly shadow: Phaser.GameObjects.Ellipse;
  private readonly floor: number;
  private hidden = false;
  private turn = 0;
  private immune = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y - HOVER_PX, 'master/idle/0', { w: 30, h: 66, feet: FEET }, HP);
    this.floor = y;
    this.touchDamage = 0;
    this.body.setAllowGravity(false);
    this.shadow = game.add.ellipse(x, y - 1, 46, 7, 0x0c1420, 0.6).setDepth(DEPTH.tiles + 1);
    this.once('destroy', () => (this.shadow.destroy(), this.clearFakes(false)));
    this.loop('master/idle');
  }

  begin(): void {
    this.vanish();
  }

  private get angry(): boolean {
    return this.vigor <= 0.5;
  }

  protected override act(dt: number): void {
    this.immune -= dt;
    super.act(dt);
    this.shadow.setPosition(this.x, this.floor - 1).setAlpha(this.alpha * 0.6);
  }

  private vanish(): void {
    this.hidden = true;
    audio.sfx('eco');
    this.game.tweens.add({ targets: this, alpha: 0, duration: 260 });
    this.perform(() => this.time <= 0 && this.scatter(), this.angry ? 420 : 640);
  }

  /** Toma un puesto al azar y llena otros con reflejos. */
  private scatter(): void {
    const spots = [...SLOTS].sort(() => Math.random() - 0.5).slice(0, this.angry ? 4 : 3);
    const [own = 20, ...rest] = spots;
    this.body.reset(own * TILE, this.floor - HOVER_PX);
    this.face(this.towardsPlayer());
    this.loop('master/idle');
    this.game.tweens.add({ targets: this, alpha: 1, duration: APPEAR_MS });
    this.fakes = rest.map((column) => this.addFake(column * TILE));
    this.hidden = false;
    this.perform(() => this.time <= 0 && this.cast(), APPEAR_MS);
  }

  private addFake(x: number): Fake {
    const { game } = this;
    const sprite = game.add.sprite(x, this.y, ATLAS, 'master/idle/0').setOrigin(0.5, FEET / 92).setDepth(DEPTH.enemy).setFlipX(game.player.x < x).setAlpha(0).play('master/idle');
    game.tweens.add({ targets: sprite, alpha: 1, duration: APPEAR_MS });
    const target: Hittable = { rect: { x: x - 15, y: this.y - 66, w: 30, h: 66 }, onHit: () => this.shatter(target) };
    game.combat.hittables.push(target);
    return { sprite, target };
  }

  private shatter(target: Hittable): void {
    const fake = this.fakes.find((item) => item.target === target);
    if (!fake) return;
    const { x, y } = fake.sprite;
    this.removeFake(fake);
    audio.sfx('boom');
    this.game.fx.boom(x, y - 34, 1.2);
    const aim = Math.atan2(this.game.player.y - 18 - (y - 40), this.game.player.x - x);
    for (const turn of [-0.35, 0.35]) this.game.combat.hazards.spit(x, y - 40, Math.cos(aim + turn) * 165, Math.sin(aim + turn) * 165, true);
  }

  private removeFake(fake: Fake): void {
    fake.sprite.destroy();
    this.fakes = this.fakes.filter((item) => item !== fake);
    const { hittables } = this.game.combat;
    const index = hittables.indexOf(fake.target);
    if (index >= 0) hittables.splice(index, 1);
  }

  private clearFakes(show = true): void {
    for (const fake of [...this.fakes]) {
      if (show) this.game.fx.puff(fake.sprite.x, fake.sprite.y - 34, 1.4);
      this.removeFake(fake);
    }
  }

  private cast(): void {
    this.turn++;
    audio.sfx('warn');
    this.loop('master/cast');
    this.fakes.forEach(({ sprite }) => sprite.play('master/cast'));
    this.perform(() => {
      if (this.time > 0) return;
      if (this.turn % 2) this.volley();
      else this.columns();
      this.perform(() => this.time <= 0 && this.rest(), 420);
    }, this.angry ? CAST_MS * 0.8 : CAST_MS);
  }

  /** Todos disparan a la vez hacia Rook. */
  private volley(): void {
    const { player, combat } = this.game;
    audio.sfx('missile');
    for (const { x, y } of [this, ...this.fakes.map(({ sprite }) => sprite)]) {
      const angle = Math.atan2(player.y - 16 - (y - 60), player.x - x);
      combat.hazards.spit(x, y - 60, Math.cos(angle) * 215, Math.sin(angle) * 215, true);
    }
  }

  /** Columnas de luz: siempre queda un hueco. */
  private columns(): void {
    const { player, combat } = this.game;
    const count = this.angry ? 5 : 3;
    for (let i = 0; i < count; i++) combat.hazards.jet(player.x + (i - (count - 1) / 2) * 74, 620 + i * 130, true);
  }

  private rest(): void {
    this.clearFakes();
    this.perform(() => this.time <= 0 && this.vanish(), this.angry ? REST_MS * 0.8 : REST_MS, 'master/tired');
  }

  override shock(): void {
    if (this.immune > 0 || this.hidden) return;
    this.immune = SPARK_IMMUNE_MS;
    this.flash(180);
    this.rest();
  }

  override takeHit(hit: Hit): HitResult {
    return this.hidden ? 'ignored' : super.takeHit(hit);
  }
}
