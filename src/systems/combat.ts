/** Golpes, contacto y premios de la pelea. Los disparos están en shots.ts y los ataques enemigos, en hazards.ts. */
import type * as Phaser from 'phaser';
import { CONTAGION_PX, OVEN, STOKE } from '../config/arms';
import { audio } from '../audio/engine';
import { COUNTER, HIT_STOP_MS, NOISE, ROOK } from '../config/physics';
import { state } from '../core/state';
import { overlaps, type Rect } from '../core/types';
import type { Enemy, Hit, HitResult } from '../entities/enemy';
import { HARD, hard } from '../entities/hard';
import { might } from '../entities/menace';
import { ENEMY_XP } from '../data/skills';
import type { GameScene } from '../scenes/game';
import { around, Hazards } from './hazards';
import { Shots } from './shots';
import { gainXp } from './progress';
import { sharpen } from '../rush/pace';

export type Blow = 'rise' | 'mine' | 'cut' | 'drill' | 'seismic' | 'hammer' | 'fire' | 'mirror' | 'ram' | 'shell' | 'rail' | 'spin' | 'cannon' | 'cask';

/** Objetos que reaccionan a un golpe sin ser enemigos, como los interruptores. */
export interface Hittable {
  rect: Rect;
  /** `charged` si lo alcanzó un Disparo cargado; `blow` distingue lo que abre techos y muros. */
  onHit(charged?: boolean, blow?: Blow): void;
}

/** Qué tan cerca debe estar un enemigo para contar como pelea. */
const ALERT_X = 260;
const ALERT_Y = 130;

export class Combat {
  readonly enemies: Enemy[] = [];
  readonly hittables: Hittable[] = [];
  readonly hazards: Hazards;
  readonly shots: Shots;
  /** Boyas: devuelven arriba a quien las golpea en picada. */
  readonly buoys: Phaser.GameObjects.Image[] = [];
  private lastSwing = -1;
  private struck = new Set<unknown>();
  /** Enemigos vencidos en esta sala. */
  kills = 0;
  private stop = 0;

