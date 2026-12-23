/** Golpes, disparos y peligros. Todo choque de combate pasa por aquí. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { GRAVITY, HIT_STOP_MS, ROOK } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps, type Rect } from '../core/types';
import type { Enemy, Hit, HitResult } from '../entities/enemy';
import type { Player } from '../entities/player';
import type { GameScene } from '../scenes/game';

/** Objetos que reaccionan a un golpe sin ser enemigos, como los interruptores. */
export interface Hittable {
  rect: Rect;
  onHit(): void;
}

interface Shot {
  sprite: Phaser.GameObjects.Sprite;
  vx: number;
  vy: number;
}

/** Peligro con vida propia: `tick` devuelve false cuando termina. */
interface Hazard {
  sprite: Phaser.GameObjects.Sprite;
  tick(dt: number): boolean;
  extra?: Phaser.GameObjects.GameObject;
}

const around = (x: number, y: number, r: number): Rect => ({ x: x - r, y: y - r, w: r * 2, h: r * 2 });

export class Combat {
  readonly enemies: Enemy[] = [];
  readonly hittables: Hittable[] = [];
  private shots: Shot[] = [];
  private hazards: Hazard[] = [];
  private lastSwing = -1;
  private struck = new Set<unknown>();
  private kills = 0;
  private stop = 0;

  constructor(private readonly game: GameScene) {}

  /** Congela la acción un instante para dar peso al golpe. Devuelve true mientras dura. */
  frozen(dt: number): boolean {
    if (this.stop <= 0) return false;
    this.stop -= dt;
    if (this.stop <= 0) this.game.physics.world.resume();
    return true;
  }

  hitStop(ms: number): void {
    this.stop = Math.max(this.stop, ms);
    this.game.physics.world.pause();
  }

  tick(dt: number): void {
    // Durante diálogos y cinemáticas el combate se detiene por completo.
    const held = this.game.player.frozen;
    for (const enemy of [...this.enemies]) {
      if (!enemy.active) continue;
      if (!enemy.scripted) this.hold(enemy, held);
      if (!held || enemy.scripted) enemy.tick(dt);
    }
    if (held) return;
    this.tickShots(dt);
    this.hazards = this.hazards.filter((hazard) => {
      const alive = hazard.tick(dt);
      if (!alive) this.discard(hazard);
      return alive;
    });
    this.touchDamage();
  }

  private hold(enemy: Enemy, held: boolean): void {
    if (enemy.body.moves === !held) return;
    enemy.body.moves = !held;
    if (held) enemy.anims.pause();
    else enemy.anims.resume();
  }

  private touchDamage(): void {
    const { player, miri } = this.game;
    for (const enemy of this.enemies) {
      if (!enemy.active || !enemy.touchDamage) continue;
      if (overlaps(enemy.hitbox(), player.hitbox())) player.hurt(enemy.touchDamage, enemy.x);
      if (miri?.mode === 'follow' && overlaps(enemy.hitbox(), miri.hitbox())) miri.hurt();
    }
  }

  melee(rect: Rect, player: Player, swing: number): void {
    if (swing !== this.lastSwing) {
      this.lastSwing = swing;
      this.struck.clear();
    }
    const hit: Hit = { damage: ROOK.meleeDamage, x: player.x, y: player.y - 20, kind: 'melee' };
    for (const enemy of [...this.enemies]) {
      if (this.struck.has(enemy) || !enemy.active || !overlaps(rect, enemy.hitbox())) continue;
      this.struck.add(enemy);
      const { x, y } = enemy.body.center;
      this.feedback(enemy.takeHit(hit), (x + player.x) / 2 + player.facing * 8, y);
    }
    for (const target of this.hittables) {
      if (this.struck.has(target) || !overlaps(rect, target.rect)) continue;
      this.struck.add(target);
      target.onHit();
    }
  }

  private feedback(result: HitResult, x: number, y: number): void {
    if (result === 'ignored') return;
    this.game.fx.spark(x, y);
    audio.sfx(result === 'hurt' ? 'hit' : 'clank');
    if (result === 'hurt') this.hitStop(HIT_STOP_MS);
  }

  canShoot(): boolean {
    return this.shots.length < ROOK.maxShots;
  }

  shoot(x: number, y: number, dx: number, dy: number): void {
    const sprite = this.game.add.sprite(x, y, ATLAS, 'fx/shot/0').setDepth(DEPTH.fx).play('fx/shot');
    sprite.setRotation(Math.atan2(dy, dx));
    this.shots.push({ sprite, vx: dx * ROOK.shotSpeed, vy: dy * ROOK.shotSpeed });
  }

  private tickShots(dt: number): void {
    const view = this.game.cameras.main.worldView;
    this.shots = this.shots.filter((shot) => {
      const { sprite } = shot;
      sprite.x += (shot.vx * dt) / 1000;
      sprite.y += (shot.vy * dt) / 1000;
      if (this.shotLands(shot) || !view.contains(sprite.x, sprite.y)) {
        sprite.destroy();
        return false;
      }
      return true;
    });
  }

