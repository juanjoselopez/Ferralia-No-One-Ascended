/** Los del Saldo: quien marca, quien se lleva cosas, y las máquinas y papeles que cuentan por ellos. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { EMBARGO } from '../../config/ledger';
import { ATLAS } from '../../core/assets';
import { listen } from '../../core/listen';
import { overlaps, type Ability } from '../../core/types';
import { TOOLS } from '../../data/abilities';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import { panned } from '../../systems/hearing';
import { Enemy, type Hit, type HitResult } from '../enemy';

/** Sin máscara nadie sigue peleando: mira alrededor, se acuerda de algo y se va. */
const BARE = { lostMs: 1500, fleeMs: 3000, speed: 118 } as const;

/** Alguien con máscara de hueso. La cadena se la puede quitar. */
abstract class Masked extends Enemy {
  protected bare?: 'lost' | 'flee';
  private gone = 0;
  protected abstract readonly look: string;

  override disarm(): boolean {
    if (this.bare) return false;
    const mask = this.game.add.image(this.x, this.y - 40, ATLAS, 'fx/mask/0').setDepth(DEPTH.fx);
    this.game.tweens.add({ targets: mask, x: this.game.player.x, y: this.game.player.y - 6, angle: 420, duration: 380, ease: 'Quad.in', onComplete: () => {
      this.game.fx.puff(mask.x, mask.y, 0.8);
      mask.destroy();
    } });
    this.bare = 'lost';
    this.gone = BARE.lostMs;
    this.touchDamage = 0;
    this.body.setVelocityX(0);
    this.loop(`${this.look}/bare`);
    // Vale lo mismo que vencerlo: es otra forma de terminar la pelea.
    this.lastHit = 'melee';
    this.game.combat.onKill(this);
    return true;
  }

  /** Devuelve true mientras se está yendo. */
  protected leaves(dt: number): boolean {
    if (!this.bare) return false;
    this.gone -= dt;
    if (this.bare === 'lost') {
      this.body.setVelocityX(0);
      if (this.gone > 0) return true;
      this.bare = 'flee';
      this.gone = BARE.fleeMs;
      this.face(-this.towardsPlayer());
      this.loop(`${this.look}/flee`);
      return true;
    }
    this.body.setVelocityX(this.canStep() ? this.facing * BARE.speed : 0);
    this.setAlpha(Math.max(0, Math.min(1, this.gone / 900)));
    if (this.gone <= 0) this.destroy();
    return true;
  }

  /** Fuera de la lista de amenazas, igual tiene que irse caminando. */
  protected follow(): void {
    listen(this.game, 'update', () => {
      if (this.active && this.bare) this.leaves(Math.min(40, this.game.game.loop.delta));
    });
  }
}

// ------------------------------------------------------------ Marcador

const MARKER = { hp: 18, speed: 44, seePx: 270, keepPx: 112, aimMs: 620, thrustMs: 240, restMs: 1500, reachPx: 118 } as const;

/** Un palo largo con tiza en la punta. No busca lastimar: anota. */
export class Marker extends Masked {
  protected readonly look = 'marker';
  private mode: 'walk' | 'aim' | 'thrust' = 'walk';
  private clock = 700;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'marker/walk/0', { w: 20, h: 50, feet: 66 }, MARKER.hp);
    this.loop('marker/walk');
    this.follow();
  }

  protected act(dt: number): void {
    if (this.bare) return;
    const { player, combat, embargo } = this.game;
    this.clock -= dt;
    const dx = player.x - this.x;
    if (this.mode === 'aim') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'thrust';
      this.clock = MARKER.thrustMs;
      audio.sfx('chalk', panned(this.game, this.x, this.y));
      this.loop('marker/thrust');
      const hit = combat.hazards.strike({ x: this.facing > 0 ? this.x + 8 : this.x - MARKER.reachPx, y: this.y - 40, w: MARKER.reachPx - 8, h: 14 }, this.x);
      if (hit) embargo.mark(this);
      return;
    }
    if (this.mode === 'thrust') {
      if (this.clock > 0) return;
      this.mode = 'walk';
      this.clock = MARKER.restMs;
      return this.loop('marker/walk');
    }
    const seen = Math.abs(dx) < MARKER.seePx && Math.abs(player.y - this.y) < 90;
    if (seen) this.face(dx);
    if (seen && this.clock <= 0 && Math.abs(dx) < MARKER.reachPx && Math.abs(player.y - this.y) < 50) {
      this.mode = 'aim';
      this.clock = MARKER.aimMs;
      audio.sfx('warn', panned(this.game, this.x, this.y, 0.5));
      return this.loop('marker/aim');
    }
    // Guarda distancia: el palo sirve de lejos.
    const side = Math.abs(dx) > MARKER.keepPx ? 1 : Math.abs(dx) < MARKER.keepPx * 0.5 ? -0.8 : 0;
    this.body.setVelocityX(seen && side && this.canStep() ? this.facing * side * MARKER.speed : 0);
    if (this.body.velocity.x) this.loop('marker/walk');
    else this.anims.stop();
  }
}

