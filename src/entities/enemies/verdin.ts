/** Lo que vive en Verdín: Frascos que caminan, Mutantes de a dos, Fumigadores, Maleza, Asépticos y Reactivos. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { LIQUIDS } from '../../config/liquids';
import { type Liquid, overlaps } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { around } from '../../systems/hazards';
import { panned } from '../../systems/hearing';
import { Fume } from '../../systems/mixture';
import { Enemy, type Hit, type HitResult } from '../enemy';

// ------------------------------------------------------------- Frasco

const VIAL = { speed: 46, seePx: 170, nearPx: 84, warnMs: 380, hop: 165, up: -255, restMs: 900 } as const;

/** Un envase sin etiqueta. Lo que lleva se nota por el color y por el dibujo, y se derrama donde lo rompan. */
export class Vial extends Enemy {
  override readonly acidproof = true;
  private readonly liquid: Liquid;
  private mode: 'walk' | 'warn' | 'hop' = 'walk';
  private clock = 0;

  constructor(game: GameScene, x: number, y: number) {
    const liquid = LIQUIDS[Math.floor(x / TILE) % LIQUIDS.length] ?? 'green';
    super(game, x, y, `vial-${liquid}/run/0`, { w: 20, h: 32, feet: 42 }, 7);
    this.liquid = liquid;
    this.touchDamage = liquid === 'white' ? 0 : 1;
    this.loop(`vial-${liquid}/run`);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const dx = this.game.player.x - this.x;
    if (this.mode === 'warn') {
      this.body.setVelocityX(0);
      if (this.clock > 0) return;
      this.mode = 'hop';
      this.clock = VIAL.restMs;
      this.body.setVelocity(this.facing * VIAL.hop, VIAL.up);
      this.loop(`vial-${this.liquid}/hop`);
      audio.sfx('jump', panned(this.game, this.x, this.y, 0.5));
      return;
    }
    if (this.mode === 'hop') {
      if (!this.grounded || this.clock > VIAL.restMs - 160) return;
      this.mode = 'walk';
      this.loop(`vial-${this.liquid}/run`);
    }
    this.face(Math.abs(dx) < VIAL.seePx ? dx : this.facing);
    if (Math.abs(dx) < VIAL.nearPx && this.clock <= 0 && this.grounded) {
      this.mode = 'warn';
      this.clock = VIAL.warnMs;
      return this.loop(`vial-${this.liquid}/warn`);
    }
    if (!this.canStep() || this.body.blocked.left || this.body.blocked.right) this.face(-this.facing);
    this.body.setVelocityX(this.canStep() ? this.facing * VIAL.speed : 0);
  }

  protected override die(): void {
    if (!this.active) return;
    const { game, x, y, liquid } = this;
    audio.sfx('glint', panned(game, x, y));
    super.die();
    game.spills.pour(liquid, x, y - 4);
  }
}

// ------------------------------------------------------ Mutante doble

const TWIN = { speed: 96, nearPx: 46, warnMs: 360, lungeMs: 420, lunge: 240, restMs: 700, downMs: 4600, pullMs: 950, spacePx: 96 } as const;