  constructor(private readonly game: GameScene) {
    this.hazards = new Hazards(game);
    this.shots = new Shots(game, this);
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
    // Con Rook en el suelo no pasa nada más: un jefe que cambiara de fase abriría su diálogo encima de la derrota.
    if (this.game.fallen) return;
    // Durante diálogos y cinemáticas el combate se detiene por completo.
    const held = this.game.player.frozen;
    for (const enemy of [...this.enemies]) {
      if (!enemy.active) continue;
      enemy.barrier -= dt;
      if (!enemy.scripted) this.hold(enemy, held);
      this.hazards.source = { element: enemy.element, might: might(enemy.scripted) };
      if (!held || enemy.scripted) enemy.tick(dt);
    }
    this.hazards.source = { might: 1 };
    if (held) return;
    this.shots.tick(dt);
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
      // A toda carrera, quien choca es Rook.
      if (player.sprint.full && !enemy.scripted) continue;
      if (overlaps(enemy.hitbox(), player.hitbox())) player.hurt(enemy.touchDamage * might(enemy.scripted), enemy.x, true, enemy.element);
      // Un Contragolpe pudo acabar con él en este mismo instante.
      if (enemy.active && miri?.mode === 'follow' && overlaps(enemy.hitbox(), miri.hitbox())) miri.hurt();
    }
  }

  melee(rect: Rect, { damage, heavy, launch, weapon, fire, stun = 0, blow = launch ? 'rise' : fire ? 'fire' : undefined }: Pick<Hit, 'damage' | 'heavy' | 'launch' | 'weapon' | 'fire'> & { stun?: number; blow?: Blow | undefined }, swing: number): void {
    const { player, noise } = this.game;
    if (swing !== this.lastSwing) {
      this.lastSwing = swing;
      this.struck.clear();
    }
    const before = this.struck.size;
    const { hushed } = noise;
    const hit: Hit = { damage, heavy: heavy === true, launch: launch === true, x: player.x, y: player.y - 20, kind: 'melee', weapon: weapon ?? 'wrench', fire: fire === true };
    for (const enemy of [...this.enemies]) {
      if (this.struck.has(enemy) || !enemy.active || !overlaps(rect, enemy.hitbox())) continue;
      // El golpe sigue en el aire: si la barrera cae antes de que termine, entra.
      if (enemy.barrier > 0) continue;
      this.struck.add(enemy);
      const { x, y } = enemy.middle;
      this.feedback(this.inflict(enemy, { ...hit, damage: damage * this.game.lamp.spendEdge() * (hushed ? NOISE.muffle : 1) }, stun), (x + player.x) / 2 + player.facing * 8, y);
    }
    for (const target of [...this.hittables]) {
      if (this.struck.has(target) || !overlaps(rect, target.rect)) continue;
      this.struck.add(target);
      target.onHit(false, blow);
    }
    if (fire) this.game.tarfire?.light(rect);
    // Un golpe al aire no suena; uno que acierta, sí.
    if (this.struck.size > before && !hushed) noise.make(player.x + player.facing * 20, player.y - 20, NOISE.hit);
    else if (this.struck.size > before) noise.calm = 0;
  }

  /** Un golpe de Rook, con lo que suma su arma: aturdir o avivar el fuego hasta que estalle. */
  inflict(enemy: Enemy, hit: Hit, stun = 0): HitResult {
    // Modo difícil: un golpe tras otro no entra. Un Disparo cargado atraviesa esto como atraviesa un blindaje.
    if (enemy.barrier > 0 && !hit.charged) return 'ignored';
    const { hp } = enemy;
    const result = enemy.takeHit({ ...hit, venom: (hit.venom ?? 0) + this.dose(hit) });
    if (enemy.hp < hp && hard()) enemy.barrier = HARD.barrierMs;
    if (result !== 'hurt') return result;
    if (stun && enemy.active && !enemy.scripted) enemy.shock(stun);
    if (hit.fire && enemy.venom.on && state.skill('oven')) return this.cook(enemy), result;
    if (!hit.fire || !state.skill('stoke') || !this.game.embers.stoke(enemy)) return result;
    const { x, y } = enemy.middle;
    this.game.fx.boom(x, y, 1.6);
    audio.sfx('boom');
    this.blast(x, y, STOKE.radius, { damage: STOKE.damage, heavy: true, weapon: 'lance' });
    return result;
  }

  /** Cuánto veneno lleva un golpe: el del ácido que Rook acaba de pisar y el de «Mala dosis». */
  private dose({ weapon, heavy, kind }: Hit): number {
    const dirty = this.game.spills.coated ? 1 : 0;
    return dirty + (weapon === 'wrench' && heavy === true && kind === 'melee' && state.skill('dose') ? 1 : 0);
  }

  /** «Horno»: fuego y veneno juntos estallan. */
  private cook(enemy: Enemy): void {
    const { x, y } = enemy.middle;
    enemy.venom.stop();
    this.game.fx.boom(x, y, 2);
    this.game.fx.shake(5, 160);
    audio.sfx('boom');
    this.blast(x, y, OVEN.radius, { damage: OVEN.damage, heavy: true, launch: true, weapon: 'lance' });
  }

  /** Hiere a todos los enemigos dentro de un círculo. */
  blast(x: number, y: number, radius: number, hit: Pick<Hit, 'damage' | 'heavy' | 'launch' | 'weapon'>): void {
    for (const enemy of [...this.enemies]) if (enemy.active && overlaps(around(x, y, radius), enemy.hitbox())) enemy.takeHit({ ...hit, x, y, kind: 'melee' });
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
    this.feedback(this.inflict(enemy, { damage: ROOK.diveDamage * (drill ? 2 : 1), x: player.x, y: player.y - 30, kind: 'dive', heavy: drill, weapon: state.melee, fire: state.melee === 'lance' }), player.x, player.y);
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

  /** Contragolpe: quien atacó queda expuesto. */
  riposte(): void {
    const { player } = this.game;
    const enemy = this.nearestEnemy(player.x, player.y - 20, 110);
    if (!enemy) return;
    if (enemy.scripted) enemy.takeHit({ damage: COUNTER.damage, x: player.x, y: player.y - 20, kind: 'melee', heavy: true });
    else enemy.shock(COUNTER.stunMs);
  }

  // ------------------------------------------------------------ enemigos

  add(enemy: Enemy): Enemy {
    sharpen(enemy);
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
    if (enemy.burning.on && state.skill('contagion')) this.spread(enemy);
    // Una cura segura cada tres enemigos: premia pelear sin depender del azar.
    if (this.kills % 3 === 0) this.game.dropHeal(enemy.x, enemy.middle.y);
  }

  /** Contagio: el fuego salta de quien cae a los que están cerca. */
  private spread(from: Enemy): void {
    const { x, y } = from.middle;
    for (const enemy of this.enemies) if (enemy.active && enemy !== from && Math.hypot(enemy.x - x, enemy.middle.y - y) < CONTAGION_PX) enemy.burning.start();
    this.game.embers.drop(x, y);
  }

  /** La experiencia va al arma que dio el último golpe. */
  private reward(enemy: Enemy): void {
    if (!enemy.kind || !enemy.lastHit) return;
    state.data.kills[enemy.kind] = (state.data.kills[enemy.kind] ?? 0) + 1;
    gainXp(this.game, enemy.lastWeapon ?? (enemy.lastHit === 'shot' ? 'gauntlet' : 'wrench'), ENEMY_XP[enemy.kind]);
  }

  /** Hay pelea si algún enemigo despierto está a la vista. */
  get fighting(): boolean {
    const view = this.game.cameras.main.worldView;
    return this.enemies.some((enemy) => enemy.active && Math.abs(enemy.x - this.game.player.x) < ALERT_X && Math.abs(enemy.y - this.game.player.y) < ALERT_Y && view.contains(enemy.x, enemy.middle.y))
      || this.enemies.some((enemy) => enemy.scripted);
  }

  nearestEnemy(x: number, y: number, radius: number): Enemy | undefined {
    return this.enemies.find((enemy) => enemy.active && Math.hypot(enemy.x - x, enemy.middle.y - y) < radius);
  }
}
