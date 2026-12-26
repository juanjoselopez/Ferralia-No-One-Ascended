/**
 * Coro de Alarmas: cinco torres y ninguna escucha a las otras. Cuatro empujan el agua, cada una a su ritmo;
 * si dos suenan a la vez, la onda es enorme. La del medio no ataca: habla bajito.
 */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { GameScene } from '../../scenes/game';
import { panned } from '../../systems/hearing';
import { Wave } from '../../systems/sirens';
import { Boss } from '../boss';
import { Enemy, type Hit, type HitResult } from '../enemy';

const HP = 208;
/** Columna y ritmo de cada una. La del medio no lleva reloj. */
const TOWERS = [{ x: 4.6, ms: 2700 }, { x: 12.4, ms: 3500 }, { x: 20, ms: 0 }, { x: 27.6, ms: 3100 }, { x: 35.4, ms: 4100 }] as const;
const VOICE = { warnMs: 640, reach: 210, push: 330, chordMs: 260, chordReach: 420, chordPush: 520, hurry: 0.82, mouthPx: 78 } as const;
const HELPERS = { everyMs: 9000, most: 2 } as const;

class Tower extends Enemy {
  override readonly scripted = true;
  override readonly aquatic = true;
  private wait: number;
  private hush = false;

  constructor(private readonly choir: Choir, game: GameScene, readonly index: number, x: number, floor: number, private ms: number, public life: number) {
    super(game, x, floor, `choir${index}/idle/0`, { w: 40, h: 96, feet: 118 }, 9999);
    this.body.setAllowGravity(false).setImmovable(true);
    this.touchDamage = 0;
    this.wait = 900 + index * 520;
    this.loop(`choir${index}/idle`);
  }

  get mute(): boolean {
    return this.hush;
  }

  get speaks(): boolean {
    return this.ms > 0 && !this.hush;
  }

  /** Con menos voces, las que quedan se apuran. */
  hurry(): void {
    this.ms *= VOICE.hurry;
  }

  override tick(dt: number): void {
    this.body.setVelocity(0, 0);
    if (!this.speaks || this.game.player.frozen) return;
    this.act(dt);
  }

  protected act(dt: number): void {
    this.wait -= dt;
    if (this.wait > 0) return void (this.wait < VOICE.warnMs && this.loop(`choir${this.index}/warn`));
    this.wait = this.ms;
    this.anims.play(`choir${this.index}/loud`, true);
    this.game.time.delayedCall(360, () => this.active && !this.hush && this.loop(`choir${this.index}/idle`));
    audio.sfx('hail', panned(this.game, this.x, this.y));
    this.choir.sound(this.x, this.y - VOICE.mouthPx);
  }

  override takeHit(hit: Hit): HitResult {
    // Esa no grita. Pegarle no la calla, y no hace falta.
    if (!this.ms) return 'blocked';
    if (this.hush) return 'ignored';
    this.flash();
    this.life -= hit.damage;
    this.choir.drain(hit);
    if (this.life <= 0) {
      this.hush = true;
      this.anims.stop();
      this.setFrame(`choir${this.index}/mute/0`);
      this.game.fx.spark(this.x, this.y - VOICE.mouthPx);
      audio.sfx('lampOff');
      this.choir.silenced();
    }
    return 'hurt';
  }
}

export class Choir extends Boss {
  readonly title = 'boss.choir';
  readonly marks = [0.25, 0.5, 0.75];
  override touchDamage = 0;
  readonly towers: Tower[];
  private waves: Wave[] = [];
  private readonly rings: Phaser.GameObjects.Graphics;
  private last = { at: -1e5, x: 0, y: 0 };
  private help: number = HELPERS.everyMs;

  /** El jefe es la suma: su cuerpo no está en ningún lado. */
  constructor(game: GameScene, floor: number) {
    super(game, 20 * TILE, floor * TILE, 'fx/dot/0', { w: 2, h: 2, feet: 2 }, HP);
    this.setVisible(false);
    this.body.setAllowGravity(false);
    this.body.enable = false;
    const share = this.maxHp / 4;
    this.towers = TOWERS.map(({ x, ms }, i) => {
      const tower = new Tower(this, game, i, x * TILE, floor * TILE, ms, share);
      game.combat.add(tower);
      return tower;
    });
    this.rings = game.add.graphics().setDepth(DEPTH.front);
    this.once('destroy', () => this.rings.destroy());
  }

  begin(): void {
    this.perform(() => undefined, 1e9);
  }

  override tick(dt: number): void {
    this.rings.clear();
    if (this.hp <= 0 || this.game.player.frozen) return;
    this.waves = this.waves.filter((wave) => wave.tick(dt, this.rings));
    this.help -= dt;
    if (this.help > 0) return;
    this.help = HELPERS.everyMs;
    if (this.game.combat.enemies.filter(({ kind }) => kind === 'signal').length < HELPERS.most) this.game.spawn('signal', this.game.player.x > 20 * TILE ? 8 : 32, 5);
  }

  /** Una voz. Si otra acaba de sonar, las dos se suman en el medio. */
  sound(x: number, y: number): void {
    const { now } = this.game.time;
    if (now - this.last.at < VOICE.chordMs && Math.abs(x - this.last.x) > 40) {
      this.waves.push(new Wave(this.game, (x + this.last.x) / 2, y, VOICE.chordReach, VOICE.chordPush, 2));
      this.game.fx.shake(6, 320);
      audio.sfx('siren');
    } else this.waves.push(new Wave(this.game, x, y, VOICE.reach, VOICE.push, 1));
    this.last = { at: now, x, y };
  }

  drain(hit: Hit): void {
    // El último golpe lo da el recuento de torres, no la suma: así la barra y lo que se ve terminan juntos.
    if (this.hp - hit.damage > 0) super.takeHit(hit);
  }

  silenced(): void {
    const left = this.towers.filter(({ speaks }) => speaks);
    left.forEach((tower) => tower.hurry());
    this.hp = Math.max(1, Math.min(this.hp, (this.maxHp / 4) * left.length));
    if (left.length) return;
    this.waves = [];
    this.rings.clear();
    super.takeHit({ damage: 9999, x: this.x, y: this.y, kind: 'melee' });
  }

  /** Quedan paradas donde estaban, calladas. La del medio, no. */
  settle(): Phaser.GameObjects.Sprite[] {
    return this.towers.map((tower) => {
      const still = this.game.add.sprite(tower.x, tower.y, ATLAS, `choir${tower.index}/${tower.mute ? 'mute' : 'idle'}/0`).setOrigin(tower.originX, tower.originY).setDepth(DEPTH.prop + 5);
      this.game.combat.retire(tower);
      tower.destroy();
      return still;
    });
  }
}
