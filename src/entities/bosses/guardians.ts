/** Los cuatro guardianes de la casa Vantorre: el Seto, el Índice, la Vajilla y el Directorio. Ninguno pierde del todo: dejan de tener motivo. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import type { Socket } from '../../systems/shares';
import { lacking } from '../../rush/run';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const FLOOR = 19 * TILE;
const [WEST, EAST] = [2.6 * TILE, 37.4 * TILE];
const within = (x: number): number => Math.min(EAST, Math.max(WEST, x));

// -------------------------------------------------------------- El Seto

const HEDGE = { sip: 0.25, hp: 178, regen: 3.4, bigger: 0.17, tough: 0.5, leapMs: 760, crouchMs: 520, restMs: 760, roarMs: 640, thornSpeed: 190, waterMs: 11500 } as const;

/** Un león de hojas. Crece con el agua de las fuentes: hay que dejarlo sin ella. Cortarlo lo enoja. */
export class Hedge extends Boss {
  readonly title = 'boss.hedge';
  override readonly flammable = true;
  private turn = 0;
  private thirst: number = HEDGE.waterMs;
  private readonly art: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, private readonly wells: readonly Socket[]) {
    super(game, x, FLOOR, 'hedge/idle/0', { w: 66, h: 52, feet: 86 }, HEDGE.hp);
    this.art = game.add.graphics().setDepth(DEPTH.enemy - 1);
    this.once('destroy', () => this.art.destroy());
  }

  /** De cuántas fuentes toma. */
  private get fed(): number {
    return this.wells.filter(({ on }) => on).length;
  }

  begin(): void {
    this.prowl();
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active || this.hp <= 0) return;
    const { fed } = this;
    this.setScale(this.scaleX + (1 + fed * HEDGE.bigger - this.scaleX) * Math.min(1, dt / 500));
    this.art.clear();
    if (this.game.player.frozen) return;
    // Boss rush sin Compartir: no hay cómo cerrarle las fuentes, así que toma bastante menos.
    this.hp = Math.min(this.maxHp, this.hp + (fed * HEDGE.regen * (lacking('share') ? HEDGE.sip : 1) * dt) / 1000);
    for (const well of this.wells) if (well.on) {
      // Se ve por dónde toma: una raíz mojada que va de la fuente a la pata.
      this.art.lineStyle(4, 0x3a7a4a, 0.9).beginPath().moveTo(well.x, FLOOR - 2);
      for (let i = 1; i <= 8; i++) this.art.lineTo(well.x + ((this.x - well.x) * i) / 8, FLOOR - 2 - (i % 2) * 3);
      this.art.strokePath();
      const k = (this.game.time.now / 700) % 1;
      this.art.fillStyle(0x9ae8f8, 0.9).fillCircle(well.x + (this.x - well.x) * k, FLOOR - 4, 3);
    }
    // Sin agua, manda una raíz a abrir otra vez la fuente más lejana.
    this.thirst = fed ? HEDGE.waterMs : this.thirst - dt;
    if (this.thirst > 0) return;
    this.thirst = HEDGE.waterMs;
    const { shares, player, fx } = this.game;
    const far = [...this.wells].sort((a, b) => Math.abs(b.x - player.x) - Math.abs(a.x - player.x))[0];
    const from = shares?.sockets.find((socket) => socket.on && !this.wells.includes(socket));
    if (!far || !from) return;
    from.set(false);
    far.set(true);
    fx.boom(from.x, from.y - 20, 0.8);
    audio.sfx('creak');
  }

  private prowl(): void {
    this.body.setVelocityX(0);
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      this.turn++;
      if (this.turn % 3 === 0) this.roar();
      else if (this.turn % 3 === 1) this.crouch();
      else this.rake();
    }, HEDGE.restMs * (0.55 + 0.45 * this.vigor), 'hedge/idle');
  }

  private crouch(): void {
    audio.sfx('warn');
    this.perform(() => this.time <= 0 && this.leap(), HEDGE.crouchMs, 'hedge/crouch');
  }

  private leap(): void {
    const goal = within(this.game.player.x);
    this.body.setVelocity(((goal - this.x) / HEDGE.leapMs) * 1000, -400);
    audio.sfx('roar');
    this.perform((dt) => {
      if (this.time > HEDGE.leapMs - 90 || !this.body.blocked.down) return void dt;
      this.body.setVelocityX(0);
      this.game.fx.shake(6, 220);
      audio.sfx('boom');
      for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 26, FLOOR, side);
      this.prowl();
    }, 4000, 'hedge/leap');
  }

  /** Se sacude: espinas en abanico. */
  private roar(): void {
    audio.sfx('roar');
    this.perform(() => {
      if (this.time > 0) return;
      const count = 7 + this.fed * 2;
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI + (Math.PI * (i + 0.5)) / count;
        this.game.combat.hazards.thorn(this.x + Math.cos(angle) * 30, this.y - 44 + Math.sin(angle) * 20, Math.cos(angle) * HEDGE.thornSpeed, Math.sin(angle) * HEDGE.thornSpeed);
      }
      audio.sfx('burst');
      this.prowl();
    }, HEDGE.roarMs, 'hedge/roar');
  }

  /** Raíces que salen del suelo, una detrás de otra, hacia Rook. */
  private rake(): void {
    const { game } = this;
    const side = game.player.x > this.x ? 1 : -1;
    audio.sfx('creak');
    for (let i = 0; i < 5; i++) {
      const x = this.x + side * (52 + i * 34);
      if (x < WEST || x > EAST) continue;
      const root = game.add.image(x, FLOOR + 1, ATLAS, 'fx/root12/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setScale(1, 0.12);
      const live = (): boolean => root.active && this.active && this.hp > 0;
      game.time.delayedCall(320 + i * 130, () => {
        if (!live()) return root.destroy();
        game.combat.hazards.strike({ x: x - 9, y: FLOOR - 46, w: 18, h: 46 }, x, { might: 2 });
        audio.sfx('crack');
        game.tweens.add({ targets: root, scaleY: 1, duration: 80, yoyo: true, hold: 220, onComplete: () => root.destroy() });
      });
    }
    this.perform(() => this.time <= 0 && this.prowl(), 1050, 'hedge/roar');
  }

  override takeHit(hit: Hit): HitResult {
    return super.takeHit({ ...hit, damage: hit.damage * (this.fed === 2 && !lacking('share') ? HEDGE.tough : this.fed ? 0.75 : 1) });
  }
}