  private shotLands({ sprite, vx }: Shot): boolean {
    const box = around(sprite.x, sprite.y, 5);
    const target = this.enemies.find((enemy) => enemy.active && overlaps(box, enemy.hitbox()));
    if (target) {
      // El origen se corre hacia atrás para saber de qué lado llegó.
      const result = target.takeHit({ damage: ROOK.shotDamage, x: sprite.x - Math.sign(vx) * 14, y: sprite.y, kind: 'shot' });
      this.game.fx.spark(sprite.x, sprite.y);
      audio.sfx(result === 'hurt' ? 'hit' : 'clank');
      return true;
    }
    const object = this.hittables.find(({ rect }) => overlaps(box, rect));
    object?.onHit();
    if (object || this.game.room.isSolid(sprite.x, sprite.y)) {
      this.game.fx.puff(sprite.x, sprite.y, 0.5);
      return true;
    }
    return false;
  }

  // ------------------------------------------------------------ peligros

  private explode(x: number, y: number, radius: number): void {
    this.game.fx.boom(x, y, radius / 24);
    this.game.fx.shake(4, 140);
    audio.sfx('boom');
    const box = around(x, y, radius * 0.75);
    if (overlaps(box, this.game.player.hitbox())) this.game.player.hurt(1, x);
    if (this.game.miri && overlaps(box, this.game.miri.hitbox())) this.game.miri.hurt();
  }

  /** Lanza un proyectil en arco que cae sobre un punto. */
  private arc(frame: string, x: number, y: number, tx: number, ty: number, seconds: number, onLand: () => void): Hazard {
    const sprite = this.game.add.sprite(x, y, ATLAS, frame).setDepth(DEPTH.fx);
    const vx = (tx - x) / seconds;
    let vy = (ty - y) / seconds - (GRAVITY * seconds) / 2;
    let left = seconds;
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
        onLand();
        this.explode(sprite.x, sprite.y - 4, 24);
        return false;
      },
    };
  }

  lob(x: number, y: number, tx: number, ty: number): void {
    this.hazards.push(this.arc('fx/chalk/0', x, y, tx, ty, 0.75, () => undefined));
  }

  /** Misil con aviso en el suelo del lugar donde caerá. */
  missile(x: number, y: number, tx: number): void {
    const floor = this.game.room.floorBelow(tx, y);
    const mark = this.game.add.image(tx, floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx);
    this.game.tweens.add({ targets: mark, alpha: 0.3, duration: 120, yoyo: true, repeat: -1 });
    audio.sfx('missile');
    this.hazards.push({ ...this.arc('fx/missile/0', x, y, tx, floor, 0.95, () => mark.destroy()), extra: mark });
  }

  /** Muro de fuego que cruza la arena. Solo se evita con el Impulso. */
  fireWall(x: number, direction: number, endX: number): void {
    const sprite = this.game.add.sprite(x, this.game.room.floorBelow(x, 200) + 2, ATLAS, 'fx/fire/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).play('fx/fire');
    const glow = this.game.fx.glow(x, sprite.y - 60, 1.6);
    audio.sfx('boom');
    this.hazards.push({
      sprite,
      extra: glow,
      tick: (dt) => {
        sprite.x += (direction * 205 * dt) / 1000;
        glow.x = sprite.x;
        const box = { x: sprite.x - 9, y: sprite.y - 136, w: 18, h: 136 };
        if (overlaps(box, this.game.player.hitbox())) this.game.player.hurt(1, sprite.x - direction * 20);
        return direction > 0 ? sprite.x < endX : sprite.x > endX;
      },
    });
  }

  private discard(hazard: Hazard): void {
    hazard.sprite.destroy();
    hazard.extra?.destroy();
  }

  clearHazards(): void {
    this.hazards.forEach((hazard) => this.discard(hazard));
    this.hazards = [];
  }

  // ------------------------------------------------------------ enemigos

  add(enemy: Enemy): Enemy {
    this.enemies.push(enemy);
    return enemy;
  }

  /** Deja de contar como amenaza aunque su cuerpo siga en escena. */
  retire(enemy: Enemy): void {
    const index = this.enemies.indexOf(enemy);
    if (index >= 0) this.enemies.splice(index, 1);
  }

  onKill(enemy: Enemy): void {
    this.retire(enemy);
    this.kills++;
    // Una cura segura cada tres enemigos: premia pelear sin depender del azar.
    if (this.kills % 3 === 0) this.game.dropHeal(enemy.x, enemy.body.center.y);
  }

  nearestEnemy(x: number, y: number, radius: number): Enemy | undefined {
    return this.enemies.find((enemy) => enemy.active && Math.hypot(enemy.x - x, enemy.body.center.y - y) < radius);
  }
}
