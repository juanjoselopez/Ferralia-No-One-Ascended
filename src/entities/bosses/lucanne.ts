/**
 * Lucanne, química jefa. Tres fases: en el suelo mide a Rook, enroscada en la columna mezcla los tres líquidos,
 * y al final la Torre se llena desde abajo y la pelea sube con ella.
 */
import { audio } from '../../audio/engine';
import { TILE } from '../../config/display';
import type { Liquid } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { FoamStep } from '../../systems/mixture';
import { Tide } from '../../systems/tide';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';
import type { Finisher } from '../ultimate';

const HP = 226;
const CUTS = [0.66, 0.33] as const;
const SLIDE = { speed: 66, ms: 1050, nearPx: 104 } as const;
const SPIT = { warnMs: 540, everyMs: 150 } as const;
const SWEEP = { warnMs: 600, ms: 420, reachPx: 108, high: 26 } as const;
const LUNGE = { warnMs: 520, ms: 430, speed: 300 } as const;
/** Enroscada: a qué altura se queda, y cuánto dura abajo cuando se deja caer. */
const COIL = { up: 9.4 * TILE, climbMs: 900, downMs: 1500, dropEvery: 4 } as const;
/** Escamas: cuánto entra cerradas, y cuánto y por cuánto tiempo cuando el ácido las abre. */
const SCALES = { shut: 0.5, open: 1.7, ms: 6000 } as const;
/** Subida: en qué fila se detiene el líquido y a cuánto se adelanta ella. */
const RISE = { stopRow: 19, aheadPx: 92 } as const;
/** Escalones de la subida: cada cuántas filas y en qué columnas, en orden. */
const STEPS = { every: 4, columns: [14, 8, 15, 25, 32, 26] } as const;
/** Ataque final: tres brazos de veneno que giran alrededor de ella. */
const SPIRAL = { ms: 3600, everyMs: 120, arms: 3, turn: 0.23, speed: 145, highPx: 62 } as const;
const COLUMN = 20 * TILE;
const BREW: readonly (readonly Liquid[])[] = [['white', 'blue'], ['green'], ['blue', 'green'], ['white', 'green']];

export type Stage = 1 | 2 | 3;

export class Lucanne extends Boss {
  readonly title = 'boss.lucanne';
  readonly marks = CUTS;
  onCut?: (next: Stage) => void;
  stage: Stage = 1;
  private turn = 0;
  private open = 0;
  private readonly steps: FoamStep[] = [];
  private tide?: Tide;

  constructor(game: GameScene, x: number, private readonly floor: number) {
    super(game, x, floor, 'lucanne/idle/0', { w: 74, h: 74, feet: 106 }, HP);
    this.element = 'poison';
    this.once('destroy', () => {
      this.tide?.destroy();
      this.steps.forEach((step) => step.destroy());
    });
    this.loop('lucanne/idle');
  }

  /** Quien ya llegó a la subida empieza ahí. */
  skip(): void {
    this.hp = Math.round(this.maxHp * CUTS[1]);
    this.stage = 3;
  }

  begin(): void {
    if (this.stage === 3) return this.ascend();
    this.slide();
  }

  override tick(dt: number): void {
    this.open -= dt;
    if (this.stage === 3 && this.hp > 0) {
      this.tide?.tick(dt);
      this.steps.forEach((step) => step.tick(0));
    }
    super.tick(dt);
  }

