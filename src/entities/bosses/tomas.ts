/**
 * Buzo Sin Nombre: un traje de rescate que sigue volviendo por alguien más. No pelea. Busca, agarra y lleva a la salida,
 * y afuera es donde está el peligro. Le faltan cinco nombres en la lista; con cada chapa que recibe, descansa un poco.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { approach } from '../actor';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const NAMES = 5;
const SEARCH = { speed: 74, step: 13, seePx: 420, ms: 1500 } as const;
const REACH = { warnMs: 560, speed: 300, ms: 420, px: 34 } as const;
const CARRY = { speed: 128, tugs: 8, dazeMs: 1500, outMs: 900 } as const;
const READ = { ms: 2300 } as const;
const SHY = { ms: 520, speed: 120 } as const;
/** Dónde aparecen las chapas, en columnas, y a qué altura cuelgan del fondo. */
const SPOTS = [50, 12, 57, 24, 42] as const;

export class Tomas extends Boss {
  readonly title = 'boss.diver';
  readonly marks = [0.2, 0.4, 0.6, 0.8];
  override touchDamage = 0;
  private given = 0;
  private tag?: Phaser.GameObjects.Image | undefined;
  private readonly shine: Phaser.GameObjects.Image;
  private carrying = false;
  /** Por dónde saca a la gente. */
  private readonly exitX: number;

  constructor(game: GameScene, x: number, private readonly floor: number, exit: number) {
    super(game, x, floor, 'tomas/swim/0', { w: 34, h: 66, feet: 104 }, NAMES);
    this.exitX = exit * TILE;
    this.hp = NAMES;
    (this as { maxHp: number }).maxHp = NAMES;
    this.body.setAllowGravity(false);
    this.loop('tomas/look');
    this.shine = game.fx.glow(0, 0, 0.5, true).setVisible(false);
    this.once('destroy', () => [this.tag, this.shine].forEach((item) => item?.destroy()));
  }

  begin(): void {
    this.drop();
    this.search();
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active) return;
    this.body.setAllowGravity(false);
    const { tag, game: { player } } = this;
    this.shine.setVisible(Boolean(tag));
    if (!tag) return;
    this.shine.setPosition(tag.x, tag.y);
    if (this.carrying) return void tag.setPosition(player.x, player.y - 58 + Math.sin(this.game.time.now / 260) * 2);
    if (Math.hypot(player.x - tag.x, player.y - 16 - tag.y) > 24) return;
    this.carrying = true;
    audio.sfx('pickup');
    this.game.ui.hint('hint.diver2', 5000);
  }

  /** Una chapa más, en el fondo. */
  private drop(): void {
    const column = SPOTS[this.given] ?? 32;
    this.tag = this.game.add.image(column * TILE, this.floor - 14, ATLAS, 'item/classtag/0').setDepth(DEPTH.item);
  }

  // -------------------------------------------------------------- busca

  private search(): void {
    this.setAngle(0);
    this.perform((dt) => {
      const { player } = this.game;
      const [dx, dy] = [player.x - this.x, player.y + 6 - this.y];
      const far = Math.hypot(dx, dy) || 1;
      this.face(dx);
      const speed = SEARCH.speed + this.given * SEARCH.step;
      const step = (240 * dt) / 1000;
      const near = far < 60;
      this.body.setVelocity(approach(this.body.velocity.x, near ? 0 : (dx / far) * speed, step), approach(this.body.velocity.y, (dy / far) * speed, step));
      this.loop('tomas/swim');
      if (this.time <= 0 && far < 190) this.reach();
    }, SEARCH.ms);
  }

  /** Estira los brazos. Es lo único que sabe hacer. */
  private reach(): void {
    this.body.setVelocity(0, 0);
    audio.sfx('warn');
    this.perform(() => {
      if (this.time > 0) return;
      const { player } = this.game;
      const [dx, dy] = [player.x - this.x, player.y + 6 - this.y];
      const far = Math.hypot(dx, dy) || 1;
      this.face(dx);
      this.body.setVelocity((dx / far) * REACH.speed, (dy / far) * REACH.speed);
      this.perform(() => {
        if (Math.abs(player.x - this.x) < REACH.px && Math.abs(player.y - this.y) < 54 && !player.swim.dashing) return this.carrying ? this.receive() : this.grab();
        if (this.time <= 0) this.search();
      }, REACH.ms, 'tomas/reach');
    }, REACH.warnMs, 'tomas/look');
  }

  private grab(): void {
    const { player, ui } = this.game;
    this.body.setVelocity(0, 0);
    audio.sfx('grip');
    player.held = { x: this.x, y: this.y, tugs: 0 };
    ui.hint('hint.diver', 3500);
    this.perform(() => {
      const grip = player.held;
      if (!grip) return this.search();
      const dx = this.exitX - this.x;
      this.face(dx);
      this.body.setVelocity(Math.sign(dx) * CARRY.speed, Math.sin(this.game.time.now / 300) * 20 + (this.floor - 30 - this.y));
      grip.x = this.x + this.facing * 26;
      grip.y = this.y - 14;
      if (grip.tugs >= CARRY.tugs) return this.slip();
      if (Math.abs(dx) < 20) this.deliver();
    }, 1e9, 'tomas/hold');
  }

  /** Se le escapa de las manos. Se queda mirándolas. */
  private slip(): void {
    const { player } = this.game;
    player.letGo(-this.facing * 160);
    player.shield(700);
    this.game.fx.bubbles(this.x, this.y - 40, 9);
    this.body.setVelocity(0, 0);
    this.perform(() => this.time <= 0 && this.search(), CARRY.dazeMs, 'tomas/look');
  }

  /** «A salvo.» Afuera hay algo que muerde. */
  private deliver(): void {
    const { player, combat, fx } = this.game;
    this.body.setVelocity(0, 0);
    player.letGo(0);
    fx.bubbles(player.x, player.y - 20, 16);
    audio.sfx('zap');
    for (let i = 0; i < 4; i++) fx.spark(player.x + (Math.random() - 0.5) * 40, player.y - 10 - Math.random() * 40);
    player.hurt(2, this.exitX, false, 'shock');
    player.body.setVelocity(-this.facing * 330, -60);
    if (this.carrying) this.carrying = false;
    combat.hitStop(60);
    this.perform(() => this.time <= 0 && this.search(), CARRY.outMs, 'tomas/look');
  }

  /** Lee el nombre, lo cuelga con los demás y descansa. */
  private receive(): void {
    this.body.setVelocity(0, 0);
    this.carrying = false;
    this.tag?.destroy();
    this.tag = undefined;
    this.given++;
    audio.sfx('glint');
    this.game.fx.levelUp(this);
    this.game.player.shield(READ.ms);
    if (this.given >= NAMES) return void super.takeHit({ damage: NAMES, x: this.x, y: this.y, kind: 'melee' });
    this.hp = NAMES - this.given;
    this.game.time.delayedCall(READ.ms * 0.6, () => this.active && this.drop());
    this.perform((dt) => {
      this.body.setVelocity(0, approach(this.body.velocity.y, 8, dt * 0.2));
      if (this.time <= 0) this.search();
    }, READ.ms, 'tomas/look');
  }

  /** Los golpes no le hacen nada: retrocede, como quien se disculpa. */
  override takeHit(hit: Hit): HitResult {
    if (this.hp <= 0 || this.game.player.held) return 'ignored';
    this.flash(90);
    this.body.setVelocity((this.x < hit.x ? -1 : 1) * SHY.speed, this.body.velocity.y);
    this.perform(() => this.time <= 0 && this.search(), SHY.ms, 'tomas/look');
    return 'blocked';
  }
}
