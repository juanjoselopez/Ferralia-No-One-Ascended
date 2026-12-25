/**
 * La Colada: años de metal sobrante que aprendieron a moverse. Al rojo no hay quien la toque.
 * Sale debajo de Rook; si se la lleva bajo un enfriador, el agua la vuelve hierro quebradizo.
 */
import type { Element } from '../../config/ailments';
import * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { Rect } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { flame } from '../../systems/furnace';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 78;
const REAR_PX = 112;
const COLD_MS = 4300;
/** Columnas de los tres enfriadores y altura a la que cuelgan. */
export const COOLERS = [9, 20, 31] as const;
const COOLER_ROW = 7;
const REFILL_MS = 4200;
const COILS = 7;

interface Cooler {
  x: number;
  image: Phaser.GameObjects.Image;
  ready: number;
}

export class Colada extends Boss {
  readonly title = 'boss.colada';
  override element: Element | undefined = 'fire';
  readonly marks = [0.5];
  private readonly coils: Phaser.GameObjects.Image[];
  private readonly coolers: Cooler[];
  private readonly trail: { x: number; y: number }[] = [];
  private readonly floor: number;
  private cold = false;
  private hidden = true;
  private turn = 0;
  private spat = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y + 90, 'colada/hot/0', { w: 46, h: 38, feet: 50 }, HP);
    this.floor = y;
    this.body.setAllowGravity(false);
    this.setDepth(DEPTH.tiles - 1);
    this.coils = Array.from({ length: COILS }, (_, i) => game.add.image(x, y + 90, ATLAS, 'colada/coil/0').setDepth(DEPTH.tiles - 2 - i * 0.01).setScale(1 - i * 0.06));
    this.coolers = COOLERS.map((column) => this.addCooler(column * TILE));
    this.once('destroy', () => this.coils.forEach((coil) => coil.destroy()));
    this.loop('colada/hot');
  }

  private addCooler(x: number): Cooler {
    const { game } = this;
    const y = COOLER_ROW * TILE;
    game.add.rectangle(x, 0, 8, y, 0x3a4a60).setOrigin(0.5, 0).setDepth(DEPTH.prop);
    const image = game.add.image(x, y, ATLAS, 'prop/bigcooler').setOrigin(0.5, 0).setDepth(DEPTH.prop + 1);
    const cooler: Cooler = { x, image, ready: 0 };
    game.combat.hittables.push({ rect: { x: x - 46, y, w: 92, h: 30 }, onHit: () => this.pour(cooler) });
    return cooler;
  }

  private pour(cooler: Cooler): void {
    const { game } = this;
    if (cooler.ready > game.time.now) return audio.sfx('clank');
    cooler.ready = game.time.now + REFILL_MS;
    cooler.image.setTint(0x6a6a7a);
    game.time.delayedCall(REFILL_MS, () => cooler.image.active && cooler.image.clearTint());
    audio.sfx('splash');
    const jet = game.add.sprite(cooler.x, this.floor + 2, ATLAS, 'fx/jet/0').setOrigin(0.5, 1).setScale(2.4, 1).setCrop(0, 90, 60, 400).setDepth(DEPTH.fx).setTint(0xb8f0ff).play('fx/jet');
    game.time.delayedCall(620, () => jet.destroy());
    if (!this.cold && !this.hidden && Math.abs(this.x - cooler.x) < 54) this.quench();
  }

  begin(): void {
    this.body.checkCollision.none = true;
    this.setCollideWorldBounds(false);
    this.lurk();
  }

  private get angry(): boolean {
    return this.vigor <= 0.5;
  }

  protected override act(dt: number): void {
    super.act(dt);
    const last = this.trail[0];
    if (!last || Math.hypot(last.x - this.x, last.y - this.y) > 3) this.trail.unshift({ x: this.x, y: this.y });
    if (this.trail.length > 90) this.trail.pop();
    this.coils.forEach((coil, i) => {
      const at = this.trail[Math.min(this.trail.length - 1, (i + 1) * 6)];
      if (at) coil.setPosition(at.x, at.y - 20);
    });
  }

  private moveTo(x: number, y: number): void {
    this.body.reset(x, y);
  }

  private lurk(): void {
    this.hidden = true;
    this.touchDamage = 0;
    this.trail.length = 0;
    this.moveTo(this.x, this.floor + 110);
    this.perform(() => {
      if (this.time > 0) return;
      this.turn++;
      if (this.turn % 3 === 0) this.rush();
      else this.stalk();
    }, this.angry ? 500 : 900);
  }

  /** Busca a Rook desde abajo. Los enfriadores gotean: si Rook está bajo uno, sale justo ahí. */
  private stalk(): void {
    const { player, room, fx } = this.game;
    const near = this.coolers.find(({ x }) => Math.abs(x - player.x) < 56);
    const goal = near?.x ?? Phaser.Math.Clamp(player.x, 4 * TILE, room.widthPx - 4 * TILE);
    audio.sfx('warn');
    fx.shake(3, 500);
    this.perform(() => {
      if (Math.random() < 0.6) fx.boom(goal + (Math.random() - 0.5) * 44, this.floor - 4, 0.5);
      if (this.time > 0) return;
      this.moveTo(goal, this.floor + 100);
      this.hidden = false;
      this.touchDamage = 1;
      this.face(this.towardsPlayer());
      audio.sfx('boom');
      fx.shake(6, 200);
      this.perform(() => {
        this.moveTo(goal, this.floor + 100 - (100 + REAR_PX) * Math.min(1, 1 - this.time / 300));
        if (this.time <= 0) this.rear(goal);
      }, 300, 'colada/hot');
    }, 720);
  }

  private rear(x: number): void {
    this.spat = 0;
    const every = this.angry ? 620 : 860;
    const total = 2600;
    this.perform(() => {
      const past = total - this.time;
      this.face(this.towardsPlayer());
      this.moveTo(x + Math.sin(past / 260) * 8, this.floor - REAR_PX + Math.sin(past / 190) * 5);
      if (past > (this.spat + 1) * every) {
        this.spat++;
        this.spit();
      }
      if (this.time <= 0) this.dive(x);
    }, total, 'colada/hot');
  }

  private spit(): void {
    const { player, combat } = this.game;
    audio.sfx('shoot');
    const angle = Math.atan2(player.y - 14 - (this.y - 20), player.x - this.x);
    for (const turn of this.angry ? [-0.24, 0.1] : [0]) combat.hazards.spit(this.x + this.facing * 26, this.y - 20, Math.cos(angle + turn) * 190, Math.sin(angle + turn) * 190, true);
  }

  private dive(x: number): void {
    const from = this.y;
    this.perform(() => {
      this.moveTo(x, from + (this.floor + 100 - from) * Math.min(1, 1 - this.time / 280));
      if (this.time > 0) return;
      for (const side of [-1, 1]) flame(this.game, x + side * 30, this.floor, 1700);
      this.lurk();
    }, 280);
  }

  /** Salta de lado a lado y deja caer gotas de fuego. Se pasa por debajo. */
  private rush(): void {
    const { player, room, fx } = this.game;
    const side = player.x < room.widthPx / 2 ? -1 : 1;
    const [from, to] = side < 0 ? [room.widthPx - 4 * TILE, 4 * TILE] : [4 * TILE, room.widthPx - 4 * TILE];
    audio.sfx('warn');
    this.perform(() => {
      if (Math.random() < 0.6) fx.boom(from + (Math.random() - 0.5) * 44, this.floor - 4, 0.5);
      if (this.time > 0) return;
      this.hidden = false;
      this.touchDamage = 1;
      this.face(to - from);
      const total = 1500;
      let drops = 0;
      audio.sfx('boom');
      this.perform(() => {
        const k = 1 - this.time / total;
        this.moveTo(from + (to - from) * k, this.floor + 60 - Math.sin(k * Math.PI) * 230);
        if (k > (drops + 1) * 0.2 && drops < 4) {
          drops++;
          flame(this.game, this.x, this.floor, 1500);
        }
        if (this.time <= 0) this.lurk();
      }, total, 'colada/hot');
    }, 700);
  }

  private quench(): void {
    const { fx } = this.game;
    this.cold = true;
    this.touchDamage = 0;
    audio.sfx('gate');
    fx.shake(8, 260);
    for (let i = 0; i < 5; i++) fx.puff(this.x + (Math.random() - 0.5) * 60, this.y - Math.random() * 60, 1.6);
    this.coils.forEach((coil) => coil.setFrame('colada/coldcoil/0'));
    const from = this.y;
    const x = this.x;
    this.perform(() => {
      this.moveTo(x, Math.min(this.floor, from + ((COLD_MS - this.time) / 240) ** 2 * 100));
      if (this.time < 700) this.setTint(Math.floor(this.time / 90) % 2 ? 0xff9a5a : 0xffffff);
      if (this.time > 0) return;
      this.cold = false;
      this.clearTint();
      this.coils.forEach((coil) => coil.setFrame('colada/coil/0'));
      this.game.fx.boom(x, this.floor - 20, 1.6);
      for (const side of [-1, 1] as const) this.game.combat.hazards.wave(x + side * 30, this.floor, side);
      this.dive(x);
    }, COLD_MS, 'colada/cold');
  }

  override shock(): void {
    this.flash(120);
  }

  override hitbox(): Rect {
    return this.hidden ? { x: this.x, y: this.floor + 400, w: 1, h: 1 } : super.hitbox();
  }

  override takeHit(hit: Hit): HitResult {
    return this.cold ? super.takeHit(hit) : 'blocked';
  }
}