/** Dos mitades que se turnan para atacar. Si cae una, la otra deja todo para levantarla. */
export class Twin extends Enemy {
  private mate?: Twin | undefined;
  private mode: 'chase' | 'warn' | 'lunge' | 'rest' | 'down' | 'pull' = 'chase';
  private clock = 0;
  private skin = 'twin';
  private readonly full: number;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'twin/idle/0', { w: 24, h: 40, feet: 52 }, 13);
    this.full = this.hp;
    // Se reconoce con la otra mitad: la más cercana que todavía esté sola.
    const mate = game.combat.enemies.filter((enemy): enemy is Twin => enemy instanceof Twin && enemy.active && !enemy.mate).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (mate && Math.abs(mate.x - x) < 12 * TILE) {
      this.mate = mate;
      mate.mate = this;
      this.skin = 'twin2';
      this.mode = 'rest';
      this.clock = TWIN.restMs;
    }
    this.loop(`${this.skin}/idle`);
  }

  get downed(): boolean {
    return this.mode === 'down';
  }

  private get partner(): Twin | undefined {
    return this.mate?.active ? this.mate : undefined;
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const { partner } = this;
    if (this.mode === 'down') {
      this.body.setVelocityX(0);
      if (this.clock <= 0 || !partner) this.finish();
      return;
    }
    if (partner?.downed && this.mode !== 'pull') return this.rescue(partner);
    if (this.mode === 'pull') return this.lift(partner);
    const dx = this.game.player.x - this.x;
    if (this.mode === 'warn' || this.mode === 'lunge') {
      if (this.mode === 'warn') this.body.setVelocityX(0);
      if (this.clock > 0) return;
      if (this.mode === 'lunge') return this.rest();
      this.mode = 'lunge';
      this.clock = TWIN.lungeMs;
      this.body.setVelocity(this.facing * TWIN.lunge, -90);
      return this.loop(`${this.skin}/lunge`);
    }
    this.face(dx);
    // Mientras una ataca, la otra espera su turno a un costado.
    const waiting = this.mode === 'rest' || partner?.mode === 'warn' || partner?.mode === 'lunge';
    if (this.mode === 'rest' && this.clock <= 0) this.mode = 'chase';
    const far = Math.abs(dx);
    const wish = waiting ? (far < TWIN.spacePx ? -this.facing : 0) : far > TWIN.nearPx - 8 ? this.facing : 0;
    const steps = wish && this.game.isFirmGround(this.x + wish * 18, this.y);
    this.body.setVelocityX(steps ? wish * TWIN.speed * (waiting ? 0.6 : 1) : 0);
    this.loop(steps ? `${this.skin}/run` : `${this.skin}/idle`);
    if (waiting || far > TWIN.nearPx || Math.abs(this.game.player.y - this.y) > 50) return;
    this.mode = 'warn';
    this.clock = TWIN.warnMs;
    this.loop(`${this.skin}/warn`);
    audio.sfx('warn');
  }

  private rest(): void {
    this.mode = 'rest';
    this.clock = TWIN.restMs;
    this.loop(`${this.skin}/idle`);
  }

  private rescue(partner: Twin): void {
    const dx = partner.x - this.x;
    this.face(dx);
    this.touchDamage = 0;
    if (Math.abs(dx) > 26) {
      this.body.setVelocityX(this.canStep() ? this.facing * TWIN.speed * 1.25 : 0);
      return this.loop(`${this.skin}/run`);
    }
    this.mode = 'pull';
    this.clock = TWIN.pullMs;
    this.body.setVelocityX(0);
    this.loop(`${this.skin}/pull`);
  }

  private lift(partner?: Twin): void {
    this.body.setVelocityX(0);
    if (partner?.downed && this.clock > 0) return;
    if (partner?.downed) partner.rise();
    this.touchDamage = 1;
    this.rest();
  }

  private rise(): void {
    this.hp = Math.ceil(this.full / 2);
    this.touchDamage = 1;
    this.game.fx.puff(this.x, this.y - 14, 1);
    audio.sfx('form', panned(this.game, this.x, this.y));
    this.rest();
  }

  override takeHit(hit: Hit): HitResult {
    if (this.mode === 'pull') this.rest();
    return super.takeHit(hit);
  }

  /** Cae, y espera. Solo se va si la otra también cayó. */
  protected override die(): void {
    if (!this.active) return;
    const { partner } = this;
    if (!partner || this.mode === 'down') return this.finish();
    if (partner.downed) {
      partner.finish();
      return this.finish();
    }
    this.mode = 'down';
    this.clock = TWIN.downMs;
    this.touchDamage = 0;
    this.stunned = 0;
    this.burning.stop();
    this.venom.stop();
    this.hp = 5;
    this.loop(`${this.skin}/down`);
    this.game.fx.puff(this.x, this.y - 10, 0.9);
    audio.sfx('dissolve', panned(this.game, this.x, this.y));
  }

  private finish(): void {
    if (this.mate) this.mate.mate = undefined;
    this.mate = undefined;
    super.die();
  }
}

// --------------------------------------------------------- Fumigador

const SPRAYER = { speed: 34, seePx: 230, keepPx: 96, warnMs: 560, sprayMs: 760, restMs: 1500 } as const;