// ------------------------------------------------------------ Cobrador

const TAKER = { hp: 16, speed: 128, flee: 142, seePx: 260, grabMs: 260, restMs: 900, cornerMs: 700 } as const;

/** Corre, mete un poder en la bolsa y se va con él. */
export class Taker extends Masked {
  protected readonly look = 'taker';
  private loot?: Ability | undefined;
  private clock = 400;
  private cornered = 0;
  private readonly icon: Phaser.GameObjects.Image;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'taker/run/0', { w: 26, h: 42, feet: 62 }, TAKER.hp);
    this.touchDamage = 0;
    this.icon = game.add.image(x, y, ATLAS, 'item/dash/0').setDepth(DEPTH.fx).setScale(0.7).setVisible(false);
    this.once('destroy', () => this.icon.destroy());
    this.loop('taker/run');
    this.follow();
  }

  override disarm(): boolean {
    this.loot = undefined;
    this.icon.setVisible(false);
    this.game.embargo.clear((mark) => mark.owner === this);
    return super.disarm();
  }

  protected act(dt: number): void {
    if (this.bare) return;
    const { player, embargo } = this.game;
    this.clock -= dt;
    const dx = player.x - this.x;
    if (this.loot) {
      this.icon.setPosition(this.x - this.facing * 10, this.y - 58 + Math.sin(this.game.time.now / 200) * 2);
      // Un golpe, el agua o el tiempo le hacen soltar lo que se llevó.
      if (!embargo.holds(this)) {
        this.loot = undefined;
        this.icon.setVisible(false);
        this.clock = TAKER.restMs;
        return this.loop('taker/run');
      }
      const stuck = !this.canStep() || this.body.blocked.left || this.body.blocked.right;
      this.cornered = stuck ? this.cornered + dt : 0;
      if (this.cornered > TAKER.cornerMs) this.face(-this.facing);
      else if (!stuck && Math.abs(dx) < 150) this.face(-dx);
      this.body.setVelocityX(stuck && this.cornered < TAKER.cornerMs ? 0 : this.facing * TAKER.flee);
      return;
    }
    if (Math.abs(dx) > TAKER.seePx || Math.abs(player.y - this.y) > 100) return void this.body.setVelocityX(0);
    this.face(dx);
    this.body.setVelocityX(this.clock <= 0 && this.canStep() ? this.facing * TAKER.speed : 0);
    if (this.clock > 0 || !overlaps(this.hitbox(), player.hitbox()) || !player.vulnerable) return;
    this.loot = embargo.mark(this, EMBARGO.theftMs);
    player.shield(500);
    this.clock = TAKER.grabMs;
    if (!this.loot) return void player.hurt(1, this.x);
    this.icon.setFrame(TOOLS.find(({ ability }) => ability === this.loot)?.frame ?? 'item/dash/0').setVisible(true);
    this.face(-dx);
    this.loop('taker/flee');
  }
}

// --------------------------------------------------------------- Ábaco

const ABACUS = { hp: 30, speed: 26, seePx: 280, aimMs: 720, everyMs: 340, restMs: 1700, shot: 178, rows: [9, 28, 47] } as const;
/** Qué filas dispara en cada ráfaga. Siempre queda una libre. */
const SUMS: readonly (readonly (readonly number[])[])[] = [[[0, 1], [1, 2], [0]], [[0], [1, 2], [0, 1]], [[1, 2], [0], [1, 2]]];

