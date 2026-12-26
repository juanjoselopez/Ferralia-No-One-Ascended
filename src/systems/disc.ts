/**
 * Disco sierra: va, rebota en los muros y vuelve al guantelete. Corta sogas y enredaderas.
 * Con el Guantelete sale durante el Impulso; con la Sierra en la mano, cada vez que se dispara, y sus técnicas lo hacen quedarse, buscar o girar.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { SAW } from '../config/arms';
import { DEPTH } from '../config/display';
import { PROPELLER } from '../config/hull';
import { DISC } from '../config/physics';
import { DYNAMO } from '../config/voltage';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { overlaps } from '../core/types';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import type { Hittable } from './combat';
import { around } from './hazards';
import { input } from './input';

/** Qué hace: ida, girar en el lugar, vuelta o dar vueltas alrededor de Rook. */
type Course = 'out' | 'hold' | 'back' | 'orbit';

interface Disc {
  sprite: Phaser.GameObjects.Sprite;
  vx: number;
  vy: number;
  course: Course;
  left: number;
  bounces: number;
  angle: number;
  /** «Salpicadura»: pasó por un líquido y lo lleva encima. */
  wet?: boolean;
  /** A quién ya cortó, y cuándo puede volver a cortarlo. */
  struck: Map<Enemy | Hittable, number>;
}

/** Radio del filo. */
const EDGE_PX = 11;
const CATCH_PX = 20;

export class SawDisc {
  private list: Disc[] = [];
  private rest = 0;

  constructor(private readonly game: GameScene) {}

  private get most(): number {
    return state.skill('twin') ? 2 : 1;
  }

  /** «Hélice»: hay agua, lluvia o viento de mar donde agarrarse. */
  private get damp(): boolean {
    const { storm, surge, liquids, gale } = this.game.room.def;
    return Boolean(this.game.water ?? storm ?? surge ?? liquids ?? gale);
  }

  /** Se lanza de nuevo cuando vuelve. Devuelve true si salió. */
  throw(x: number, y: number, dx: number, dy = 0): boolean {
    if (this.rest > 0 || this.list.length >= this.most) return false;
    // Con «Gemelo», el segundo puede salir casi junto al primero.
    this.rest = SAW.twinMs;
    this.list.push({
      sprite: this.game.add.sprite(x, y, ATLAS, 'fx/sawdisc/0').setDepth(DEPTH.fx).play('fx/sawdisc'),
      vx: dx * DISC.speed, vy: dy * DISC.speed, course: 'out', left: DISC.outMs * (this.damp && state.skill('propeller') ? PROPELLER.factor : 1), bounces: DISC.bounces, angle: 0, struck: new Map(),
    });
    audio.sfx('slash');
    return true;
  }

  /** Con los discos afuera: los llama de vuelta o, con «Órbita», los deja girando alrededor. */
  recall(): void {
    for (const disc of this.list) {
      if (disc.course === 'orbit' || disc.course === 'back') continue;
      this.turnBack(disc);
    }
  }

  tick(dt: number): void {
    this.rest -= dt;
    this.list = this.list.filter((disc) => this.fly(disc, dt));
  }

  private fly(disc: Disc, dt: number): boolean {
    const { sprite } = disc;
    disc.left -= dt;
    if (disc.course === 'orbit') this.circle(disc, dt);
    else if (disc.course === 'hold') this.hold(disc);
    else if (!this.advance(disc, dt)) return false;
    this.cut(disc, sprite);
    return true;
  }

  /** Ida o vuelta. Devuelve false cuando llega a la mano. */
  private advance(disc: Disc, dt: number): boolean {
    const { game } = this;
    const { player, room } = game;
    const { sprite } = disc;
    if (disc.course === 'out' && disc.left <= 0) this.arrive(disc);
    if (disc.course === 'hold') return true;
    if (disc.course === 'back') {
      const [dx, dy] = [player.x - sprite.x, player.y - 22 - sprite.y];
      const far = Math.hypot(dx, dy) || 1;
      if (far < CATCH_PX) return this.caught(disc);
      [disc.vx, disc.vy] = [(dx / far) * DISC.backSpeed, (dy / far) * DISC.backSpeed];
    }
    const [nx, ny] = [sprite.x + (disc.vx * dt) / 1000, sprite.y + (disc.vy * dt) / 1000];
    // A la vuelta atraviesa los muros: nunca se pierde.
    if (disc.course === 'out' && room.isSolid(nx, ny)) this.bounce(disc, nx, ny);
    else sprite.setPosition(nx, ny);
    return true;
  }

