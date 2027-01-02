/** Ataques con vida propia: proyectiles en arco, olas, chorros y fuego. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import type { Element } from '../config/ailments';
import { DEPTH, TILE } from '../config/display';
import { REFLECT } from '../config/liquids';
import { GALE, GRAVITY, NOISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { type Liquid, overlaps, type Rect } from '../core/types';
import { lacking } from '../rush/run';
import type { GameScene } from '../scenes/game';

/** `tick` devuelve false cuando el peligro termina. */
export interface Hazard {
  sprite: Phaser.GameObjects.Sprite;
  tick(dt: number): boolean;
  extra?: Phaser.GameObjects.GameObject;
  /** Enciende el gas que toca. */
  fire?: boolean;
  /** Tan liviano que el Viento lo aparta. */
  light?: boolean;
  /** Tan pesado que solo la Llave, con «Palanca», lo devuelve. */
  heavy?: boolean;
}

/** Qué deja un ataque y cuántas tuercas quita. */
export interface Source {
  element?: Element | undefined;
  might: number;
}

/** El lugar mismo: fuego, agua o piedras sin dueño. */
const NOBODY: Source = { might: 1 };

const WAVE_SPEED = 185;
const JET_MS = 520;
/** El muro de fuego de GARM-7, y el que se alcanza a saltar. */
const FIRE = { px: 136, lowPx: 34 } as const;

export const around = (x: number, y: number, r: number): Rect => ({ x: x - r, y: y - r, w: r * 2, h: r * 2 });

export class Hazards {
  list: Hazard[] = [];
  /** Quién ataca ahora. Lo pone Combat mientras actúa cada enemigo, y cada proyectil lo recuerda al nacer. */
  source: Source = NOBODY;

  constructor(private readonly game: GameScene) {}

  tick(dt: number): void {
    this.list = this.list.filter((hazard) => {
      const alive = hazard.tick(dt);
      if (!alive) this.discard(hazard);
      return alive;
    });
  }

  /** Golpe directo de un jefe. Devuelve true si alcanzó a Rook. */
  strike(rect: Rect, fromX: number, by: Source | Element = this.source): boolean {
    const { player, miri } = this.game;
    const { element, might } = typeof by === 'string' ? { element: by, might: 1 } : by;
    if (miri?.mode === 'follow' && overlaps(rect, miri.hitbox())) miri.hurt();
    return overlaps(rect, player.hitbox()) && !this.walled(fromX) && player.hurt(might, fromX, true, element);
  }

  /** Una compuerta, un mamparo o una carga entre quien pega y Rook detienen el golpe. */
  private walled(fromX: number): boolean {
    const { player, barriers } = this.game;
    const [left, right] = [Math.min(fromX, player.x), Math.max(fromX, player.x)];
    return barriers.some(({ active, body }) => active && body?.enable === true && body.left > left && body.right < right && body.top < player.y - 26 && body.bottom > player.y - 8);
  }

  /** Guardia reflectora: lo que llegó justo cuando Rook golpeaba vuelve por donde vino. Devuelve true si se dio vuelta. */
  private returned(x: number, y: number, vx: number, vy: number): boolean {
    const { player, combat, time } = this.game;
    if (player.parried !== time.now || !state.can('mirror')) return false;
    player.parried = -1;
    combat.shots.reflect(x, y, -vx * REFLECT.boost, -vy * REFLECT.boost);
    return true;
  }

  /** El Viento aparta lo liviano que venga de frente. */
  blow(x: number, y: number, direction: number): void {
    this.list = this.list.filter((hazard) => {
      const ahead = (hazard.sprite.x - x) * direction;
      if (!hazard.light || ahead < -20 || ahead > GALE.reachPx || Math.abs(hazard.sprite.y - y) > 90) return true;
      this.game.fx.puff(hazard.sprite.x, hazard.sprite.y, 0.8);
      this.discard(hazard);
      return false;
    });
  }

  /** «Palanca»: lo pesado que haya en una zona sale hacia el otro lado. */
  bat(rect: Rect, direction: 1 | -1): void {
    this.list = this.list.filter((hazard) => {
      const { sprite: { x, y } } = hazard;
      if (!hazard.heavy || !overlaps(rect, around(x, y, 10))) return true;
      this.game.combat.shots.hurl(x, y, direction);
      this.discard(hazard);
      return false;
    });
  }

