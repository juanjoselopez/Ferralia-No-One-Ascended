/** Lo que sale de las armas de Rook y viaja: balas, Disparo cargado, lanzas y ondas por el suelo. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { MAUL, TRAIL } from '../config/arms';
import { CHARGE, LANCE, NOISE, REPLY, ROOK } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { overlaps } from '../core/types';
import type { WeaponId } from '../data/skills';
import type { Enemy, Hit } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import type { Combat } from './combat';
import { around } from './hazards';

interface Shot {
  sprite: Phaser.GameObjects.Sprite;
  vx: number;
  vy: number;
  damage: number;
  kind: Hit['kind'];
  weapon: WeaponId;
  charged?: boolean;
  /** Prende lo que toca; con «Reguero» también deja llamas por donde pasa. */
  fire?: boolean;
  dropped?: number;
  /** Rebotes que le quedan. */
  bounces: number;
  /** Enemigos que aún puede atravesar. */
  pierce: number;
  struck: Set<Enemy>;
  /** Tiempo de vida; las balas duran hasta salir de la pantalla. */
  left: number;
}

const SPLINTER = { speed: 340, damage: 2, ms: 260 } as const;
const QUAKE_SPEED = 260;
const QUAKE_MS = 480;

export class Shots {
  private list: Shot[] = [];
  /** Astillas nacidas en este cuadro: se suman al terminar de recorrer los disparos. */
  private splinters: Shot[] = [];

  constructor(private readonly game: GameScene, private readonly combat: Combat) {}

  /** Dónde están los disparos del guantelete: alumbran y encienden el gas. */
  get tracers(): { x: number; y: number }[] {
    return this.list.filter((shot) => shot.kind === 'shot').map(({ sprite: { x, y } }) => ({ x, y }));
  }

  canShoot(): boolean {
    return this.list.filter((shot) => shot.kind === 'shot').length < (state.skill('rapid') ? ROOK.rapidShots : ROOK.maxShots);
  }

  shoot(x: number, y: number, dx: number, dy: number, heavy = false): void {
    this.game.noise.make(x, y, NOISE.shot);
    const sprite = this.game.add.sprite(x, y, ATLAS, 'fx/shot/0').setDepth(DEPTH.fx).play('fx/shot');
    sprite.setRotation(Math.atan2(dy, dx)).setScale(heavy ? 1.7 : 1);
    this.list.push({
      sprite, vx: dx * ROOK.shotSpeed, vy: dy * ROOK.shotSpeed, damage: ROOK.shotDamage * (heavy ? 2 : 1), kind: 'shot', weapon: 'gauntlet',
      pierce: state.skill('pierce') ? 1 : 0, struck: new Set(), left: Infinity, bounces: state.can('ricochet') ? 1 : 0,
    });
  }

  shootCharged(x: number, y: number, dx: number, dy: number): void {
    const core = state.has('charge.core');
    this.game.noise.make(x, y, NOISE.charged);
    const sprite = this.game.add.sprite(x, y, ATLAS, 'fx/bigshot/0').setDepth(DEPTH.fx).play('fx/bigshot').setRotation(Math.atan2(dy, dx)).setScale(core ? 1.35 : 1);
    if (core) sprite.setTint(0xffd890);
    this.game.fx.shake(3, 90);
    this.list.push({
      sprite, vx: dx * ROOK.shotSpeed, vy: dy * ROOK.shotSpeed, damage: core ? CHARGE.coreDamage : CHARGE.damage, kind: 'shot', weapon: 'gauntlet', charged: true,
      pierce: core ? Infinity : 1, struck: new Set(), left: Infinity, bounces: 0,
    });
  }

  /** Lanza de fuego arrojada: recta, corta y sin freno. */
  lance(x: number, y: number, direction: 1 | -1): void {
    const sprite = this.game.add.sprite(x, y, ATLAS, 'fx/lance/0').setDepth(DEPTH.fx).play('fx/lance').setFlipX(direction < 0);
    this.list.push({ sprite, vx: direction * LANCE.speed, vy: 0, damage: LANCE.damage, kind: 'melee', weapon: 'lance', charged: true, fire: true, dropped: x, pierce: Infinity, struck: new Set(), left: LANCE.flightMs, bounces: 0 });
  }

  /** Onda del Remate o del Martillo: corre por el suelo y hiere a todo lo que toca. */
  quake(x: number, y: number, direction: 1 | -1, weapon: WeaponId = 'wrench'): void {
    const sprite = this.game.add.sprite(x, y - 8, ATLAS, 'fx/wave/0').setDepth(DEPTH.fx).setTint(weapon === 'maul' ? 0xffb060 : 0x8fe8ff).setFlipX(direction < 0).play('fx/wave');
    this.list.push({ sprite, vx: direction * QUAKE_SPEED, vy: 0, damage: MAUL.waveDamage, kind: 'melee', weapon, pierce: Infinity, struck: new Set(), left: QUAKE_MS, bounces: 0 });
  }

  /** Epicentro: el Martillo hace saltar piedras del suelo, cada vez más lejos, hacia los dos lados. */
  epicenter(x: number, y: number): void {
    const { game } = this;
    for (let i = 1; i <= MAUL.stones; i++) game.time.delayedCall(i * MAUL.stoneMs, () => {
      for (const side of [-1, 1]) {
        const at = x + side * i * MAUL.stonePx;
        const floor = game.room.floorBelow(at, y - 20);
        if (Math.abs(floor - y) > 40 || game.room.isSolid(at, y - 20)) continue;
        const stone = game.add.image(at, floor, ATLAS, `fx/boulder/${(i + (side > 0 ? 1 : 0)) % 3}`).setDepth(DEPTH.fx);
        game.tweens.add({ targets: stone, y: floor - 34, angle: side * 120, duration: 190, ease: 'Quad.out', yoyo: true, onComplete: () => stone.destroy() });
        game.fx.puff(at, floor - 6, 1.1);
        this.combat.blast(at, floor - 16, 24, { damage: MAUL.stoneDamage, heavy: true, launch: true, weapon: 'maul' });
      }
      audio.sfx('rubble');
      game.fx.shake(3, 90);
    });
  }

