/**
 * MERIDIAN: la certeza. No quiere hacer daño; le da la cuenta.
 * 1. Tiene cinco cargas para ocho tramos de suelo, y las mueve. Las tres que faltan las lleva puestas: a golpes, las suelta. 2. Tira donde ya pasó una vez: SIBYL lo muestra un segundo antes.
 * 3. Duda. Eco pasa lista, y por cada pueblo que contesta cae una carga. Hay ocho puertas.
 */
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
import type { Finisher } from '../ultimate';

const FLOOR = 19 * TILE;
const CELL = { count: 8, from: 2 * TILE, w: 4.5 * TILE } as const;
const HP = [120, 150, 8] as const;
const HIGH = FLOOR - 128;
/** Abajo se le llega de pie, sin saltar. */
const LOW = FLOOR - 6;
const SPARE = 3;
const MOVE = { everyMs: 6200, warnMs: 1500 } as const;
/** El suelo sin carga: cuánto aguanta parado ahí antes de quemar, y cada cuánto vuelve a quemar. */
const TREAD = { graceMs: 1000, everyMs: 1100 } as const;
/** Qué parte de su vida hay que quitarle para que suelte una carga, y cuánto le entra mientras se cubre o cuando ya no puede. */
const GUARD = { shed: 0.075, covered: 0.55, open: 1.6, doubt: 0.3 } as const;
/** Va y viene por su cuenta, sin seguir a Rook. */
const ROAM = { ms: 2300, wide: 215, nearPx: 104, lowMs: 5200, highMs: 2600 } as const;
const VOLLEY = { everyMs: 3300, warnMs: 520, count: 3, speed: 135 } as const;
const OPEN_MS = 7600;
const BEAM = { warnMs: 1200, liveMs: 380, halfPx: 26 } as const;
const ROLL = { everyMs: 2600, reachPx: 26 } as const;
/** Ataque final: dos espirales que giran al revés una de otra, y después el registro se cierra desde las puntas hacia el centro. */
const SURE = { ms: 3400, everyMs: 190, arms: 2, turn: 0.31, speed: 128, closeMs: 3500, stepMs: 380 } as const;

interface Beam {
  x: number;
  left: number;
  live: number;
  ghost?: Phaser.GameObjects.Image;
}

export class Meridian extends Boss {
  readonly title = 'boss.meridian';
  get rounds(): readonly [number, number] {
    return [this.phase, 3];
  }
  private goal = { x: 320, y: HIGH };
  private beams: Beam[] = [];
  /** Cargas que lleva puestas. */
  private ring = SPARE;
  private exposed = 0;
  private shift = 0;
  private next: { from: number; to: number; left: number } | undefined;
  private burnt = 0;
  private beat = 0;
  private wave = 0;
  /** Daño que lleva recibido desde la última carga que soltó. */
  private worn = 0;
  private cycle = 0;
  private aim = 0;
  /** Las que ya cayeron y nadie levantó. */
  private drops: Phaser.GameObjects.Image[] = [];
  private roll = 0;
  private called = 0;
  private readonly art: Phaser.GameObjects.Graphics;
  onCall?: (n: number) => void;

  constructor(game: GameScene, readonly phase: 0 | 1 | 2, private readonly cells: readonly Socket[]) {
    super(game, 320, HIGH, 'meridian/calm/0', { w: 54, h: 54, feet: 78 }, HP[phase]);
    if (phase === 2) {
      this.hp = HP[2];
      (this as { maxHp: number }).maxHp = HP[2];
    }
    this.body.setAllowGravity(false);
    this.touchDamage = 0;
    this.art = game.add.graphics().setDepth(DEPTH.fx - 1);
    this.once('destroy', () => {
      this.art.destroy();
      this.beams.forEach(({ ghost }) => ghost?.destroy());
      this.drops.forEach((drop) => drop.destroy());
    });
  }

  static center(cell: number): number {
    return CELL.from + (cell + 0.5) * CELL.w;
  }

  begin(): void {
    this.shift = MOVE.everyMs * 0.6;
    this.beat = 1800;
    this.roll = 900;
    this.idle();
  }

