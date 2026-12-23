/** Enemigos del Yermo de Vidrio. */
import { audio } from '../../audio/engine';
import { state } from '../../core/state';
import { overlaps } from '../../core/types';
import { WEAPONS, type WeaponId } from '../../data/skills';
import type { GameScene } from '../../scenes/game';
import { gainXp } from '../../systems/progress';
import { Enemy, type Hit, type HitResult } from '../enemy';

/** Escorpión: quieto es casi invisible. Se delata al caminar y al alzar la cola. */
export class Scorpion extends Enemy {
  private mode: 'wait' | 'walk' | 'wind' | 'sting' | 'rest' = 'wait';
  private time = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'scorpion/idle/0', { w: 32, h: 18, feet: 43 }, 6);
    this.face(-1);
    this.setAlpha(0.16);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player } = this.game;
    const distance = Math.abs(player.x - this.x);
    const level = Math.abs(player.y - this.y) < 60;
    const seen = this.mode === 'wait' ? 0.16 : 1;
    this.setAlpha(this.alpha + (seen - this.alpha) * Math.min(1, dt / 120));
    if (this.mode === 'wait') {
      this.body.setVelocityX(0);
      this.loop('scorpion/idle');
      if (distance < 130 && level) this.set('walk', 1500, 'scorpion/run');
    } else if (this.mode === 'walk') {
      this.face(this.towardsPlayer());
      this.body.setVelocityX(this.canStep() ? this.facing * 62 : 0);
      if (distance < 62 && level) {
        audio.sfx('warn');
        this.body.setVelocityX(0);
        this.set('wind', 420, 'scorpion/wind');
      } else if (this.time <= 0) this.set('wait', 0, 'scorpion/idle');
    } else if (this.mode === 'wind') {
      if (this.time > 0) return;
      audio.sfx('slash');
      this.set('sting', 240, 'scorpion/sting');
    } else if (this.mode === 'sting') {
      this.body.setVelocityX(this.canStep() ? this.facing * 190 : 0);
      if (this.time <= 0) this.set('rest', 800, 'scorpion/idle');
    } else {
      this.body.setVelocityX(0);
      if (this.time <= 0) this.set('walk', 1500, 'scorpion/run');
    }
  }

  private set(mode: Scorpion['mode'], ms: number, animation: string): void {
    this.mode = mode;
    this.time = ms;
    this.loop(animation);
  }

  override takeHit(hit: Hit): HitResult {
    this.setAlpha(1);
    if (this.mode === 'wait') this.mode = 'walk';
    return super.takeHit(hit);
  }
}

/** Rodador: las púas lo cubren al girar. Se abre al chocar, con el Remate o con la Chispa. */
export class Roller extends Enemy {
  private open = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'roller/roll/0', { w: 24, h: 26, feet: 39 }, 6);
    this.face(-1);
    this.body.setBounceX(0);
  }

  protected act(dt: number): void {
    this.open -= dt;
    if (this.open > 0) {
      this.body.setVelocityX(0);
      return this.loop('roller/open');
    }
    this.loop('roller/roll');
    const { blocked } = this.body;
    if (this.facing > 0 ? blocked.right : blocked.left) return this.bump();
    if (!this.canStep() && this.grounded) this.face(-this.facing);
    this.body.setVelocityX(this.facing * 165);
  }

  private bump(): void {
    this.face(-this.facing);
    this.open = 1300;
    audio.sfx('clank');
    this.game.fx.shake(2, 90);
  }

  override shock(ms: number): void {
    super.shock(ms);
    this.open = ms;
    this.loop('roller/open');
  }

  override takeHit(hit: Hit): HitResult {
    if (this.open <= 0 && !hit.heavy) {
      // La picada rebota sobre las púas sin abrirlo.
      if (hit.kind === 'melee') this.face(Math.sign(this.x - hit.x));
      return 'blocked';
    }
    if (hit.heavy) this.open = 1300;
    return super.takeHit(hit);
  }
}

const LOOT_XP = 2;

/** Buitre recolector: no hiere, roba experiencia. Quien lo derriba la recupera con intereses. */
export class Vulture extends Enemy {
  private mode: 'glide' | 'warn' | 'swoop' | 'rise' | 'flee' = 'glide';
  private time = 1200;
  private readonly sky: number;
  private loot?: { weapon: WeaponId; amount: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'vulture/fly/0', { w: 26, h: 24, feet: 38 }, 3);
    this.sky = y;
    this.touchDamage = 0;
    this.body.setAllowGravity(false);
  }

  protected act(dt: number): void {
    this.time -= dt;
    const { player } = this.game;
    const dx = player.x - this.x;
    if (this.mode !== 'swoop' && this.mode !== 'warn') this.loop(this.loot ? 'vulture/loot' : 'vulture/fly');
    if (this.mode === 'glide') {
      if (Math.abs(dx) > 70) this.face(dx);
      this.body.setVelocity(this.facing * 80, (this.sky - this.y) * 2 + Math.sin(this.time / 220) * 24);
      if (this.time <= 0 && Math.abs(dx) < 150 && player.y > this.y) this.set('warn', 380);
    } else if (this.mode === 'warn') {
      this.body.setVelocity(0, -30);
      if (this.time > 0) return;
      const reach = Math.max(1, Math.hypot(dx, player.y - 20 - this.y));
      this.face(dx);
      this.body.setVelocity((dx / reach) * 270, ((player.y - 20 - this.y) / reach) * 270);
      this.set('swoop', 900);
    } else if (this.mode === 'swoop') {
      this.loop('vulture/swoop');
      if (overlaps(this.hitbox(), player.hitbox()) && player.vulnerable) this.rob();
      else if (this.time <= 0 || this.body.blocked.down || this.y > player.y) this.set('rise', 900);
    } else if (this.mode === 'rise') {
      this.body.setVelocity(this.facing * 60, -150);
      if (this.y <= this.sky || this.time <= 0) this.set('glide', 1800);
    } else {
      // Huye despacio: hay tiempo de alcanzarlo con el guantelete.
      this.face(-dx);
      this.body.setVelocity(this.facing * 74, Math.max(-60, (this.sky - this.y) * 1.2));
      if (this.time <= 0) this.escape();
    }
  }

  private set(mode: Vulture['mode'], ms: number): void {
    this.mode = mode;
    this.time = ms;
    if (mode !== 'warn') return;
    audio.sfx('warn');
    this.loop('vulture/swoop');
  }

  /** Nunca hace perder un nivel ya alcanzado. */
  private rob(): void {
    const { xp } = state.data;
    const weapon: WeaponId = xp.wrench >= xp.gauntlet ? 'wrench' : 'gauntlet';
    const floor = Math.max(0, ...WEAPONS[weapon].skills.map((skill) => skill.xp).filter((need) => need <= xp[weapon]));
    const amount = Math.min(LOOT_XP, xp[weapon] - floor);
    this.loot = { weapon, amount };
    xp[weapon] -= amount;
    this.game.player.hurt(0, this.x);
    this.game.ui.toast('ui.robbed');
    this.set('flee', 7000);
  }

  private escape(): void {
    this.game.combat.retire(this);
    this.game.fx.puff(this.x, this.y - 16);
    this.destroy();
  }

  protected override die(): void {
    if (this.loot) gainXp(this.game, this.loot.weapon, this.loot.amount + LOOT_XP);
    super.die();
  }
}
