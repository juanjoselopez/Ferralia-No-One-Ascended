/**
 * Disyuntor 40. Corta la luz por distritos: avisa cuál, y ahí el suelo descarga.
 * Está blindado mientras tiene el pecho apagado; para trabajar tiene que encenderlo.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import { orb } from '../enemies/current';

const HP = 172;
const WALK = { speed: 46, ms: 900, nearPx: 74 } as const;
/** La sala se reparte en cuatro distritos. */
const DISTRICT = { first: 1, columns: 9.5, count: 4 } as const;
const CUT = { warnMs: 1050, liveMs: 1900, high: 26 } as const;
const SLAM = { warnMs: 520, ms: 620 } as const;
const OPEN = { warnMs: 460, everyMs: 420, shots: 4, restMs: 1500, speed: 170 } as const;
/** Lo que pasa a través del blindaje. */
const ARMOR = 0.2;

interface Outage {
  x: number;
  left: number;
  live: boolean;
  hum: number;
}

export class Switcher extends Boss {
  readonly title = 'boss.switcher';
  readonly marks = [0.5];
  onHalf?: () => void;
  private half = false;
  private turn = 0;
  private lit = false;
  private outages: Outage[] = [];
  private readonly floorArt: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, private readonly floor: number) {
    super(game, x, floor, 'switcher/idle/0', { w: 74, h: 100, feet: 122 }, HP);
    this.element = 'shock';
    this.floorArt = game.add.graphics().setDepth(DEPTH.front - 1);
    this.once('destroy', () => this.floorArt.destroy());
    this.loop('switcher/idle');
  }

  begin(): void {
    this.walk();
  }

  override tick(dt: number): void {
    if (!this.game.player.frozen && this.hp > 0) this.tickOutages(dt);
    else this.floorArt.clear();
    super.tick(dt);
  }

  // ------------------------------------------------------------ turnos

  private walk(): void {
    this.lit = false;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const edge = this.facing > 0 ? this.x > 35 * TILE : this.x < 5 * TILE;
      this.body.setVelocityX(Math.abs(dx) > WALK.nearPx && !edge ? this.facing * WALK.speed : 0);
      if (this.time > 0) return;
      const turn = this.turn++;
      if (Math.abs(dx) < WALK.nearPx + 20 && turn % 2) return this.slam();
      if (turn % 3 === 2) return this.open();
      this.cut();
    }, this.half ? WALK.ms * 0.6 : WALK.ms, 'switcher/idle');
  }

  /** Apaga uno o dos distritos. Siempre el de Rook, y nunca toda la sala. */
  private cut(): void {
    this.lit = true;
    this.body.setVelocityX(0);
    audio.sfx('warn');
    const here = this.districtOf(this.game.player.x);
    const list = this.half ? [here, (here + 2) % DISTRICT.count] : [here];
    this.outages = list.map((i) => ({ x: (DISTRICT.first + i * DISTRICT.columns) * TILE, left: CUT.warnMs + CUT.liveMs, live: false, hum: 0 }));
    this.game.ui.toast('ui.district', ` ${here * 10 + 1 + (this.turn % 9)}`);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.walk();
    }, CUT.warnMs + CUT.liveMs * 0.6, 'switcher/cut');
  }

  private districtOf(x: number): number {
    return Math.max(0, Math.min(DISTRICT.count - 1, Math.floor((x / TILE - DISTRICT.first) / DISTRICT.columns)));
  }

  private slam(): void {
    this.lit = true;
    this.body.setVelocityX(0);
    audio.sfx('grip');
    this.perform(() => {
      if (this.time > 0) return;
      this.lit = false;
      this.game.fx.shake(7, 220);
      audio.sfx('quake');
      const { hazards } = this.game.combat;
      hazards.strike({ x: this.x - 62, y: this.floor - 44, w: 124, h: 44 }, this.x);
      for (const side of [-1, 1] as const) hazards.wave(this.x + side * 50, this.floor, side);
      this.perform(() => {
        if (this.time <= 0) this.walk();
      }, SLAM.ms, 'switcher/slam');
    }, SLAM.warnMs, 'switcher/warn');
  }

  /** Abre el pecho y dispara. Es cuando más se le puede pegar. */
  private open(): void {
    this.lit = true;
    this.body.setVelocityX(0);
    audio.sfx('lampOn');
    let shots = 0;
    this.perform(() => {
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      if (shots >= OPEN.shots + (this.half ? 2 : 0)) return this.rest();
      const { player } = this.game;
      const [x, y] = [this.x, this.floor - 62];
      const aim = Math.atan2(player.y - 22 - y, player.x - x) + (shots % 3 - 1) * 0.16;
      orb(this.game, x, y, Math.cos(aim) * OPEN.speed, Math.sin(aim) * OPEN.speed);
      audio.sfx('zap');
      shots++;
      this.time = OPEN.everyMs;
    }, OPEN.warnMs, 'switcher/open');
  }

  private rest(): void {
    this.perform(() => {
      if (this.time <= 0) this.walk();
    }, OPEN.restMs, 'switcher/open');
  }

  // --------------------------------------------------------- distritos

  private tickOutages(dt: number): void {
    const { player, combat } = this.game;
    const g = this.floorArt.clear();
    const w = DISTRICT.columns * TILE;
    this.outages = this.outages.filter((zone) => {
      zone.left -= dt;
      zone.live = zone.left < CUT.liveMs;
      const blink = Math.floor(this.game.time.now / 90) % 2;
      // A oscuras primero; después, descarga.
      g.fillStyle(0x0a0c18, zone.live ? 0.5 : 0.3 + blink * 0.14).fillRect(zone.x, 7 * TILE, w, this.floor - 7 * TILE);
      if (!zone.live) {
        g.fillStyle(0x8ae4ff, 0.3 + blink * 0.4).fillRect(zone.x, this.floor - 3, w, 3);
        return true;
      }
      if (zone.hum <= 0) {
        zone.hum = 300;
        audio.sfx('zap');
      }
      zone.hum -= dt;
      for (const [width, color] of [[4, 0x4aa8f0], [1.6, 0xe8fcff]] as const) {
        g.lineStyle(width, color).beginPath().moveTo(zone.x, this.floor - 5);
        for (let x = zone.x + 12; x <= zone.x + w; x += 12) g.lineTo(x, this.floor - 4 - Math.random() * CUT.high * 0.6);
        g.strokePath();
      }
      if (player.grounded || player.y > this.floor - 14) combat.hazards.strike({ x: zone.x + 6, y: this.floor - 12, w: w - 12, h: 14 }, this.x, { element: 'shock', might: 2 });
      return zone.left > 0;
    });
  }

  // ------------------------------------------------------------- golpes

  override takeHit(hit: Hit): HitResult {
    if (!this.lit) {
      this.game.fx.spark(this.x + (hit.x < this.x ? -34 : 34), hit.y);
      const before = this.hp;
      super.takeHit({ ...hit, damage: hit.damage * (hit.charged || hit.heavy ? ARMOR * 2 : ARMOR) });
      this.check(before);
      return 'blocked';
    }
    const before = this.hp;
    const result = super.takeHit(hit);
    this.check(before);
    return result;
  }

  private check(before: number): void {
    if (this.half || before <= 0 || this.vigor > 0.5 || this.hp <= 0) return;
    this.half = true;
    this.outages = [];
    this.onHalf?.();
  }

  /** Sigue después de la conversación de mitad de pelea. */
  resume(): void {
    this.open();
  }
}
