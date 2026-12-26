/**
 * El Último Argumento: el arma que hizo el Yermo, y que sigue contando.
 * 1. Inventario: tira por casilleros; donde pega, el suelo se hace vidrio. 2. Victoria: hay tanta luz que no queda agua, y quema.
 * 3. Dos llaves: hacían falta dos personas para encenderlo, y hacen falta dos para apagarlo.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import type { Globe } from '../../systems/globe';
import { approach } from '../actor';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = [150, 160, 3] as const;
const FLOOR = 19;
/** Altura del cuerpo: arriba, contando; abajo, recargando. */
const RAIL = { high: 126, low: 214, ease: 2.6 } as const;
/** Ocho casilleros de cuatro baldosas. */
const CELLS = { count: 8, from: 4, w: 4, most: 5, standMs: 720 } as const;
const COUNT = { beatMs: 400, beats: 3, marks: 3, fireMs: 420, restMs: 480 } as const;
const OPEN = { ms: 3000, late: 0.76 } as const;
const FLASH = { chargeMs: 3300, damage: 2, restMs: 2700, sprayMs: 1150, beads: 7, speed: 118 } as const;
const KEYS = { rounds: 3, volleyMs: 1500, marks: 3, nearPx: 30, turnMs: 1900, slip: 0.2, ecoPx: 290 } as const;

type Cell = 'floor' | 'glass' | 'hole';

export class Argument extends Boss {
  readonly title = 'boss.argument';
  private readonly cells: Cell[] = Array.from({ length: CELLS.count }, () => 'floor');
  private readonly standing: number[] = Array.from({ length: CELLS.count }, () => 0);
  private readonly broken: number[] = [];
  private marks_: number[] = [];
  private firing = 0;
  private goal: number = RAIL.high;
  private exposed = false;
  private heat = 0;
  private spray = 0;
  private readonly art: Phaser.GameObjects.Graphics;
  private readonly glare: Phaser.GameObjects.Rectangle;
  /** Tercera fase: a cuál llave toca ir, y cuánto giró. */
  private turned = 0;
  onKey?: (round: number) => void;

