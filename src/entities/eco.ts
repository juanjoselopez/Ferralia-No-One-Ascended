/**
 * Eco, dron de memoria de los Hacedores. Flota junto a Rook, recuerda grabaciones
 * y descarga su Chispa sobre lo que tenga cerca: nodos apagados o máquinas enemigas.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH } from '../config/display';
import { CELL, EMBER } from '../config/physics';
import { ATLAS } from '../core/assets';
import { type Chip, state } from '../core/state';
import { Emotes, type Mood } from './emotes';
import type { Enemy } from './enemy';
import type { GameScene } from '../scenes/game';

const SPARK_RANGE_PX = 130;
const SPARK_COOLDOWN_MS = 700;
const STUN_MS = 1500;
const LOW_HP = 2;
/** A la altura de la cabeza. */
export const HOVER_PX = 50;
const CHEER_KILLS = 3;
/** La pelea sigue «viva» este tiempo después de perder de vista al último enemigo. */
const CALM_DOWN_MS = 2600;
/** Color con que Eco avisa qué chip lleva. */
const CHIP_TINT: Record<Chip, number> = { ember: 0xffb080, frost: 0x9ae4ff, wind: 0xb8f0b0, storm: 0xc8b0ff };

/** Algo que reacciona a la Chispa. */
export interface Conductor {
  x: number;
  y: number;
  energize(): void;
  /** Si falta el chip que necesita, la Chispa busca otra cosa. */
  ready?(): boolean;
  /** El chip que Eco usa con esto, tenga Rook el que tenga para pelear. */
  chip?: Chip;
}

/** Cada cuánto avisa lo que se puede usar con la Chispa, y desde qué distancia. */
const HAIL = { everyMs: 1300, reachPx: 230 } as const;

export class Eco extends Phaser.GameObjects.Sprite {
  readonly conductors: Conductor[] = [];
  /** Altura a la que flota sobre los pies de Rook. */
  lift = HOVER_PX;
  private readonly emotes: Emotes;
  private cooldown = 0;
  private clock = 0;
  private tension = 0;
  private calling = 0;
  /** Una escena lo mueve: no sigue a Rook. */
  led = false;
  private hp = state.data.hp;
  private foes = 0;
  private dimmed = false;

  constructor(private readonly game: GameScene, x: number, y: number) {
    super(game, x, y, ATLAS, 'eco/idle/0');
    game.add.existing(this);
    this.setDepth(DEPTH.player + 1).play('eco/idle');
    this.emotes = new Emotes(game);
  }

  tick(dt: number): void {
    if (this.led) return;
    this.cooldown -= dt;
    this.clock += dt;
    const { player } = this.game;
    const blend = Math.min(1, dt / 160);
    this.x += (player.x - player.facing * 20 - this.x) * blend;
    this.y += (player.y - this.lift + Math.sin(this.clock / 380) * 3 - this.y) * blend;
    this.setFlipX(player.facing < 0);
    this.glare();
    this.tension -= dt;
    this.notice();
    this.emotes.tick(dt, this.mood(), this.x, this.y);
    this.hail(dt);
  }

  /** Se va por su cuenta, hacia arriba. */
  leave(): void {
    this.led = true;
    this.emotes.tick(16, null, this.x, this.y);
    this.scene.tweens.add({ targets: this, x: this.x + 230, y: this.y - 260, duration: 3600, ease: 'Sine.easeIn', onComplete: () => this.setVisible(false) });
  }

  /** Lo que la Chispa puede mover chisporrotea al pasar cerca: así se distingue de lo que solo es decorado. */
  private hail(dt: number): void {
    const { player, fx } = this.game;
    this.calling -= dt;
    if (this.calling > 0 || player.frozen) return;
    this.calling = HAIL.everyMs;
    for (const { x, y, ready } of this.conductors) if (Math.hypot(x - player.x, y - player.y + 24) < HAIL.reachPx && (ready?.() ?? true)) fx.spark(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 18);
  }

  /** El ojo cuenta cómo está el Foco: encendido, apagado por un Destello o a punto de volver. */
  private glare(): void {
    const { lamp, gloom } = this.game;
    if (lamp.blind) this.setTint(lamp.flickering && Math.floor(this.clock / 70) % 2 ? 0xe8fbff : 0x56607a);
    else if (lamp.on) this.setTint(0xe8fbff);
    else if (this.dimmed) this.clearTint();
    this.dimmed = lamp.on;
    // A oscuras se le pega a Rook y tiembla un poco.
    if (gloom && !lamp.shining) this.x += Math.sin(this.clock / 24) * 0.6;
  }

  private mood(): Mood | null {
    const { player, ui, combat } = this.game;
    if (ui.talking) return 'wonder';
    if (player.frozen) return null;
    if (combat.fighting) this.tension = CALM_DOWN_MS;
    if (this.tension > 0) return 'angry';
    return this.uneasy ? 'fear' : 'happy';
  }