  private wait(ms: number, animation: string, then: () => void): void {
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0) then();
    }, ms, animation);
  }

  // ---------------------------------------------------------- muestra

  protected override finisher(): Finisher {
    const { hazards } = this.game.combat;
    return { name: 'ult.lucanne', poses: ['lucanne/up', 'lucanne/spit', 'lucanne/idle'], ms: SPIRAL.ms + 300, cast: (cue) => {
      const way = this.facing;
      for (let i = 0; i * SPIRAL.everyMs < SPIRAL.ms; i++) cue(i * SPIRAL.everyMs, () => {
        if (i % 4 === 0) audio.sfx('bubble');
        for (let arm = 0; arm < SPIRAL.arms; arm++) {
          const angle = -Math.PI / 2 + way * i * SPIRAL.turn + (arm / SPIRAL.arms) * Math.PI * 2;
          hazards.spit(this.x, this.y - SPIRAL.highPx, Math.cos(angle) * SPIRAL.speed, Math.sin(angle) * SPIRAL.speed);
        }
      });
    } };
  }

  protected override poise(dt: number): void {
    if (this.stage > 1) this.hover(dt);
    else super.poise(dt);
  }

  private slide(): void {
    this.touchDamage = 1;
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      this.body.setVelocityX(Math.abs(dx) > SLIDE.nearPx ? this.facing * SLIDE.speed : 0);
      if (this.time > 0 || this.unleash(() => this.slide())) return;
      const turn = this.turn++ % 3;
      if (turn === 0) return this.spit(() => this.slide());
      if (turn === 1) return this.sweep();
      this.lunge();
    }, SLIDE.ms, 'lucanne/idle');
  }

  /** Tres bocanadas de veneno en arco. */
  private spit(then: () => void, count = 3): void {
    audio.sfx('warn');
    this.wait(SPIT.warnMs, 'lucanne/warn', () => {
      const { game } = this;
      for (let i = 0; i < count; i++) game.time.delayedCall(i * SPIT.everyMs, () => {
        if (!this.active || this.hp <= 0 || game.player.frozen) return;
        audio.sfx('bubble');
        game.combat.hazards.source = { element: 'poison', might: 1 };
        game.combat.hazards.glob(this.x + this.facing * 40, this.y - 84, game.player.x + (i - (count - 1) / 2) * 54, game.player.y - 6);
      });
      this.wait(count * SPIT.everyMs + 160, 'lucanne/spit', then);
    });
  }

  /** Coletazo bajo, hacia los dos lados. Se salta. */
  private sweep(): void {
    audio.sfx('warn');
    this.wait(SWEEP.warnMs, 'lucanne/up', () => {
      audio.sfx('slashHeavy');
      this.game.fx.shake(4, 160);
      for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 50, this.y, side);
      this.perform(() => {
        this.body.setVelocityX(0);
        this.game.combat.hazards.strike({ x: this.x - SWEEP.reachPx, y: this.y - SWEEP.high, w: SWEEP.reachPx * 2, h: SWEEP.high }, this.x);
        if (this.time <= 0) this.slide();
      }, SWEEP.ms, 'lucanne/sweep');
    });
  }

  private lunge(): void {
    audio.sfx('warn');
    this.wait(LUNGE.warnMs, 'lucanne/warn', () => {
      this.face(this.game.player.x - this.x);
      audio.sfx('dash');
      this.perform(() => {
        const edge = this.facing > 0 ? this.x > 36 * TILE : this.x < 4 * TILE;
        this.body.setVelocityX(edge ? 0 : this.facing * LUNGE.speed);
        if (this.time > 0 && !edge) return;
        this.wait(460, 'lucanne/idle', () => this.slide());
      }, LUNGE.ms, 'lucanne/spit');
    });
  }

  // ----------------------------------------------------------- mezcla

  private get perch(): number {
    return this.stage === 3 ? Math.max(15 * TILE, Math.min(this.floor - COIL.up, this.game.player.y - RISE.aheadPx)) : this.floor - COIL.up;
  }

  /** Va hacia su lugar en la columna, sin gravedad. */
  private hover(dt: number, speed = 150): void {
    this.body.setAllowGravity(false);
    const [dx, dy] = [COLUMN - this.x, this.perch - this.y];
    const far = Math.hypot(dx, dy);
    const step = Math.min(far, (speed * dt) / 1000);
    if (far > 0.5) this.setPosition(this.x + (dx / far) * step, this.y + (dy / far) * step);
    this.body.setVelocity(0, 0);
  }

  private coil(): void {
    this.touchDamage = 1;
    this.perform((dt) => {
      this.hover(dt, 230);
      this.face(this.game.player.x - this.x);
      if (this.time <= 0) this.brew();
    }, COIL.climbMs, 'lucanne/up');
  }

  private brew(): void {
    if (this.unleash(() => this.brew())) return;
    const turn = this.turn++;
    if (this.stage === 2 && turn % COIL.dropEvery === COIL.dropEvery - 1) return this.drop();
    if (this.stage === 3 && turn % 3 === 2) return this.rain();
    if (turn % 2) return this.fan();
    audio.sfx('warn');
    const order = [...(BREW[Math.floor(turn / 2) % BREW.length] ?? ['green'])];
    this.perform((dt) => {
      this.hover(dt);
      if (this.time <= 0) this.pour(order);
    }, SPIT.warnMs, 'lucanne/warn');
  }

  private pour(left: Liquid[]): void {
    const liquid = left.shift();
    if (!liquid) return this.linger();
    const { game } = this;
    const side = Math.sign(game.player.x - this.x) || 1;
    this.face(side);
    // El blanco y el azul caen al lado de la columna: ahí es donde hacen falta.
    const tx = liquid === 'green' ? game.player.x : COLUMN + side * (74 + Math.random() * 26);
    game.combat.hazards.flask(liquid, this.x + side * 34, this.y - 70, tx, game.player.y - 4, 0.78);
    audio.sfx('grip');
    this.perform((dt) => {
      this.hover(dt);
      if (this.time <= 0) this.pour(left);
    }, 360, 'lucanne/sweep');
  }

  /** Abanico de gotas en línea recta. */
  private fan(): void {
    audio.sfx('warn');
    this.perform((dt) => {
      this.hover(dt);
      this.face(this.game.player.x - this.x);
      if (this.time > 0) return;
      const { player, combat } = this.game;
      const [ox, oy] = [this.x + this.facing * 44, this.y - 84];
      const aim = Math.atan2(player.y - 20 - oy, player.x - ox);
      for (const turn of this.stage === 3 ? [-0.32, 0, 0.32] : [-0.45, -0.15, 0.15, 0.45]) combat.hazards.spit(ox, oy, Math.cos(aim + turn) * 170, Math.sin(aim + turn) * 170);
      audio.sfx('shoot');
      this.linger('lucanne/spit');
    }, SPIT.warnMs, 'lucanne/warn');
  }

  private linger(animation = 'lucanne/idle'): void {
    this.perform((dt) => {
      this.hover(dt);
      if (this.time <= 0) this.brew();
    }, this.stage === 3 ? 760 : 900, animation);
  }

  /** Se suelta encima de Rook y queda un rato en el suelo: es el momento de pegarle de cerca. */
  private drop(): void {
    const x = Math.max(5 * TILE, Math.min(35 * TILE, this.game.player.x));
    audio.sfx('warn');
    this.perform((dt) => {
      this.setX(this.x + Math.sign(x - this.x) * Math.min(Math.abs(x - this.x), (260 * dt) / 1000));
      this.body.setVelocity(0, 0);
      if (this.time > 0) return;
      this.body.setAllowGravity(true);
      this.perform(() => {
        this.body.setVelocityX(0);
        if (!this.grounded) return;
        audio.sfx('quake');
        this.game.fx.shake(7, 240);
        for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 46, this.y, side);
        this.wait(COIL.downMs, 'lucanne/idle', () => this.coil());
      }, Infinity, 'lucanne/spit');
    }, 720, 'lucanne/up');
  }

  /** Chorros que caen desde lo alto de la columna. */
  private rain(): void {
    audio.sfx('warn');
    this.perform((dt) => {
      this.hover(dt);
      if (this.time > 0) return;
      const { player, combat } = this.game;
      for (const i of [-1, 1]) combat.hazards.glob(this.x, this.y - 90, player.x + i * 40, player.y - 6);
      combat.hazards.glob(this.x, this.y - 90, player.x, player.y - 6);
      this.linger('lucanne/spit');
    }, SPIT.warnMs, 'lucanne/up');
  }

  // ----------------------------------------------------------- subida

  /** Se llena la Torre: aparecen los escalones y todo empieza a subir. */
  private ascend(): void {
    const { game, floor } = this;
    game.spills.clear();
    this.tide = new Tide(game, floor + 14, RISE.stopRow * TILE, false);
    this.touchDamage = 1;
    if (!this.steps.length) {
      const rows = Math.floor((floor / TILE - 5 - 15) / STEPS.every);
      for (let i = 0; i < rows; i++) this.steps.push(new FoamStep(game, (STEPS.columns[i % STEPS.columns.length] ?? 14) * TILE, floor - (5 + (i + 1) * STEPS.every) * TILE + 8, Infinity, 0.86));
    }
    audio.sfx('quake');
    game.fx.shake(6, 900);
    this.coil();
  }

  // ------------------------------------------------------------- daño

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    // Un golpe con ácido, o un frasco devuelto, le abre las escamas.
    if (this.game.spills.coated && this.open <= 0) {
      this.open = SCALES.ms;
      this.game.fx.puff(this.x, this.y - 60, 1.4);
      audio.sfx('dissolve');
    }
    const factor = this.stage === 1 ? 1 : this.open > 0 ? SCALES.open : this.grounded ? 1 : SCALES.shut;
    const result = super.takeHit({ ...hit, damage: Math.min(hit.damage, 11) * factor });
    this.setTint(this.open > 0 ? 0xd8ffb0 : 0xffffff);
    const next = this.stage === 1 ? CUTS[0] : this.stage === 2 ? CUTS[1] : 0;
    if (this.hp > 0 && this.vigor <= next) this.cut();
    return result;
  }

  private cut(): void {
    this.stage = this.stage === 1 ? 2 : 3;
    this.body.setVelocity(0, 0);
    this.perform(() => this.body.setVelocityX(0), Infinity, 'lucanne/warn');
    this.onCut?.(this.stage);
  }

  resume(): void {
    if (this.stage === 3) this.ascend();
    else this.coil();
  }
}