/** Suelta una nube baja que avanza delante de él. A los suyos no les hace nada. */
export class Sprayer extends Enemy {
  override readonly acidproof = true;
  private mode: 'walk' | 'warn' | 'spray' = 'walk';
  private clock: number = SPRAYER.restMs / 2;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'sprayer/idle/0', { w: 26, h: 48, feet: 60 }, 17);
    this.loop('sprayer/idle');
  }

  protected act(dt: number): void {
    this.clock -= dt;
    const dx = this.game.player.x - this.x;
    if (this.mode === 'walk') {
      this.face(dx);
      const far = Math.abs(dx);
      const wish = far > SPRAYER.seePx ? 0 : far > SPRAYER.keepPx ? this.facing : far < SPRAYER.keepPx * 0.6 ? -this.facing : 0;
      const steps = wish !== 0 && this.game.isFirmGround(this.x + wish * 20, this.y);
      this.body.setVelocityX(steps ? wish * SPRAYER.speed : 0);
      this.loop(steps ? 'sprayer/run' : 'sprayer/idle');
      if (this.clock > 0 || far > SPRAYER.seePx || Math.abs(this.game.player.y - this.y) > 90) return;
      this.mode = 'warn';
      this.clock = SPRAYER.warnMs;
      this.body.setVelocityX(0);
      audio.sfx('warn');
      return this.loop('sprayer/warn');
    }
    this.body.setVelocityX(0);
    if (this.clock > 0) return;
    if (this.mode === 'warn') {
      this.mode = 'spray';
      this.clock = SPRAYER.sprayMs;
      this.loop('sprayer/spray');
      audio.sfx('gust', panned(this.game, this.x, this.y));
      return this.game.spills.grow(new Fume(this.game, this.x + this.facing * 40, this.y, this.facing * 1.5, undefined, true));
    }
    this.mode = 'walk';
    this.clock = SPRAYER.restMs;
  }

  /** El tanque de la espalda no aguanta: de atrás duele el doble, y se derrama. */
  override takeHit(hit: Hit): HitResult {
    const behind = (hit.x - this.x) * this.facing < 0;
    if (behind && hit.heavy) this.game.spills.pour('green', this.x - this.facing * 20, this.y - 4);
    return super.takeHit(behind ? { ...hit, damage: hit.damage * 2 } : hit);
  }
}

// ------------------------------------------------------------- Maleza

const VINE = { reachPx: 34, warnMs: 330, grabMs: 760, restMs: 1500, snareMs: 760, burn: 3 } as const;

/** Parece una flor cerrada hasta que alguien pasa cerca. El fuego la seca de una vez. */
export class Vine extends Enemy {
  override readonly flammable = true;
  override readonly conductive = false;
  override readonly acidproof = true;
  private mode: 'idle' | 'warn' | 'grab' = 'idle';
  private clock = 0;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'vine/idle/0', { w: 20, h: 40, feet: 58 }, 11);
    this.body.setImmovable(true);
    this.touchDamage = 0;
    this.loop('vine/idle');
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.body.setVelocityX(0);
    const { player } = this.game;
    const close = Math.abs(player.x - this.x) < VINE.reachPx && player.y - this.y < 12 && this.y - player.y < 56;
    if (this.mode === 'idle') {
      if (this.clock > 0 || !close) return;
      this.mode = 'warn';
      this.clock = VINE.warnMs;
      audio.sfx('creak', panned(this.game, this.x, this.y));
      return this.loop('vine/warn');
    }
    if (this.clock > 0) return;
    if (this.mode === 'warn') {
      this.mode = 'grab';
      this.clock = VINE.grabMs;
      this.loop('vine/grab');
      if (close && this.game.combat.hazards.strike(around(this.x, this.y - 26, VINE.reachPx), this.x)) player.snare = VINE.snareMs;
      return;
    }
    this.mode = 'idle';
    this.clock = VINE.restMs;
    this.loop('vine/idle');
  }

  override takeHit(hit: Hit): HitResult {
    return super.takeHit(hit.fire ? { ...hit, damage: hit.damage * VINE.burn } : hit);
  }

  /** Tiene raíces: ni el Viento ni el Garfio la mueven. */
  override blow(): void {
    this.flash(90);
  }

  override drag(): void {
    this.flash(90);
  }
}

// ---------------------------------------------------------- Aséptico