/** Cuenta en voz alta: las filas que se encienden son las que van a salir. */
export class Abacus extends Enemy {
  private mode: 'walk' | 'aim' | 'fire' = 'walk';
  private clock = 900;
  private sum = 0;
  private volley = 0;
  private readonly lights: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'abacus/walk/0', { w: 36, h: 52, feet: 66 }, ABACUS.hp);
    this.lights = game.add.graphics().setDepth(DEPTH.fx);
    this.once('destroy', () => this.lights.destroy());
    this.loop('abacus/walk');
  }

  private get rows(): readonly number[] {
    return SUMS[this.sum % SUMS.length]?.[this.volley] ?? [];
  }

  protected act(dt: number): void {
    const { player } = this.game;
    this.clock -= dt;
    this.lights.clear();
    const dx = player.x - this.x;
    if (this.mode === 'walk') {
      const seen = Math.abs(dx) < ABACUS.seePx && Math.abs(player.y - this.y) < 80;
      if (seen) this.face(dx);
      this.body.setVelocityX(seen && Math.abs(dx) > 120 && this.canStep() ? this.facing * ABACUS.speed : 0);
      if (!seen || this.clock > 0) return;
      this.mode = 'aim';
      this.volley = 0;
      this.clock = ABACUS.aimMs;
      return this.loop('abacus/aim');
    }
    this.body.setVelocityX(0);
    for (const row of this.rows) this.lights.fillStyle(0xffd86a, 0.85).fillRect(this.x + this.facing * 20 - 3, this.y - (ABACUS.rows[row] ?? 0) - 2, 6, 4);
    if (this.clock > 0) return;
    for (const row of this.rows) bead(this.game, this.x + this.facing * 26, this.y - (ABACUS.rows[row] ?? 0), this.facing * ABACUS.shot, 0);
    audio.sfx('bead', panned(this.game, this.x, this.y));
    this.volley++;
    this.clock = ABACUS.everyMs * 2;
    if (this.volley < (SUMS[this.sum % SUMS.length]?.length ?? 0)) return;
    this.mode = 'walk';
    this.sum++;
    this.clock = ABACUS.restMs;
    this.loop('abacus/walk');
  }

  /** De costado es puro marco: los golpes livianos resbalan. */
  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(hit.heavy || hit.charged ? hit : { ...hit, damage: hit.damage * 0.75 });
    if (this.active) this.body.setVelocityX(this.body.velocity.x * 0.3);
    return result;
  }
}

// ----------------------------------------------------------- Sellador

const STAMPER = { hp: 34, seePx: 240, crouchMs: 520, hop: 330, reach: 150, restMs: 900, slamPx: 34 } as const;

/** Una prensa que camina a saltos. Donde cae, aprueba. */
export class Stamper extends Enemy {
  private mode: 'idle' | 'crouch' | 'air' = 'idle';
  private clock = 600;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'stamper/idle/0', { w: 40, h: 42, feet: 58 }, STAMPER.hp);
    this.loop('stamper/idle');
  }

  protected act(dt: number): void {
    const { player, combat, fx } = this.game;
    this.clock -= dt;
    const dx = player.x - this.x;
    if (this.mode === 'air') {
      if (this.body.velocity.y > 0) this.loop('stamper/fall');
      if (!this.grounded || this.body.velocity.y < 0) return;
      this.mode = 'idle';
      this.clock = STAMPER.restMs;
      this.body.setVelocityX(0);
      this.loop('stamper/idle');
      audio.sfx('stamp', panned(this.game, this.x, this.y));
      fx.shake(3, 120);
      combat.hazards.strike({ x: this.x - STAMPER.slamPx, y: this.y - 12, w: STAMPER.slamPx * 2, h: 12 }, this.x);
      const ink = this.game.add.image(this.x, this.y + 1, ATLAS, 'fx/approved/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
      this.game.tweens.add({ targets: ink, alpha: 0, delay: 900, duration: 700, onComplete: () => ink.destroy() });
      return;
    }
    this.body.setVelocityX(0);
    if (this.clock > 0) return;
    if (this.mode === 'idle') {
      if (Math.abs(dx) > STAMPER.seePx || Math.abs(player.y - this.y) > 120) return;
      this.mode = 'crouch';
      this.clock = STAMPER.crouchMs;
      this.face(dx);
      return this.loop('stamper/crouch');
    }
    this.mode = 'air';
    this.loop('stamper/up');
    // No salta más lejos de lo que ve, ni a un pozo.
    const far = Math.max(-STAMPER.reach, Math.min(STAMPER.reach, dx));
    const safe = this.game.isFirmGround(this.x + far, this.y) ? far : 0;
    this.body.setVelocity(safe * 1.55, -STAMPER.hop);
  }
}

// ------------------------------------------------------------- Gorgojo

const WEEVIL = { hp: 9, dig: 62, seePx: 200, warnMs: 460, leap: 300, landMs: 900 } as const;

