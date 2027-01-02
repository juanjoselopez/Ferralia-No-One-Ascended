/**
 * La Draga: sigue cavando un río que no llega. Su casco aguanta todo; las palas, no.
 * Si embiste el muro se le traban y queda abierta. Cuando viene la crecida, su cubierta es el único lugar seco.
 */
import type { Element } from '../../config/ailments';
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 92;
const DECK_PX = 47;
const DECK_W = 132;
const WHEEL = { dx: 74, dy: 30 } as const;
const RAM = { warnMs: 760, speed: 270, jamMs: 3400 } as const;
/** Lo que tarda en pasar una crecida completa, con su sirena. */
const SURGE_MS = 6800;
const EDGE = 7 * TILE;

export class Dredge extends Boss {
  readonly title = 'boss.dredge';
  override element: Element | undefined = 'water';
  readonly marks = [0.5];
  onFlood?: () => void;
  /** Medidas del dibujo; también las usa la Draga que queda flotando. */
  static readonly feet = 113;
  static readonly wheelAt = WHEEL;
  private readonly wheel: Phaser.GameObjects.Image;
  private readonly deck: Phaser.Physics.Arcade.Image;
  private jammed = false;
  private turn = 0;
  private spin = 1;
  private readonly floor: number;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'dredge/idle/0', { w: 116, h: 42, feet: Dredge.feet }, HP);
    this.floor = y;
    this.touchDamage = 0;
    this.body.setAllowGravity(false);
    this.setDepth(DEPTH.npc);
    this.wheel = game.add.image(x, y, ATLAS, 'dredge/wheel/0').setDepth(DEPTH.enemy);
    this.deck = game.physics.add.image(x, y - DECK_PX, ATLAS, 'prop/ice').setOrigin(0.5, 0).setVisible(false);
    const body = this.deck.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false).setImmovable(true).setSize(DECK_W, 10).setOffset((this.deck.width - DECK_W) / 2, 0);
    body.checkCollision.down = body.checkCollision.left = body.checkCollision.right = false;
    game.physics.add.collider(game.player, this.deck, undefined, () => game.player.body.velocity.y >= 0 && !game.player.dropping);
    this.once('destroy', () => {
      this.wheel.destroy();
      this.deck.destroy();
    });
    this.loop('dredge/idle');
    this.carryWheel();
  }

  /** La rueda es otra pieza: acompaña al casco también mientras se presenta. */
  private carryWheel(): void {
    this.wheel.setPosition(this.x + this.facing * WHEEL.dx, this.y - WHEEL.dy);
  }

  /** El dibujo mira a la izquierda. */
  override face(direction: number): void {
    super.face(direction);
    this.setFlipX(this.facing > 0);
    this.wheel?.setPosition(this.x + this.facing * WHEEL.dx, this.y - WHEEL.dy);
  }

  private get angry(): boolean {
    return this.vigor <= 0.5;
  }

  /** Rook va sobre la cubierta. */
  private get boarded(): boolean {
    const { player } = this.game;
    return Math.abs(player.x - this.x) < DECK_W / 2 + 8 && player.y < this.y - DECK_PX + 14;
  }

  /** El medio de la cubierta: a dónde se vuelve si la crecida alcanza a Rook. */
  get refuge(): { x: number; y: number } {
    return { x: this.x, y: this.y - DECK_PX };
  }

  begin(): void {
    this.crawl();
  }

  protected override act(dt: number): void {
    super.act(dt);
    this.y = this.floor;
    this.carryWheel();
    this.wheel.setFrame(this.jammed ? 'dredge/wheel/1' : 'dredge/wheel/0');
    this.wheel.rotation += (this.jammed ? 0 : this.spin * this.facing * dt) / 260;
    // La cubierta se mueve con la misma velocidad: así Rook viaja encima.
    this.deck.setVelocityX(this.body.velocity.x);
    if (Math.abs(this.deck.x - this.x) > 3) this.deck.body?.reset(this.x, this.y - DECK_PX);
  }

  private crawl(): void {
    this.spin = 1;
    this.perform(() => {
      const { player } = this.game;
      if (!this.boarded) this.face(this.towardsPlayer());
      const far = Math.abs(player.x - this.x) > 120;
      this.body.setVelocityX(far && !this.boarded ? this.facing * 46 : 0);
      if (this.time > 0) return;
      this.turn++;
      this.body.setVelocityX(0);
      if (this.turn % 5 === 3) this.flood();
      else if (this.turn % 2 === 1) this.ram();
      else this.dig();
    }, this.angry ? 700 : 1100, 'dredge/idle');
  }

  /** Embiste hacia el lado con más camino. En la cubierta se está a salvo. */
  private ram(): void {
    if (this.boarded) this.face(this.x < this.game.room.widthPx / 2 ? 1 : -1);
    audio.sfx('warn');
    this.perform(() => {
      this.spin = 5;
      this.setX(this.x + (Math.floor(this.time / 45) % 2 ? 1 : -1));
      if (this.time > 0) return;
      const way = this.facing;
      audio.sfx('roar');
      this.perform(() => {
        this.body.setVelocityX(way * RAM.speed * (this.angry ? 1.15 : 1));
        const front = this.x + way * WHEEL.dx;
        this.game.combat.hazards.strike({ x: front - 26, y: this.y - 44, w: 52, h: 42 }, front - way * 40);
        if (Math.random() < 0.5) this.game.fx.puff(front, this.y - 6, 1.2);
        const wall = way > 0 ? front > this.game.room.widthPx - 3 * TILE : front < 3 * TILE;
        if (wall) this.jam();
        else if (this.time <= 0) this.crawl();
      }, 2600, 'dredge/dig');
    }, RAM.warnMs, 'dredge/idle');
  }

  private jam(): void {
    this.jammed = true;
    this.body.setVelocityX(0);
    audio.sfx('boom');
    this.game.fx.shake(9, 320);
    for (let i = 0; i < 4; i++) this.game.fx.boom(this.x + this.facing * WHEEL.dx, this.y - 12 - i * 14, 0.8);
    this.perform(() => {
      if (Math.random() < 0.12) this.game.fx.spark(this.x + this.facing * WHEEL.dx, this.y - 30);
      if (this.time > 0) return;
      this.jammed = false;
      // Se destraba hacia atrás, y así no encierra a nadie contra el muro.
      const way = this.facing;
      this.perform(() => {
        this.body.setVelocityX(-way * 90);
        if (this.time <= 0) this.crawl();
      }, 700, 'dredge/idle');
    }, RAM.jamMs, 'dredge/jam');
  }

  /** Cava y lanza paladas de barro. */
  private dig(): void {
    audio.sfx('warn');
    const throws = this.angry ? 3 : 2;
    let thrown = 0;
    this.perform(() => {
      const past = 2000 - this.time;
      if (past > 620 + thrown * 420 && thrown < throws) {
        thrown++;
        audio.sfx('shoot');
        const { player, combat } = this.game;
        for (const off of [-52, 0, 52]) combat.hazards.glob(this.x + this.facing * 44, this.y - 78, player.x + off + (thrown % 2 ? 0 : 26), this.floor - 4);
      }
      if (this.time <= 0) this.crawl();
    }, 2000, 'dredge/dig');
  }

  /** La represa suelta agua. La Draga se queda quieta: es lo que esperaba. */
  private flood(): void {
    this.spin = 0.4;
    this.onFlood?.();
    const middle = this.game.room.widthPx / 2;
    this.perform(() => {
      const gap = middle - this.x;
      this.body.setVelocityX(Math.abs(gap) > 6 && this.time > SURGE_MS - 2600 ? Math.sign(gap) * 70 : 0);
      // En difícil su reloj va más rápido que el agua: no se mueve hasta que baja, o dejaría a Rook sin dónde pararse.
      if (this.time <= 0 && !this.game.flood?.running) this.crawl();
    }, SURGE_MS, 'dredge/idle');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.jammed) return super.takeHit(hit);
    return 'blocked';
  }

  /** Lejos de los muros al empezar. */
  static readonly start = (widthPx: number): number => widthPx - EDGE - 3 * TILE;
}
