/**
 * El Goteo: todo lo que se filtró en treinta años, junto en el fondo del Ala Cerrada.
 * Primero apaga las lámparas; alumbrado de cerca se encoge y deja ver el núcleo.
 * Después le tapa el ojo a Eco, y hay que pelear de oído: siempre gotea del lado por el que va a atacar.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import { settings } from '../../core/state';
import type { GameScene } from '../../scenes/game';
import type { WallLamp } from '../../story/refinery';
import { panned } from '../../systems/hearing';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 92;
const OOZE = { speed: 165, atPx: 18, mostMs: 4200 } as const;
const RISE_MS = 620;
const EAT_MS = 1150;
/** Luz que hace falta para encogerlo, a qué distancia sirve el Foco y cuánto queda expuesto. */
const HEAT = { ms: 620, nearPx: 150, openMs: 2700 } as const;
const SLAM = { nearPx: 96, warnMs: 700, reachPx: 92, restMs: 700 } as const;
const LURK = { offPx: 170, drips: [620, 420, 260], speed: 380, overPx: 150, restMs: 1900 } as const;
const HARD = 0.22;
const SHADOWS = 2;

export class Leak extends Boss {
  readonly title = 'boss.leak';
  override element: Element | undefined = 'fear';
  readonly marks = [0.5];
  onHalf?: () => void;
  /** Deja asomar el núcleo. */
  exposed = false;
  private hidden = true;
  private heat = 0;
  private blindStage = false;
  private turn = 0;

  constructor(game: GameScene, x: number, y: number, private readonly lamps: readonly WallLamp[]) {
    super(game, x, y, 'leak/puddle/0', { w: 54, h: 70, feet: 96 }, HP);
    this.touchDamage = 0;
    this.loop('leak/puddle');
  }

  begin(): void {
    this.ooze();
  }

  /** Está por atacar desde este lado: -1 izquierda, 1 derecha, 0 nada. */
  coming = 0;

  // ------------------------------------------------------ tres lámparas

