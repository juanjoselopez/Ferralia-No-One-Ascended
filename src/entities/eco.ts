/**
 * Eco, dron de memoria de los Hacedores. Flota junto a Rook, recuerda grabaciones
 * y descarga su Chispa sobre lo que tenga cerca: nodos apagados o máquinas enemigas.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH } from '../config/display';
import { EMBER } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { Emotes, type Mood } from './emotes';
import type { Enemy } from './enemy';
import type { GameScene } from '../scenes/game';

const SPARK_RANGE_PX = 130;
const SPARK_COOLDOWN_MS = 700;
const STUN_MS = 1500;
const LOW_HP = 2;
const CHEER_KILLS = 3;
/** La pelea sigue «viva» este tiempo después de perder de vista al último enemigo. */
const CALM_DOWN_MS = 2600;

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
  private tension = 0;
  private hp = state.data.hp;
  private foes = 0;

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
    this.tension -= dt;
    this.notice();
    this.emotes.tick(dt, this.mood(), this.x, this.y);
  }

  private mood(): Mood | null {
    const { player, ui, combat } = this.game;
    if (ui.talking) return 'wonder';
    if (player.frozen) return null;
    if (combat.fighting) this.tension = CALM_DOWN_MS;
    return this.tension > 0 ? 'angry' : 'happy';
  }

  /** Se preocupa si Rook queda con poca vida y celebra al terminar una pelea de verdad. */
  private notice(): void {
    const { hp } = state.data;
    if (hp < this.hp && hp <= LOW_HP) this.emotes.react('worry');
    this.hp = hp;
    const { combat, player } = this.game;
    if (combat.kills - this.foes >= CHEER_KILLS && !combat.fighting && !player.frozen) {
      this.foes = combat.kills;
      this.emotes.react('cheer');
    }
  }

  /** Un secreto encontrado siempre le alegra. */
  celebrate(): void {
    this.emotes.react('cheer');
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
    if (enemy?.conductive) {
      this.bolt(enemy.x, enemy.body.center.y);
      enemy.shock(STUN_MS);
      this.scorch(enemy);
      return;
    }
    this.game.fx.spark(this.x, this.y);
  }

  /** Con el Chip de Brasa, la Chispa también quema. Al Eco Roto no: con él se conversa. */
  private scorch(enemy: Enemy): void {
    if (!state.can('ember') || enemy.scripted || enemy.kind === 'broken') return;
    this.game.fx.boom(enemy.x, enemy.body.center.y, 0.6);
    enemy.takeHit({ damage: EMBER.damage, x: this.x, y: this.y, kind: 'shot' });
  }

  /** Muestra lo que hubo en este lugar. */
  recall(): void {
    if (this.game.recall.show()) this.play('eco/spark').chain('eco/idle');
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