// ------------------------------------------------------------- El Índice

const INDEX = { hp: 172, forgetMs: 1500, gapMs: 210, slamMs: 520, restMs: 1500, birdMs: 2600, dazeMs: 2100 } as const;
/** Cuatro filas de cajones en cada pared: a qué altura sale cada una, en px sobre el suelo. */
const DRAWERS = [12, 34, 58, 84] as const;

/** Miles de cajones. Ficha lo que hace ruido; a la tercera, responde. Lo que se calla se traspapela. */
export class Indexer extends Boss {
  readonly title = 'boss.index';
  private cards = 0;
  private quiet = 0;
  private lastCard = 0;
  private birds: number = INDEX.birdMs;
  private rows: { side: -1 | 1; lift: number; left: number; out: number }[] = [];
  private readonly art: Phaser.GameObjects.Graphics;
  private readonly deaf: () => void;

  constructor(game: GameScene, x: number) {
    super(game, x, FLOOR, 'index/shut/0', { w: 74, h: 78, feet: 100 }, INDEX.hp);
    this.body.setImmovable(true);
    this.art = game.add.graphics().setDepth(DEPTH.fx);
    this.deaf = game.noise.add({ x, y: FLOOR - 40, hear: (sound) => sound.source === undefined && this.file() });
    this.once('destroy', () => {
      this.art.destroy();
      this.deaf();
    });
  }