  /** Termina la ida. Con «Sostenido» y el botón apretado se queda cortando ahí. */
  private arrive(disc: Disc): void {
    if (state.ranged !== 'saw' || !state.skill('hover') || !input.down('shoot')) return this.turnBack(disc);
    disc.course = 'hold';
    disc.left = SAW.holdMs;
    disc.struck.clear();
  }

  private hold(disc: Disc): void {
    if (disc.left > 0 && input.down('shoot') && !this.game.player.frozen) return;
    this.turnBack(disc);
  }

  private bounce(disc: Disc, nx: number, ny: number): void {
    const { room, fx, combat } = this.game;
    const { sprite } = disc;
    if (room.isSolid(nx, sprite.y)) disc.vx *= -1;
    if (room.isSolid(sprite.x, ny)) disc.vy *= -1;
    fx.spark(sprite.x, sprite.y);
    audio.sfx('clank');
    if (disc.bounces-- <= 0) return this.turnBack(disc);
    // «Rebote buscador»: del muro sale hacia quien esté más cerca.
    const prey = state.skill('seeker') ? combat.nearestEnemy(sprite.x, sprite.y, SAW.seekPx) : undefined;
    if (!prey) return;
    const { x, y } = prey.middle;
    const far = Math.hypot(x - sprite.x, y - sprite.y) || 1;
    [disc.vx, disc.vy] = [((x - sprite.x) / far) * DISC.speed, ((y - sprite.y) / far) * DISC.speed];
    disc.left = Math.max(disc.left, DISC.outMs / 2);
    disc.struck.clear();
  }

  private turnBack(disc: Disc): void {
    disc.course = 'back';
    disc.struck.clear();
  }

  private caught(disc: Disc): boolean {
    const { player } = this.game;
    if (state.ranged === 'saw' && state.skill('orbit') && disc.angle === 0 && !player.frozen) {
      disc.course = 'orbit';
      disc.left = SAW.orbitMs;
      disc.angle = Math.atan2(disc.sprite.y - (player.y - 22), disc.sprite.x - player.x) || 0.01;
      return true;
    }
    disc.sprite.destroy();
    this.rest = DISC.restMs;
    audio.sfx('grip');
    return false;
  }

  private circle(disc: Disc, dt: number): void {
    const { player } = this.game;
    disc.angle += (dt / SAW.orbitTurnMs) * Math.PI * 2;
    disc.sprite.setPosition(player.x + Math.cos(disc.angle) * SAW.orbitPx, player.y - 22 + Math.sin(disc.angle) * SAW.orbitPx * 0.72);
    if (disc.left <= 0) this.turnBack(disc);
  }

  private cut(disc: Disc, { x, y }: Phaser.GameObjects.Sprite): void {
    const { combat, fx, time } = this.game;
    const box = around(x, y, EDGE_PX);
    if (!disc.wet && state.skill('splash') && this.game.spills.at(around(x, y, EDGE_PX + 8))) {
      disc.wet = true;
      disc.sprite.setTint(0xb8f07a);
      audio.sfx('splash');
    }
    const teeth = state.skill('teeth');
    /** Parado o con «Dientes», vuelve a morder cada tanto. De paso, una sola vez. */
    const again = disc.course === 'hold' || disc.course === 'orbit' || teeth ? SAW.biteMs : Infinity;
    const ready = (target: Enemy | Hittable): boolean => (disc.struck.get(target) ?? 0) <= time.now;
    for (const enemy of [...combat.enemies]) {
      if (!enemy.active || !overlaps(box, enemy.hitbox()) || !ready(enemy)) continue;
      disc.struck.set(enemy, time.now + again);
      const result = combat.inflict(enemy, { damage: DISC.damage + (teeth ? SAW.teethDamage : 0), x: x - Math.sign(disc.vx) * 14, y, kind: 'shot', heavy: true, weapon: 'saw', ...(disc.wet && { venom: 2 }) });
      fx.spark(x, y);
      audio.sfx(result === 'hurt' ? 'hit' : 'clank');
      // «Dinamo»: mientras gira en el lugar, da corriente.
      if (result === 'hurt' && enemy.active && !enemy.scripted && disc.course !== 'out' && disc.course !== 'back' && state.skill('dynamo')) {
        enemy.shock(DYNAMO.stunMs);
        this.game.volts.zap(x - 14, y - 10, enemy.middle.x, enemy.middle.y);
      }
    }
    for (const target of [...combat.hittables]) {
      if (!overlaps(box, target.rect) || !ready(target)) continue;
      disc.struck.set(target, Infinity);
      target.onHit(false, 'cut');
    }
  }
}
