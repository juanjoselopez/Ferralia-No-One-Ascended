/**
 * El ataque final de un jefe, solo en modo difícil: junta fuerza a la vista de todos, lo suelta y queda agotado.
 * Corre con su propio reloj. Si algo lo saca de ahí (otra fase, un aturdimiento), lo que faltaba no sale.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, VIEW_H, VIEW_W } from '../config/display';
import type { TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import type { Enemy } from './enemy';
import { hard } from './hard';

const TIMES = { first: 7000, again: 14000, gather: 1200, rest: 1700, ring: 220 } as const;

/** Con esta parte de la vida suelta el primero aunque no le haya llegado la hora: quien pega mucho también lo ve. */
const EARLY = 0.65;

/** Programa algo para `ms` después de soltarlo. */
export type Cue = (ms: number, run: () => void) => void;

export interface Finisher {
  name: TextKey;
  /** Poses: junta fuerza, ataca y se cansa. */
  poses: readonly [gather: string, cast: string, tired: string];
  /** Cuánto dura el ataque, sin contar el aviso ni el descanso. */
  ms: number;
  cast: (cue: Cue) => void;
  /** Empieza a juntar fuerza. */
  gather?: () => void;
  /** Se quedó sin aire: es el momento de pegarle. */
  spent?: () => void;
}

type Part = 'gather' | 'cast' | 'rest';

export class Ultimate {
  private wait: number = TIMES.first;
  private clock = 0;
  private used = false;
  private ring = 0;
  private part: Part = 'gather';
  private now?: { finisher: Finisher; then: () => void } | undefined;
  private cues: { at: number; run: () => void }[] = [];
  private shade?: Phaser.GameObjects.Rectangle | undefined;

  constructor(private readonly game: GameScene, private readonly boss: Enemy & { hp: number; readonly maxHp: number }) {}

  get busy(): boolean {
    return this.now !== undefined;
  }

  get ready(): boolean {
    return hard() && !this.busy && (this.wait <= 0 || (!this.used && this.boss.hp <= this.boss.maxHp * EARLY));
  }

  begin(finisher: Finisher, then: () => void): void {
    const { game, boss } = this;
    this.now = { finisher, then };
    this.used = true;
    this.wait = TIMES.again;
    this.clock = this.ring = 0;
    this.part = 'gather';
    this.shade = game.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x0c0418).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.prop - 1).setAlpha(0);
    game.tweens.add({ targets: this.shade, alpha: 0.5, duration: TIMES.gather });
    audio.sfx('roar');
    audio.sfx('warn');
    game.ui.cry(finisher.name);
    boss.loop(finisher.poses[0]);
    finisher.gather?.();
  }

  /** Lo interrumpieron, o terminó. */
  stop(): void {
    this.now = undefined;
    this.cues = [];
    const { shade, game } = this;
    this.shade = undefined;
    if (shade?.active) game.tweens.add({ targets: shade, alpha: 0, duration: 260, onComplete: () => shade.destroy() });
  }

  tick(dt: number): void {
    const { now } = this;
    if (!now) return void (this.wait -= dt);
    const { finisher, then } = now;
    this.clock += dt;
    if (this.part === 'gather') {
      this.ring -= dt;
      if (this.ring <= 0) this.pull();
      if (this.clock < TIMES.gather) return;
      this.enter('cast', finisher.poses[1]);
      audio.sfx('maker');
      this.game.fx.shake(5, 260);
      finisher.cast((ms, run) => this.cues.push({ at: ms, run }));
    }
    if (this.part === 'cast') {
      const due = this.cues.filter(({ at }) => at <= this.clock);
      this.cues = this.cues.filter(({ at }) => at > this.clock);
      for (const { run } of due) {
        run();
        // Lo que acaba de pasar pudo cortar el ataque.
        if (this.now !== now) return;
      }
      if (this.clock < finisher.ms) return;
      this.enter('rest', finisher.poses[2]);
      finisher.spent?.();
    }
    if (this.clock < TIMES.rest) return;
    this.stop();
    then();
  }

  private enter(part: Part, pose: string): void {
    this.part = part;
    this.clock = 0;
    this.boss.loop(pose);
  }

  /** Un aro que se cierra sobre quien junta fuerza. */
  private pull(): void {
    this.ring = TIMES.ring;
    const { x, y } = this.boss.middle;
    const ring = this.game.add.circle(x, y, 92).setStrokeStyle(3, 0xff6a4a).setDepth(DEPTH.fx);
    this.game.tweens.add({ targets: ring, scale: 0.15, alpha: { from: 0.2, to: 1 }, duration: 420, ease: 'Quad.in', onComplete: () => ring.destroy() });
  }
}
