/** Rodada: hecho una bola, Rook cabe en huecos de una baldosa. No se pone de pie si no hay espacio. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { ROLL } from '../config/physics';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import { PERSON_FEET } from './actor';
import type { Player } from './player';

const TALL = 34;

export class Roll {
  active = false;
  private left = 0;
  private edge = 0;

  constructor(private readonly game: GameScene, private readonly rook: Player) {}

  /** Recién salido de la Rodada: el golpe siguiente pega más. */
  get bonus(): number {
    return this.edge > 0 ? ROLL.bonus : 0;
  }

  /** Mientras dura el envión, los golpes pasan por encima. */
  get shielded(): boolean {
    return this.active && this.left > 0;
  }

  countDown(dt: number): void {
    this.left -= dt;
    this.edge -= dt;
  }

  /** Devuelve true si empezó a rodar. */
  begin(): boolean {
    const { rook } = this;
    if (this.active || !state.can('roll') || !input.down('down') || !rook.grounded) return false;
    this.active = true;
    this.left = ROLL.ms;
    this.resize(ROLL.height);
    audio.sfx('roll');
    return true;
  }

  private resize(height: number): void {
    const body = this.rook.body as Phaser.Physics.Arcade.Body;
    body.setSize(body.width, height, false).setOffset((this.rook.width - body.width) / 2, PERSON_FEET - height);
  }

  /** Cabe de pie: nada macizo sobre la cabeza. */
  private get roomAbove(): boolean {
    const { x, y } = this.rook;
    return [-6, 0, 6].every((dx) => [18, TALL - 1].every((up) => !this.game.room.isSolid(x + dx, y - up)));
  }

  /** Devuelve true mientras sigue rodando. */
  tick(): boolean {
    if (!this.active) return false;
    const { rook } = this;
    const wish = Number(input.down('right')) - Number(input.down('left'));
    const free = this.roomAbove;
    if (free && (this.left <= 0 || input.pressed('jump') || this.game.water?.at(rook.x, rook.y - 6))) {
      this.end();
      return false;
    }
    // Bajo techo se puede dar la vuelta; con el envión, no.
    if (this.left <= 0 || rook.body.blocked.left || rook.body.blocked.right) rook.face(wish);
    rook.body.setVelocityX(this.left > 0 ? rook.facing * ROLL.speed : wish * ROLL.crawl);
    return true;
  }

  end(): void {
    if (!this.active) return;
    this.active = false;
    this.edge = ROLL.edgeMs;
    this.resize(TALL);
  }
}
