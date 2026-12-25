/** Enemigos de los Tocones y el Aserradero: una sierra suelta, los taladores y un ciempiés de madera. */
import { audio } from '../../audio/engine';
import { DEPTH } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { Enemy, type Hit, type HitResult } from '../enemy';

const SAW = { speed: 78, radius: 11, probe: 3, cornerMs: 130, stopMs: 2600, bonus: 1 } as const;

/** Sierra errante: recorre suelo, muro y techo sin parar. Solo la Chispa la detiene, y quieta se rompe. */
export class LooseSaw extends Enemy {
  /** Hacia dónde avanza y dónde está la superficie que muerde. */
  private heading = { x: 1, y: 0 };
  private surface = { x: 0, y: 1 };
  private corner?: { from: { x: number; y: number }; to: { x: number; y: number }; time: number } | undefined;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y - SAW.radius, 'saw/spin/0', { w: 20, h: 20, feet: 24 }, 5);
    this.setOrigin(0.5, 0.5);
    this.body.setOffset(this.width / 2 - 10, this.height / 2 - 10);
    this.body.setAllowGravity(false);
    this.body.checkCollision.none = true;
    this.loop('saw/spin');
  }

  private solid(dx: number, dy: number): boolean {
    // También muerde una plataforma delgada: si no la siente, gira loca en el mismo lugar.
    const { room } = this.game;
    return room.isSolid(this.x + dx, this.y + dy) || room.isPlatform(this.x + dx, this.y + dy);
  }

  protected act(dt: number): void {
    this.touchDamage = 1;
    this.anims.resume();
    this.body.setVelocity(0, 0);
    if (this.corner) return this.round(dt);
    const { heading, surface } = this;
    const reach = SAW.radius + SAW.probe;
    if (this.solid(heading.x * reach, heading.y * reach)) {
      // Rincón: la pared de enfrente pasa a ser el suelo.
      this.surface = { ...heading };
      this.heading = { x: -surface.x, y: -surface.y };
      return;
    }
    if (!this.solid(surface.x * reach, surface.y * reach)) {
      // Esquina: da la vuelta y sigue por el costado.
      const r = SAW.radius;
      this.corner = { from: { x: this.x, y: this.y }, to: { x: this.x + (heading.x + surface.x) * r, y: this.y + (heading.y + surface.y) * r }, time: 0 };
      this.heading = { ...surface };
      this.surface = { x: -heading.x, y: -heading.y };
      return;
    }
    this.setPosition(this.x + (heading.x * SAW.speed * dt) / 1000, this.y + (heading.y * SAW.speed * dt) / 1000);
  }

  private round(dt: number): void {
    const { corner } = this;
    if (!corner) return;
    corner.time += dt;
    const k = Math.min(1, corner.time / SAW.cornerMs);
    this.setPosition(corner.from.x + (corner.to.x - corner.from.x) * k, corner.from.y + (corner.to.y - corner.from.y) * k);
    if (k === 1) this.corner = undefined;
  }

  override shock(ms: number): void {
    super.shock(Math.max(ms, SAW.stopMs));
    this.touchDamage = 0;
    this.anims.pause();
  }

  override blow(): void {
    this.shock(SAW.stopMs / 2);
  }

  override drag(): void {
    this.shock(SAW.stopMs / 2);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.stunned <= 0 && !hit.charged) return 'blocked';
    const left = this.stunned;
    const result = super.takeHit({ ...hit, damage: hit.damage + SAW.bonus });
    if (this.active) {
      this.stunned = left;
      this.body.setVelocity(0, 0);
    }
    return result;
  }
}

const AXE = { nearPx: 48, farPx: 220, throwMs: 520, flyMs: 1300, reachPx: 150, chopMs: 460, stuckMs: 1250, restMs: 1100, walk: 44, bonus: 2 } as const;

/** Talador: de lejos lanza el hacha, que vuelve; de cerca la descarga y se le queda clavada. */
export class Feller extends Enemy {
  private mode: 'walk' | 'throw' | 'empty' | 'raise' | 'stuck' = 'walk';
  private time = 700;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'feller/idle/0', { w: 20, h: 40, feet: 62 }, 13);
    this.face(-1);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player, combat, fx } = this.game;
    const distance = Math.abs(player.x - this.x);
    const level = Math.abs(player.y - this.y) < 70;
    if (this.mode === 'walk') {
      this.face(this.towardsPlayer());
      const go = distance > AXE.nearPx - 6 && this.canStep() && level;
      this.body.setVelocityX(go ? this.facing * AXE.walk : 0);
      this.loop(go ? 'feller/run' : 'feller/idle');
      if (!level) return;
      if (distance < AXE.nearPx) this.set('raise', AXE.chopMs);
      else if (this.time <= 0 && distance < AXE.farPx) this.set('throw', AXE.throwMs);
      return;
    }
    this.body.setVelocityX(0);
    if (this.mode === 'throw' && this.time <= 0) {
      this.hurl();
      this.set('empty', AXE.flyMs);
    } else if (this.mode === 'empty' && this.time <= 0) {
      this.set('walk', AXE.restMs);
    } else if (this.mode === 'raise' && this.time <= 0) {
      audio.sfx('slashHeavy');
      fx.shake(4, 120);
      fx.puff(this.x + this.facing * 34, this.y - 4, 1.2);
      combat.hazards.strike({ x: this.facing > 0 ? this.x : this.x - 48, y: this.y - 46, w: 48, h: 48 }, this.x);
      this.set('stuck', AXE.stuckMs);
    } else if (this.mode === 'stuck' && this.time <= 0) {
      this.set('walk', 500);
    }
  }

  private set(mode: Feller['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    if (mode === 'raise' || mode === 'throw') audio.sfx('warn');
    const pose = { walk: 'idle', throw: 'wind', empty: 'empty', raise: 'raise', stuck: 'stuck' }[mode];
    this.loop(`feller/${pose}`);
  }

  /** El hacha va, se frena y vuelve a la mano. */
  private hurl(): void {
    const { game, facing } = this;
    const [x0, y0] = [this.x + facing * 16, this.y - 28];
    const sprite = game.add.sprite(x0, y0, ATLAS, 'fx/axe/0').setDepth(DEPTH.fx).play('fx/axe').setFlipX(facing < 0);
    audio.sfx('slash');
    let time = 0;
    game.combat.hazards.list.push({ sprite, tick: (dt) => {
      time += dt;
      const k = time / AXE.flyMs;
      sprite.setPosition(x0 + facing * Math.sin(k * Math.PI) * AXE.reachPx, y0 + Math.sin(k * Math.PI * 2) * 12);
      game.combat.hazards.strike(around(sprite.x, sprite.y, 9), sprite.x - facing * 20);
      return k < 1 && this.active;
    } });
  }

  override takeHit(hit: Hit): HitResult {
    // Con el hacha clavada no puede cubrirse.
    return super.takeHit(this.mode === 'stuck' ? { ...hit, damage: hit.damage + AXE.bonus } : hit);
  }
}