const ASEPTIC = { sway: 10, seePx: 250, warnMs: 620, beamMs: 300, restMs: 1500, drift: 40, grudgeMs: 6000, foeDamage: 7 } as const;

/** Limpiador Hacedor. Solo ve suciedad: quien no lleva ácido encima, para él no está. Su rayo duele y limpia. */
export class Aseptic extends Enemy {
  override readonly acidproof = true;
  private mode: 'drift' | 'warn' | 'beam' = 'drift';
  private clock = 0;
  /** Lo golpearon: por un rato, Rook cuenta como sucio. */
  private grudge = 0;
  private aim = { x: 0, y: 0 };
  private prey?: Enemy | undefined;
  private readonly home: { x: number; y: number };
  private readonly ray: Phaser.GameObjects.Graphics;

  constructor(game: GameScene, x: number, y: number) {
    super(game, x, y, 'aseptic/idle/0', { w: 28, h: 26, feet: 36 }, 13);
    this.body.setAllowGravity(false);
    this.touchDamage = 0;
    this.home = { x, y };
    this.ray = game.add.graphics().setDepth(DEPTH.fx);
    this.once('destroy', () => this.ray.destroy());
    this.loop('aseptic/idle');
  }

  /** Rook, si está sucio; si no, lo más mugriento que haya cerca. */
  private quarry(): { x: number; y: number } | undefined {
    const { player, ailments, combat } = this.game;
    const near = (x: number, y: number) => Math.hypot(x - this.x, y - this.y) < ASEPTIC.seePx;
    this.prey = undefined;
    if ((ailments.tainted || this.grudge > 0) && near(player.x, player.y - 20)) return { x: player.x, y: player.y - 20 };
    this.prey = combat.enemies.find((enemy) => enemy.active && (enemy.venom.on || enemy.kind === 'vial' || enemy.kind === 'vine') && near(enemy.x, enemy.y));
    return this.prey?.middle;
  }

  protected act(dt: number): void {
    this.clock -= dt;
    this.grudge -= dt;
    const { time } = this.game;
    if (this.mode === 'drift') {
      const target = this.clock <= 0 ? this.quarry() : undefined;
      const [gx, gy] = [this.home.x + Math.sin(time.now / 2600 + this.home.x) * ASEPTIC.drift, this.home.y + Math.sin(time.now / 700) * ASEPTIC.sway];
      this.body.setVelocity((gx - this.x) * 1.3, (gy - this.y) * 2);
      this.face(this.body.velocity.x);
      if (!target) return;
      this.mode = 'warn';
      this.clock = ASEPTIC.warnMs;
      this.face(target.x - this.x);
      this.loop('aseptic/warn');
      audio.sfx('ping', panned(this.game, this.x, this.y));
      return;
    }
    this.body.setVelocity(0, 0);
    const [ox, oy] = [this.x + this.facing * 8, this.y - 15];
    if (this.mode === 'warn') {
      const now = this.prey?.active ? this.prey.middle : this.prey ? this.aim : { x: this.game.player.x, y: this.game.player.y - 20 };
      // Al final deja de seguir: ahí se esquiva.
      if (this.clock > ASEPTIC.warnMs * 0.35) this.aim = { ...now };
      this.ray.clear().lineStyle(1, 0xf0b84a, 0.7).lineBetween(ox, oy, this.aim.x, this.aim.y);
      if (this.clock > 0) return;
      this.mode = 'beam';
      this.clock = ASEPTIC.beamMs;
      this.loop('aseptic/beam');
      audio.sfx('flare', panned(this.game, this.x, this.y));
      return this.fire(ox, oy);
    }
    this.ray.setAlpha(Math.max(0, this.clock / ASEPTIC.beamMs));
    if (this.clock > 0) return;
    this.ray.clear().setAlpha(1);
    this.mode = 'drift';
    this.clock = ASEPTIC.restMs;
    this.loop('aseptic/idle');
  }