  private idle(): void {
    this.perform(() => undefined, 1e9, this.phase === 2 ? 'meridian/doubt' : 'meridian/calm');
  }

  protected override finisher(): Finisher {
    return { name: 'ult.meridian', poses: ['meridian/calm', 'meridian/calm', 'meridian/doubt'], ms: SURE.closeMs + SURE.stepMs * 2 + BEAM.warnMs + BEAM.liveMs, cast: (cue) => {
      for (let i = 0; i * SURE.everyMs < SURE.ms; i++) cue(i * SURE.everyMs, () => {
        if (i % 3 === 0) audio.sfx('glint');
        for (const way of [-1, 1]) for (let arm = 0; arm < SURE.arms; arm++) {
          const angle = way * i * SURE.turn + (arm / SURE.arms) * Math.PI * 2;
          bead(this.game, this.x, this.y - 28, Math.cos(angle) * SURE.speed, Math.sin(angle) * SURE.speed, { frame: 'fx/ember/0', lastMs: 3600, radius: 5 });
        }
      });
      // Quedan los dos tramos del medio.
      cue(SURE.closeMs, () => [0, 1, 2].forEach((k) => [k, CELL.count - 1 - k].forEach((cell) => this.foretell(cell, k * SURE.stepMs))));
    } };
  }

  /** Se queda en el centro y no mueve ninguna carga: el suelo, mientras tanto, no quema. */
  private hush(): void {
    this.goal = { x: 320, y: HIGH };
    this.burnt = 0;
  }

