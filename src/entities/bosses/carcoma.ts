/**
 * La Carcoma: un ciempiés que recorre suelo, paredes y techo, y atraviesa la madera.
 * Cada eslabón se rompe por separado y cae rodando. Mientras más corta, más rápida; sin eslabones, queda la cabeza.
 */
import type { Element } from '../../config/ailments';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { rollLog } from '../../story/timber';
import { Boss } from '../boss';
import { Enemy, type Hit, type HitResult } from '../enemy';

const LINKS = 6;
const LINK_HP = 11;
const HEAD_HP = 26;
const GAP_PX = 31;
/** Se dibuja detrás de las baldosas: al entrar en la madera, desaparece sola. */
const HIDDEN = DEPTH.tiles - 1;
const SPEED = { crawl: 118, perLink: 13, leap: 340, dig: 300 } as const;
/** Recorrido por el borde de la arena, y profundidad a la que viaja bajo el suelo. */
const RIM = { left: 40, right: 600, top: 88, bottom: 280, deep: 400 } as const;
const LEAP = { warnMs: 760, peak: 104, reach: 190, steps: 12 } as const;
const RAIN_MS = 430;

interface Point { x: number; y: number }

class Link extends Enemy {
  override readonly scripted = true;

  constructor(game: GameScene, private readonly head: Carcoma, x: number, y: number) {
    super(game, x, y, 'carcoma/link/0', { w: 34, h: 34, feet: 42 }, LINK_HP);
    this.setOrigin(0.5, 0.5).setDepth(HIDDEN);
    this.body.setOffset(this.width / 2 - 17, this.height / 2 - 17);
    this.body.setAllowGravity(false);
    this.body.checkCollision.none = true;
  }

  override tick(): void {
    this.body.setVelocity(0, 0);
  }

  protected act(): void {
    // La mueve la cabeza.
  }

  override shock(): void {
    this.flash(100);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.y > RIM.bottom + 30) return 'ignored';
    const damage = Math.min(this.hp, hit.damage);
    this.hp -= damage;
    this.flash();
    this.head.suffer(damage);
    if (this.hp <= 0) this.head.shed(this);
    return 'hurt';
  }
}

export class Carcoma extends Boss {
  override readonly flammable: boolean = true;
  readonly title = 'boss.carcoma';
  override element: Element | undefined = 'poison';
  private readonly links: Link[] = [];
  private readonly trail: Point[] = [];
  private route: Point[] = [];
  private pace: number = SPEED.crawl;
  private laps = 0;
  private clockwise = true;
  private rain = 0;
  private then: () => void = () => this.crawl();

  constructor(game: GameScene) {
    super(game, RIM.right + 120, RIM.deep, 'carcoma/run/0', { w: 38, h: 34, feet: 50 }, LINKS * LINK_HP + HEAD_HP);
    this.setOrigin(0.5, 0.5).setDepth(HIDDEN);
    this.body.setOffset(this.width / 2 - 19, this.height / 2 - 17);
    this.body.setAllowGravity(false);
    this.body.checkCollision.none = true;
    this.loop('carcoma/run');
  }

  begin(): void {
    // La cadena va primero en la lista: los golpes prueban los eslabones antes que la cabeza.
    for (let i = 0; i < LINKS; i++) {
      const link = new Link(this.game, this, this.x, this.y);
      this.links.push(link);
      this.game.combat.enemies.unshift(link);
    }
    this.leap();
  }

  private get swift(): number {
    return (LINKS - this.links.length) * SPEED.perLink;
  }

  /** Recorre el borde de la arena; al final se mete en la madera. */
  private crawl(): void {
    const { left, right, top, bottom, deep } = RIM;
    this.pace = SPEED.crawl + this.swift;
    const corners: Point[] = this.clockwise
      ? [{ x: left, y: bottom }, { x: left, y: top }, { x: right, y: top }, { x: right, y: bottom }]
      : [{ x: right, y: bottom }, { x: right, y: top }, { x: left, y: top }, { x: left, y: bottom }];
    const exit = this.clockwise ? left + 150 : right - 150;
    this.go([...corners, { x: exit, y: bottom }, { x: exit, y: deep }], () => {
      this.clockwise = !this.clockwise;
      this.leap();
    });
  }