  /** El rayo sigue de largo hasta una pared. Lo que toca, lo limpia. */
  private fire(ox: number, oy: number): void {
    const { room, combat, ailments, fx, player } = this.game;
    const far = Math.max(1, Math.hypot(this.aim.x - ox, this.aim.y - oy));
    const [ux, uy] = [(this.aim.x - ox) / far, (this.aim.y - oy) / far];
    let [x, y] = [ox, oy];
    let struck = false;
    for (let d = 0; d < 420 && !room.isSolid(x, y); d += 9) {
      [x, y] = [ox + ux * d, oy + uy * d];
      const box = around(x, y, 6);
      if (!struck && overlaps(box, player.hitbox())) {
        struck = combat.hazards.strike(box, this.x);
        if (struck) ailments.heal();
        // Con la Guardia, el rayo vuelve entero.
        if (player.parried === this.game.time.now) return combat.shots.reflect(x, y, -ux * 300, -uy * 300), void this.draw(ox, oy, x, y);
      }
      for (const enemy of [...combat.enemies]) if (enemy === this.prey && enemy.active && overlaps(box, enemy.hitbox())) {
        this.prey = undefined;
        enemy.takeHit({ damage: ASEPTIC.foeDamage, x: this.x, y: this.y, kind: 'melee' });
      }
    }
    fx.spark(x, y);
    this.draw(ox, oy, x, y);
  }

  private draw(ox: number, oy: number, x: number, y: number): void {
    this.ray.clear().setAlpha(1).lineStyle(7, 0x9af0e4, 0.6).lineBetween(ox, oy, x, y).lineStyle(3, 0xffffff, 1).lineBetween(ox, oy, x, y);
  }

  override takeHit(hit: Hit): HitResult {
    this.grudge = ASEPTIC.grudgeMs;
    return super.takeHit(hit);
  }
}

// ---------------------------------------------------------- Reactivo

const REAGENT = { hopMs: 1150, hop: 96, up: -210, phaseMs: 2100, blinkMs: 420 } as const;

/** Late entre dos estados. Rayado, solo cede a golpes; con círculos, solo a disparos. Lo equivocado lo divide. */
export class Reagent extends Enemy {
  override readonly acidproof = true;
  private clock: number = REAGENT.hopMs;
  private phase: number;
  private readonly skin: string;

  constructor(game: GameScene, x: number, y: number, private readonly small = false) {
    super(game, x, y, small ? 'reagent-s/gold/0' : 'reagent/gold/0', small ? { w: 20, h: 16, feet: 27 } : { w: 30, h: 24, feet: 37 }, small ? 5 : 15);
    this.skin = small ? 'reagent-s' : 'reagent';
    this.phase = (Math.floor(x / TILE) % 2) * (REAGENT.phaseMs + REAGENT.blinkMs);
  }

  /** `calm` es el parpadeo entre un estado y otro. */
  private get state3(): 'gold' | 'sky' | 'calm' {
    const turn = REAGENT.phaseMs + REAGENT.blinkMs;
    const now = this.phase % (turn * 2);
    if (now % turn > REAGENT.phaseMs) return 'calm';
    return now < turn ? 'gold' : 'sky';
  }

  override tick(dt: number): void {
    this.phase += dt;
    if (this.active) this.loop(`${this.skin}/${this.state3}`);
    super.tick(dt);
  }

  protected act(dt: number): void {
    this.clock -= dt;
    if (!this.grounded) return;
    this.body.setVelocityX(0);
    if (this.clock > 0) return;
    this.clock = REAGENT.hopMs * (this.small ? 0.75 : 1);
    this.face(this.game.player.x - this.x);
    if (!this.canStep() && !this.small) this.face(-this.facing);
    this.body.setVelocity(this.facing * REAGENT.hop, REAGENT.up);
  }

  override takeHit(hit: Hit): HitResult {
    const now = this.state3;
    const right = now === 'calm' || hit.blast || (now === 'gold' ? hit.kind !== 'shot' : hit.kind === 'shot');
    if (right) return super.takeHit(hit);
    audio.sfx('bubble', panned(this.game, this.x, this.y));
    if (!this.small) this.split();
    return 'blocked';
  }

  private split(): void {
    const { game, x, y } = this;
    game.fx.puff(x, y - 12, 1.4);
    for (const side of [-1, 1] as const) {
      const half = game.adopt(new Reagent(game, x + side * 10, y - 6, true));
      half.element = this.element;
      half.body.setVelocity(side * 120, -200);
    }
    game.combat.retire(this);
    this.destroy();
  }
}