  constructor(game: GameScene, x: number, readonly phase: 0 | 1 | 2, private readonly keys: readonly number[] = []) {
    super(game, x, RAIL.high, 'argus/shut/0', { w: 116, h: 78, feet: 116 }, HP[phase]);
    if (phase === 2) {
      this.hp = HP[2];
      (this as { maxHp: number }).maxHp = HP[2];
    }
    this.body.setAllowGravity(false).setImmovable(true);
    this.face(1);
    this.loop('argus/shut');
    this.art = game.add.graphics().setDepth(DEPTH.fx - 1);
    this.glare = game.add.rectangle(0, 0, 640, 360, 0xfff0c0).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.front + 2).setAlpha(0);
    this.once('destroy', () => {
      this.art.destroy();
      this.glare.destroy();
      this.recall();
      this.mend();
    });
  }

  private get lamps(): readonly Globe[] {
    return this.game.deep?.globes.filter(({ def }) => !def.hidden) ?? [];
  }

  private get daylight(): Globe | undefined {
    return this.game.deep?.globes.find(({ def }) => def.hidden);
  }

  begin(): void {
    if (this.phase === 1) return this.charge();
    if (this.phase === 2) this.loop('argus/aim');
    this.tally();
  }

  // ---------------------------------------------------------- casilleros

  private cellAt(x: number): number {
    return Math.floor((x / TILE - CELLS.from) / CELLS.w);
  }

  private area(cell: number): readonly [x: number, y: number, w: number, h: number] {
    return [CELLS.from + cell * CELLS.w, FLOOR, CELLS.w, 4];
  }

  private breakCell(cell: number): void {
    if (this.cells[cell] === 'hole' || !this.game.sys.isActive()) return;
    this.cells[cell] = 'hole';
    this.broken.push(cell);
    this.game.room.setSolid(this.area(cell), false);
    audio.sfx('crack');
    const x = (CELLS.from + (cell + 0.5) * CELLS.w) * TILE;
    for (let i = 0; i < 6; i++) this.game.fx.spark(x + (i - 2.5) * 10, FLOOR * TILE + 4);
    // Siempre queda dónde pararse: el casillero que se rompió primero vuelve a cerrarse.
    if (this.broken.length > CELLS.most) this.fixCell(this.broken.shift() ?? 0);
    this.steady();
  }

  private fixCell(cell: number): void {
    this.cells[cell] = 'floor';
    this.standing[cell] = 0;
    this.game.room.setSolid(this.area(cell), true);
  }

  /** Todo vuelve a su lugar entre una fase y otra. */
  private mend(): void {
    if (!this.game.sys.isActive()) return;
    this.broken.length = 0;
    this.cells.forEach((kind, i) => kind !== 'floor' && this.fixCell(i));
  }

  /** Quien cae vuelve a donde haya suelo, no a donde lo había. */
  private steady(): void {
    const { safe } = this.game.player;
    if (this.cells[this.cellAt(safe.x)] !== 'hole') return;
    const whole = this.cells.map((kind, i) => ({ kind, x: (CELLS.from + (i + 0.5) * CELLS.w) * TILE })).filter(({ kind }) => kind === 'floor');
    whole.push({ kind: 'floor', x: 2.5 * TILE }, { kind: 'floor', x: 37.5 * TILE });
    whole.sort((a, b) => Math.abs(a.x - safe.x) - Math.abs(b.x - safe.x));
    safe.x = whole[0]?.x ?? 2.5 * TILE;
  }

  private tread(dt: number): void {
    const { player } = this.game;
    const cell = this.cellAt(player.x);
    if (!player.grounded || this.cells[cell] !== 'glass') return;
    this.standing[cell] = (this.standing[cell] ?? 0) + dt;
    if ((this.standing[cell] ?? 0) > CELLS.standMs) this.breakCell(cell);
  }

  // --------------------------------------------------------------- dibujo

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active) return;
    this.body.setAllowGravity(false);
    this.body.setVelocity(0, this.hp > 0 && !this.game.player.frozen ? (this.goal - this.y) * RAIL.ease : 0);
    this.draw();
    if (this.hp <= 0 || this.game.player.frozen) return;
    this.tread(dt);
    if (this.phase === 2) this.turnKeys(dt);
  }

  private draw(): void {
    const { art } = this;
    const { now } = this.game.time;
    art.clear();
    // De dónde cuelga: dos rieles hasta el techo.
    for (const d of [-70, 70]) art.fillStyle(0x3a3440, 1).fillRect(this.x + d - 5, -20, 10, this.y - 96).fillStyle(0x8a8494, 1).fillRect(this.x + d - 5, -20, 3, this.y - 96);
    this.cells.forEach((kind, i) => {
      if (kind !== 'glass') return;
      const [x, , w] = this.area(i);
      const worn = (this.standing[i] ?? 0) / CELLS.standMs;
      art.fillStyle(0x8ae0d8, 0.55).fillRect(x * TILE, FLOOR * TILE, w * TILE, 9).fillStyle(0xf0fffa, 0.9).fillRect(x * TILE, FLOOR * TILE, w * TILE, 2);
      art.lineStyle(1, 0x2a5a60, 0.4 + worn * 0.6);
      for (let k = 0; k < 5; k++) art.lineBetween((x + k * 0.8 + 0.3) * TILE, FLOOR * TILE + 1, (x + k * 0.8 + 0.6 + worn) * TILE, FLOOR * TILE + 9);
    });
    for (const cell of this.marks_) {
      const [x, , w] = this.area(cell);
      if (this.firing > 0) {
        const k = this.firing / COUNT.fireMs;
        for (const [size, color, alpha] of [[1, 0xff9a50, 0.35], [0.7, 0xfff0b0, 0.8], [0.34, 0xffffff, 1]] as const) art.fillStyle(color, alpha * Math.min(1, k * 2)).fillRect((x + (w * (1 - size)) / 2) * TILE, this.y - 20, w * size * TILE, FLOOR * TILE - this.y + 20);
      } else {
        const blink = 0.3 + 0.3 * Math.sin(now / 60);
        art.fillStyle(0xff5a3a, blink).fillRect(x * TILE, FLOOR * TILE - 3, w * TILE, 5).lineStyle(1, 0xff7a5a, blink).strokeRect(x * TILE + 1, this.y, w * TILE - 2, FLOOR * TILE - this.y);
      }
    }
    if (this.phase === 2) this.drawKeys();
  }

  // ---------------------------------------------------------- inventario

  /** Cuenta tres. Siempre marca donde está Rook, y dos más. */
  private tally(): void {
    this.exposed = false;
    this.goal = RAIL.high;
    // En la tercera fase, los extremos donde están las llaves también cuentan.
    const edge = this.phase === 2 ? 1 : 0;
    const here = Math.max(-edge, Math.min(CELLS.count - 1 + edge, this.cellAt(this.game.player.x)));
    const others = Array.from({ length: CELLS.count }, (_, i) => i).filter((i) => i !== here && this.cells[i] !== 'hole').sort(() => Math.random() - 0.5);
    this.marks_ = [here, ...others].slice(0, this.phase === 2 ? KEYS.marks : COUNT.marks);
    let beat = 0;
    this.anims.stop();
    const pace = this.phase === 2 ? 0.8 : 1;
    this.perform(() => {
      if (this.time > 0) return;
      if (beat < COUNT.beats) {
        if (this.phase === 0) this.setFrame(`argus/count/${beat}`);
        audio.sfx('tick');
        beat++;
        this.time = COUNT.beatMs * pace;
        return;
      }
      this.shoot();
    }, 200);
  }

  private shoot(): void {
    this.firing = COUNT.fireMs;
    audio.sfx('boom');
    this.game.fx.shake(7, 260);
    if (this.phase === 0) {
      for (const cell of this.marks_) {
        if (this.cells[cell] === 'glass') this.breakCell(cell);
        else if (this.cells[cell] === 'floor') this.cells[cell] = 'glass';
      }
    }
    const struck = [...this.marks_];
    this.perform((dt) => {
      this.firing -= dt;
      if (this.firing > COUNT.fireMs * 0.35) for (const cell of struck) {
        const [x, , w] = this.area(cell);
        this.game.combat.hazards.strike({ x: x * TILE + 4, y: this.y - 10, w: w * TILE - 8, h: FLOOR * TILE - this.y + 10 }, (x + w / 2) * TILE);
      }
      if (this.time > 0) return;
      this.marks_ = [];
      this.firing = 0;
      if (this.phase === 2) return this.perform(() => this.time <= 0 && this.tally(), KEYS.volleyMs);
      this.perform(() => this.time <= 0 && this.reload(), COUNT.restMs);
    }, COUNT.fireMs);
  }

  /** Baja y abre el iris: cargar lleva tiempo. */
  private reload(): void {
    this.exposed = true;
    this.goal = RAIL.low;
    audio.sfx('gate');
    this.perform(() => this.time <= 0 && this.tally(), OPEN.ms * (this.vigor < 0.5 ? OPEN.late : 1), 'argus/open');
  }

  // ------------------------------------------------------------ victoria

  /** Junta luz. Quien esté en seco cuando la suelte, se quema. */
  private charge(): void {
    this.exposed = false;
    this.goal = RAIL.high + 20;
    this.heat = 0;
    this.spray = FLASH.sprayMs;
    this.lamps.forEach((lamp) => {
      lamp.held = false;
      lamp.set(true);
    });
    this.perform((dt) => {
      this.heat = 1 - Math.max(0, this.time) / FLASH.chargeMs;
      this.daylight?.set(this.lamps.every(({ on }) => on));
      this.glare.setAlpha(this.heat * 0.34 + (this.heat > 0.8 ? 0.08 * Math.sin(this.game.time.now / 40) : 0));
      this.spray -= dt;
      if (this.spray <= 0) this.scatter();
      if (this.time <= 0) this.flare();
    }, FLASH.chargeMs, 'argus/open');
    audio.sfx('hum');
  }

  private scatter(): void {
    this.spray = FLASH.sprayMs;
    const { player } = this.game;
    const [x, y] = [this.x, this.y - 60];
    const base = Math.atan2(player.y - 20 - y, player.x - x);
    for (let i = 0; i < FLASH.beads; i++) {
      const angle = base + (i - (FLASH.beads - 1) / 2) * 0.34;
      bead(this.game, x + Math.cos(angle) * 34, y + Math.sin(angle) * 30, Math.cos(angle) * FLASH.speed, Math.sin(angle) * FLASH.speed, { frame: 'fx/ember/0', lastMs: 3000, radius: 6 });
    }
    audio.sfx('flare');
  }

  private flare(): void {
    const { player, deep, fx } = this.game;
    this.glare.setAlpha(0);
    fx.whiteout(320);
    fx.shake(8, 420);
    audio.sfx('maker');
    if (deep?.wet(player.x, player.y - 20, true)) fx.bubbles(player.x, player.y - 20, 14);
    else player.hurt(FLASH.damage, this.x, false, 'fire');
    this.exposed = true;
    this.goal = RAIL.low - 24;
    this.perform(() => this.time <= 0 && this.charge(), FLASH.restMs, 'argus/aim');
  }

  // ---------------------------------------------------------- dos llaves

  private readonly round = { at: 0 };

  /** Rook en una punta; Eco vuela a la otra y la espera ahí, aunque haya que esquivar. Solo giran si están los dos. */
  private turnKeys(dt: number): void {
    const { player, eco } = this.game;
    const side = this.keys.findIndex((key) => Math.abs(player.x - key) < KEYS.nearPx && player.grounded);
    const ready = side >= 0 && !(this.round.at > 0 && side === this.used);
    const other = ready ? this.keys[1 - side] : undefined;
    if (other !== undefined) this.escort = { x: this.escort?.x ?? eco?.x ?? player.x, goal: other };
    const { escort } = this;
    if (escort) {
      if (eco) eco.led = true;
      escort.x = approach(escort.x, escort.goal, (KEYS.ecoPx * dt) / 1000);
      eco?.setPosition(escort.x, FLOOR * TILE - 44 + Math.sin(this.game.time.now / 200) * 2);
    }
    if (!ready || !escort || Math.abs(escort.x - escort.goal) > 4) {
      this.turned = Math.max(0, this.turned - dt * KEYS.slip);
      return;
    }
    if (Math.floor(this.turned / 260) !== Math.floor((this.turned + dt) / 260)) audio.sfx('tick');
    this.turned += dt;
    if (this.turned < KEYS.turnMs) return;
    this.turned = 0;
    this.used = side;
    this.recall();
    this.round.at++;
    audio.sfx('gate');
    this.game.fx.shake(9, 520);
    this.marks_ = [];
    this.onKey?.(this.round.at);
    super.takeHit({ damage: 1, x: this.x, y: this.y, kind: 'melee' });
  }

  /** Eco vuelve con Rook. */
  private recall(): void {
    this.escort = undefined;
    const { eco } = this.game;
    if (eco) eco.led = false;
  }

  private used = -1;
  private escort?: { x: number; goal: number } | undefined;

  private drawKeys(): void {
    const { art } = this;
    const k = Math.min(1, this.turned / KEYS.turnMs);
    this.keys.forEach((x, i) => {
      const y = FLOOR * TILE - 62;
      const ready = this.round.at === 0 || i !== this.used;
      art.lineStyle(4, 0x1a1828, 0.8).strokeCircle(x, y, 9);
      if (ready) art.fillStyle(0xffe8a0, 0.35 + 0.25 * Math.sin(this.game.time.now / 180)).fillTriangle(x - 5, y - 20, x + 5, y - 20, x, y - 13);
      if (k <= 0) return;
      art.lineStyle(3, 0x8af0c8, 1).beginPath();
      art.arc(x, y, 9, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k).strokePath();
    });
  }

  override takeHit(hit: Hit): HitResult {
    if (this.phase === 2 || (this.phase === 0 && !this.exposed)) return 'blocked';
    return super.takeHit(this.phase === 1 ? { ...hit, damage: hit.damage * (this.exposed ? 1.25 : 0.5) } : hit);
  }
}