  begin(): void {
    this.listen();
  }

  /** Un ruido, una ficha. */
  private file(): void {
    const { now } = this.game.time;
    if (this.rows.length || now - this.lastCard < INDEX.gapMs || this.game.player.frozen || this.hp <= 0) return;
    this.lastCard = now;
    this.cards++;
    this.quiet = 0;
    audio.sfx('stamp');
    if (this.cards >= 3) this.answer();
  }

  private listen(): void {
    this.perform((dt) => {
      this.quiet += dt;
      if (this.quiet > INDEX.forgetMs && this.cards > 0) {
        this.cards--;
        this.quiet = INDEX.forgetMs * 0.45;
        audio.sfx('paper');
      }
      this.birds -= dt * (this.vigor < 0.5 ? 1.5 : 1);
      if (this.birds <= 0) this.scatter();
    }, 1e9, 'index/shut');
  }

  /** Fichas sueltas que planean hasta donde estaba Rook. */
  private scatter(): void {
    this.birds = INDEX.birdMs;
    const { player } = this.game;
    const n = this.vigor < 0.5 ? 5 : 3;
    for (let i = 0; i < n; i++) this.game.time.delayedCall(i * 170, () => {
      if (!this.active || this.hp <= 0 || player.frozen) return;
      const [x, y] = [this.x + (i - (n - 1) / 2) * 18, this.y - 92];
      const [dx, dy] = [player.x - x, player.y - 22 - y];
      const far = Math.hypot(dx, dy) || 1;
      bead(this.game, x, y, (dx / far) * 168, (dy / far) * 168, { frame: 'fx/card/0', lastMs: 3000, radius: 6 });
      audio.sfx('paper');
    });
  }

  /** Tres ruidos: salen los cajones de las paredes, en tres de las cuatro filas. */
  private answer(): void {
    const free = Math.floor(Math.random() * DRAWERS.length);
    this.rows = DRAWERS.flatMap((lift, i) => (i === free ? [] : [{ side: (i % 2 ? 1 : -1) as -1 | 1, lift, left: INDEX.slamMs + i * 130, out: 0 }]));
    audio.sfx('warn');
    this.perform((dt) => {
      for (const row of this.rows) {
        row.left -= dt;
        if (row.left > 0) continue;
        if (row.out === 0) {
          audio.sfx('clank');
          this.game.fx.shake(4, 120);
        }
        row.out += dt;
        const long = Math.min(1, row.out / 150) * 15 * TILE;
        if (row.out < 460) this.game.combat.hazards.strike({ x: row.side < 0 ? TILE : 39 * TILE - long, y: FLOOR - row.lift - 9, w: long, h: 18 }, row.side < 0 ? 0 : 640);
      }
      this.rows = this.rows.filter(({ out }) => out < 620);
      if (this.rows.length) return;
      this.cards = 0;
      // Todo afuera y nada adentro: mientras los guarda, no se defiende.
      this.perform(() => this.time <= 0 && this.listen(), INDEX.dazeMs, 'index/open');
    }, 1e9, 'index/open');
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active) return;
    this.body.setVelocity(0, 0);
    const { art } = this;
    art.clear();
    if (this.hp <= 0) return;
    // Lo que lleva fichado.
    for (let i = 0; i < 3; i++) art.fillStyle(0x1a1420, 0.9).fillRect(this.x - 26 + i * 18, this.y - 122, 15, 11).fillStyle(i < this.cards ? 0xffe8b0 : 0x4a3a34, 1).fillRect(this.x - 25 + i * 18, this.y - 121, 13, 9);
    for (const { side, lift, left, out } of this.rows) {
      const y = FLOOR - lift - 9;
      if (left > 0) {
        art.fillStyle(0xff7a5a, 0.24 + 0.2 * Math.sin(this.game.time.now / 50)).fillRect(side < 0 ? TILE : 24 * TILE, y + 5, 15 * TILE, 8);
        continue;
      }
      const long = (out < 460 ? Math.min(1, out / 150) : 1 - (out - 460) / 160) * 15 * TILE;
      const x = side < 0 ? TILE : 39 * TILE - long;
      art.fillStyle(0x3a2418, 1).fillRect(x, y, long, 18).fillStyle(0x9a6a42, 1).fillRect(x, y + 2, long, 13).fillStyle(0xf0e4c4, 1).fillRect(x, y - 3, Math.max(0, long - 14), 5);
      const face = side < 0 ? x + long - 10 : x;
      art.fillStyle(0xb8824e, 1).fillRect(face, y - 2, 10, 21).fillStyle(0xe8c070, 1).fillRect(face + 3, y + 6, 4, 5);
    }
  }

  override takeHit(hit: Hit): HitResult {
    return super.takeHit({ ...hit, damage: hit.damage * (this.anims.currentAnim?.key === 'index/open' ? 1.5 : 0.8) });
  }
}

