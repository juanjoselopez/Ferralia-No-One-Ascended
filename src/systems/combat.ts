/** Golpes y disparos. Todo choque de combate pasa por aquí. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { CHARGE, COUNTER, HIT_STOP_MS, LANCE, NOISE, REPLY, ROOK } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { overlaps, type Rect } from '../core/types';
import type { Enemy, Hit, HitResult } from '../entities/enemy';
import { ENEMY_XP } from '../data/skills';
import type { GameScene } from '../scenes/game';
import { around, Hazards } from './hazards';
import { gainXp } from './progress';

export type Blow = 'rise' | 'mine' | 'cut' | 'drill' | 'seismic' | 'hammer';

/** Objetos que reaccionan a un golpe sin ser enemigos, como los interruptores. */
export interface Hittable {
  rect: Rect;
  /** `charged` si lo alcanzó un Disparo cargado; `blow` distingue lo que abre techos y muros. */
  onHit(charged?: boolean, blow?: Blow): void;
}

/** Qué tan cerca debe estar un enemigo para contar como pelea. */
const ALERT_X = 260;
const ALERT_Y = 130;

interface Shot {
  sprite: Phaser.GameObjects.Sprite;
  vx: number;
  vy: number;
  damage: number;
  kind: Hit['kind'];
  charged?: boolean;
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

export class Combat {
  readonly enemies: Enemy[] = [];
  readonly hittables: Hittable[] = [];
  private shots: Shot[] = [];
  /** Astillas nacidas en este cuadro: se suman al terminar de recorrer los disparos. */
  private splinters: Shot[] = [];
  readonly hazards: Hazards;
  /** Boyas: devuelven arriba a quien las golpea en picada. */
  readonly buoys: Phaser.GameObjects.Image[] = [];
  private lastSwing = -1;
  private struck = new Set<unknown>();
  /** Enemigos vencidos en esta sala. */
  kills = 0;
  private stop = 0;

  constructor(private readonly game: GameScene) {
    this.hazards = new Hazards(game);
  }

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
    this.hazards.tick(dt);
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
    for (const enemy of [...this.enemies]) {
      if (!enemy.active || !enemy.touchDamage || enemy.frozen) continue;
      if (overlaps(enemy.hitbox(), player.hitbox())) player.hurt(enemy.touchDamage, enemy.x);
      // Un Contragolpe pudo acabar con él en este mismo instante.
      if (enemy.active && miri?.mode === 'follow' && overlaps(enemy.hitbox(), miri.hitbox())) miri.hurt();
    }
  }

  melee(rect: Rect, { damage, heavy, launch, blow = launch ? 'rise' : undefined }: Pick<Hit, 'damage' | 'heavy' | 'launch'> & { blow?: Blow | undefined }, swing: number): void {
    const { player, noise } = this.game;
    if (swing !== this.lastSwing) {
      this.lastSwing = swing;
      this.struck.clear();
    }
    const before = this.struck.size;
    const { hushed } = noise;
    const hit: Hit = { damage, heavy: heavy === true, launch: launch === true, x: player.x, y: player.y - 20, kind: 'melee' };
    for (const enemy of [...this.enemies]) {
      if (this.struck.has(enemy) || !enemy.active || !overlaps(rect, enemy.hitbox())) continue;
      this.struck.add(enemy);
      const { x, y } = enemy.body.center;
      this.feedback(enemy.takeHit({ ...hit, damage: damage * this.game.lamp.spendEdge() * (hushed ? NOISE.muffle : 1) }), (x + player.x) / 2 + player.facing * 8, y);
    }
    for (const target of [...this.hittables]) {
      if (this.struck.has(target) || !overlaps(rect, target.rect)) continue;
      this.struck.add(target);
      target.onHit(false, blow);
    }
    // Un golpe al aire no suena; uno que acierta, sí.
    if (this.struck.size > before && !hushed) noise.make(player.x + player.facing * 20, player.y - 20, NOISE.hit);
    else if (this.struck.size > before) noise.calm = 0;
  }