/** Nada en el grano. Se lo ve venir por el bulto; sale donde Rook está. */
export class Weevil extends Enemy {
  private mode: 'dig' | 'warn' | 'leap' | 'crawl' = 'dig';
  private clock = 0;
  private readonly bed?: readonly [x: number, y: number, w: number] | undefined;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'weevil/dig/0', { w: 22, h: 16, feet: 30 }, WEEVIL.hp);
    this.bed = game.room.def.mud?.find(([left, , w]) => x > left * TILE && x < (left + w) * TILE);
    this.loop(this.bed ? 'weevil/dig' : 'weevil/crawl');
    if (this.bed) this.body.setAllowGravity(false);
    else this.mode = 'crawl';
  }

  /** Bajo el grano nada lo alcanza. */
  override takeHit(hit: Hit): HitResult {
    return this.mode === 'dig' && !hit.blast ? 'ignored' : super.takeHit(hit);
  }

  override get graspable(): boolean {
    return this.mode !== 'dig';
  }

  protected act(dt: number): void {
    const { player, fx } = this.game;
    this.clock -= dt;
    const dx = player.x - this.x;
    if (this.mode === 'crawl') {
      if (Math.abs(dx) < WEEVIL.seePx) this.face(dx);
      return void this.body.setVelocityX(this.canStep() ? this.facing * 40 : 0);
    }
    const [left, top, width] = this.bed ?? [0, 0, 0];
    const surface = top * TILE + 6;
    if (this.mode === 'dig') {
      this.touchDamage = 0;
      this.setY(surface);
      const goal = Math.max(left * TILE + 14, Math.min((left + width) * TILE - 14, player.x));
      this.body.setVelocity(Math.abs(goal - this.x) > 5 ? Math.sign(goal - this.x) * WEEVIL.dig : 0, 0);
      if (Math.random() < 0.05) fx.puff(this.x, surface - 4, 0.4);
      if (Math.abs(dx) > 20 || Math.abs(player.y - surface) > 40 || this.clock > 0) return;
      this.mode = 'warn';
      this.clock = WEEVIL.warnMs;
      return audio.sfx('dig', panned(this.game, this.x, this.y));
    }
    if (this.mode === 'warn') {
      this.body.setVelocity(0, 0);
      this.setX(this.x + (Math.floor(this.clock / 40) % 2 ? 1 : -1));
      if (this.clock > 0) return;
      this.mode = 'leap';
      this.touchDamage = 1;
      this.body.setAllowGravity(true).setVelocity(0, -WEEVIL.leap);
      fx.puff(this.x, surface - 6, 1.1);
      return this.loop('weevil/leap');
    }
    if (this.body.velocity.y < 0 || this.y < surface) return;
    this.mode = 'dig';
    this.clock = WEEVIL.landMs;
    this.body.setAllowGravity(false);
    this.loop('weevil/dig');
  }
}

// ----------------------------------------------------------- Pajarita

const FOLDER = { hp: 8, seePx: 240, hover: 74, drift: 58, swoop: 250, warnMs: 380, restMs: 1700, leashX: 250, leashY: 118 } as const;

/** Un formulario doblado que aprendió a volar. El papel arde. Cuida su pedazo de sala: no persigue más allá. */
export class Folder extends Enemy {
  override readonly flammable = true;
  private mode: 'drift' | 'warn' | 'swoop' = 'drift';
  private clock = 500 + Math.random() * 700;
  private aim = { x: 0, y: 0 };
  private readonly home: { x: number; y: number };

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'folder/fly/0', { w: 24, h: 18, feet: 26 }, FOLDER.hp);
    this.body.setAllowGravity(false);
    this.home = { x, y };
    this.loop('folder/fly');
  }

  protected act(dt: number): void {
    const { player } = this.game;
    this.clock -= dt;
    const [dx, dy] = [player.x - this.x, player.y - 20 - this.y];
    if (this.mode === 'warn') {
      this.body.setVelocity(0, -20);
      if (this.clock > 0) return;
      const far = Math.hypot(dx, dy) || 1;
      this.aim = { x: (dx / far) * FOLDER.swoop, y: (dy / far) * FOLDER.swoop };
      this.mode = 'swoop';
      this.clock = 620;
      audio.sfx('paper', panned(this.game, this.x, this.y));
      return this.loop('folder/dive');
    }
    if (this.mode === 'swoop') {
      this.body.setVelocity(this.aim.x, this.aim.y);
      if (this.clock > 0 && !this.body.blocked.down && !this.body.blocked.left && !this.body.blocked.right) return;
      this.mode = 'drift';
      this.clock = FOLDER.restMs;
      return this.loop('folder/fly');
    }
    const { home } = this;
    const near = Math.abs(player.x - home.x) < FOLDER.leashX && Math.abs(player.y - 20 - home.y) < FOLDER.leashY;
    const seen = near && Math.abs(dx) < FOLDER.seePx;
    const back = home.x - this.x;
    this.face(seen ? dx : back);
    const goalY = seen ? player.y - FOLDER.hover - 20 : home.y;
    const sway = Math.sin(this.game.time.now / 420 + home.y) * 26;
    this.body.setVelocity(seen ? Math.sign(dx) * (Math.abs(dx) > 70 ? FOLDER.drift : -FOLDER.drift * 0.4) : Math.abs(back) > 8 ? Math.sign(back) * FOLDER.drift : 0, Math.max(-70, Math.min(70, (goalY + sway - this.y) * 1.6)));
    if (!seen || this.clock > 0) return;
    this.mode = 'warn';
    this.clock = FOLDER.warnMs;
    audio.sfx('paper', panned(this.game, this.x, this.y, 0.6));
  }
}