// ------------------------------------------------------------ La Vajilla

const CHINA = { hp: 186, glaze: 0.3, crackMs: 4600, restMs: 620, dashMs: 900, dash: 300, warnMs: 560, lift: 118, shards: 9 } as const;
type Shape = 'carriage' | 'hand' | 'dog';

/** Doscientos platos que arman figuras. Con calor se ablandan y con frío se quiebran: hay que hacer las dos cosas, en ese orden. */
export class China extends Boss {
  readonly title = 'boss.china';
  private shape: Shape = 'carriage';
  private soft = false;
  private cracked = 0;
  private turn = 0;

  constructor(game: GameScene, x: number, oven: Socket, cooler: Socket) {
    super(game, x, FLOOR, 'china/carriage/0', { w: 62, h: 54, feet: 92 }, CHINA.hp);
    oven.onChange = (on) => {
      if (!on || this.hp <= 0) return;
      this.soft = true;
      audio.sfx('flare');
    };
    cooler.onChange = (on) => {
      if (!on || !this.soft || this.hp <= 0) return;
      this.soft = false;
      this.cracked = CHINA.crackMs;
      audio.sfx('crack');
      game.fx.shake(5, 260);
      for (let i = 0; i < 6; i++) game.fx.spark(this.x + (i - 2.5) * 14, this.y - 20 - (i % 3) * 18);
    };
    this.once('destroy', () => {
      delete oven.onChange;
      delete cooler.onChange;
    });
  }