  /** Golpe en picada. Devuelve true si chocó con algo que hace rebotar. */
  dive(rect: Rect): boolean {
    const { player } = this.game;
    const buoy = this.buoys.find((item) => overlaps(rect, around(item.x, item.y - 12, 13)));
    if (buoy) {
      this.game.tweens.add({ targets: buoy, scaleY: { from: 0.6, to: 1 }, duration: 260, ease: 'Back.out' });
      audio.sfx('clank');
      return true;
    }
    const enemy = this.enemies.find((item) => item.active && overlaps(rect, item.hitbox()));
    if (!enemy) return false;
    // Con el Taladro, la picada también abre corazas.
    const drill = state.can('drill');
    this.game.noise.make(player.x, player.y, NOISE.hit);
    this.feedback(enemy.takeHit({ damage: ROOK.diveDamage * (drill ? 2 : 1), x: player.x, y: player.y - 30, kind: 'dive', heavy: drill }), player.x, player.y);
    return true;
  }

  /** El Taladro prueba el suelo antes de chocar. Devuelve true si lo atravesó. */
  drill(rect: Rect): boolean {
    const before = this.hittables.length;
    [...this.hittables].filter((target) => overlaps(rect, target.rect)).forEach((target) => target.onHit(false, 'drill'));
    return this.hittables.length < before;
  }

  private feedback(result: HitResult, x: number, y: number): void {
    if (result === 'ignored') return;
    this.game.fx.spark(x, y);
    // Cada golpe saca chispas: a oscuras, es lo único que deja ver.
    this.game.gloom?.flash(x, y, 96, 260);
    audio.sfx(result === 'hurt' ? 'hit' : 'clank');
    if (result === 'hurt') this.hitStop(HIT_STOP_MS);
  }

  /** Dónde están los disparos del guantelete: alumbran y encienden el gas. */
  get tracers(): { x: number; y: number }[] {
    return this.shots.filter((shot) => shot.kind === 'shot').map(({ sprite: { x, y } }) => ({ x, y }));
  }

  canShoot(): boolean {
    return this.shots.filter((shot) => shot.kind === 'shot').length < (state.skill('rapid') ? ROOK.rapidShots : ROOK.maxShots);
  }

  shoot(x: number, y: number, dx: number, dy: number, heavy = false): void {
    this.game.noise.make(x, y, NOISE.shot);
    const sprite = this.game.add.sprite(x, y, ATLAS, 'fx/shot/0').setDepth(DEPTH.fx).play('fx/shot');
    sprite.setRotation(Math.atan2(dy, dx)).setScale(heavy ? 1.7 : 1);
    this.shots.push({
      sprite, vx: dx * ROOK.shotSpeed, vy: dy * ROOK.shotSpeed, damage: ROOK.shotDamage * (heavy ? 2 : 1), kind: 'shot',
      pierce: state.skill('pierce') ? 1 : 0, struck: new Set(), left: Infinity, bounces: state.can('ricochet') ? 1 : 0,
    });
  }

  shootCharged(x: number, y: number, dx: number, dy: number): void {
    const core = state.has('charge.core');
    this.game.noise.make(x, y, NOISE.charged);
    const sprite = this.game.add.sprite(x, y, ATLAS, 'fx/bigshot/0').setDepth(DEPTH.fx).play('fx/bigshot').setRotation(Math.atan2(dy, dx)).setScale(core ? 1.35 : 1);
    if (core) sprite.setTint(0xffd890);
    this.game.fx.shake(3, 90);
    this.shots.push({
      sprite, vx: dx * ROOK.shotSpeed, vy: dy * ROOK.shotSpeed, damage: core ? CHARGE.coreDamage : CHARGE.damage, kind: 'shot', charged: true,
      pierce: core ? Infinity : 1, struck: new Set(), left: Infinity, bounces: 0,
    });
  }

  /** Lanza de fuego: recta, corta y sin freno. */
  lance(x: number, y: number, direction: 1 | -1): void {
    const sprite = this.game.add.sprite(x, y, ATLAS, 'fx/lance/0').setDepth(DEPTH.fx).play('fx/lance').setFlipX(direction < 0);
    this.shots.push({ sprite, vx: direction * LANCE.speed, vy: 0, damage: LANCE.damage, kind: 'melee', charged: true, pierce: Infinity, struck: new Set(), left: LANCE.flightMs, bounces: 0 });
  }

  /** Contragolpe: quien atacó queda expuesto. */
  riposte(): void {
    const { player } = this.game;
    const enemy = this.nearestEnemy(player.x, player.y - 20, 110);
    if (!enemy) return;
    if (enemy.scripted) enemy.takeHit({ damage: COUNTER.damage, x: player.x, y: player.y - 20, kind: 'melee', heavy: true });
    else enemy.shock(COUNTER.stunMs);
  }

