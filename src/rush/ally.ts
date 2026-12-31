/**
 * Miri en el boss rush. Llega con tres cartas, pelea un solo combate y nada la lastima.
 * Vuela por su cuenta: se aparta de lo que se le viene encima y, cada tanto, tira una bomba.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH } from '../config/display';
import { GRAVITY } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps } from '../core/types';
import { PERSON_FEET } from '../entities/actor';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import { around } from '../systems/hazards';

const FLY = { speed: 190, steer: 5, abovePx: 118, sidePx: 96, bobPx: 7 } as const;
/** Qué tan cerca deja que le pase algo antes de apartarse, y con cuánta fuerza. */
const DODGE = { foePx: 92, shotPx: 62, push: 330 } as const;
const BOMB = { firstMs: 1400, everyMs: 2700, windMs: 260, airMs: 720, radius: 34, damage: 4, lastMs: 2600 } as const;
const BUBBLE = { face: 56, showMs: 1500, cheerMs: 1700 } as const;

interface Bomb {
  image: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  left: number;
}

export class Ally {
  private readonly sprite: Phaser.GameObjects.Sprite;
  private readonly velocity = { x: 0, y: 0 };
  private bombs: Bomb[] = [];
  private wait: number = BOMB.firstMs;
  /** Tiene la bomba en alto. */
  private wind = 0;
  private side = -1;
  private rethink = 0;
  private bubble?: Phaser.GameObjects.Container | undefined;
  /** La mueve una escena. */
  private staged = false;

  constructor(private readonly game: GameScene) {
    const { player } = game;
    this.sprite = game.add.sprite(player.x - 260, player.y - 150, ATLAS, 'miri/flyidle/0').setOrigin(0.5, PERSON_FEET / 64).setDepth(DEPTH.miri).play('miri/flyidle');
  }

  // ------------------------------------------------------------- escenas

  /** Entra volando. Si es el comienzo del combate, muestra las garras. */
  async enter(defiant: boolean): Promise<void> {
    audio.sfx('jet');
    const { player } = this.game;
    const away = player.x < this.game.room.widthPx / 2 ? 1 : -1;
    await this.glideTo(Math.max(30, Math.min(this.game.room.widthPx - 30, player.x + away * 58)), Math.max(96, player.y - 62), 620);
    this.face(away);
    if (defiant) await this.say('portrait/miri', BUBBLE.showMs);
  }

  /** Se ganó: baja junto a Rook, contenta. */
  async cheer(): Promise<void> {
    const { player } = this.game;
    this.dropAll();
    const side = this.sprite.x < player.x ? -1 : 1;
    await this.glideTo(player.x + side * 44, Math.max(96, player.y - 46), 520);
    this.face(-side);
    await this.say('portrait/miri_laugh', BUBBLE.cheerMs);
  }

  private glideTo(x: number, y: number, duration: number): Promise<void> {
    this.staged = true;
    this.face(x - this.sprite.x);
    this.sprite.play('miri/flyidle', true);
    return new Promise((resolve) => {
      this.game.tweens.add({ targets: this.sprite, x, y, duration, ease: 'Sine.out', onComplete: () => {
        this.staged = false;
        this.velocity.x = this.velocity.y = 0;
        resolve();
      } });
    });
  }

  /** Un globo con su cara. No dice nada: se entiende. */
  private async say(face: string, ms: number): Promise<void> {
    const { game, sprite } = this;
    this.bubble?.destroy();
    const [w, h] = [BUBBLE.face + 12, BUBBLE.face + 12];
    const view = game.cameras.main.worldView;
    // Del lado donde quepa entero.
    const right = sprite.x + 20 + w < view.right - 4;
    const x = right ? sprite.x + 20 : sprite.x - 20 - w;
    const y = Math.max(view.y + 34, sprite.y - 62 - h / 2);
    const g = game.add.graphics();
    const [tip, root] = right ? [-12, 3] : [w + 12, w - 3];
    g.fillStyle(COLOR.ink).fillRoundedRect(-2, -2, w + 4, h + 4, 9).fillTriangle(root, h - 26, root, h - 8, tip + (right ? -3 : 3), h - 2);
    g.fillStyle(COLOR.cream).fillRoundedRect(0, 0, w, h, 7).fillTriangle(root, h - 23, root, h - 11, tip, h - 5);
    g.fillStyle(0x3a2c50).fillRect(5, 5, BUBBLE.face + 2, BUBBLE.face + 2);
    const portrait = game.add.image(6, 6, ATLAS, face).setOrigin(0).setDisplaySize(BUBBLE.face, BUBBLE.face);
    this.bubble = game.add.container(Math.round(x), Math.round(y), [g, portrait]).setDepth(DEPTH.light + 5).setScale(0.2);
    audio.sfx('talk');
    game.tweens.add({ targets: this.bubble, scale: 1, duration: 220, ease: 'Back.out' });
    await game.wait(ms);
    this.bubble?.destroy();
    this.bubble = undefined;
  }

  // --------------------------------------------------------------- vuelo

  private face(direction: number): void {
    if (direction) this.sprite.setFlipX(direction < 0);
  }

  /** A quién apuntar: el más cercano de los que cuentan. */
  private target(): Enemy | undefined {
    const { x, y } = this.sprite;
    const foes = this.game.combat.enemies.filter((enemy) => enemy.active && enemy.visible && enemy.hp > 0);
    const main = foes.filter(({ scripted }) => scripted);
    const far = (enemy: Enemy): number => Math.hypot(enemy.middle.x - x, enemy.middle.y - y);
    return (main.length ? main : foes).sort((a, b) => far(a) - far(b))[0];
  }