const WORM = { links: 4, gapPx: 15, speed: 52, fleeSpeed: 135, linkHp: 3, turnMs: 220, trail: 90 } as const;

/** Eslabón del ciempiés: recibe golpes y se los pasa a la cabeza. */
class Link extends Enemy {
  constructor(game: GameScene, private readonly head: LogWorm, x: number, y: number) {
    super(game, x, y, 'logworm/link/0', { w: 15, h: 17, feet: 22 }, 99);
    this.body.setAllowGravity(false);
    this.body.checkCollision.none = true;
    this.setDepth(DEPTH.enemy - 1);
  }

  protected act(): void {
    this.body.setVelocity(0, 0);
  }

  override shock(ms: number): void {
    this.head.shock(ms);
  }

  override takeHit(hit: Hit): HitResult {
    return this.head.takeHit(hit);
  }
}

/** Ciempiés tronco: cada golpe fuerte le arranca un segmento del final. La cabeza sola huye. */
export class LogWorm extends Enemy {
  override readonly flammable: boolean = true;
  private readonly links: Link[] = [];
  private readonly trail: { x: number; y: number }[] = [];
  private linkHp: number = WORM.linkHp;
  private turn = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'logworm/run/0', { w: 20, h: 18, feet: 23 }, 3);
    this.face(-1);
    // Nacen después de que la fábrica ponga el tipo: así no dan experiencia por separado.
    for (let i = 0; i < WORM.links; i++) {
      const link = new Link(game, this, x + (i + 1) * WORM.gapPx, y);
      this.links.push(link);
      game.combat.add(link);
    }
    this.once('destroy', () => this.links.splice(0).forEach((link) => this.drop(link)));
  }

  protected act(dt: number): void {
    this.turn -= dt;
    const alone = !this.links.length;
    const blocked = this.facing > 0 ? this.body.blocked.right : this.body.blocked.left;
    if (this.turn <= 0 && (blocked || !this.canStep())) {
      this.face(-this.facing);
      this.turn = WORM.turnMs;
    } else if (alone && this.turn <= 0 && this.grounded && Math.abs(this.game.player.x - this.x) < 150) {
      this.face(-this.towardsPlayer());
    }
    this.body.setVelocityX(this.facing * (alone ? WORM.fleeSpeed : WORM.speed));
    this.loop('logworm/run');
    this.follow();
  }

  /** Cada eslabón pasa por donde pasó la cabeza. */
  private follow(): void {
    const last = this.trail[0];
    if (!last || Math.hypot(last.x - this.x, last.y - this.y) >= 1.5) this.trail.unshift({ x: this.x, y: this.y });
    this.trail.length = Math.min(this.trail.length, WORM.trail);
    this.links.forEach((link, i) => {
      let far = 0;
      let spot = this.trail[0] ?? { x: this.x, y: this.y };
      for (let k = 1; k < this.trail.length && far < (i + 1) * WORM.gapPx; k++) {
        const next = this.trail[k];
        if (!next) break;
        far += Math.hypot(next.x - spot.x, next.y - spot.y);
        spot = next;
      }
      if (far >= (i + 1) * WORM.gapPx - 2) link.setPosition(spot.x, spot.y);
      link.setFlipX(this.flipX).setY(link.y + Math.sin(this.game.time.now / 90 + i) * 0.8);
    });
  }

  override takeHit(hit: Hit): HitResult {
    const link = this.links.at(-1);
    if (!link) return super.takeHit(hit);
    this.linkHp -= hit.damage;
    link.flash();
    if (this.linkHp <= 0) {
      this.links.pop();
      this.linkHp = WORM.linkHp;
      audio.sfx('kill');
      this.drop(link);
    }
    return 'hurt';
  }

  private drop(link: Link): void {
    this.game.combat.retire(link);
    this.game.fx.puff(link.x, link.y - 8, 1.2);
    link.destroy();
  }
}
