/** La Escuadra: un capitán con el único escudo y los marinos que miran su espalda. Sin él, no saben qué hacer. */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import type { GameScene } from '../../scenes/game';
import { panned } from '../../systems/hearing';
import { Enemy, type Hit, type HitResult } from '../enemy';

const CAPTAIN = { hp: 26, speed: 46, seePx: 260, nearPx: 62, orderMs: 620, bashMs: 380, restMs: 1500, crew: 3, gapPx: 26 } as const;

export class Captain extends Enemy {
  private readonly crew: Marine[] = [];
  private mode: 'march' | 'order' | 'bash' = 'march';
  private clock = 600;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'captain/run/0', { w: 24, h: 46, feet: 70 }, CAPTAIN.hp);
    this.loop('captain/run');
    // La fila se forma un instante después: el capitán ya tiene que estar en la sala.
    game.time.delayedCall(0, () => this.active && this.enlist());
  }

  private enlist(): void {
    const { game } = this;
    const back = this.towardsPlayer() * -1;
    this.face(-back);
    for (let i = 1; i <= CAPTAIN.crew; i++) {
      // Nadie nace dentro de una pared ni en el aire.
      let x = this.x + back * i * CAPTAIN.gapPx;
      if (game.room.isSolid(x, this.y - 10) || !game.isFirmGround(x, this.y)) x = this.x - back * i * 8;
      this.crew.push(game.spawn('marine', x / TILE, this.y / TILE) as Marine);
    }
    this.crew.forEach((marine, i) => marine.follow(this, i + 1));
  }

  /** El escudo para lo que venga de frente. Lo pesado pasa a medias. */
  override takeHit(hit: Hit): HitResult {
    const front = Math.sign(hit.x - this.x) === this.facing;
    if (!front || this.stunned > 0 || this.mode === 'bash' || hit.kind === 'dive' || hit.weapon === 'rail') return super.takeHit(hit);
    if (hit.heavy) {
      super.takeHit({ ...hit, damage: hit.damage / 2 });
      return this.active ? 'blocked' : 'hurt';
    }
    this.game.fx.spark(this.x + this.facing * 14, this.y - 26);
    this.body.setVelocityX(-this.facing * 40);
    return 'blocked';
  }

  protected act(dt: number): void {
    const { player } = this.game;
    this.clock -= dt;
    const dx = player.x - this.x;
    if (this.mode === 'order') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'bash';
      this.clock = CAPTAIN.bashMs;
      this.loop('captain/bash');
      audio.sfx('slash', panned(this.game, this.x, this.y));
      this.body.setVelocityX(this.facing * 190);
      this.crew.filter((marine) => marine.active).forEach((marine) => marine.charge(this.facing));
      return;
    }
    if (this.mode === 'bash') {
      if (this.clock > 0) return;
      this.mode = 'march';
      this.clock = CAPTAIN.restMs;
      return this.loop('captain/run');
    }
    const seen = Math.abs(dx) < CAPTAIN.seePx && Math.abs(player.y - this.y) < 90;
    if (seen) this.face(dx);
    if (seen && Math.abs(dx) < CAPTAIN.nearPx * 2 && this.clock <= 0) {
      this.mode = 'order';
      this.clock = CAPTAIN.orderMs;
      audio.sfx('siren', panned(this.game, this.x, this.y, 0.3));
      return this.loop('captain/order');
    }
    const go = seen && Math.abs(dx) > CAPTAIN.nearPx && this.canStep();
    this.body.setVelocityX(go ? this.facing * CAPTAIN.speed : 0);
    if (go) this.loop('captain/run');
    else this.anims.stop();
  }
}

const MARINE = { hp: 8, speed: 82, stabMs: 420, lostMs: 1900, fleeSpeed: 128, fleeMs: 3200, reachPx: 26 } as const;

export class Marine extends Enemy {
  private leader?: Captain | undefined;
  private place = 1;
  private mode: 'line' | 'stab' | 'lost' | 'flee' = 'line';
  private clock = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'marine/run/0', { w: 16, h: 36, feet: 58 }, MARINE.hp);
    this.setDepth(DEPTH.enemy - 1);
    this.loop('marine/run');
  }

  follow(leader: Captain, place: number): void {
    [this.leader, this.place] = [leader, place];
    leader.once('destroy', () => {
      this.leader = undefined;
      if (this.active) this.desert();
    });
  }

  /** Carga cuando el capitán lo dice, cada uno un poco después que el de adelante. */
  charge(direction: number): void {
    this.game.time.delayedCall(this.place * 110, () => {
      if (!this.active || this.mode !== 'line' || this.stunned > 0) return;
      this.mode = 'stab';
      this.clock = MARINE.stabMs;
      this.face(direction);
      this.loop('marine/stab');
      this.body.setVelocityX(this.facing * 230);
    });
  }

  /** Sin nadie a quien seguir: mira para los dos lados y se va a su casa. */
  private desert(): void {
    this.mode = 'lost';
    this.clock = MARINE.lostMs + this.place * 260;
    this.touchDamage = 0;
    this.body.setVelocityX(0);
    this.loop('marine/lost');
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (this.mode === 'lost') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'flee';
      this.clock = MARINE.fleeMs;
      this.face(-this.towardsPlayer());
      return this.loop('marine/run');
    }
    if (this.mode === 'flee') {
      this.body.setVelocityX(this.facing * MARINE.fleeSpeed);
      if (!this.canStep() || this.body.blocked.left || this.body.blocked.right) this.body.setVelocityX(0);
      this.setAlpha(Math.min(1, this.clock / 900));
      if (this.clock > 0) return;
      // Se fue: no cuenta como vencido ni deja nada.
      this.game.combat.retire(this);
      this.destroy();
      return;
    }
    if (this.mode === 'stab') {
      const { hazards } = this.game.combat;
      hazards.strike({ x: this.facing > 0 ? this.x : this.x - MARINE.reachPx, y: this.y - 30, w: MARINE.reachPx, h: 12 }, this.x);
      if (!this.canStep()) this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'line';
      return this.loop('marine/run');
    }
    const { leader } = this;
    if (!leader) return this.desert();
    const goal = leader.x - leader.facing * this.place * CAPTAIN.gapPx;
    const gap = goal - this.x;
    const go = Math.abs(gap) > 6;
    this.face(go ? gap : leader.facing);
    this.body.setVelocityX(go && this.canStep() ? Math.sign(gap) * Math.min(MARINE.speed, Math.abs(gap) * 5) : 0);
    if (go) this.loop('marine/run');
    else {
      this.face(leader.facing);
      this.anims.stop();
      this.setFrame('marine/run/1');
    }
  }
}
