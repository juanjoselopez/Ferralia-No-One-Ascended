/** Las dos cintas de la bufanda de Rook. Cuelgan, pesan y se atrasan: nadie las anima a mano. */
import * as Phaser from 'phaser';
import necks from '../assets/necks.json';
import { settings } from '../core/state';
import type { Player } from './player';

interface Knot { x: number; y: number; px: number; py: number }
interface Ribbon { knots: Knot[]; width: number; drop: number; phase: number }

const LINK_PX = 3;
const STEP = 1 / 120;
const GRAVITY = 300;
/** Aire que frena la tela y brisa que la mantiene viva cuando Rook está quieto. */
const DRAG = 6.5;
const BREEZE = 210;
const TORN_PX = 48;
const INK = 0x1a1228;
const DARK = 0x2f7478;
const BASE = 0x479c94;
const LIGHT = 0x78c6b2;
const FAR_DARK = 0x1f4e5c;

export class Scarf {
  private readonly ink: Phaser.GameObjects.Graphics;
  private readonly ribbons: Ribbon[];
  private spare = 0;
  private time = 0;

  constructor(private readonly player: Player) {
    this.ink = player.scene.add.graphics().setDepth(player.depth + 0.01);
    this.ribbons = [{ links: 5, width: 1.3, drop: 2, phase: 1.7 }, { links: 7, width: 1.75, drop: 0, phase: 0 }].map(({ links, ...rest }) => ({
      ...rest, knots: Array.from({ length: links }, () => ({ x: player.x, y: player.y, px: player.x, py: player.y })),
    }));
    const tick = (_: number, delta: number): void => this.tick(delta);
    player.scene.events.on(Phaser.Scenes.Events.POST_UPDATE, tick);
    player.once(Phaser.GameObjects.Events.DESTROY, () => { player.scene?.events.off(Phaser.Scenes.Events.POST_UPDATE, tick); this.ink.destroy(); });
  }

  private tick(delta: number): void {
    const { player } = this;
    const neck = (necks as Record<string, number[]>)[player.frame.name];
    this.ink.clear().setVisible(Boolean(neck) && player.visible && !settings.classicArt);
    if (!neck || !player.visible || settings.classicArt) return;
    const x = Math.round(player.x) + ((neck[0] ?? 0) - 36) * player.facing;
    const y = Math.round(player.y) + (neck[1] ?? 0) - 62;
    this.spare = Math.min(this.spare + delta / 1000, 0.05);
    for (const ribbon of this.ribbons) {
      const head = ribbon.knots[0];
      if (head && Math.hypot(head.x - x, head.y - y - ribbon.drop) > TORN_PX) this.hang(ribbon, x, y);
    }
    for (; this.spare >= STEP; this.spare -= STEP) {
      this.time += STEP;
      for (const ribbon of this.ribbons) this.step(ribbon, x, y + ribbon.drop);
    }
    for (const ribbon of this.ribbons) this.draw(ribbon, x);
  }

  /** Al cambiar de sala o de lugar, empieza ya colgando. */
  private hang(ribbon: Ribbon, x: number, y: number): void {
    ribbon.knots.forEach((knot, i) => {
      knot.x = knot.px = x - this.player.facing * i * 2;
      knot.y = knot.py = y + ribbon.drop + i * 2;
    });
  }

  private step({ knots, phase }: Ribbon, x: number, y: number): void {
    const back = -this.player.facing;
    knots.forEach((knot, i) => {
      if (i === 0) { knot.x = x; knot.y = y; return; }
      const gust = 1 + 0.55 * Math.sin(this.time * 2.3 + phase - i * 0.5);
      const lift = 95 * Math.sin(this.time * 4.1 + phase * 2 - i * 0.9);
      const keep = 1 - DRAG * STEP;
      const [vx, vy] = [(knot.x - knot.px) * keep, (knot.y - knot.py) * keep];
      knot.px = knot.x; knot.py = knot.y;
      knot.x += vx + back * BREEZE * gust * STEP * STEP;
      knot.y += vy + (GRAVITY + lift) * STEP * STEP;
    });
    for (let pass = 0; pass < 6; pass++) {
      for (let i = 1; i < knots.length; i++) {
        const [a, b] = [knots[i - 1]!, knots[i]!];
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const long = Math.hypot(dx, dy) || 0.001;
        const pull = (long - LINK_PX) / long;
        const share = i === 1 ? 1 : 0.5;
        b.x -= dx * pull * share; b.y -= dy * pull * share;
        if (i > 1) { a.x += dx * pull * 0.5; a.y += dy * pull * 0.5; }
      }
    }
    // No atraviesa el cuerpo ni el suelo.
    for (const knot of knots) {
      const inside = (knot.x - x) * -back;
      if (inside > 1) knot.x -= inside * -back - -back;
      knot.y = Math.min(knot.y, this.player.y - 2);
    }
  }

  /** Pixel por pixel y sin suavizar, para que se vea dibujada con el resto de Rook. */
  private draw({ knots, width, drop }: Ribbon, neckX: number): void {
    const cloth = new Map<string, number>();
    const put = (cx: number, cy: number, r: number): void => {
      for (let py = Math.floor(cy - r); py <= cy + r; py++) for (let px = Math.floor(cx - r); px <= cx + r; px++) {
        const [dx, dy] = [px + 0.5 - cx, py + 0.5 - cy];
        if (dx * dx + dy * dy > r * r) continue;
        const tone = dy > r * 0.25 ? (drop ? FAR_DARK : DARK) : dy < -r * 0.45 && !drop ? LIGHT : drop ? DARK : BASE;
        cloth.set(`${px},${py}`, tone);
      }
    };
    for (let i = 1; i < knots.length; i++) {
      const [a, b] = [knots[i - 1]!, knots[i]!];
      for (let k = 0; k <= 5; k++) put(a.x + ((b.x - a.x) * k) / 5, a.y + ((b.y - a.y) * k) / 5, width);
    }
    // La punta termina en dos picos.
    const [end, before] = [knots[knots.length - 1]!, knots[knots.length - 2]!];
    const long = Math.hypot(end.x - before.x, end.y - before.y) || 1;
    const [tx, ty] = [(end.x - before.x) / long, (end.y - before.y) / long];
    for (const side of [-1, 1]) for (let k = 0; k < 4; k++) put(end.x + tx * k * 0.8 - ty * side * (width * 0.5 + k * 0.22), end.y + ty * k * 0.8 + tx * side * (width * 0.5 + k * 0.22), Math.max(0.72, width * 0.62 - k * 0.08));
    const back = -this.player.facing;
    this.ink.fillStyle(INK);
    for (const key of cloth.keys()) {
      const [px = 0, py = 0] = key.split(',').map(Number);
      for (const [ox, oy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) if (!cloth.has(`${px + ox},${py + oy}`) && (px + ox - neckX) * back > 2) this.ink.fillRect(px + ox, py + oy, 1, 1);
    }
    for (const [key, tone] of cloth) { const [px = 0, py = 0] = key.split(',').map(Number); this.ink.fillStyle(tone).fillRect(px, py, 1, 1); }
  }
}
