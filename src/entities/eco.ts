/**
 * Eco, dron de memoria de los Hacedores. Flota junto a Rook, recuerda grabaciones
 * y descarga su Chispa sobre lo que tenga cerca: nodos apagados o máquinas enemigas.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { Emotes, type Mood } from './emotes';
import type { GameScene } from '../scenes/game';

const SPARK_RANGE_PX = 130;
const SPARK_COOLDOWN_MS = 700;
const STUN_MS = 1500;
/** Con un enemigo a esta distancia, Eco considera que hay pelea. */
const ALERT_RANGE_PX = 240;

/** Algo que reacciona a la Chispa. */
export interface Conductor {
  x: number;
  y: number;
  energize(): void;
}

export class Eco extends Phaser.GameObjects.Sprite {
  readonly conductors: Conductor[] = [];
  private readonly emotes: Emotes;
  private cooldown = 0;
  private clock = 0;

  constructor(private readonly game: GameScene, x: number, y: number) {
    super(game, x, y, ATLAS, 'eco/idle/0');
    game.add.existing(this);
    this.setDepth(DEPTH.player + 1).play('eco/idle');
    this.emotes = new Emotes(game);
  }

  tick(dt: number): void {
    this.cooldown -= dt;
    this.clock += dt;
    const { player } = this.game;
    const blend = Math.min(1, dt / 160);
    this.x += (player.x - player.facing * 20 - this.x) * blend;
    this.y += (player.y - 50 + Math.sin(this.clock / 380) * 3 - this.y) * blend;
    this.setFlipX(player.facing < 0);
    this.emotes.tick(dt, this.mood(), this.x, this.y);
  }

  private mood(): Mood {
    const { player, ui, combat } = this.game;
    if (ui.talking || player.frozen) return 'wonder';
    return combat.nearestEnemy(player.x, player.y - 20, ALERT_RANGE_PX) ? 'angry' : 'happy';
  }

  spark(): void {
    if (this.cooldown > 0) return;
    this.cooldown = SPARK_COOLDOWN_MS;
    this.play('eco/spark').chain('eco/idle');
    this.game.time.delayedCall(260, () => this.active && this.play('eco/idle'));
    audio.sfx('spark');
    const { player, combat } = this.game;
    const near = ({ x, y }: { x: number; y: number }) => Math.hypot(x - player.x, y - (player.y - 24));
    const node = this.conductors.filter((item) => near(item) < SPARK_RANGE_PX).sort((a, b) => near(a) - near(b))[0];
    if (node) {
      this.bolt(node.x, node.y);
      node.energize();
      return;
    }
    const enemy = combat.nearestEnemy(player.x, player.y - 20, SPARK_RANGE_PX);
    if (enemy && !enemy.scripted) {
      this.bolt(enemy.x, enemy.body.center.y);
      enemy.shock(STUN_MS);
      return;
    }
    this.game.fx.spark(this.x, this.y);
  }

  /** Rayo quebrado que dura un parpadeo. */
  private bolt(x: number, y: number): void {
    const g = this.game.add.graphics().setDepth(DEPTH.light);
    for (const [width, color] of [[4, COLOR.gold], [1.5, COLOR.white]] as const) {
      g.lineStyle(width, color).beginPath().moveTo(this.x, this.y);
      for (let k = 1; k < 7; k++) {
        g.lineTo(this.x + ((x - this.x) * k) / 7 + (Math.random() - 0.5) * 14, this.y + ((y - this.y) * k) / 7 + (Math.random() - 0.5) * 14);
      }
      g.lineTo(x, y).strokePath();
    }
    this.game.fx.spark(x, y);
    this.game.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
  }
}
