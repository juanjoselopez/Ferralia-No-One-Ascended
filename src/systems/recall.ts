/**
 * Recuerdo de Eco: durante unos segundos vuelve lo que hubo en un lugar.
 * Los tramos se pueden pisar; la gente solo se ve.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE, VIEW_H, VIEW_W } from '../config/display';
import { RECALL } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { platformStrip } from '../story/fixtures';

const RUN_SPEED = 120;

export class RecallField {
  private left = 0;
  private rest = 0;
  private readonly planks: Phaser.Types.Physics.Arcade.ImageWithStaticBody[];
  private readonly people: { sprite: Phaser.GameObjects.Sprite; home: number; direction: number }[];
  private readonly veil: Phaser.GameObjects.Rectangle;

  constructor(private readonly game: GameScene) {
    const { echoes = [], runners = [] } = game.room.def;
    this.planks = echoes.flatMap((strip) => platformStrip(game, 'prop/echo', strip));
    this.people = runners.flatMap(([x, y, direction, count]) => Array.from({ length: count }, (_, i) => {
      const home = (x - direction * i * 2.4) * TILE;
      const sprite = game.add.sprite(home, y * TILE, ATLAS, 'prop/runner/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).setFlipX(direction < 0).setAlpha(0);
      sprite.play({ key: 'prop/runner', startFrame: i % 4, frameRate: 9 });
      return { sprite, home, direction };
    }));
    this.veil = game.add.rectangle(VIEW_W / 2, VIEW_H / 2, VIEW_W + 60, VIEW_H + 60, 0x2a8a80, 0).setScrollFactor(0).setDepth(DEPTH.prop - 1);
    this.apply(false);
  }

  get active(): boolean {
    return this.left > 0;
  }

  private apply(on: boolean): void {
    for (const plank of this.planks) {
      plank.body.enable = on;
      plank.setAlpha(on ? 0.95 : 0.1);
    }
  }

  /** Devuelve false si todavía descansa. */
  show(): boolean {
    if (this.active || this.rest > 0) return false;
    this.left = state.can('sound') ? RECALL.soundMs : RECALL.ms;
    this.apply(true);
    audio.sfx('eco');
    const { player, tweens, add } = this.game;
    const ring = add.circle(player.x, player.y - 20, 10).setStrokeStyle(3, 0xb8f0e0).setDepth(DEPTH.light);
    tweens.add({ targets: ring, scale: 34, alpha: 0, duration: 800, ease: 'Cubic.out', onComplete: () => ring.destroy() });
    tweens.add({ targets: this.veil, fillAlpha: 0.26, duration: 300 });
    for (const person of this.people) {
      person.sprite.x = person.home;
      tweens.add({ targets: person.sprite, alpha: 0.75, duration: 400 });
    }
    if (state.can('sound')) this.echo();
    this.speak();
    return true;
  }

  /** Con sonido, lo escondido se oye: un eco viaja hacia cada secreto que falta en la sala. */
  private echo(): void {
    const { player, tweens, add, room } = this.game;
    const hidden = (room.def.pickups ?? []).filter(({ id }) => !state.data.pickups.includes(id));
    hidden.forEach(({ x, y }, i) => {
      const [dx, dy] = [x * TILE - player.x, (y - 1) * TILE - (player.y - 24)];
      const far = Math.hypot(dx, dy) || 1;
      const reach = Math.min(far, 210);
      const ping = add.image(player.x, player.y - 24, ATLAS, 'fx/ping/0').setDepth(DEPTH.light).setRotation(Math.atan2(dy, dx));
      tweens.add({ targets: ping, x: player.x + (dx / far) * reach, y: player.y - 24 + (dy / far) * reach, delay: 300 + i * 220, duration: 1100, repeat: 1, ease: 'Cubic.out', onRepeat: () => audio.sfx('eco'), onComplete: () => ping.destroy() });
    });
  }

  /** Lo que se ve de cerca se comenta una sola vez. */
  private speak(): void {
    const { player } = this.game;
    const spot = this.game.room.def.recalls?.find(({ x, y, talk, needs }) =>
      Math.abs(player.x - x * TILE) < 130 && Math.abs(player.y - y * TILE) < 60 && !state.has(talk) && (!needs || state.has(needs)));
    if (!spot) return;
    state.set(spot.talk);
    void this.game.wait(1500).then(() => this.game.talk(spot.talk)).then(() => state.keep());
  }

  tick(dt: number): void {
    this.rest -= dt;
    // Durante una conversación la imagen se queda.
    if (!this.active || this.game.player.frozen) return;
    this.left -= dt;
    for (const { sprite, direction } of this.people) sprite.x += (direction * RUN_SPEED * dt) / 1000;
    if (this.left < 1200) this.planks.forEach((plank) => plank.setAlpha(Math.floor(this.left / 120) % 2 ? 0.45 : 0.95));
    if (this.left > 0) return;
    this.rest = RECALL.restMs;
    this.apply(false);
    this.game.tweens.add({ targets: this.veil, fillAlpha: 0, duration: 400 });
    this.people.forEach(({ sprite }) => this.game.tweens.add({ targets: sprite, alpha: 0, duration: 500 }));
  }
}
