/** Contrato común de los enemigos. Los tipos concretos viven en `enemies/`, uno por bioma. */
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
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

  constructor(protected readonly game: GameScene, x: number, y: number, frame: string, box: BodyBox, public hp: number) {
    super(game, x, y, frame, box);
    this.setDepth(DEPTH.enemy);
  }

  protected abstract act(dt: number): void;

  tick(dt: number): void {
    this.stunned -= dt;
    // El agua contaminada disuelve lo que cae en ella.
    if (!this.scripted && this.game.room.isLiquid(this.x, this.y - 4)) return this.die();
    if (this.stunned > 0 || this.game.player.frozen) return;
    if (Math.abs(this.game.player.x - this.x) > WAKE_RADIUS) {
      this.body.setVelocityX(0);
      return;
    }
    this.act(dt);
  }

  takeHit(hit: Hit): HitResult {
    this.hp -= hit.damage;
    this.lastHit = hit.kind;
    this.flash();
    this.stunned = 160;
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

  protected die(): void {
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
