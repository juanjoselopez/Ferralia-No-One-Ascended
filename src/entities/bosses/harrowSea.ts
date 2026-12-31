/** A flote, el tercer tiempo de Harrow: el cañón mayor inclina el barco cada vez que dispara. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { fireShell } from '../../systems/cargo';
import { Tilt } from '../../systems/tilt';
import type { Hit } from '../enemy';
import type { Finisher } from '../ultimate';
import { Admiral } from './harrow';

const SEA_HP = 104;
const SEA = { swell: 1.1, swellMs: 5200, kick: 3.6, kickMs: 2100, warnMs: 1350, high: 46, reloadMs: 3300, rapidMs: 2700, shoveMs: 420, shoveSpeed: 420, shells: 3, muzzleX: 28.5 } as const;

/** El cañón mayor barre la cubierta entera. El retroceso inclina el barco hacia él: es el momento de correr. */
export class HarrowSea extends Admiral {
  private readonly tilt: Tilt;
  private clock = 0;
  private kick = 0;
  private loading = false;
  private turn = 0;
  private readonly line: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, floor: number) {
    super(game, x, floor, SEA_HP);
    this.tilt = new Tilt(game);
    this.body.setImmovable(true);
    this.line = game.add.graphics().setDepth(DEPTH.fx - 1);
    this.once('destroy', () => {
      this.tilt.reset();
      this.line.destroy();
    });
  }

  begin(): void {
    this.face(-1);
    this.load();
  }

  override tick(dt: number): void {
    if (!this.game.player.frozen && this.hp > 0) {
      this.clock += dt;
      this.kick = Math.max(0, this.kick - dt / SEA.kickMs);
      // Un balanceo suave todo el tiempo y, tras cada tiro, un golpe fuerte hacia el cañón.
      this.tilt.goal = Math.sin((this.clock / SEA.swellMs) * Math.PI * 2) * SEA.swell + this.kick * SEA.kick;
      this.tilt.tick(dt);
    }
    super.tick(dt);
  }

  private get anchor(): number {
    return 33.5 * TILE;
  }

  protected override finisher(): Finisher {
    return this.barrage();
  }

  private load(): void {
    this.dazed = false;
    if (this.unleash(() => this.load())) return;
    this.loading = true;
    this.body.setVelocityX(0);
    this.perform(() => {
      if (this.time > 0) return;
      this.loading = false;
      this.push();
    }, this.vigor < 0.5 ? SEA.rapidMs : SEA.reloadMs, 'harrow/wheel');
  }

  /** Cargado: empuja a quien esté encima antes de disparar. */
  private push(): void {
    const { player } = this.game;
    this.face(player.x - this.x);
    if (Math.abs(player.x - this.x) < 120) {
      this.perform(() => {
        if (this.time > 0) return;
        this.game.fx.shake(6, 200);
        audio.sfx('quake');
        if (Math.abs(player.x - this.x) < 130 && !player.dashing) {
          player.hook.flung = true;
          player.leap(190);
          player.body.setVelocityX(-SEA.shoveSpeed);
        }
        this.aim();
      }, SEA.shoveMs, 'harrow/warn');
    } else this.aim();
  }

  private aim(): void {
    this.face(-1);
    const twin = this.vigor < 0.5 && this.turn++ % 2 === 1;
    audio.sfx('siren');
    const y = this.floor - SEA.high / 2;
    this.perform(() => {
      const blink = Math.floor(this.game.time.now / 70) % 2;
      this.line.clear().fillStyle(0xff5a2a, 0.16 + blink * 0.16).fillRect(TILE, this.floor - SEA.high, SEA.muzzleX * TILE - TILE, SEA.high);
      if (this.time > 0) return;
      this.line.clear();
      this.fire(y);
      if (twin) this.game.time.delayedCall(620, () => this.active && this.hp > 0 && this.fire(y));
      this.load();
    }, SEA.warnMs, 'harrow/point');
  }

  private fire(y: number): void {
    const { game } = this;
    this.kick = 1;
    game.fx.shake(12, 420);
    audio.sfx('boom');
    audio.sfx('quake');
    for (let i = 0; i < SEA.shells; i++) fireShell(game, { x: SEA.muzzleX * TILE - i * 26, y: y + (i - 1) * 13, angle: Math.PI, from: this, speed: 560 });
  }

  /** Nunca se aparta del cañón. */
  protected override act(dt: number): void {
    super.act(dt);
    const gap = this.anchor - this.x;
    this.body.setVelocityX(Math.abs(gap) > 3 ? Math.sign(gap) * 60 : 0);
  }

  protected override guards(hit: Hit): boolean {
    return !this.loading && super.guards(hit);
  }
}