  private ooze(): void {
    this.hidden = true;
    this.exposed = false;
    this.touchDamage = 0;
    this.heat = 0;
    this.turn++;
    const { player } = this.game;
    // Va por la lámpara más lejos de Rook: hay que elegir cuál defender.
    const lamp = this.turn % 2 ? this.lamps.filter(({ light }) => light.on).sort((a, b) => Math.abs(b.light.x - player.x) - Math.abs(a.light.x - player.x))[0] : undefined;
    let drip = 0;
    this.perform((dt) => {
      const goal = lamp?.light.x ?? player.x;
      const dx = goal - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.sign(dx) * OOZE.speed);
      drip -= dt;
      if (drip < 0) {
        drip = 460;
        audio.sfx('drip', panned(this.game, this.x, this.y));
      }
      if (Math.abs(dx) > OOZE.atPx + (lamp ? 0 : 40) && this.time > 0) return;
      this.rise(lamp);
    }, OOZE.mostMs, 'leak/puddle');
  }

  private rise(lamp?: WallLamp): void {
    this.body.setVelocityX(0);
    this.hidden = false;
    audio.sfx('form', panned(this.game, this.x, this.y, settings.soft ? 0.4 : 0.8));
    this.perform(() => {
      if (this.time > 0) return;
      this.touchDamage = 1;
      if (lamp) this.eat(lamp);
      else this.stand();
    }, RISE_MS, 'leak/rise');
  }

  /** Mientras algo lo alumbre de cerca, se va encogiendo. Devuelve true si llegó al límite. */
  private scald(dt: number): boolean {
    const { lamp, gloom, player } = this.game;
    const y = this.y - 40;
    const lit = (lamp.aims(this.x, y) && Math.hypot(player.x - this.x, player.y - this.y) < HEAT.nearPx) || this.lamps.some(({ light }) => light.on && Math.abs(light.x - this.x) < 34 && gloom);
    this.heat = Math.max(0, this.heat + (lit ? dt : -dt * 0.5));
    if (lit) this.setTint(Math.floor(this.time / 60) % 2 ? 0xc8f4ff : 0xffffff);
    else this.clearTint();
    if (this.heat < HEAT.ms) return false;
    this.shrink();
    return true;
  }

  private eat(lamp: WallLamp): void {
    audio.sfx('warn');
    this.perform((dt) => {
      // La propia lámpara también lo quema: por eso la apaga tan rápido como puede.
      if (this.game.lamp.aims(this.x, this.y - 40) && this.scald(dt)) return;
      if (this.time > 0) return;
      lamp.set(false);
      this.divide();
      this.stand();
    }, EAT_MS, 'leak/reach');
  }

  private stand(): void {
    this.perform((dt) => {
      if (this.scald(dt)) return;
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > 60 ? this.facing * 34 : 0);
      if (Math.abs(dx) < SLAM.nearPx) return this.slam();
      if (this.time <= 0) this.ooze();
    }, 1500, 'leak/idle');
  }

  private slam(): void {
    this.body.setVelocityX(0);
    audio.sfx('warn', panned(this.game, this.x, this.y));
    this.perform((dt) => {
      if (this.scald(dt)) return;
      if (this.time > 0) return;
      const { game, facing } = this;
      audio.sfx('boom');
      game.fx.shake(5, 180);
      game.combat.hazards.strike({ x: facing > 0 ? this.x : this.x - SLAM.reachPx, y: this.y - 40, w: SLAM.reachPx, h: 40 }, this.x);
      this.perform((left) => {
        if (this.scald(left) || this.time > 0) return;
        this.ooze();
      }, SLAM.restMs, 'leak/slam');
    }, SLAM.warnMs, 'leak/warn');
  }

  private shrink(): void {
    this.exposed = true;
    this.heat = 0;
    this.touchDamage = 0;
    this.body.setVelocityX(0);
    this.clearTint();
    audio.sfx('dissolve');
    this.game.fx.puff(this.x, this.y - 30, 2);
    this.perform(() => {
      if (this.time <= 0) this.ooze();
    }, HEAT.openMs, 'leak/core');
  }

  /** A oscuras se reparte. */
  private divide(): void {
    const { game } = this;
    const alive = game.combat.enemies.filter((enemy) => enemy.kind === 'absent').length;
    for (let i = alive; i < SHADOWS; i++) game.spawn('absent', Math.max(3, Math.min(36, this.x / TILE + (i % 2 ? 5 : -5))), this.y / TILE);
  }

  // ----------------------------------------------------------- sin Eco

  /** Se hunde, rodea a Rook y gotea del lado por el que va a salir. */
  private lurk(): void {
    this.hidden = true;
    this.exposed = false;
    this.touchDamage = 0;
    this.setVisible(false);
    this.body.setVelocityX(0);
    const { player, room } = this.game;
    const wide = room.widthPx - 3 * TILE;
    let side = Math.random() < 0.5 ? -1 : 1;
    if (player.x + side * LURK.offPx < 3 * TILE || player.x + side * LURK.offPx > wide) side = -side;
    this.coming = side;
    let count = 0;
    let wait = 500;
    this.perform((dt) => {
      this.body.reset(Math.max(3 * TILE, Math.min(wide, player.x + side * LURK.offPx)), this.y);
      wait -= dt;
      if (wait > 0) return;
      if (count >= LURK.drips.length) return this.lunge(-side);
      wait = (LURK.drips[count] ?? 300) * (settings.soft ? 1.4 : 1);
      count++;
      audio.sfx('drip', { pan: side * 0.95, gain: 1.2 });
      // Quien no pueda oírlo ve la gota: un brillo mínimo, en el mismo lugar.
      this.game.gloom?.flash(this.x, this.y - 6, 46, 240);
      this.game.fx.puff(this.x, this.y - 4, 0.6);
    }, Infinity);
  }

  private lunge(direction: number): void {
    const { game } = this;
    const goal = Math.max(3 * TILE, Math.min(game.room.widthPx - 3 * TILE, game.player.x + direction * LURK.overPx));
    this.setVisible(true);
    this.hidden = false;
    this.face(direction);
    audio.sfx('form', panned(game, this.x, this.y));
    this.perform(() => {
      this.body.setVelocityX(direction * LURK.speed);
      game.combat.hazards.strike({ x: this.x - 24, y: this.y - 38, w: 48, h: 38 }, this.x - direction * 20);
      if ((goal - this.x) * direction > 0 && this.time > 0) return;
      this.body.setVelocityX(0);
      this.coming = 0;
      this.exposed = true;
      audio.sfx('step', panned(game, this.x, this.y, 1.2));
      game.gloom?.flash(this.x, this.y - 30, 90, 500);
      let breath = 200;
      this.perform((dt) => {
        breath -= dt;
        if (breath < 0) {
          breath = 700;
          audio.sfx('drip', panned(game, this.x, this.y));
          game.gloom?.flash(this.x, this.y - 30, 64, 380);
        }
        if (this.time <= 0) this.lurk();
      }, LURK.restMs, 'leak/core');
    }, 1500, 'leak/lunge');
  }

  /** Sigue después de la escena del medio. */
  resume(): void {
    this.lurk();
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.hidden) return 'ignored';
    const result = super.takeHit(this.exposed ? hit : { ...hit, damage: hit.damage * HARD });
    if (this.hp > 0 && this.vigor <= 0.5 && !this.blindStage) {
      this.blindStage = true;
      this.clearTint();
      this.perform(() => this.body.setVelocityX(0), Infinity, 'leak/puddle');
      this.hidden = true;
      this.touchDamage = 0;
      this.onHalf?.();
    }
    return result;
  }
}