  begin(): void {
    this.settle();
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active || this.hp <= 0) return;
    this.cracked -= dt;
    this.setTint(this.cracked > 0 ? 0xbfe8ff : this.soft ? 0xffc89a : 0xffffff);
  }

  private settle(): void {
    this.body.setAllowGravity(true).setVelocityX(0);
    this.setAngle(0);
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      const order: readonly Shape[] = this.vigor < 0.5 ? ['dog', 'hand', 'dog', 'carriage'] : ['carriage', 'hand', 'dog'];
      this.shape = order[this.turn++ % order.length] ?? 'carriage';
      this.gather();
    }, CHINA.restMs * (this.soft ? 1.7 : 1), `china/${this.shape}`);
  }

  /** Se deshace en platos y se arma como otra cosa. */
  private gather(): void {
    audio.sfx('form');
    for (let i = 0; i < 8; i++) this.game.fx.puff(this.x + Math.cos(i) * 34, this.y - 34 + Math.sin(i) * 28, 0.7);
    this.perform(() => {
      if (this.time > 0) return;
      if (this.shape === 'carriage') this.charge();
      else if (this.shape === 'hand') this.rise();
      else this.pounce();
    }, CHINA.warnMs, `china/${this.shape}`);
  }

  private charge(): void {
    const side = this.game.player.x > this.x ? 1 : -1;
    this.face(side);
    audio.sfx('train');
    this.perform(() => {
      this.body.setVelocityX(side * CHINA.dash);
      if (Math.random() < 0.3) this.game.fx.puff(this.x - side * 30, FLOOR - 4, 0.7);
      if (this.time > 0 && !this.body.blocked.left && !this.body.blocked.right && this.x > WEST + 20 && this.x < EAST - 20) return;
      this.spill();
      this.settle();
    }, CHINA.dashMs * 2.2, 'china/carriage');
  }

  /** Lo que se cae del carro: platos que vuelan en arco. */
  private spill(): void {
    this.game.fx.shake(4, 160);
    audio.sfx('glint');
    for (let i = 0; i < CHINA.shards; i++) bead(this.game, this.x, this.y - 50, (i - (CHINA.shards - 1) / 2) * 52, -250 - (i % 3) * 40, { frame: 'fx/plate/0', gravity: 620, radius: 6 });
  }

  /** La mano sube, sigue a Rook y cae abierta. */
  private rise(): void {
    this.body.setAllowGravity(false);
    this.perform(() => {
      const goal = within(this.game.player.x);
      this.body.setVelocity((goal - this.x) * 3.4, (FLOOR - CHINA.lift - this.y) * 5);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      audio.sfx('warn');
      this.perform(() => {
        this.body.setVelocity(0, 0);
        if (this.time > 0) return;
        this.body.setAllowGravity(true).setVelocityY(520);
        this.perform(() => {
          if (!this.body.blocked.down && this.time > 0) return;
          this.game.fx.shake(7, 240);
          audio.sfx('boom');
          for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 24, FLOOR, side);
          this.settle();
        }, 900, 'china/hand');
      }, 300, 'china/hand');
    }, 1150, 'china/hand');
  }

  /** Tres saltos cortos, cada uno a donde Rook está en ese momento. */
  private pounce(): void {
    let hops = this.vigor < 0.5 ? 4 : 3;
    const hop = (): void => {
      if (hops-- <= 0) return this.settle();
      const goal = within(this.game.player.x);
      this.face(goal - this.x);
      this.body.setVelocity((goal - this.x) * 1.9, -300);
      audio.sfx('squeak');
      this.perform(() => this.time < 3350 && this.body.blocked.down && this.landed(hop), 3500, 'china/dog');
    };
    hop();
  }

  private landed(next: () => void): void {
    this.body.setVelocityX(0);
    audio.sfx('clank');
    this.perform(() => this.time <= 0 && next(), 170, 'china/dog');
  }

  override takeHit(hit: Hit): HitResult {
    if (this.cracked > 0) return super.takeHit({ ...hit, damage: hit.damage * 1.7 });
    super.takeHit({ ...hit, damage: hit.damage * (this.soft ? 0.5 : CHINA.glaze) });
    return this.soft ? 'hurt' : 'blocked';
  }
}

// --------------------------------------------------------- El Directorio

const BOARD = { hp: 196, sitMs: 1350, castMs: 1250, restMs: 950, offMs: 3600, pairAt: 0.38 } as const;
/** Los ocho gerentes, en el orden de las sillas. El dibujo es el de cada uno, hecho de luz. */
const CHAIRS = ['ossia', 'corwen', 'hackett', 'varga', 'basalto', 'lucanne', 'kade', 'harrow'] as const;
const LIGHT = 0x8af0ff;

/**
 * Ocho sillas y cinco cargas. MERIDIAN proyecta cómo peleaba cada uno; sin carga en la silla, se quedan discutiendo a oscuras.
 * Una flecha marca quién habla después y cuánto falta: si se le saca la carga antes, nadie toma la palabra.
 */
