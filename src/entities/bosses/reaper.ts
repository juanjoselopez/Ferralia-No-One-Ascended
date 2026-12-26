/** Los cuatro de la emboscada. No se los puede vencer: son lo que tarda en apagarse el último farol. */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import { Enemy, type HitResult } from '../enemy';

export type ReaperId = 'agua' | 'grano' | 'aire' | 'auditor';

const BODY = {
  agua: { frame: 'agua/run/0', walk: 'agua/run', w: 60, h: 34, feet: 66, speed: 66, everyMs: 3100, firstMs: 1500 },
  grano: { frame: 'grano/idle/0', walk: 'grano/walk', w: 54, h: 66, feet: 92, speed: 34, everyMs: 2900, firstMs: 2600 },
  aire: { frame: 'aire/fly/0', walk: 'aire/fly', w: 40, h: 26, feet: 50, speed: 90, everyMs: 3500, firstMs: 3600 },
  auditor: { frame: 'auditor/idle/0', walk: 'auditor/run', w: 22, h: 50, feet: 70, speed: 40, everyMs: 2300, firstMs: 3000 },
} as const;
const TOUCH_PX = 74;

export class Reaper extends Enemy {
  override readonly scripted = true;
  /** El Auditor tocó a Rook. */
  onTouch?: () => void;
  private clock: number;
  private mode: 'walk' | 'warn' | 'act' = 'walk';
  private aim = { x: 0, y: 0 };

  constructor(game: GameScene, x: number, y: number, private readonly id: ReaperId) {
    const { frame, w, h, feet, firstMs } = BODY[id];
    super(game, x, y, frame, { w, h, feet }, 999);
    this.clock = firstMs;
    if (id === 'aire') this.body.setAllowGravity(false);
    if (id === 'auditor') this.touchDamage = 0;
    this.loop(BODY[id].walk);
  }

  override takeHit(): HitResult {
    this.game.fx.spark(this.x, this.middle.y);
    return 'blocked';
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (this.mode === 'walk') return this.stroll();
    if (this.mode === 'warn') return this.clock <= 0 ? this.strike() : this.brace();
    this.finish();
  }

  private stroll(): void {
    const { player } = this.game;
    const { speed, walk } = BODY[this.id];
    const dx = player.x - this.x;
    this.face(dx);
    const near = this.id === 'auditor' ? 40 : 96;
    this.body.setVelocityX(Math.abs(dx) > near ? this.facing * speed : 0);
    if (this.id === 'aire') this.body.setVelocityY((8 * TILE + Math.sin(this.game.time.now / 280) * 14 - this.y) * 3);
    this.loop(walk);
    if (this.clock > 0 || (this.id === 'auditor' && Math.abs(dx) > TOUCH_PX)) return;
    this.mode = 'warn';
    this.clock = 560;
    this.aim = { x: player.x, y: player.y - 12 };
    this.loop({ agua: 'agua/snap', grano: 'grano/puff', aire: 'aire/warn', auditor: 'auditor/point' }[this.id]);
    audio.sfx(this.id === 'auditor' ? 'chalk' : 'warn');
  }

  private brace(): void {
    this.body.setVelocityX(0);
    if (this.id === 'aire') this.body.setVelocityY(0);
  }

  private strike(): void {
    const { player, combat: { hazards } } = this.game;
    this.mode = 'act';
    this.clock = 620;
    if (this.id === 'agua') {
      this.body.setVelocity(this.facing * 300, -170);
      this.loop('agua/leap');
      audio.sfx('roar');
    } else if (this.id === 'grano') {
      for (let i = 0; i < 5; i++) bead(this.game, this.x + this.facing * 30, this.y - 54, (this.aim.x - this.x) * (0.85 + i * 0.16), -250 + i * 22, { frame: 'fx/kernel/0', gravity: 520, radius: 6 });
      this.loop('grano/spit');
      audio.sfx('rubble');
    } else if (this.id === 'aire') {
      const angle = Math.atan2(this.aim.y - this.y, this.aim.x - this.x);
      this.body.setVelocity(Math.cos(angle) * 380, Math.sin(angle) * 380);
      this.loop('aire/dive');
      audio.sfx('dash');
    } else if (Math.abs(player.x - this.x) < TOUCH_PX + 8 && hazards.strike({ x: this.x - TOUCH_PX, y: this.y - 50, w: TOUCH_PX * 2, h: 50 }, this.x)) this.onTouch?.();
  }

  private finish(): void {
    if (this.id === 'aire' && this.y > 18.3 * TILE) this.body.setVelocity(this.facing * 200, -260);
    if (this.clock > 0) return;
    this.mode = 'walk';
    this.clock = BODY[this.id].everyMs;
  }
}
