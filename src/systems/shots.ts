/** Lo que sale de las armas de Rook y viaja: balas, Disparo cargado, lanzas y ondas por el suelo. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { MAUL, TRAIL } from '../config/arms';
import { HARPOON, LEVER } from '../config/hull';
import { REFLECT } from '../config/liquids';
import { CHARGE, LANCE, NOISE, REPLY, ROOK } from '../config/physics';
import { CHAIN, REBOUND } from '../config/voltage';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { overlaps } from '../core/types';
import type { WeaponId } from '../data/skills';
import type { Enemy, Hit } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import type { Blow, Combat } from './combat';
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
  /** Con qué golpea a los objetos. */
  blow?: Blow;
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
/** Hasta dónde busca a quién devolverle lo que tiró. */
const RETURN_PX = 420;
/** «Etiqueta»: cuánto dura la marca y cuánto dobla cada bala hacia ella. */
const TAG = { ms: 3600, turn: 5.2 } as const;

export class Shots {
  private list: Shot[] = [];
  /** Astillas nacidas en este cuadro: se suman al terminar de recorrer los disparos. */
  private splinters: Shot[] = [];
  /** A quién siguen las balas. */
  private tag?: { target: Enemy; until: number; label: Phaser.GameObjects.Image } | undefined;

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

  /** Guardia reflectora: lo que venía hacia Rook sale hacia quien lo tiró, o por donde vino. */
  reflect(x: number, y: number, vx: number, vy: number): void {
    const { game } = this;
    const speed = Math.max(300, Math.hypot(vx, vy));
    const foe = this.combat.nearestEnemy(x + Math.sign(vx) * RETURN_PX * 0.5, y, RETURN_PX * 0.6);
    const aim = foe ? Math.atan2(foe.middle.y - y, foe.middle.x - x) : Math.atan2(vy, vx);
    const sprite = game.add.sprite(x, y, ATLAS, 'fx/bigshot/0').setDepth(DEPTH.fx).setTint(0xbff4ff).setRotation(aim).play('fx/bigshot');
    audio.sfx('glint');
    game.fx.shake(3, 90);
    this.list.push({ sprite, vx: Math.cos(aim) * speed, vy: Math.sin(aim) * speed, damage: REFLECT.damage, kind: 'shot', weapon: state.melee, charged: true, blow: 'mirror', pierce: 0, struck: new Set(), left: 2400, bounces: 0 });
  }

  /** «Palanca»: algo pesado, devuelto de un golpe. */
  hurl(x: number, y: number, direction: 1 | -1): void {
    const { game } = this;
    const sprite = game.add.sprite(x, y, ATLAS, 'fx/shell/0').setDepth(DEPTH.fx).setFlipX(direction < 0);
    audio.sfx('clank');
    game.fx.shake(5, 130);
    this.list.push({ sprite, vx: direction * LEVER.speed, vy: 0, damage: LEVER.damage, kind: 'melee', weapon: 'wrench', charged: true, blow: 'shell', pierce: 1, struck: new Set(), left: 1600, bounces: 0 });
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

  /** «Etiqueta»: el primer disparo marca a alguien y los siguientes doblan hacia él. */
  private mark(target: Enemy): void {
    if (!target.active || !state.skill('tag')) return;
    const until = this.game.time.now + TAG.ms;
    if (this.tag?.target === target) return void (this.tag.until = until);
    this.tag?.label.destroy();
    this.tag = { target, until, label: this.game.add.image(target.x, target.y, ATLAS, 'fx/tag/0').setDepth(DEPTH.fx) };
  }

  private seek(shot: Shot, dt: number): void {
    const { tag } = this;
    if (!tag || shot.struck.has(tag.target)) return;
    const { x, y } = tag.target.middle;
    const [now, want] = [Math.atan2(shot.vy, shot.vx), Math.atan2(y - shot.sprite.y, x - shot.sprite.x)];
    const gap = Math.atan2(Math.sin(want - now), Math.cos(want - now));
    const angle = now + Math.sign(gap) * Math.min(Math.abs(gap), (TAG.turn * dt) / 1000);
    const speed = Math.hypot(shot.vx, shot.vy);
    [shot.vx, shot.vy] = [Math.cos(angle) * speed, Math.sin(angle) * speed];
    shot.sprite.setRotation(angle);
  }

  private tickTag(): void {
    const { tag } = this;
    if (!tag) return;
    const { target, label, until } = tag;
    if (target.active && until > this.game.time.now) return void label.setPosition(target.x, target.middle.y - target.body.height / 2 - 14);
    label.destroy();
    this.tag = undefined;
  }

  tick(dt: number): void {
    this.tickTag();
    const view = this.game.cameras.main.worldView;
    this.list = this.list.filter((shot) => {
      const { sprite } = shot;
      shot.left -= dt;
      if (this.tag && shot.weapon === 'gauntlet' && shot.kind === 'shot') this.seek(shot, dt);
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

  /** Cadena de arco: el Disparo cargado sigue de largo por el aire. Con «Rebote» llega más lejos y vuelve. */
  private arc(target: Enemy): void {
    const again = state.skill('rebound');
    this.game.volts.chain(target, { damage: CHAIN.damage, weapon: 'gauntlet', jumps: CHAIN.jumps + (again ? REBOUND.extra : 0), stunMs: CHAIN.stunMs, back: again });
  }

  /** «Arpón»: la Lanza arrojada clava a quien toca y lo trae. */
  private haul(target: Enemy): void {
    const { player } = this.game;
    target.drag(player.x + Math.sign(target.x - player.x) * HARPOON.gapPx, HARPOON.speed);
    audio.sfx('grip');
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
      if (result === 'hurt' && weapon === 'gauntlet' && kind === 'shot') this.mark(target);
      if (result === 'hurt' && charged && kind === 'shot' && struck.size === 1 && state.can('arc')) this.arc(target);
      if (result === 'hurt' && weapon === 'lance' && target.active && !target.scripted && state.skill('harpoon')) this.haul(target);
      return result !== 'hurt' || shot.pierce-- <= 0;
    }
    const object = this.combat.hittables.find(({ rect }) => overlaps(box, rect));
    object?.onHit(charged, shot.blow ?? (fire ? 'fire' : undefined));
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