export class Board extends Boss {
  readonly title = 'boss.board';
  private seat = 0;
  private second?: Phaser.GameObjects.Sprite | undefined;
  private secondSeat = -1;
  private unlit = 0;
  /** Quién sigue, cuánto falta y cuánto era en total. */
  private upNext = -1;
  private wait = 0;
  private whole = 1;
  private readonly art: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, private readonly chairs: readonly Socket[]) {
    super(game, chairs[0]?.x ?? 0, FLOOR, `${CHAIRS[0]}/idle/0`, { w: 30, h: 46, feet: 62 }, BOARD.hp);
    this.body.setAllowGravity(false);
    this.setTint(LIGHT).setAlpha(0.8);
    this.art = game.add.graphics().setDepth(DEPTH.fx);
    chairs.forEach((chair, i) => (chair.onChange = (on) => !on && (i === this.upNext ? this.miss() : (i === this.seat || i === this.secondSeat) && this.cut(i))));
    this.once('destroy', () => {
      this.art.destroy();
      this.second?.destroy();
      chairs.forEach((chair) => delete chair.onChange);
    });
  }

  begin(): void {
    this.convene();
  }

  override flash(ms = 70): void {
    super.flash(ms);
    this.game.time.delayedCall(ms + 10, () => this.active && this.setTint(LIGHT));
  }

  private get powered(): number[] {
    return this.chairs.flatMap(({ on }, i) => (on ? [i] : []));
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active) return;
    this.art.clear();
    const chair = this.chairs[this.upNext];
    if (this.hp <= 0 || !chair || this.unlit > 0 || this.game.player.frozen) return;
    this.wait = Math.max(0, this.wait - dt);
    const { art, game: { time } } = this;
    const full = 1 - this.wait / this.whole;
    const [x, y] = [chair.x, chair.y - 74 + Math.sin(time.now / 130) * 3];
    const color = full > 0.7 ? 0xff7a5a : 0xffd060;
    art.fillStyle(0x120c1e, 0.9).fillTriangle(x - 11, y - 2, x + 11, y - 2, x, y + 13).fillStyle(color, 1).fillTriangle(x - 8, y, x + 8, y, x, y + 10);
    art.fillStyle(0x120c1e, 0.9).fillRect(x - 17, y - 14, 34, 8).fillStyle(color, 1).fillRect(x - 15, y - 12, Math.round(30 * full), 4);
  }

  /** Al que seguía le sacaron la carga: le toca, y no hay nadie. */
  private miss(): void {
    this.upNext = -1;
    audio.sfx('dissolve');
    const chair = this.chairs.find((_, i) => i === this.seat);
    if (chair) this.game.fx.spark(chair.x, chair.y - 40);
    this.cut(this.seat);
  }

  /** Le sacaron la silla en medio de lo que estaba diciendo. */
  private cut(seat: number): void {
    if (this.hp <= 0) return;
    if (seat === this.secondSeat) {
      this.second?.destroy();
      this.second = undefined;
      this.secondSeat = -1;
      return;
    }
    this.unlit = BOARD.offMs;
    this.upNext = -1;
    audio.sfx('dissolve');
    this.game.fx.spark(this.x, this.y - 30);
    this.perform((dt) => {
      this.unlit -= dt;
      this.setAlpha(0.4 + 0.3 * Math.sin(this.game.time.now / 40));
      if (this.unlit > 0) return;
      this.setAlpha(0.8);
      this.convene();
    }, 1e9);
  }

  private show(sprite: Phaser.GameObjects.Sprite, seat: number): void {
    const name = CHAIRS[seat % CHAIRS.length] ?? 'ossia';
    sprite.play(`${name}/idle`, true);
    // Los hay de todos los tamaños: cada uno pisa con sus propios pies.
    sprite.setOrigin(0.5, 1 - 2 / sprite.height).setFlipX(this.game.player.x < sprite.x);
  }

  /** Toma la palabra otro. */
  private convene(): void {
    const free = this.powered.filter((i) => i !== this.seat);
    const seat = this.powered.includes(this.upNext) ? this.upNext : free[Math.floor(Math.random() * free.length)] ?? this.powered[0];
    this.upNext = -1;
    if (seat === undefined) {
      // Con todo apagado se oyen las voces, y nadie sabe quién interrumpe a quién.
      this.perform(() => this.time <= 0 && this.convene(), 700);
      return;
    }
    this.seat = seat;
    const chair = this.chairs[seat];
    if (!chair) return;
    this.body.reset(chair.x, FLOOR);
    this.show(this as unknown as Phaser.GameObjects.Sprite, seat);
    this.face(this.game.player.x - this.x);
    this.setAlpha(0.8);
    audio.sfx('form');
    const others = this.powered.filter((i) => i !== seat);
    const sit = BOARD.sitMs * (0.75 + 0.25 * this.vigor);
    this.upNext = others[Math.floor(Math.random() * others.length)] ?? -1;
    this.whole = this.wait = sit + BOARD.castMs + BOARD.restMs;
    this.second?.destroy();
    this.second = undefined;
    this.secondSeat = -1;
    const spare = others.filter((i) => i !== this.upNext);
    if (this.vigor < BOARD.pairAt && spare.length) {
      this.secondSeat = spare[Math.floor(Math.random() * spare.length)] ?? -1;
      const other = this.chairs[this.secondSeat];
      if (other) {
        this.second = this.game.add.sprite(other.x, FLOOR, ATLAS, 'ossia/idle/0').setDepth(DEPTH.enemy).setTint(0xffb0e0).setAlpha(0.7);
        this.show(this.second, this.secondSeat);
      }
    }
    this.perform(() => {
      if (this.time > 0) return;
      audio.sfx('warn');
      this.cast(this.seat, this.x);
      if (this.second) this.cast(this.secondSeat, this.second.x);
      this.perform(() => this.time <= 0 && this.convene(), BOARD.castMs + BOARD.restMs);
    }, sit);
  }

  /** Cada quien muestra un solo ataque: el que lo hizo gerente. */
  private cast(seat: number, x: number): void {
    const { game } = this;
    const { player, combat: { hazards }, time } = game;
    const side = player.x > x ? 1 : -1;
    const later = (ms: number, run: () => void): void => void time.delayedCall(ms, () => this.active && this.hp > 0 && !player.frozen && run());
    switch (CHAIRS[seat]) {
      case 'ossia': return hazards.fireWall(x + side * 20, side, side > 0 ? EAST : WEST);
      case 'corwen': for (let i = 0; i < 3; i++) later(i * 260, () => hazards.jet(within(player.x + (i - 1) * 60), 620)); return;
      case 'hackett': for (const i of [0, 1, 2]) later(i * 200, () => hazards.disc(x, FLOOR - 50, player.x + (i - 1) * 46, FLOOR - 4)); return;
      case 'varga': for (let i = 0; i < 6; i++) bead(game, x, FLOOR - 50, side * (60 + i * 46), -230 - (i % 2) * 60, { frame: 'fx/ember/0', gravity: 560, radius: 6 }); return;
      case 'basalto': for (let i = 0; i < 4; i++) later(i * 180, () => hazards.stone(x, FLOOR - 60, player.x + (i - 1.5) * 52, FLOOR - 4)); return;
      case 'lucanne': for (const [i, liquid] of (['green', 'blue', 'green'] as const).entries()) later(i * 190, () => hazards.flask(liquid, x, FLOOR - 50, player.x + (i - 1) * 70, FLOOR - 4)); return;
      case 'kade': for (let i = 0; i < 4; i++) later(i * 210, () => hazards.jet(within(player.x), 480, true)); return;
      default: for (let i = 0; i < 3; i++) later(i * 240, () => hazards.missile(x, FLOOR - 70, within(player.x + (i - 1) * 64)));
    }
  }

  override takeHit(hit: Hit): HitResult {
    return super.takeHit({ ...hit, damage: hit.damage * (this.unlit > 0 ? 1.7 : 0.7) });
  }
}
