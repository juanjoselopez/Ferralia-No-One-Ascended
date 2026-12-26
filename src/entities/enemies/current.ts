/** Los de adentro de la Central: el Cortocircuito, la Polaridad y la Guardia de fase. */
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import type { Pole } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { panned } from '../../systems/hearing';
import { Enemy, type Hit, type HitResult } from '../enemy';

// ------------------------------------------------------- Cortocircuito

const JUMPER = { socketPx: [0, 92, -92], up: 64, stayMs: 1500, warnMs: 620, goneMs: 260, seePx: 250, orb: 165 } as const;

/** Vive entre tres enchufes. Descarga y se va al siguiente: conviene esperarlo ahí. */
export class Jumper extends Enemy {
  private readonly homes: { x: number; y: number }[];
  private at = 0;
  private mode: 'stay' | 'warn' | 'gone' = 'stay';
  private clock: number = JUMPER.stayMs;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'jumper/idle/0', { w: 26, h: 26, feet: 36 }, 12);
    this.body.setAllowGravity(false);
    this.homes = JUMPER.socketPx.map((dx, i) => ({ x: x + dx, y: y - 26 - (i ? JUMPER.up * (i % 2) : 0) })).filter((home) => !game.room.isSolid(home.x, home.y) && home.x > TILE && home.x < game.room.widthPx - TILE);
    const sockets = this.homes.map((home) => game.add.image(home.x, home.y, ATLAS, 'prop/socket/0').setDepth(DEPTH.prop + 4));
    this.once('destroy', () => sockets.forEach((socket) => socket.active && socket.setTint(0x6a7080)));
    this.settle();
    this.loop('jumper/idle');
  }

  private settle(): void {
    const home = this.homes[this.at % Math.max(1, this.homes.length)];
    if (home) this.setPosition(home.x, home.y + 13);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.body.setVelocity(0, 0);
    const { player } = this.game;
    this.face(player.x - this.x);
    if (this.clock > 0 || (this.mode === 'stay' && Math.abs(player.x - this.x) > JUMPER.seePx)) return;
    if (this.mode === 'stay') {
      this.mode = 'warn';
      this.clock = JUMPER.warnMs;
      audio.sfx('warn', panned(this.game, this.x, this.y, 0.4));
      return this.loop('jumper/warn');
    }
    if (this.mode === 'warn') {
      const { x, y } = this.middle;
      const aim = Math.atan2(player.y - 20 - y, player.x - x);
      orb(this.game, x, y, Math.cos(aim) * JUMPER.orb, Math.sin(aim) * JUMPER.orb);
      this.mode = 'gone';
      this.clock = JUMPER.goneMs;
      this.touchDamage = 0;
      return this.loop('jumper/gone');
    }
    const from = { ...this.middle };
    this.at = (this.at + 1) % Math.max(1, this.homes.length);
    this.settle();
    this.game.volts.zap(from.x, from.y, this.x, this.y - 13);
    audio.sfx('zap', panned(this.game, this.x, this.y, 0.6));
    this.mode = 'stay';
    this.clock = JUMPER.stayMs;
    this.touchDamage = 1;
    this.loop('jumper/idle');
  }

  /** Mientras viaja por el cable no hay a qué pegarle. Adentro del enchufe, nada lo empuja. */
  override takeHit(hit: Hit): HitResult {
    if (this.mode === 'gone') return 'ignored';
    const result = super.takeHit(hit);
    if (this.active) this.body.setVelocity(0, 0);
    return result;
  }
}

/** Bola de corriente que avanza derecho. La Guardia la devuelve y el Viento la aparta. */
export function orb(game: GameScene, x: number, y: number, vx: number, vy: number): void {
  const { hazards } = game.combat;
  hazards.spit(x, y, vx, vy);
  const sprite = hazards.list.at(-1)?.sprite;
  sprite?.setTexture(ATLAS, 'fx/orb/0').setRotation(0).clearTint().setScale(0.9).play('fx/orb');
  game.gloom?.flash(x, y, 60, 300);
}

// ------------------------------------------------------------ Polaridad

const POLAR = { speed: 58, seePx: 240, warnMs: 520, pull: 330, pullMs: 900, restMs: 1300, clashPx: 30, clash: 5, clashMs: 1100 } as const;

/** De a dos, uno de cada signo. Se separan para que Rook quede en medio, y entonces se acuerdan de que se atraen. */
export class Polar extends Enemy {
  private mate?: Polar | undefined;
  private readonly pole: Pole;
  private mode: 'walk' | 'warn' | 'pull' = 'walk';
  private clock: number = POLAR.restMs;

  constructor(game: GameScene, x: number, y: number) {
    const mate = game.combat.enemies.filter((enemy): enemy is Polar => enemy instanceof Polar && enemy.active && !enemy.mate).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    const pole: Pole = mate && mate.pole === 'plus' ? 'minus' : 'plus';
    super(game, x, y, `polar-${pole}/idle/0`, { w: 24, h: 34, feet: 41 }, 13);
    this.pole = pole;
    if (mate && Math.abs(mate.x - x) < 18 * TILE) {
      this.mate = mate;
      mate.mate = this;
    }
    this.loop(`polar-${pole}/idle`);
  }

  private get partner(): Polar | undefined {
    return this.mate?.active ? this.mate : undefined;
  }

