/** Tormenta quieta: cada tanto avisa dónde va a caer, y prefiere lo más alto que sea de metal. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { BOLT } from '../config/voltage';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import type { RodDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { panned } from './hearing';

/** Algo que llama al rayo mientras está en alto. */
export interface Lure {
  readonly x: number;
  /** Punta, donde pega. */
  readonly y: number;
  readonly raised: boolean;
  /** Le cayó. */
  strike(): void;
  /** Algo la bajó de un golpe. */
  knock?(): void;
}

const ROD = { up: 100, down: 50 } as const;

export class Storm {
  readonly lures: Lure[] = [];
  private left: number;
  private mark?: { x: number; y: number; lure: Lure | undefined; image: Phaser.GameObjects.Image; left: number } | undefined;
  /** Quieta durante una escena, o apagada para siempre. */
  resting = false;

  constructor(private readonly game: GameScene, private everyMs: number) {
    this.left = everyMs * 0.6;
  }

  /** Cambia el ritmo: los jefes la apuran. */
  pace(ms: number): void {
    this.everyMs = ms;
    this.left = Math.min(this.left, ms);
  }

  tick(dt: number): void {
    if (this.resting || this.game.player.frozen) return;
    if (this.mark) return this.fall(dt);
    this.left -= dt;
    if (this.left > 0) return;
    this.left = this.everyMs;
    this.aim();
  }

  private aim(): void {
    const { player, room } = this.game;
    const near = ({ x, y }: Lure) => Math.hypot(x - player.x, (y - player.y) * 0.5);
    const lure = this.lures.filter((item) => item.raised && near(item) < BOLT.rodPx).sort((a, b) => near(a) - near(b))[0];
    const x = lure?.x ?? player.x + player.body.velocity.x * BOLT.leadS;
    const y = lure?.y ?? room.supportBelow(x, player.y - 30);
    if (y >= room.heightPx) return;
    const image = this.game.add.image(x, y - 3, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setTint(0x9adcff);
    // A oscuras el aviso también tiene que verse.
    this.game.gloom?.flash(x, y - 8, 60, BOLT.warnMs);
    this.game.tweens.add({ targets: image, alpha: 0.35, duration: 110, yoyo: true, repeat: -1 });
    audio.sfx('warn', panned(this.game, x, y, 0.45));
    this.mark = { x, y, lure, image, left: BOLT.warnMs };
  }

  private fall(dt: number): void {
    const { mark } = this;
    if (!mark || (mark.left -= dt) > 0) return;
    this.mark = undefined;
    mark.image.destroy();
    this.strike(mark.lure?.x ?? mark.x, mark.lure?.y ?? mark.y);
    mark.lure?.strike();
  }

  /** Cae ahora mismo. Hiere a quien esté ahí, sea quien sea. */
  strike(x: number, y: number): void {
    const { game } = this;
    game.volts.bolt(x, y);
    game.fx.shake(3, 160);
    this.flash();
    const [top, r] = [game.cameras.main.worldView.y, BOLT.radius];
    const box = { x: x - r, y: top, w: r * 2, h: y - top + 6 };
    game.combat.hazards.strike(box, x, 'shock');
    for (const enemy of [...game.combat.enemies]) {
      const { body } = enemy;
      if (!enemy.active || enemy.scripted || !body) continue;
      const hit = enemy.hitbox();
      if (hit.x < box.x + box.w && hit.x + hit.w > box.x && hit.y < box.y + box.h) enemy.takeHit({ damage: BOLT.damage, x: x - 1, y, kind: 'shot' });
    }
  }

  /** Por un momento se ve todo. */
  flash(): void {
    const { gloom, tweens } = this.game;
    if (!gloom) return;
    this.game.ailments.glimpse();
    tweens.killTweensOf(gloom);
    gloom.level = BOLT.dimLevel;
    tweens.add({ targets: gloom, level: 1, delay: BOLT.flashMs * 0.35, duration: BOLT.flashMs, ease: 'Sine.in' });
  }

  clear(): void {
    this.mark?.image.destroy();
    this.mark = undefined;
  }
}

/** Pararrayos con contrapeso. Devuelve su punta, que se mueve con cada golpe. */
export function addRod(game: GameScene, { x: column, floor: row, up = false }: Pick<RodDef, 'x' | 'floor' | 'up'>, onStrike?: () => void): Lure {
  const [x, floor] = [column * TILE, row * TILE];
  const image = game.add.image(x, floor + 1, ATLAS, `prop/rod/${up ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  let raised = up;
  const turn = (next: boolean) => {
    raised = next;
    image.setFrame(`prop/rod/${raised ? 1 : 0}`);
    game.tweens.add({ targets: image, scaleY: { from: raised ? 0.72 : 1.2, to: 1 }, duration: 240, ease: 'Back.out' });
    audio.sfx('clank');
  };
  let rest = 0;
  const lure: Lure = {
    x,
    get y() { return floor - (raised ? ROD.up : ROD.down); },
    get raised() { return raised; },
    strike: () => {
      game.fx.spark(x, lure.y);
      onStrike?.();
    },
    knock: () => turn(false),
  };
  listen(game, 'update', () => void (rest -= game.game.loop.delta));
  game.combat.hittables.push({
    rect: { x: x - 12, y: floor - 56, w: 24, h: 56 },
    onHit: () => {
      if (rest > 0) return;
      rest = 260;
      turn(!raised);
    },
  });
  game.storm?.lures.push(lure);
  return lure;
}
