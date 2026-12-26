/** Farola de emergencia de los Hacedores: encendida, abre a su alrededor una burbuja sin agua. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { GLOBE } from '../config/deep';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { GlobeDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { addIris, type Shutter } from './iris';
import type { Hittable } from './combat';
import type { Light } from './gloom';

/** Hasta esta altura conviene siempre un poste. */
const MOUNT = { postPx: 7 * TILE } as const;

export class Globe {
  /** Radio del aire en este momento, en px. */
  radius = 0;
  on = false;
  /** Lo apagó algo que manda más que Rook. */
  held = false;
  x: number;
  y: number;
  private left = 0;
  private readonly full: number;
  private readonly light: Light;
  private readonly image: Phaser.GameObjects.Image;
  private readonly door?: Shutter;
  private readonly target: Hittable;
  /** Velocidad de una boya empujada. */
  private vx = 0;
  private vy = 0;
  /** Las farolas que se turnan con esta. */
  readonly rivals: Globe[] = [];

  constructor(private readonly game: GameScene, readonly def: GlobeDef) {
    this.x = def.x * TILE;
    this.y = def.y * TILE;
    this.full = def.r * TILE;
    const kind = def.mode === 'buoy' ? 'buoy' : def.mode === 'timer' ? 'timer' : 'globe';
    this.image = game.add.image(this.x, this.y, ATLAS, `prop/${kind}/0`).setDepth(DEPTH.prop + 6).setVisible(!def.hidden);
    if (!def.hidden && kind !== 'buoy') this.mount();
    if (def.door) this.door = addIris(game, ...def.door);
    this.light = { x: this.x, y: this.y, r: this.full * GLOBE.glow, on: false };
    game.gloom?.lights.push(this.light);
    this.target = { rect: this.box(), onHit: () => this.struck() };
    if (def.mode !== 'fixed') game.combat.hittables.push(this.target);
    const lit = def.on === true || def.mode === 'buoy' || (def.id !== undefined && state.has(def.id));
    if (lit && !(def.needs && !state.has(def.needs))) this.set(true, true);
  }

  /** Ninguna farola flota: tiene un poste hasta el piso o un cable hasta el techo, lo que quede más cerca. */
  private mount(): void {
    const { game } = this;
    const { room } = game;
    const reach = (step: number): number => {
      let far = 0;
      const stop = (y: number): boolean => room.isSolid(this.x, y) || (step > 0 && room.isPlatform(this.x, y));
      while (far < room.heightPx && !stop(this.y + step * far)) far += 4;
      return far;
    };
    const [down, up] = [reach(1), reach(-1)];
    const standing = down <= Math.max(up * 1.6, MOUNT.postPx);
    const depth = DEPTH.prop + 1;
    if (standing) {
      game.add.tileSprite(this.x, this.y + 16, 10, Math.max(1, down - 16), ATLAS, 'prop/lamppost/post').setOrigin(0.5, 0).setDepth(depth);
      game.add.image(this.x, this.y + down + 1, ATLAS, 'prop/lamppost/foot').setOrigin(0.5, 1).setDepth(depth);
    } else game.add.tileSprite(this.x, this.y - up, 10, Math.max(1, up - 14), ATLAS, 'prop/lamppost/cable').setOrigin(0.5, 0).setDepth(depth);
  }

  private box(): { x: number; y: number; w: number; h: number } {
    return { x: this.x - 13, y: this.y - 15, w: 26, h: 30 };
  }

  private struck(): void {
    const { player } = this.game;
    if (this.held) return audio.sfx('clank');
    if (this.def.mode === 'buoy') {
      const [dx, dy] = [this.x - player.x, this.y - (player.y - 20)];
      const far = Math.max(1, Math.hypot(dx, dy));
      [this.vx, this.vy] = [(dx / far) * GLOBE.buoySpeed, (dy / far) * GLOBE.buoySpeed];
      return audio.sfx('glint');
    }
    // Las que quedan registradas no se vuelven a apagar: nada de lo que Rook enciende se pierde.
    if (this.on && (this.def.id || this.def.mode === 'timer')) {
      this.left = this.def.ms ?? 0;
      return audio.sfx('glint');
    }
    this.set(!this.on);
  }

  /** Enciende o apaga. `now` lo hace sin animación, al entrar en la sala. */
  set(on: boolean, now = false): void {
    if (this.on === on) return;
    this.on = this.light.on = on;
    this.image.setFrame(this.image.frame.name.replace(/\d$/, on ? '1' : '0'));
    this.left = this.def.ms ?? 0;
    this.door?.set(on, now);
    this.game.tweens.killTweensOf(this);
    if (now) this.radius = on ? this.full : 0;
    else {
      audio.sfx(on ? 'lampOn' : 'lampOff');
      if (on) audio.sfx('splash');
      this.game.tweens.add({ targets: this, radius: on ? this.full : 0, duration: on ? GLOBE.openMs : GLOBE.closeMs, ease: on ? 'Back.out' : 'Quad.in' });
      if (on && this.def.id) {
        state.set(this.def.id);
        state.keep();
      }
    }
    if (on) this.rivals.forEach((rival) => rival.set(false, now));
  }

  /** Con una farola que se apaga sola, parpadea antes. */
  get fading(): boolean {
    return this.on && this.def.mode === 'timer' && this.left < GLOBE.warnMs;
  }

  tick(dt: number): void {
    if (this.on && this.def.mode === 'timer' && !this.game.player.frozen) {
      this.left -= dt;
      this.image.setAlpha(this.fading && Math.floor(this.left / 120) % 2 ? 0.6 : 1);
      if (this.left <= 0) {
        this.image.setAlpha(1);
        this.set(false);
      }
    }
    if (this.def.mode === 'buoy') this.float(dt / 1000);
    this.light.x = this.x;
    this.light.y = this.y;
  }

  private float(seconds: number): void {
    const { room } = this.game;
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 0) {
      const keep = Math.max(0, speed - GLOBE.buoyDrag * seconds) / speed;
      this.vx *= keep;
      this.vy *= keep;
      const [nx, ny] = [this.x + this.vx * seconds, this.y + this.vy * seconds];
      if (room.isSolid(nx + Math.sign(this.vx) * 12, this.y)) this.vx *= -0.5;
      else this.x = nx;
      if (room.isSolid(this.x, ny + Math.sign(this.vy) * 12)) this.vy *= -0.5;
      else this.y = ny;
    }
    this.image.setPosition(Math.round(this.x), Math.round(this.y + Math.sin(this.game.time.now / 420) * 2));
    Object.assign(this.target.rect, this.box());
  }

  covers(x: number, y: number): boolean {
    return this.radius > 4 && Math.hypot(x - this.x, y - this.y) < this.radius;
  }
}