  private splash(x: number, y: number, source: Source): void {
    this.game.fx.puff(x, y, 0.7);
    this.strike(around(x, y, 10), x, source);
  }

  /** Gota pesada que cae en arco. */
  glob(x: number, y: number, tx: number, ty: number): void {
    this.list.push(this.arc('fx/drop/0', x, y, tx, ty, 0.85, () => undefined, false));
  }

  /** Piedra lanzada en arco. */
  stone(x: number, y: number, tx: number, ty: number): void {
    this.list.push({ ...this.arc('fx/pebble/0', x, y, tx, ty, 0.82, () => audio.sfx('rubble'), false), heavy: true });
  }

  /** Medidor que lanza Rattigan: gira en arco y se rompe al caer. */
  disc(x: number, y: number, tx: number, ty: number): void {
    const disc = this.arc('fx/disc/0', x, y, tx, ty, 0.8, () => undefined, false);
    disc.sprite.play('fx/disc');
    this.list.push(disc);
  }

  /** Espina en línea recta. */
  thorn(x: number, y: number, vx: number, vy: number): void {
    this.spit(x, y, vx, vy);
    this.list.at(-1)?.sprite.setTexture(ATLAS, 'fx/thorn/0').setRotation(Math.atan2(vy, vx));
  }

  /** Gota en línea recta. */
  spit(x: number, y: number, vx: number, vy: number, bright = false): void {
    const sprite = this.game.add.sprite(x, y, ATLAS, bright ? 'fx/shot/0' : 'fx/drop/0').setDepth(DEPTH.fx);
    if (bright) sprite.setTint(0xffd070).setScale(1.3).setRotation(Math.atan2(vy, vx));
    const { source } = this;
    let left = 2600;
    this.list.push({
      sprite,
      light: true,
      tick: (dt) => {
        left -= dt;
        sprite.x += (vx * dt) / 1000;
        sprite.y += (vy * dt) / 1000;
        const hit = this.strike(around(sprite.x, sprite.y, 5), sprite.x - vx, source);
        if (this.returned(sprite.x, sprite.y, vx, vy)) return false;
        if (!hit && left > 0 && !this.game.room.isSolid(sprite.x, sprite.y)) return true;
        this.game.fx.puff(sprite.x, sprite.y, 0.5);
        return false;
      },
    });
  }

