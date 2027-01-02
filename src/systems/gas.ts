/** Gas del petróleo: flota quieto hasta que algo lo enciende. Entonces estalla entero y prende al de al lado. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { GAS } from '../config/physics';
import { ATLAS } from '../core/assets';
import { overlaps, type GasDef, type Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { around } from './hazards';

export interface Cloud {
  rect: Rect;
  /** De 0 a 1: desde la mitad ya se enciende. */
  full: number;
  ms: number;
  /** Cuenta atrás hacia el estallido. */
  fuse: number;
  /** Vida total; las que suelta un jefe se disipan. */
  left: number;
  puffs: { image: Phaser.GameObjects.Image; x: number; y: number; phase: number }[];
  gone?: boolean;
  /** Gas de Difícil: avanza hacia Rook a estos px por segundo, y respirarlo envenena. */
  hunts?: number;
}

const PUFF_AREA = 1100;
const DENSE = 0.5;
/** Tinte del que envenena: más verde que el del petróleo. */
const TOXIC = 0xb8e86a;
/** Separación con que el fuego salta de una nube a otra. */
const JUMP_PX = 26;
const grown = ({ x, y, w, h }: Rect, by: number): Rect => ({ x: x - by, y: y - by, w: w + by * 2, h: h + by * 2 });

export class Gas {
  readonly clouds: Cloud[] = [];
  /** Lo que se rompe con una explosión cercana. */
  readonly targets: { rect: Rect; run: () => void }[] = [];

  constructor(private readonly game: GameScene, defs: readonly GasDef[]) {
    defs.forEach(({ rect: [x, y, w, h], ms = GAS.fillMs }) => this.add({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE }, ms));
  }

  /** Suma una nube. `ms` infinito la deja de un solo uso; `left` la disipa. */
  add(rect: Rect, ms: number = GAS.fillMs, left = Infinity, full = 1): Cloud {
    const count = Math.max(3, Math.ceil((rect.w * rect.h) / PUFF_AREA));
    const puffs = Array.from({ length: count }, (_, i) => {
      const x = rect.x + 14 + ((i * 0.618) % 1) * (rect.w - 28);
      const y = rect.y + ((i + 0.5) / count) * rect.h;
      return { image: this.game.add.image(x, y, ATLAS, `fx/gas/${i % 2}`).setDepth(DEPTH.front).setAlpha(0).setScale(0.9 + ((i * 0.37) % 0.5)), x, y, phase: i * 1.9 };
    });
    const cloud: Cloud = { rect, full, ms, fuse: 0, left, puffs };
    this.clouds.push(cloud);
    return cloud;
  }

  /** Fuego en un lugar: prende toda nube que toque y rompe lo que se rompe con explosiones. */
  ignite(rect: Rect, blast = false): boolean {
    let caught = false;
    for (const cloud of this.clouds) {
      if (cloud.full < 0.5 || cloud.fuse > 0 || !overlaps(cloud.rect, rect)) continue;
      cloud.fuse = GAS.fuseMs;
      caught = true;
    }
    if (blast) this.wreck(rect);
    return caught;
  }

  private wreck(rect: Rect): void {
    [...this.targets].filter((target) => overlaps(target.rect, rect)).forEach((target) => {
      this.targets.splice(this.targets.indexOf(target), 1);
      target.run();
    });
  }

  private explode(cloud: Cloud): void {
    const { game } = this;
    const { rect } = cloud;
    cloud.full = 0;
    cloud.fuse = 0;
    if (cloud.ms === Infinity) cloud.gone = true;
    audio.sfx('boom');
    game.fx.shake(6, 260);
    const count = Math.min(9, Math.max(3, Math.round((rect.w * rect.h) / 2600)));
    for (let i = 0; i < count; i++) game.fx.boom(rect.x + ((i * 0.618) % 1) * rect.w, rect.y + ((i + 0.5) / count) * rect.h, 1.5);
    game.gloom?.flash(rect.x + rect.w / 2, rect.y + rect.h / 2, Math.max(rect.w, rect.h) + 90, 900);
    game.combat.hazards.strike(rect, rect.x + rect.w / 2, 'fire');
    for (const enemy of [...game.combat.enemies]) {
      if (enemy.active && overlaps(rect, enemy.hitbox())) enemy.takeHit({ damage: GAS.foeDamage, x: rect.x + rect.w / 2, y: enemy.y, kind: 'shot', heavy: true, charged: true, blast: true });
    }
    this.ignite(grown(rect, JUMP_PX), true);
  }

  /** Se arrastra hacia Rook y lo envenena si se queda adentro. */
  private hunt(cloud: Cloud, speed: number, dt: number): void {
    const { player, room, ailments } = this.game;
    const { rect } = cloud;
    const gap = player.x - (rect.x + rect.w / 2);
    const step = Math.sign(gap) * Math.min(Math.abs(gap), (speed * dt) / 1000);
    const x = Math.max(TILE, Math.min(room.widthPx - TILE - rect.w, rect.x + step));
    for (const puff of cloud.puffs) puff.x += x - rect.x;
    rect.x = x;
    if (cloud.full >= 0.5 && overlaps(rect, player.hitbox())) ailments.add('poison');
  }

  tick(dt: number): void {
    const { combat, time } = this.game;
    for (const cloud of this.clouds) {
      if (cloud.hunts && !cloud.gone) this.hunt(cloud, cloud.hunts, dt);
      if (cloud.fuse > 0) {
        cloud.fuse -= dt;
        if (cloud.fuse <= 0) this.explode(cloud);
      } else {
        cloud.left -= dt;
        if (cloud.left <= 0) cloud.gone = true;
        cloud.full = Math.min(1, cloud.full + dt / cloud.ms);
      }
      const goal = cloud.gone ? 0 : DENSE * cloud.full * Math.min(1, cloud.left / 900);
      for (const { image, x, y, phase } of cloud.puffs) {
        if (cloud.hunts) image.setTint(TOXIC);
        image.setPosition(x + Math.sin(time.now / 1100 + phase) * 7, y + Math.cos(time.now / 900 + phase) * 4);
        image.alpha += (goal - image.alpha) * Math.min(1, dt / 160);
      }
    }
    for (const dead of this.clouds.filter((cloud) => cloud.gone && (cloud.puffs[0]?.image.alpha ?? 0) < 0.03)) {
      dead.puffs.forEach(({ image }) => image.destroy());
      this.clouds.splice(this.clouds.indexOf(dead), 1);
    }
    // Todo disparo del guantelete lleva fuego; la llave no.
    for (const { x, y } of combat.shots.tracers) this.ignite(around(x, y, 5));
    for (const { sprite, fire } of combat.hazards.list) if (fire) this.ignite(around(sprite.x, sprite.y, 6));
  }
}