  tick(dt: number): void {
    this.fly(dt);
    this.throwing(dt);
    this.bombs = this.bombs.filter((bomb) => this.fall(bomb, dt));
  }

  private fly(dt: number): void {
    if (this.staged || this.bubble) return;
    const { sprite, velocity, game } = this;
    const { player, room, combat } = game;
    const view = game.cameras.main.worldView;
    const foe = this.target();
    this.rethink -= dt;
    // Se queda del lado de Rook que está lejos del rival, y cada tanto cambia para no ser un blanco fijo.
    if (this.rethink <= 0) {
      this.rethink = 1500 + Math.random() * 1300;
      this.side = foe && Math.random() < 0.7 ? Math.sign(player.x - foe.x) || 1 : Math.random() < 0.5 ? -1 : 1;
    }
    const goalX = player.x + this.side * FLY.sidePx;
    const goalY = player.y - FLY.abovePx + Math.sin(game.time.now / 420) * FLY.bobPx;
    let [ax, ay] = [goalX - sprite.x, goalY - sprite.y];
    const away = Math.hypot(ax, ay) || 1;
    const pull = Math.min(FLY.speed, away * 2.6);
    [ax, ay] = [(ax / away) * pull, (ay / away) * pull];
    const shun = (x: number, y: number, reach: number): void => {
      const [dx, dy] = [sprite.x - x, sprite.y - 28 - y];
      const far = Math.hypot(dx, dy) || 1;
      if (far > reach) return;
      const force = DODGE.push * (1 - far / reach);
      ax += (dx / far) * force;
      ay += (dy / far) * force;
    };
    for (const enemy of combat.enemies) if (enemy.active && enemy.visible) shun(enemy.middle.x, enemy.middle.y, DODGE.foePx + enemy.body.width / 2);
    for (const { sprite: shot } of combat.hazards.list) shun(shot.x, shot.y, DODGE.shotPx);
    const blend = Math.min(1, (dt / 1000) * FLY.steer);
    velocity.x += (ax - velocity.x) * blend;
    velocity.y += (ay - velocity.y) * blend;
    const [left, far] = [Math.max(view.x, 0) + 26, Math.min(view.right, room.widthPx) - 26];
    sprite.x = Math.max(left, Math.min(far, sprite.x + (velocity.x * dt) / 1000));
    sprite.y = Math.max(Math.max(view.y, 0) + 74, Math.min(view.bottom - 30, sprite.y + (velocity.y * dt) / 1000));
    if (foe) this.face(foe.x - sprite.x);
    if (this.wind <= 0) sprite.play('miri/flyidle', true);
  }

  // -------------------------------------------------------------- bombas

  private throwing(dt: number): void {
    const { sprite, game } = this;
    if (game.player.frozen || game.fallen || this.staged) return void (this.wind = 0);
    if (this.wind > 0) {
      this.wind -= dt;
      if (this.wind <= 0) this.toss();
      return;
    }
    this.wait -= dt;
    if (this.wait > 0 || !this.target()) return;
    this.wait = BOMB.everyMs * (0.85 + Math.random() * 0.3);
    this.wind = BOMB.windMs;
    sprite.play('miri/bomb', true);
  }

  private toss(): void {
    const foe = this.target();
    if (!foe) return;
    const { sprite, game } = this;
    const way = sprite.flipX ? -1 : 1;
    const from = { x: sprite.x + way * 14, y: sprite.y - 40 };
    const { x, y } = foe.middle;
    const t = BOMB.airMs / 1000;
    const image = game.add.image(from.x, from.y, ATLAS, 'fx/mirabomb/0').setDepth(DEPTH.fx);
    audio.sfx('missile');
    this.bombs.push({ image, vx: (x - from.x) / t, vy: (y - from.y) / t - (GRAVITY * t) / 2, left: BOMB.lastMs });
  }

  private fall(bomb: Bomb, dt: number): boolean {
    const { image } = bomb;
    const { room, combat } = this.game;
    bomb.left -= dt;
    bomb.vy += (GRAVITY * dt) / 1000;
    image.setPosition(image.x + (bomb.vx * dt) / 1000, image.y + (bomb.vy * dt) / 1000).setAngle(image.angle + dt * 0.5 * Math.sign(bomb.vx || 1));
    image.setFrame(Math.floor(bomb.left / 70) % 2 ? 'fx/mirabomb/1' : 'fx/mirabomb/0');
    const hit = combat.enemies.some((enemy) => enemy.active && overlaps(around(image.x, image.y, 9), enemy.hitbox()));
    if (!hit && bomb.left > 0 && !room.isSolid(image.x, image.y + 6) && image.y < room.heightPx + 20) return true;
    this.burst(image.x, image.y);
    image.destroy();
    return false;
  }

  /** Solo daña a quien pelea contra Rook. */
  private burst(x: number, y: number): void {
    const { fx, combat, fallen } = this.game;
    audio.sfx('boom');
    fx.boom(x, y, 1.3);
    fx.shake(3, 120);
    if (fallen) return;
    const area = around(x, y, BOMB.radius);
    for (const enemy of [...combat.enemies]) {
      if (enemy.active && overlaps(area, enemy.hitbox())) enemy.takeHit({ damage: BOMB.damage, x, y, kind: 'shot', heavy: true, charged: true, blast: true });
    }
  }

  private dropAll(): void {
    this.bombs.splice(0).forEach(({ image }) => image.destroy());
    this.wind = 0;
  }
}
