/** Contrato común de los enemigos. Los tipos concretos viven en `enemies/`, uno por bioma. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { FROST, GALE, RISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import type { EnemyKind } from '../core/types';
import type { GameScene } from '../scenes/game';
import { Actor, type BodyBox } from './actor';

export interface Hit {
  damage: number;
  /** De dónde viene el golpe. */
  x: number;
  y: number;
  kind: 'melee' | 'shot' | 'dive';
  /** Rompe guardias y empuja más lejos. */
  heavy?: boolean;
  /** Disparo cargado: atraviesa blindajes. */
  charged?: boolean;
  /** Una explosión: abre corazas que nada más abre. */
  blast?: boolean;
  /** Una piedra del techo o una losa. */
  rubble?: boolean;
  /** Lanza al aire, como la Alzada. */
  launch?: boolean;
}

export type HitResult = 'hurt' | 'blocked' | 'ignored';

/** Distancia a la que un enemigo se activa. */
const WAKE_RADIUS = 300;

export abstract class Enemy extends Actor {
  /** Tipo, si nació de la fábrica; las crías no lo tienen y no dan experiencia. */
  kind?: EnemyKind;
  /** Con qué recibió el último golpe. */
  lastHit?: Hit['kind'];
  touchDamage = 1;
  /** Los jefes participan en cinemáticas y no se congelan con ellas. */
  readonly scripted: boolean = false;
  /** La Chispa de Eco le hace efecto. */
  readonly conductive: boolean = true;
  protected stunned = 0;
  /** Bloque de hielo que lo encierra y sirve de escalón. */
  private ice?: Phaser.Types.Physics.Arcade.ImageWithStaticBody | undefined;

  constructor(protected readonly game: GameScene, x: number, y: number, frame: string, box: BodyBox, public hp: number) {
    super(game, x, y, frame, box);
    this.setDepth(DEPTH.enemy);
  }

  protected abstract act(dt: number): void;

  tick(dt: number): void {
    this.stunned -= dt;
    if (this.ice) return this.tickIce();
    // El agua contaminada disuelve lo que cae en ella.
    if (!this.scripted && this.game.room.isLiquid(this.x, this.y - 4)) return this.die();
    if (this.stunned > 0 || this.game.player.frozen) return;
    if (Math.abs(this.game.player.x - this.x) > WAKE_RADIUS) {
      this.body.setVelocityX(0);
      return;
    }
    this.act(dt);
  }

  /** El hielo lo detiene; mientras tanto se puede pisar. Un golpe pesado lo rompe y duele el doble. */
  freeze(): void {
    if (this.ice) return;
    this.stunned = FROST.foeMs;
    this.setTint(0x9adcf4);
    const { x, y, width, height } = this.body;
    const ice = this.game.physics.add.staticImage(x + width / 2, y + height / 2, ATLAS, 'fx/iceblock/0').setDepth(DEPTH.enemy + 1).setAlpha(0.75);
    ice.setDisplaySize(width + 12, height + 8).refreshBody();
    ice.body.checkCollision.down = ice.body.checkCollision.left = ice.body.checkCollision.right = false;
    this.game.physics.add.collider(this.game.player, ice, undefined, () => !this.game.player.dropping);
    this.ice = ice;
  }

  private tickIce(): void {
    this.body.setVelocity(0, 0);
    if (this.stunned > 0) return;
    this.thaw();
  }

  private thaw(): void {
    this.ice?.destroy();
    this.ice = undefined;
    if (!this.active) return;
    this.clearTint();
    this.game.fx.puff(this.x, this.body.center.y, 1.2);
  }

  get frozen(): boolean {
    return this.ice !== undefined;
  }

  takeHit(hit: Hit): HitResult {
    const shattered = this.frozen && hit.heavy === true;
    if (shattered) this.thaw();
    this.hp -= hit.damage * (shattered ? 2 : 1);
    this.lastHit = hit.kind;
    this.flash();
    if (!this.frozen) this.stunned = hit.launch ? RISE.stunMs : 160;
    if (hit.launch && this.body.allowGravity) this.body.setVelocityY(RISE.launch);
    this.body.setVelocityX((this.x < hit.x ? -1 : 1) * (hit.heavy ? 250 : hit.kind === 'melee' ? 170 : 60));
    if (this.hp <= 0) this.die();
    return 'hurt';
  }

  /** La Chispa de Eco lo deja inmóvil un momento; el escudo también cae. */
  shock(ms: number): void {
    this.stunned = ms;
    this.body.setVelocityX(0);
    this.flash(160);
  }

  /** El Viento lo empuja y lo deja sin equilibrio. */
  blow(direction: 1 | -1): void {
    this.stunned = GALE.stunMs;
    this.body.setVelocity(direction * GALE.push, this.body.allowGravity ? -120 : 0);
  }

  /** El Garfio lo trae hasta un punto, o solo lo sujeta si `speed` es cero. */
  drag(x: number, speed: number): void {
    this.stunned = GALE.stunMs;
    const far = x - this.x;
    this.body.setVelocity(speed ? Math.sign(far) * Math.min(speed, Math.abs(far) * 4.4) : 0, speed && this.body.allowGravity ? -110 : 0);
  }

  protected die(): void {
    this.ice?.destroy();
    this.ice = undefined;
    audio.sfx('kill');
    this.game.fx.boom(this.x, this.body.center.y, 0.9);
    this.game.combat.onKill(this);
    this.destroy();
  }

  protected towardsPlayer(): 1 | -1 {
    return this.game.player.x > this.x ? 1 : -1;
  }

  /** Hay suelo firme un paso más adelante. */
  protected canStep(): boolean {
    return this.game.isFirmGround(this.x + this.facing * (this.body.width / 2 + 6), this.y);
  }
}