  /** Viaja bajo el suelo hasta cerca de Rook, avisa y salta en arco de un lado a otro. */
  private leap(): void {
    const { player, fx } = this.game;
    const side = Math.random() < 0.5 ? -1 : 1;
    const x1 = Math.max(RIM.left + 20, Math.min(RIM.right - 20, player.x - side * LEAP.reach * 0.5));
    const x2 = Math.max(RIM.left + 20, Math.min(RIM.right - 20, x1 + side * LEAP.reach));
    this.laps++;
    this.pace = SPEED.dig + this.swift;
    this.go([{ x: x1, y: RIM.deep }], () => {
      audio.sfx('warn');
      this.perform(() => {
        if (Math.random() < 0.5) fx.puff(x1 + (Math.random() - 0.5) * 40, RIM.bottom + 22, 1);
        this.follow();
        if (this.time > 0) return;
        audio.sfx('boom');
        fx.shake(5, 200);
        this.pace = SPEED.leap + this.swift;
        const arc = Array.from({ length: LEAP.steps + 1 }, (_, i): Point => {
          const k = i / LEAP.steps;
          return { x: x1 + (x2 - x1) * k, y: RIM.deep - 60 - Math.sin(k * Math.PI) * (RIM.deep - 60 - LEAP.peak) };
        });
        this.go([...arc, { x: x2, y: RIM.deep }], () => (this.laps % 3 ? this.leap() : this.crawl()));
      }, LEAP.warnMs);
    });
  }

  private go(route: Point[], then: () => void): void {
    this.route = route;
    this.then = then;
    this.perform((dt) => this.advance(dt), Infinity);
  }

  private advance(dt: number): void {
    let step = (this.pace * dt) / 1000;
    while (step > 0) {
      const goal = this.route[0];
      if (!goal) {
        this.follow();
        return this.then();
      }
      const [dx, dy] = [goal.x - this.x, goal.y - this.y];
      const far = Math.hypot(dx, dy);
      if (far <= step) {
        this.setPosition(goal.x, goal.y);
        this.route.shift();
        step -= far;
        continue;
      }
      this.setPosition(this.x + (dx / far) * step, this.y + (dy / far) * step);
      this.aim(this, dx, dy);
      step = 0;
    }
    this.follow();
    this.drip(dt);
  }

  /** Por el techo suelta astillas. */
  private drip(dt: number): void {
    if (this.y > RIM.top + 4 || this.x < RIM.left + 20 || this.x > RIM.right - 20) return;
    this.rain -= dt;
    if (this.rain > 0) return;
    this.rain = RAIN_MS;
    this.game.combat.hazards.thorn(this.x, this.y + 24, (Math.random() - 0.5) * 40, 165);
    audio.sfx('clank');
  }

  /** Orienta un dibujo hacia donde avanza, sin quedar cabeza abajo. */
  private aim(piece: Carcoma | Link, dx: number, dy: number): void {
    piece.setRotation(Math.atan2(dy, dx)).setFlipY(dx < -0.01);
  }

  /** Cada eslabón pasa por donde pasó la cabeza. */
  private follow(): void {
    const last = this.trail[0];
    if (!last || Math.hypot(last.x - this.x, last.y - this.y) > 2) this.trail.unshift({ x: this.x, y: this.y });
    let far = 0;
    let i = 0;
    for (let k = 1; k < this.trail.length; k++) {
      const [a, b] = [this.trail[k - 1], this.trail[k]];
      if (!a || !b) break;
      far += Math.hypot(a.x - b.x, a.y - b.y);
      const link = this.links[i];
      if (!link) {
        this.trail.length = k;
        break;
      }
      if (far < (i + 1) * GAP_PX) continue;
      link.setPosition(b.x, b.y);
      this.aim(link, a.x - b.x, a.y - b.y);
      i++;
    }
  }

  suffer(damage: number): void {
    this.hp = Math.max(1, this.hp - damage);
  }

  /** Un eslabón roto se suelta y cae rodando hacia Rook. */
  shed(link: Link): void {
    const { game } = this;
    this.links.splice(this.links.indexOf(link), 1);
    game.combat.retire(link);
    audio.sfx('kill');
    game.fx.boom(link.x, link.y, 1.1);
    const inside = Math.min(RIM.bottom, Math.max(RIM.top, link.y));
    rollLog(game, Math.max(3 * TILE, Math.min(37 * TILE, link.x)), inside, game.player.x > link.x ? 1 : -1);
    link.destroy();
    if (this.links.length) return;
    game.ui.hint('hint.carcoma', 1);
    audio.sfx('roar');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    if (this.y > RIM.bottom + 30) return 'ignored';
    // La cabeza es puro caparazón mientras tenga con qué cubrirse.
    if (this.links.length) return 'blocked';
    return super.takeHit(hit);
  }
}