  /** Onda del Remate: corre por el suelo y hiere a todo lo que toca. */
  quake(x: number, y: number, direction: 1 | -1): void {
    const sprite = this.game.add.sprite(x, y - 8, ATLAS, 'fx/wave/0').setDepth(DEPTH.fx).setTint(0x8fe8ff).setFlipX(direction < 0).play('fx/wave');
    this.shots.push({ sprite, vx: direction * QUAKE_SPEED, vy: 0, damage: 2, kind: 'melee', pierce: Infinity, struck: new Set(), left: QUAKE_MS, bounces: 0 });
  }

  private tickShots(dt: number): void {
    const view = this.game.cameras.main.worldView;
    this.shots = this.shots.filter((shot) => {
      const { sprite } = shot;
      shot.left -= dt;
      sprite.x += (shot.vx * dt) / 1000;
      sprite.y += (shot.vy * dt) / 1000;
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
    this.shots.push(...this.splinters.splice(0));
  }

  /** Estallido del Disparo cargado: alcanza a quienes el disparo no tocó. */
  private burst({ sprite: { x, y }, struck }: Shot): void {
    this.game.fx.boom(x, y, 1.1);
    for (const enemy of [...this.enemies]) {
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
      for (const enemy of [...this.enemies]) if (enemy.active && overlaps(around(x, y, CHARGE.burstRadius), enemy.hitbox())) enemy.takeHit({ damage: REPLY.damage, x, y, kind: 'shot' });
    });
  }

  /** Disparo astilla: tres esquirlas que salen de vuelta en abanico. */
  private scatter({ sprite: { x, y }, vx, vy, struck }: Shot): void {
    const back = Math.atan2(-vy, -vx);
    for (const turn of [-0.6, 0, 0.6]) {
      const angle = back + turn;
      const sprite = this.game.add.sprite(x + Math.cos(angle) * 14, y + Math.sin(angle) * 14, ATLAS, 'fx/shot/0').setDepth(DEPTH.fx).setTint(0xffe0a0).setRotation(angle).play('fx/shot');
      this.splinters.push({ sprite, vx: Math.cos(angle) * SPLINTER.speed, vy: Math.sin(angle) * SPLINTER.speed, damage: SPLINTER.damage, kind: 'shot', pierce: 0, struck: new Set(struck), left: SPLINTER.ms, bounces: 0 });
    }
  }

  private shotLands(shot: Shot): boolean {
    const { sprite, vx, kind, damage, struck, charged = false } = shot;
    const box = around(sprite.x, sprite.y, charged ? 10 : kind === 'shot' ? 5 : 11);
    const target = this.enemies.find((enemy) => enemy.active && !struck.has(enemy) && overlaps(box, enemy.hitbox()));
    if (target) {
      struck.add(target);
      // El origen se corre hacia atrás para saber de qué lado llegó.
      const result = target.takeHit({ damage, x: sprite.x - Math.sign(vx) * 14, y: sprite.y, kind, heavy: charged, charged });
      this.game.fx.spark(sprite.x, sprite.y);
      audio.sfx(result === 'hurt' ? 'hit' : 'clank');
      return result !== 'hurt' || shot.pierce-- <= 0;
    }
    const object = this.hittables.find(({ rect }) => overlaps(box, rect));
    object?.onHit(charged);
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
    this.reward(enemy);
    // Una cura segura cada tres enemigos: premia pelear sin depender del azar.
    if (this.kills % 3 === 0) this.game.dropHeal(enemy.x, enemy.body.center.y);
  }

  /** La experiencia va al arma que dio el último golpe. */
  private reward(enemy: Enemy): void {
    if (!enemy.kind || !enemy.lastHit) return;
    state.data.kills[enemy.kind] = (state.data.kills[enemy.kind] ?? 0) + 1;
    gainXp(this.game, enemy.lastHit === 'shot' ? 'gauntlet' : 'wrench', ENEMY_XP[enemy.kind]);
  }

  /** Hay pelea si algún enemigo despierto está a la vista. */
  get fighting(): boolean {
    const view = this.game.cameras.main.worldView;
    return this.enemies.some((enemy) => enemy.active && Math.abs(enemy.x - this.game.player.x) < ALERT_X && Math.abs(enemy.y - this.game.player.y) < ALERT_Y && view.contains(enemy.x, enemy.body.center.y))
      || this.enemies.some((enemy) => enemy.scripted);
  }

  nearestEnemy(x: number, y: number, radius: number): Enemy | undefined {
    return this.enemies.find((enemy) => enemy.active && Math.hypot(enemy.x - x, enemy.body.center.y - y) < radius);
  }
}