  /** Ola que corre por el suelo: se salta. */
  wave(x: number, y: number, direction: 1 | -1): void {
    const sprite = this.game.add.sprite(x, y + 1, ATLAS, 'fx/wave/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setFlipX(direction < 0).play('fx/wave');
    const { source } = this;
    this.list.push({
      sprite,
      tick: (dt) => {
        sprite.x += (direction * WAVE_SPEED * dt) / 1000;
        this.strike({ x: sprite.x - 8, y: y - 15, w: 16, h: 15 }, sprite.x - direction * 20, source);
        const { room } = this.game;
        return !room.isSolid(sprite.x + direction * 10, y - 6) && room.isSolid(sprite.x, y + 4);
      },
    });
  }

  /** Chorro que cae del techo sobre una marca. */
  jet(x: number, delay: number, bright = false): void {
    const { room } = this.game;
    if (x < TILE * 1.5 || x > room.widthPx - TILE * 1.5) return;
    const floor = room.floorBelow(x, 8 * TILE);
    const mark = this.game.add.image(x, floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx);
    this.game.tweens.add({ targets: mark, alpha: 0.3, duration: 120, yoyo: true, repeat: -1 });
    const sprite = this.game.add.sprite(x, floor + 2, ATLAS, 'fx/jet/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setVisible(false).play('fx/jet');
    if (bright) sprite.setTint(0xfff0a0);
    const { source } = this;
    let time = -delay;
    this.list.push({
      sprite,
      extra: mark,
      tick: (dt) => {
        const waiting = time < 0;
        time += dt;
        if (time < 0) return true;
        if (waiting) {
          sprite.setVisible(true);
          audio.sfx('splash');
        }
        this.strike({ x: x - 9, y: floor - 280, w: 18, h: 280 }, x, source);
        return time < JET_MS;
      },
    });
  }

  explode(x: number, y: number, radius: number, { might } = this.source): void {
    this.game.gas.ignite(around(x, y, radius), true);
    this.game.gloom?.flash(x, y, radius * 3, 500);
    this.game.fx.boom(x, y, radius / 24);
    this.game.fx.shake(4, 140);
    audio.sfx('boom');
    this.game.noise.emit({ x, y, power: NOISE.blast });
    const box = around(x, y, radius * 0.75);
    if (overlaps(box, this.game.player.hitbox())) this.game.player.hurt(might, x, true, 'fire');
    if (this.game.miri && overlaps(box, this.game.miri.hitbox())) this.game.miri.hurt();
  }

  /** Lanza un proyectil en arco que cae sobre un punto. */
  private arc(frame: string, x: number, y: number, tx: number, ty: number, seconds: number, onLand: (x: number, y: number) => void, blast = true): Hazard {
    const sprite = this.game.add.sprite(x, y, ATLAS, frame).setDepth(DEPTH.fx);
    const vx = (tx - x) / seconds;
    let vy = (ty - y) / seconds - (GRAVITY * seconds) / 2;
    let left = seconds;
    const { source } = this;
    return {
      sprite,
      tick: (dt) => {
        const s = dt / 1000;
        left -= s;
        vy += GRAVITY * s;
        sprite.x += vx * s;
        sprite.y += vy * s;
        sprite.setRotation(Math.atan2(vy, vx));
        const direct = overlaps(around(sprite.x, sprite.y, 5), this.game.player.hitbox()) && this.game.player.vulnerable;
        if (left > 0 && !direct) return true;
        if (blast) this.explode(sprite.x, sprite.y - 4, 24, source);
        else this.splash(sprite.x, sprite.y, source);
        if (direct && this.returned(sprite.x, sprite.y, vx, Math.abs(vy) * 0.4)) return false;
        onLand(sprite.x, sprite.y);
        return false;
      },
    };
  }

  lob(x: number, y: number, tx: number, ty: number): void {
    this.list.push(this.arc('fx/chalk/0', x, y, tx, ty, 0.75, () => undefined));
  }

  /** Chispa en arco: no pega casi nada, pero enciende el gas donde cae. */
  ember(x: number, y: number, tx: number, ty: number): void {
    const ember = this.arc('fx/flame/0', x, y, tx, ty, 0.6, () => undefined, false);
    ember.sprite.play('fx/flame');
    this.list.push({ ...ember, fire: true });
  }

  /** Frasco en arco: donde se rompe, derrama. */
  flask(liquid: Liquid, x: number, y: number, tx: number, ty: number, seconds = 0.8): void {
    const flask = this.arc(`fx/flask/${liquid}`, x, y, tx, ty, seconds, (lx, ly) => {
      audio.sfx('glint');
      this.game.spills.pour(liquid, lx, ly);
    }, false);
    this.list.push(flask);
  }

  /** Misil con aviso en el suelo del lugar donde caerá. */
  missile(x: number, y: number, tx: number): void {
    const floor = this.game.room.floorBelow(tx, y);
    const mark = this.game.add.image(tx, floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx);
    this.game.tweens.add({ targets: mark, alpha: 0.3, duration: 120, yoyo: true, repeat: -1 });
    audio.sfx('missile');
    this.list.push({ ...this.arc('fx/missile/0', x, y, tx, floor, 0.95, () => { mark.destroy(); }), extra: mark, heavy: true });
  }

  /** Muro de fuego que cruza la arena. Solo se evita con el Impulso; en el boss rush, a quien no lo tiene le llega más bajo y se salta. */
  fireWall(x: number, direction: number, endX: number): void {
    const { might } = this.source;
    const high = lacking('dash') ? FIRE.lowPx : FIRE.px;
    const sprite = this.game.add.sprite(x, this.game.room.floorBelow(x, 200) + 2, ATLAS, 'fx/fire/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setScale(1, high / FIRE.px).play('fx/fire');
    const glow = this.game.fx.glow(x, sprite.y - high * 0.44, 1.6);
    audio.sfx('boom');
    this.list.push({
      sprite,
      extra: glow,
      tick: (dt) => {
        sprite.x += (direction * 205 * dt) / 1000;
        glow.x = sprite.x;
        const box = { x: sprite.x - 9, y: sprite.y - high, w: 18, h: high };
        if (overlaps(box, this.game.player.hitbox())) this.game.player.hurt(might, sprite.x - direction * 20, true, 'fire');
        return direction > 0 ? sprite.x < endX : sprite.x > endX;
      },
    });
  }

  private discard(hazard: Hazard): void {
    hazard.sprite.destroy();
    hazard.extra?.destroy();
  }

  clear(): void {
    this.list.forEach((hazard) => this.discard(hazard));
    this.list = [];
  }
}