  private cellOf(x: number): number {
    return Math.max(0, Math.min(CELL.count - 1, Math.floor((x - CELL.from) / CELL.w)));
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active) return;
    const { player } = this.game;
    const alive = this.hp > 0 && !player.frozen;
    this.body.setVelocity(alive ? (this.goal.x - this.x) * 2.2 : 0, alive ? (this.goal.y - this.y) * 2.8 : 0);
    if (alive) {
      if (this.ultimate.busy) this.hush();
      else if (this.phase === 0) this.certainty(dt);
      else if (this.phase === 1) this.record(dt);
      else this.doubt(dt);
      this.fireBeams(dt);
    }
    this.draw();
  }

  // ---------------------------------------------------------- la certeza

  private certainty(dt: number): void {
    const { player } = this.game;
    if (this.exposed > 0) {
      this.exposed -= dt;
      this.goal = { x: 320, y: LOW };
      if (this.exposed <= 0) this.recount();
      return;
    }
    if (!this.next && this.aim <= 0 && this.unleash(() => this.idle())) return;
    this.gather();
    // Pasa abajo la mayor parte del tiempo: ahí se le llega con cualquier arma. Arriba, tira.
    this.cycle = (this.cycle + dt) % (ROAM.lowMs + ROAM.highMs);
    const low = this.cycle < ROAM.lowMs;
    let x = 320 + Math.sin(this.game.time.now / ROAM.ms) * ROAM.wide;
    // Abajo no lo esquiva: se le puede pegar. Arriba se aparta, para no tirar desde encima.
    if (!low && Math.abs(x - player.x) < ROAM.nearPx) x = player.x + (x < player.x ? -1 : 1) * ROAM.nearPx;
    if (x < 70 || x > 570) x = player.x + (player.x < 320 ? 1 : -1) * ROAM.nearPx;
    this.goal = { x, y: low ? LOW : HIGH };
    this.tread(dt);
    this.shift -= dt;
    if (this.next) {
      this.next.left -= dt;
      if (this.next.left <= 0) {
        const { from, to } = this.next;
        this.next = undefined;
        if (this.cells[from]?.on && !this.cells[to]?.on) {
          this.cells[from].set(false);
          this.cells[to]?.set(true);
          audio.sfx('gate');
        }
      }
    } else if (this.shift <= 0) {
      this.shift = MOVE.everyMs * (0.75 + 0.25 * this.vigor);
      const lit = this.cells.flatMap(({ on }, i) => (on ? [i] : []));
      const dark = this.cells.flatMap(({ on }, i) => (on ? [] : [i]));
      const from = lit[Math.floor(Math.random() * lit.length)];
      const to = dark[Math.floor(Math.random() * dark.length)];
      if (from !== undefined && to !== undefined) {
        this.next = { from, to, left: MOVE.warnMs };
        audio.sfx('tick');
      }
    }
    // Avisa antes de tirar, y solo tira desde arriba.
    if (this.aim > 0) {
      this.aim -= dt;
      if (this.aim <= 0) this.volley(VOLLEY.count, VOLLEY.speed);
      return;
    }
    this.beat -= dt;
    if (this.beat > 0 || low) return;
    this.beat = VOLLEY.everyMs * (0.75 + 0.25 * this.vigor);
    this.aim = VOLLEY.warnMs;
    audio.sfx('warn');
  }

  /** El suelo sin carga no sostiene: quema a quien se queda. */
  private tread(dt: number): void {
    const { player, ui } = this.game;
    const dark = player.grounded && !this.cells[this.cellOf(player.x)]?.on;
    this.burnt = dark ? this.burnt + dt : Math.max(0, this.burnt - dt * 2);
    if (this.burnt < TREAD.graceMs) return;
    this.burnt = TREAD.graceMs - TREAD.everyMs;
    player.hurt(1, player.x + 1, false, 'shock');
    if (this.game.once('meridian.floor')) ui.hint('hint.dark12', 6000);
  }

  /** Suelta una de las que lleva: cae cerca, y queda en el suelo hasta que alguien la levante. */
  private shed(): void {
    if (this.ring <= 0) return;
    this.ring--;
    audio.sfx('eco');
    this.game.fx.spark(this.x, this.y - 30);
    this.fall(Math.max(48, Math.min(592, this.x + (this.game.player.x < this.x ? -46 : 46))), this.y - 20);
  }

  private fall(x: number, y: number): void {
    const drop = this.game.add.image(x, y, ATLAS, 'fx/share/0').setDepth(DEPTH.fx);
    this.game.tweens.add({ targets: drop, y: FLOOR - 16, duration: 800, ease: 'Bounce.out' });
    this.drops.push(drop);
  }

  /** Se levantan pasando por encima, de a una. */
  private gather(): void {
    const { player, shares } = this.game;
    this.drops = this.drops.filter((drop) => {
      if (!shares || shares.held || Math.abs(drop.x - player.x) > ROLL.reachPx || Math.abs(drop.y - player.y + 18) > 46) return true;
      shares.held = true;
      audio.sfx('pickup');
      drop.destroy();
      return false;
    });
  }

  /** Los ocho tramos con luz: no le queda con qué cubrirse. */
  settle(): void {
    if (this.phase !== 0 || this.exposed > 0 || !this.cells.every(({ on }) => on)) return;
    this.exposed = OPEN_MS;
    this.next = undefined;
    this.aim = this.worn = 0;
    if (this.game.once('meridian.open')) this.game.ui.hint('hint.open12', 4000);
    audio.sfx('maker');
    this.game.fx.shake(5, 300);
    this.loop('meridian/doubt');
  }

  private recount(): void {
    this.ring = SPARE;
    this.shift = MOVE.everyMs;
    this.loop('meridian/calm');
    audio.sfx('hum');
    [...this.cells].sort(() => Math.random() - 0.5).slice(0, SPARE).forEach((cell) => cell.set(false));
  }

  private volley(n: number, speed: number): void {
    const { player } = this.game;
    const base = Math.atan2(player.y - 20 - this.y + 30, player.x - this.x);
    audio.sfx('glint');
    for (let i = 0; i < n; i++) {
      const angle = base + (i - (n - 1) / 2) * 0.3;
      bead(this.game, this.x + Math.cos(angle) * 36, this.y - 30 + Math.sin(angle) * 36, Math.cos(angle) * speed, Math.sin(angle) * speed, { frame: 'fx/ember/0', lastMs: 3200, radius: 6 });
    }
  }

  // --------------------------------------------------------- el registro

  private record(dt: number): void {
    this.goal = { x: 320 + Math.sin(this.game.time.now / 1500) * 190, y: this.beams.length ? HIGH : LOW };
    if (!this.beams.length && this.unleash(() => this.idle())) return;
    this.beat -= dt;
    if (this.beat > 0) return;
    this.wave++;
    const quick = this.vigor < 0.5;
    this.beat = quick ? 3300 : 4100;
    // Tres formas de caer: uno de cada dos, un barrido, o todos menos dos.
    const all = Array.from({ length: CELL.count }, (_, i) => i);
    const kind = this.wave % 3;
    if (kind === 1) all.filter((i) => i % 2 === this.wave % 2).forEach((i) => this.foretell(i, 0));
    else if (kind === 2) all.forEach((i) => this.foretell(this.wave % 2 ? i : CELL.count - 1 - i, i * 190));
    else {
      const safe = Math.floor(Math.random() * (CELL.count - 1));
      all.filter((i) => i !== safe && i !== safe + 1).forEach((i) => this.foretell(i, 0));
    }
  }

  /** Una silueta donde ya cayó una vez. */
  private foretell(cell: number, wait: number): void {
    const x = Meridian.center(cell);
    const ghost = this.game.add.image(x, FLOOR + 1, ATLAS, `fx/maker12/${cell % 3}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 6).setAlpha(0);
    this.game.tweens.add({ targets: ghost, alpha: 0.85, delay: wait, duration: 220 });
    this.beams.push({ x, left: BEAM.warnMs + wait, live: BEAM.liveMs, ghost });
  }

  private fireBeams(dt: number): void {
    this.beams = this.beams.filter((beam) => {
      beam.left -= dt;
      if (beam.left > 0) return true;
      if (beam.live === BEAM.liveMs) {
        audio.sfx('flare');
        this.game.fx.shake(4, 140);
        beam.ghost?.destroy();
      }
      beam.live -= dt;
      this.game.combat.hazards.strike({ x: beam.x - BEAM.halfPx, y: 32, w: BEAM.halfPx * 2, h: FLOOR - 32 }, beam.x, { might: 2 });
      return beam.live > 0;
    });
  }

  // ------------------------------------------------------------- la duda

  private doubt(dt: number): void {
    const { player } = this.game;
    this.goal = { x: 320 + Math.sin(this.game.time.now / 700) * 220, y: HIGH - 8 + Math.sin(this.game.time.now / 460) * 18 };
    this.roll -= dt;
    // Siempre hay una más en camino, pero nunca más de dos en el suelo.
    if (this.roll <= 0 && this.called < CELL.count && this.drops.length < 2) {
      this.roll = ROLL.everyMs;
      this.onCall?.(this.called++);
      this.fall(64 + Math.random() * 512, 40);
    }
    this.gather();
    this.beat -= dt;
    if (this.beat > 0) return;
    this.beat = 1700;
    this.wave++;
    // Sin orden: a veces donde está Rook, a veces en cualquier lado.
    if (this.wave % 2) this.volley(3, 160);
    else for (const cell of new Set([this.cellOf(player.x), Math.floor(Math.random() * CELL.count)])) {
      this.beams.push({ x: Meridian.center(cell), left: 950, live: BEAM.liveMs });
    }
  }

  /** Otra puerta con luz. */
  answered(): void {
    if (this.phase !== 2 || this.hp <= 0) return;
    this.game.fx.whiteout(140);
    audio.sfx('chime1');
    super.takeHit({ damage: 1, x: this.x, y: this.y, kind: 'melee' });
  }

  override takeHit(hit: Hit): HitResult {
    // Boss rush sin Compartir: las puertas no se encienden, y hay que hacerlo a golpes.
    if (this.phase === 2) return lacking('share') ? super.takeHit({ ...hit, damage: hit.damage * GUARD.doubt }) : 'blocked';
    if (this.phase === 1) return super.takeHit(hit);
    if (this.exposed > 0) return super.takeHit({ ...hit, damage: hit.damage * GUARD.open });
    // Cubierto le entra menos, pero cada tanto golpe se le cae una de las cargas que lleva.
    const before = this.hp;
    const result = super.takeHit({ ...hit, damage: hit.damage * GUARD.covered });
    this.worn += before - this.hp;
    if (this.worn >= this.maxHp * GUARD.shed && this.hp > 0 && this.ring > 0) {
      this.worn = 0;
      this.shed();
    }
    return result;
  }

  // -------------------------------------------------------------- dibujo

  private draw(): void {
    const { art } = this;
    const { now } = this.game.time;
    art.clear();
    if (this.phase === 0) this.floor(now);
    for (let i = 0; i < this.ring && this.phase === 0; i++) {
      const angle = now / 640 + (i * Math.PI * 2) / SPARE;
      art.fillStyle(0xffd060, 0.35).fillCircle(this.x + Math.cos(angle) * 52, this.y - 26 + Math.sin(angle) * 17, 11).fillStyle(0xfff6d8, 1).fillCircle(this.x + Math.cos(angle) * 52, this.y - 26 + Math.sin(angle) * 17, 5);
    }
    // Va a tirar: se le cierra un aro.
    if (this.aim > 0) art.lineStyle(3, 0xff8a5a, 0.9).strokeCircle(this.x, this.y - 28, 30 + (this.aim / VOLLEY.warnMs) * 34);
    // Sin nada que lo cubra, late.
    if (this.exposed > 0) art.lineStyle(2, 0xfff0c0, 0.5 + 0.4 * Math.sin(now / 70)).strokeCircle(this.x, this.y - 28, 44 + Math.sin(now / 110) * 4);
    for (const drop of this.drops) art.fillStyle(0xffe08a, 0.16 + 0.08 * Math.sin(now / 120)).fillRect(drop.x - 7, 32, 14, FLOOR - 32);
    for (const { x, left, live, ghost } of this.beams) {
      if (left > 0) {
        if (!ghost || left < 420) art.fillStyle(0xffd070, 0.16 + 0.12 * Math.sin(now / 40)).fillRect(x - BEAM.halfPx, 32, BEAM.halfPx * 2, FLOOR - 32);
        continue;
      }
      const k = live / BEAM.liveMs;
      art.fillStyle(0xffe090, 0.4 * k).fillRect(x - BEAM.halfPx, 32, BEAM.halfPx * 2, FLOOR - 32).fillStyle(0xffffff, 0.95 * k).fillRect(x - BEAM.halfPx * 0.5, 32, BEAM.halfPx, FLOOR - 32);
    }
  }

  /** Los ocho tramos: el que no tiene carga echa chispas, más altas cuanto más tiempo lleva Rook parado ahí. */
  private floor(now: number): void {
    const { art } = this;
    const { player } = this.game;
    const here = this.cellOf(player.x);
    this.cells.forEach(({ on }, i) => {
      const x = CELL.from + i * CELL.w;
      const leaving = this.next?.from === i && Math.floor(now / 110) % 2 === 0;
      art.fillStyle(on && !leaving ? 0xffe8a8 : 0x3a1440, 0.95).fillRect(x + 1, FLOOR - 1, CELL.w - 2, 6);
      if (on) return;
      const heat = i === here ? Math.max(0, this.burnt) / TREAD.graceMs : 0;
      art.fillStyle(0xd8408a, 0.12 + heat * 0.3).fillRect(x + 1, FLOOR - 14 - heat * 26, CELL.w - 2, 14 + heat * 26);
      for (let k = 0; k < 5; k++) {
        const [at, tall] = [x + 7 + k * 14, 7 + ((now / 30 + k * 11) % 13) + heat * 22];
        art.lineStyle(1.5, k % 2 ? 0xff7ac0 : 0xffc0e8, 0.75).beginPath().moveTo(at, FLOOR).lineTo(at + Math.sin(now / 50 + k) * 5, FLOOR - tall * 0.5).lineTo(at + Math.sin(now / 70 + k * 2) * 3, FLOOR - tall).strokePath();
      }
    });
    // La que está por mudarse se ve viajar.
    const { next } = this;
    if (!next) return;
    const k = 1 - Math.max(0, next.left) / MOVE.warnMs;
    const [from, to] = [Meridian.center(next.from), Meridian.center(next.to)];
    const [x, y] = [from + (to - from) * k, FLOOR - 52 - Math.sin(k * Math.PI) * 34];
    art.lineStyle(1.5, 0xffd070, 0.5).lineBetween(x, y, to, FLOOR - 40).fillStyle(0xffd070, 0.4).fillCircle(x, y, 9).fillStyle(0xfff6d8, 1).fillCircle(x, y, 4);
  }
}