  /** Está donde casi no se ve. La penumbra común no le molesta. */
  private get uneasy(): boolean {
    const { gloom, lamp } = this.game;
    return Boolean(gloom && gloom.level > 0.5 && (gloom.shade === 'deep' || (gloom.shade === 'dim' && !lamp.shining)));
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

  /** Algo lo asustó. */
  fret(): void {
    this.emotes.react(this.uneasy ? 'fear' : 'worry');
  }

  /** Lo que la Chispa tocaría ahora mismo, si hay algo al alcance. */
  private get node(): Conductor | undefined {
    const { player } = this.game;
    const near = ({ x, y }: { x: number; y: number }) => Math.hypot(x - player.x, y - (player.y - 24));
    // Con la Celda mayor alcanza nodos lejanos.
    const reach = state.can('cell') ? CELL.sparkPx : SPARK_RANGE_PX;
    return this.conductors.filter((item) => near(item) < reach && (item.ready?.() ?? true)).sort((a, b) => near(a) - near(b))[0];
  }

  /** Sin nadie encima, el agua va primero. */
  private get wantsIce(): boolean {
    const { player, combat } = this.game;
    return state.can('frost') && !combat.nearestEnemy(player.x, player.y - 20, SPARK_RANGE_PX * 0.6)?.conductive;
  }

  /** El chip que usaría la Chispa en este momento: el elegido para pelear, o el que pida lo que hay cerca. Lo muestra el ícono de la pantalla. */
  get suited(): Chip | undefined {
    const { node } = this;
    if (node) return node.chip ?? state.chip;
    return this.wantsIce && this.game.water?.canFreeze ? 'frost' : state.chip;
  }

  spark(): void {
    if (this.cooldown > 0) return;
    this.cooldown = SPARK_COOLDOWN_MS;
    this.play('eco/spark').chain('eco/idle');
    this.game.time.delayedCall(260, () => this.active && this.play('eco/idle'));
    audio.sfx('spark');
    const { player, combat } = this.game;
    const { node } = this;
    if (node) {
      this.bolt(node.x, node.y);
      node.energize();
      return;
    }
    // El humo se abre antes que nada: dentro no se ve ni a quién apuntar.
    if (state.can('wind') && this.game.air?.clear(player.x, player.y)) return this.gust();
    // Una puerta de tiza no aguanta una ráfaga.
    if (state.can('wind') && this.game.wipes.some((wipe) => wipe({ x: player.x + (player.facing > 0 ? 0 : -90), y: player.y - 50, w: 90, h: 50 }))) return this.gust();
    if (this.wantsIce && this.game.water?.freeze()) return;
    const enemy = combat.nearestEnemy(player.x, player.y - 20, SPARK_RANGE_PX);
    // Sin nadie a quien descargarse, la Chispa cae al petróleo.
    if (!enemy && this.game.tarfire?.spark(player.x + player.facing * 40, player.y, 60)) return this.game.fx.spark(player.x + player.facing * 40, player.y);
    if (state.chip === 'wind') {
      this.gust();
      if (enemy?.conductive && !enemy.scripted) enemy.blow(enemy.x > player.x ? 1 : -1);
      return;
    }
    // El rayo le llega a cualquiera: no necesita que sea una máquina.
    if (enemy && state.chip === 'storm') return this.game.volts.summon(enemy);
    if (enemy?.conductive) {
      this.bolt(enemy.x, enemy.middle.y);
      enemy.shock(STUN_MS);
      if (enemy.volatile) enemy.burning.start();
      this.game.tarfire?.light(enemy.hitbox());
      this.scorch(enemy);
      return;
    }
    this.game.fx.spark(this.x, this.y);
  }

  /** Con el Chip de Brasa, la Chispa también quema; con el de Escarcha, congela. Al Eco Roto no: con él se conversa. */
  private scorch(enemy: Enemy): void {
    // La descarga pudo acabar con él: a una Zarza la consume entera.
    if (!enemy.active || enemy.scripted || enemy.kind === 'broken') return;
    if (state.chip === 'frost') {
      audio.sfx('freeze');
      return enemy.freeze();
    }
    if (state.chip !== 'ember') return;
    this.game.fx.boom(enemy.x, enemy.middle.y, 0.6);
    enemy.takeHit({ damage: EMBER.damage, x: this.x, y: this.y, kind: 'shot' });
  }

  /** Elige con qué chip pelea. Los objetos no dependen de esto: Eco usa el que haga falta. Devuelve false si solo hay uno. */
  swapChip(): boolean {
    const { chips, chip } = state;
    const next = chips[(chips.findIndex((item) => item === chip) + 1) % chips.length];
    if (chips.length < 2 || !next) return false;
    state.data.chip = next;
    audio.sfx('select');
    this.game.ui.toast(`ui.chip.${next}`);
    this.setTint(CHIP_TINT[next]);
    this.game.time.delayedCall(500, () => this.active && this.clearTint());
    return true;
  }

  /** Soplido: aparta lo que flota y desvía los proyectiles livianos. */
  private gust(): void {
    const { player, fx, combat } = this.game;
    audio.sfx('gust');
    fx.gust(player.x, player.y - 24, player.facing);
    combat.hazards.blow(player.x, player.y - 20, player.facing);
    this.game.spills.blow(player.x, player.facing);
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
