/**
 * La Raíz Madre, una sembradora de los Hacedores. No se mueve de su lugar.
 * Dos capullos la mantienen cerrada; rotos los dos, queda abierta unos segundos.
 */
import type { Element } from '../../config/ailments';
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import type { Hittable } from '../../systems/combat';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const HP = 104;
const POD_HITS = 3;
const OPEN_MS = 6800;
const ROOT = { warnMs: 660, upMs: 420, gapPx: 54, height: 66 } as const;
const GALE = { ms: 1500, push: 205 } as const;
/** Dónde cuelgan los capullos, sobre las repisas de la sala: columna y fila. */
export const PODS = [[6.5, 6.4], [33.5, 6.4]] as const;

interface Pod {
  image: Phaser.GameObjects.Image;
  target: Hittable;
  hits: number;
}

export class RootMother extends Boss {
  override readonly flammable: boolean = true;
  readonly title = 'boss.mother';
  override element: Element | undefined = 'poison';
  readonly marks = [0.5];
  onHalf?: () => void;
  private pods: Pod[] = [];
  private halved = false;
  private opened = false;
  private turn = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'rootmother/idle/0', { w: 92, h: 96, feet: 146 }, HP);
    this.setOrigin(0.5, 1).setDepth(DEPTH.npc);
    this.body.setAllowGravity(false).setImmovable(true);
    this.touchDamage = 0;
    this.loop('rootmother/idle');
    this.once('destroy', () => this.pods.splice(0).forEach((pod) => this.remove(pod)));
  }

  begin(): void {
    this.shut();
  }

  /** Se cierra y le crecen capullos nuevos. */
  private shut(): void {
    const { game } = this;
    this.opened = false;
    this.loop('rootmother/idle');
    audio.sfx('gate');
    this.pods = PODS.map(([column, row]) => {
      const [x, y] = [column * TILE, row * TILE];
      const image = game.add.image(x, y - 22, ATLAS, 'prop/pod/0').setOrigin(0.5, 0).setDepth(DEPTH.npc + 1).setScale(0.2);
      game.tweens.add({ targets: image, scale: 1, duration: 500, ease: 'Back.out' });
      const pod: Pod = { image, hits: 0, target: { rect: { x: x - 14, y: y - 18, w: 28, h: 40 }, onHit: (charged) => this.strikePod(pod, charged === true) } };
      game.combat.hittables.push(pod.target);
      return pod;
    });
    this.think();
  }

  private strikePod(pod: Pod, charged: boolean): void {
    const { game } = this;
    if (game.player.frozen) return;
    pod.hits += charged ? POD_HITS : 1;
    audio.sfx('hit');
    game.fx.spark(pod.image.x, pod.image.y + 24);
    game.tweens.add({ targets: pod.image, angle: { from: -14, to: 0 }, duration: 240 });
    if (pod.hits < POD_HITS) return;
    this.pods.splice(this.pods.indexOf(pod), 1);
    this.remove(pod);
    audio.sfx('kill');
    game.fx.boom(pod.image.x, pod.image.y + 20, 1.2);
    if (!this.pods.length) this.open();
  }

  private remove({ image, target }: Pod): void {
    const { hittables } = this.game.combat;
    const at = hittables.indexOf(target);
    if (at >= 0) hittables.splice(at, 1);
    image.destroy();
  }

  private open(): void {
    this.opened = true;
    audio.sfx('roar');
    this.game.fx.shake(5, 320);
    this.perform(() => this.time <= 0 && this.shut(), OPEN_MS, 'rootmother/open');
  }

  private think(): void {
    this.perform(() => {
      if (this.time > 0) return;
      this.turn++;
      const pick = this.turn % 4;
      if (pick === 0) this.exhale();
      else if (pick === 2) this.sow();
      else this.dig(this.halved ? 6 : 4);
    }, this.halved ? 620 : 1000);
  }

  /** Raíces que brotan una tras otra, siguiendo a Rook. */
  private dig(count: number): void {
    const { player } = this.game;
    const every = this.halved ? 260 : 340;
    let sent = 0;
    const total = count * every + 500;
    this.perform(() => {
      if (total - this.time > sent * every && sent < count) {
        sent++;
        this.spike(player.x + (sent % 2 ? 0 : player.facing * ROOT.gapPx));
      }
      if (this.time <= 0) this.think();
    }, total);
  }

  private spike(x: number): void {
    const { game } = this;
    if (x < 1.6 * TILE || x > 38.4 * TILE) return;
    const mark = game.add.image(x, this.y - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx);
    const sprite = game.add.sprite(x, this.y + 4, ATLAS, 'fx/root/0').setOrigin(0.5, 1).setDepth(DEPTH.enemy).setVisible(false);
    let time = 0;
    game.combat.hazards.list.push({ sprite, extra: mark, tick: (dt) => {
      const before = time;
      time += dt;
      if (time < ROOT.warnMs) {
        if (Math.random() < 0.2) game.fx.puff(x + (Math.random() - 0.5) * 24, this.y - 4, 0.6);
        return true;
      }
      if (before < ROOT.warnMs) {
        mark.setVisible(false);
        sprite.setVisible(true).play({ key: 'fx/root', frameRate: 22, repeat: 0 });
        audio.sfx('hit');
      }
      const past = time - ROOT.warnMs;
      if (past < ROOT.upMs) game.combat.hazards.strike({ x: x - 9, y: this.y - ROOT.height, w: 18, h: ROOT.height }, x);
      else sprite.setAlpha(1 - (past - ROOT.upMs) / 200);
      return past < ROOT.upMs + 200;
    } });
  }

  /** Semillas que caen en abanico a los dos lados. */
  private sow(): void {
    const { combat } = this.game;
    audio.sfx('missile');
    const count = this.halved ? 4 : 3;
    this.perform(() => {
      if (this.time > 0) return;
      for (let i = 0; i < count; i++) for (const side of [-1, 1]) combat.hazards.glob(this.x + side * 40, this.y - 130, this.x + side * (92 + i * 58), this.y - 8);
      this.think();
    }, 520);
  }

  /** Sopla y arrastra a Rook hacia la pared. */
  private exhale(): void {
    const { player, fx } = this.game;
    const way = player.x < this.x ? -1 : 1;
    audio.sfx('gust');
    this.perform(() => {
      player.wind += way * GALE.push;
      if (Math.random() < 0.25) fx.gust(this.x + way * 60, this.y - 20 - Math.random() * 90, way);
      if (this.time <= 0) this.think();
    }, GALE.ms);
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    if (!this.opened) return 'blocked';
    const result = super.takeHit(hit);
    if (!this.halved && this.vigor <= 0.5 && this.hp > 0) {
      this.halved = true;
      this.onHalf?.();
    }
    return result;
  }
}