  private go(mode: Polar['mode'], ms: number): void {
    this.mode = mode;
    this.clock = ms;
    this.loop(`polar-${this.pole}/${mode === 'walk' ? 'idle' : mode}`);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const { player } = this.game;
    const { partner } = this;
    const dx = player.x - this.x;
    if (this.mode === 'pull') return this.rush(partner);
    if (this.mode === 'warn') {
      this.body.setVelocityX(0);
      if (this.clock <= 0) this.go('pull', POLAR.pullMs);
      return;
    }
    this.face(dx);
    if (!partner) {
      // Sin pareja solo sabe caminar hacia lo más parecido a otro imán.
      return void this.body.setVelocityX(Math.abs(dx) < POLAR.seePx && this.canStep() ? this.facing * POLAR.speed * 1.3 : 0);
    }
    const between = (player.x - this.x) * (player.x - partner.x) < 0;
    if (between && this.clock <= 0 && partner.mode === 'walk' && Math.abs(dx) < POLAR.seePx && Math.abs(player.y - this.y) < 70) {
      audio.sfx('polar', panned(this.game, this.x, this.y, 0.7));
      this.go('warn', POLAR.warnMs);
      return partner.go('warn', POLAR.warnMs);
    }
    // Cada uno busca su lado: el que está más cerca espera y el otro da la vuelta.
    const side = this.pole === 'plus' ? -1 : 1;
    const goal = player.x + side * 84;
    const wish = Math.sign(goal - this.x);
    this.face(wish);
    this.body.setVelocityX(Math.abs(goal - this.x) > 8 && Math.abs(dx) < POLAR.seePx && this.canStep() ? wish * POLAR.speed * (between ? 0.7 : 1.7) : 0);
  }

  private rush(partner: Polar | undefined): void {
    if (!partner || this.clock <= 0) return this.go('walk', POLAR.restMs);
    this.face(partner.x - this.x);
    this.body.setVelocityX(this.facing * POLAR.pull);
    if (Math.abs(partner.x - this.x) > POLAR.clashPx) return;
    // Chocan con lo que haya en medio. Si no había nadie, entre ellos.
    const [x, y] = [(this.x + partner.x) / 2, this.middle.y];
    this.game.volts.zap(this.x, y, partner.x, y, 1.4);
    this.game.fx.boom(x, y, 0.9);
    audio.sfx('zap', panned(this.game, x, y));
    for (const one of [this, partner]) {
      one.go('walk', POLAR.restMs);
      one.takeHit({ damage: POLAR.clash, x, y, kind: 'shot' });
      if (one.active) one.shock(POLAR.clashMs);
    }
  }
}

// ------------------------------------------------------ Guardia de fase

const SHIFTER = { speed: 88, seePx: 230, nearPx: 52, warnMs: 380, slashMs: 260, restMs: 560, ghost: 0.16 } as const;

/** Existe mientras hay corriente. A oscuras no se lo puede tocar, y él tampoco. */
export class Shifter extends Enemy {
  protected override readonly timed = true;
  private mode: 'chase' | 'warn' | 'slash' | 'rest' = 'chase';
  private clock = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'shifter/run/0', { w: 24, h: 44, feet: 64 }, 17);
    this.loop('shifter/run');
  }

  private get here(): boolean {
    return this.game.pulse.on;
  }

  override tick(dt: number): void {
    const { here } = this;
    this.touchDamage = here ? 1 : 0;
    const blink = this.game.pulse.wavering && Math.floor(this.game.time.now / 60) % 2 === 0;
    this.setAlpha(here !== blink ? 1 : SHIFTER.ghost);
    if (here) return super.tick(dt);
    this.body.setVelocityX(0);
    this.mode = 'rest';
    this.clock = SHIFTER.restMs * 0.5;
  }

  override takeHit(hit: Hit): HitResult {
    return this.here ? super.takeHit(hit) : 'ignored';
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const dx = this.game.player.x - this.x;
    if (this.mode === 'warn' || this.mode === 'slash') {
      this.body.setVelocityX(this.mode === 'slash' ? this.facing * 60 : 0);
      if (this.clock > 0) return;
      if (this.mode === 'slash') {
        this.mode = 'rest';
        this.clock = SHIFTER.restMs;
        return this.loop('shifter/run');
      }
      this.mode = 'slash';
      this.clock = SHIFTER.slashMs;
      this.setFrame('shifter/slash/0');
      audio.sfx('slash', panned(this.game, this.x, this.y));
      this.game.combat.hazards.strike({ x: this.x + (this.facing > 0 ? 4 : -50), y: this.y - 50, w: 46, h: 48 }, this.x);
      return;
    }
    if (this.mode === 'rest' && this.clock <= 0) this.mode = 'chase';
    this.face(dx);
    if (this.mode === 'chase' && Math.abs(dx) < SHIFTER.nearPx && Math.abs(this.game.player.y - this.y) < 50) {
      this.mode = 'warn';
      this.clock = SHIFTER.warnMs;
      this.body.setVelocityX(0);
      this.anims.stop();
      return void this.setFrame('shifter/warn/0');
    }
    const go = this.mode === 'chase' && Math.abs(dx) < SHIFTER.seePx && Math.abs(dx) > 24 && this.canStep();
    this.body.setVelocityX(go ? this.facing * SHIFTER.speed : 0);
    if (go) this.loop('shifter/run');
    else this.anims.stop();
  }
}