  tick(dt: number): void {
    const view = this.game.cameras.main.worldView;
    this.list = this.list.filter((shot) => {
      const { sprite } = shot;
      shot.left -= dt;
      sprite.x += (shot.vx * dt) / 1000;
      sprite.y += (shot.vy * dt) / 1000;
      if (shot.fire && state.skill('trail') && Math.abs(sprite.x - (shot.dropped ?? sprite.x)) > TRAIL.gapPx) {
        shot.dropped = sprite.x;
        this.game.embers.drop(sprite.x, sprite.y);
      }
      if (shot.fire) this.game.tarfire?.light(around(sprite.x, sprite.y + 12, 12));
      const landed = shot.left > 0 && this.shotLands(shot);
      if (shot.left > 0 && !landed && view.contains(sprite.x, sprite.y)) return true;
      if (landed && shot.charged && shot.kind === 'shot' && state.skill('burst')) this.burst(shot);
      if (landed && shot.charged && shot.kind === 'shot' && state.skill('scatter')) this.scatter(shot);
      if (landed && shot.charged && shot.kind === 'shot' && state.skill('reply')) this.reply(sprite.x, sprite.y);
      // Lo que choca también suena, allá donde chocó.
      if (landed && shot.kind === 'shot') this.game.noise.emit({ x: sprite.x, y: sprite.y, power: shot.charged ? NOISE.charged : NOISE.hit });
      sprite.destroy();
      return false;
    });
    this.list.push(...this.splinters.splice(0));
  }

  /** Estallido del Disparo cargado: alcanza a quienes el disparo no tocó. */
  private burst({ sprite: { x, y }, struck }: Shot): void {
    this.game.fx.boom(x, y, 1.1);
    for (const enemy of [...this.combat.enemies]) {
      if (!enemy.active || struck.has(enemy) || !overlaps(around(x, y, CHARGE.burstRadius), enemy.hitbox())) continue;
      enemy.takeHit({ damage: CHARGE.burstDamage, x, y, kind: 'shot' });
    }
  }

  /** Doble eco: el Disparo cargado se repite, más débil, donde cayó. */
  private reply(x: number, y: number): void {
    this.game.time.delayedCall(REPLY.ms, () => {
      audio.sfx('boom');
      this.game.fx.boom(x, y, 0.8);
      this.game.noise.emit({ x, y, power: NOISE.charged });
      for (const enemy of [...this.combat.enemies]) if (enemy.active && overlaps(around(x, y, CHARGE.burstRadius), enemy.hitbox())) enemy.takeHit({ damage: REPLY.damage, x, y, kind: 'shot' });
    });
  }

  /** Disparo astilla: tres esquirlas que salen de vuelta en abanico. */
  private scatter({ sprite: { x, y }, vx, vy, struck }: Shot): void {
    const back = Math.atan2(-vy, -vx);
    for (const turn of [-0.6, 0, 0.6]) {
      const angle = back + turn;
      const sprite = this.game.add.sprite(x + Math.cos(angle) * 14, y + Math.sin(angle) * 14, ATLAS, 'fx/shot/0').setDepth(DEPTH.fx).setTint(0xffe0a0).setRotation(angle).play('fx/shot');
      this.splinters.push({ sprite, vx: Math.cos(angle) * SPLINTER.speed, vy: Math.sin(angle) * SPLINTER.speed, damage: SPLINTER.damage, kind: 'shot', weapon: 'gauntlet', pierce: 0, struck: new Set(struck), left: SPLINTER.ms, bounces: 0 });
    }
  }

  private shotLands(shot: Shot): boolean {
    const { sprite, vx, kind, weapon, damage, struck, charged = false, fire = false } = shot;
    const box = around(sprite.x, sprite.y, charged ? 10 : kind === 'shot' ? 5 : 11);
    const target = this.combat.enemies.find((enemy) => enemy.active && !struck.has(enemy) && overlaps(box, enemy.hitbox()));
    if (target) {
      struck.add(target);
      // El origen se corre hacia atrás para saber de qué lado llegó.
      const result = this.combat.inflict(target, { damage, x: sprite.x - Math.sign(vx) * 14, y: sprite.y, kind, weapon, fire, heavy: charged, charged });
      this.game.fx.spark(sprite.x, sprite.y);
      audio.sfx(result === 'hurt' ? 'hit' : 'clank');
      return result !== 'hurt' || shot.pierce-- <= 0;
    }
    const object = this.combat.hittables.find(({ rect }) => overlaps(box, rect));
    object?.onHit(charged, fire ? 'fire' : undefined);
    if (!object && shot.bounces > 0 && this.game.room.isSolid(sprite.x, sprite.y)) {
      shot.bounces--;
      shot.vx *= -1;
      shot.vy *= -1;
      sprite.x += (shot.vx * 2) / 60;
      sprite.y += (shot.vy * 2) / 60;
      sprite.setRotation(Math.atan2(shot.vy, shot.vx));
      audio.sfx('clank');
      return false;
    }
    if (object || this.game.room.isSolid(sprite.x, sprite.y)) {
      this.game.fx.puff(sprite.x, sprite.y, 0.5);
      return true;
    }
    return false;
  }
}
