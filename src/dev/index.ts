/**
 * Modo desarrollador: F2 deja una nota con la situación exacta y F4 abre la lista.
 * Mientras se juega guarda los últimos segundos, para poder ver también cómo se llegó.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { state } from '../core/state';
import { type Action, input } from '../systems/input';
import { DEV_EVENT } from './event';
import { type Note, notes, print, type Step } from './notes';
import { ask, close, isOpen, mark, type PanelActions, showList } from './panel';
import { capture, playing, restore, type Snapshot } from './snapshot';

const NOTE_KEY = 'F2';
const LIST_KEY = 'F4';
const HISTORY = { everyMs: 1000, ms: 9000, rewindMs: 6000 } as const;
const MAX_ERRORS = 12;

class DevMode {
  private readonly shots: { at: number; shot: Snapshot }[] = [];
  private steps: { at: number; x: number; y: number; held: Action[] }[] = [];
  private readonly errors: string[] = [];
  private clock = 0;
  private wait = 0;
  private immortal = false;
  private busy = false;
  /** Botones grabados que se vuelven a pulsar solos. */
  private tape?: { steps: Step[]; start: number; index: number; held: Action[] };

  constructor(private readonly game: Phaser.Game) {
    addEventListener('keydown', (event) => this.onKey(event), { capture: true });
    addEventListener(DEV_EVENT, () => this.list());
    addEventListener('error', ({ message, filename, lineno }) => this.fail(`${message} (${filename.split('/').pop()}:${lineno})`));
    addEventListener('unhandledrejection', ({ reason }) => this.fail(String(reason)));
    game.events.on('poststep', () => this.record());
    if (notes.list.length) mark(false);
    Object.assign(window, { notas: {
      lista: () => notes.list, ver: (id: number) => this.find(id, print), repetir: (id: number, antes = false) => this.find(id, (note) => void this.replay(note, antes)),
      informe: () => notes.report(false), borrar: () => notes.clear(), salir: () => this.leave(), cargar: (note: Note, antes = false) => this.replay(note, antes),
    } });
  }

  private find(id: number, run: (note: Note) => void): void {
    const note = notes.list.find((item) => item.id === id);
    if (note) run(note);
  }

  private fail(message: string): void {
    this.errors.push(`${new Date().toISOString().slice(11, 19)} ${message}`);
    if (this.errors.length > MAX_ERRORS) this.errors.shift();
  }

  private onKey(event: KeyboardEvent): void {
    if (event.key !== NOTE_KEY && event.key !== LIST_KEY) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (event.repeat || isOpen() || this.busy) return;
    if (event.key === NOTE_KEY) void this.write();
    else this.list();
  }

  /** Guarda el camino reciente. Al cambiar de sala sigue contando: a veces la falla nace en la anterior. */
  private record(): void {
    if (!playing(this.game) || !this.game.scene.isActive('game')) return;
    const { player } = this.game.scene.getScene('game') as unknown as { player: { x: number; y: number } };
    this.clock += this.game.loop.delta;
    this.play();
    if (this.immortal && state.data.hp > 0) state.data.hp = state.data.maxHp;
    const held = input.active();
    const last = this.steps.at(-1);
    if (!last || last.held.join() !== held.join()) this.steps.push({ at: this.clock, x: Math.round(player.x), y: Math.round(player.y), held });
    this.steps = this.steps.filter(({ at }, i) => at > this.clock - HISTORY.ms || i === this.steps.length - 1);
    this.wait -= this.game.loop.delta;
    if (this.wait > 0) return;
    this.wait = HISTORY.everyMs;
    this.shots.push({ at: this.clock, shot: capture(this.game) });
    while ((this.shots[0]?.at ?? Infinity) < this.clock - HISTORY.ms) this.shots.shift();
  }

  private play(): void {
    const { tape } = this;
    if (!tape) return;
    const past = this.clock - tape.start;
    const total = tape.steps[0]?.[0] ?? 0;
    while (tape.index < tape.steps.length && total - (tape.steps[tape.index]?.[0] ?? 0) <= past) {
      const held = tape.steps[tape.index++]?.[3] ?? [];
      tape.held.filter((action) => !held.includes(action)).forEach((action) => input.touch(action, false));
      held.filter((action) => !tape.held.includes(action)).forEach((action) => input.touch(action, true));
      tape.held = held;
    }
    if (tape.index < tape.steps.length || past < total) return;
    tape.held.forEach((action) => input.touch(action, false));
    this.tape = undefined;
  }

  private freeze(): void {
    this.game.loop.sleep();
    input.release();
    audio.hush(true);
  }

  private thaw(): void {
    audio.hush(false);
    this.game.loop.wake(true);
  }

  private async write(): Promise<void> {
    if (!playing(this.game)) return this.list();
    this.busy = true;
    // La situación se toma ya; la imagen, en el próximo cuadro.
    const now = capture(this.game);
    const { clock } = this;
    const start = [...this.shots].reverse().find(({ at }) => at <= clock - HISTORY.rewindMs) ?? this.shots[0];
    const steps = this.steps.map(({ at, x, y, held }): Step => [Math.round(clock - at), x, y, held]);
    const errors = [...this.errors];
    const image = await this.picture();
    this.freeze();
    const text = await ask(image);
    this.busy = false;
    this.thaw();
    if (text === null) return;
    notes.add({
      at: new Date().toISOString(), build: __BUILD__, text, now, steps, errors,
      ...(start && { before: { ago: Math.round(clock - start.at), shot: start.shot } }),
      view: { w: innerWidth, h: innerHeight, agent: navigator.userAgent }, ...(image && { image }),
    });
    mark(state.sandbox);
  }

  private picture(): Promise<string | undefined> {
    return new Promise((resolve) => {
      const { renderer } = this.game;
      if (!('snapshot' in renderer)) return resolve(undefined);
      renderer.snapshot((image) => {
        const canvas = document.createElement('canvas');
        [canvas.width, canvas.height] = [this.game.canvas.width, this.game.canvas.height];
        if (image instanceof HTMLImageElement) canvas.getContext('2d')?.drawImage(image, 0, 0);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      });
    });
  }

  private list(): void {
    this.freeze();
    const actions: PanelActions = {
      write: () => {
        close();
        this.thaw();
        void this.write();
      },
      replay: (note, before) => {
        close();
        this.thaw();
        void this.replay(note, before);
      },
      leave: () => {
        close();
        this.thaw();
        this.leave();
      },
      immortal: () => this.immortal,
      toggleImmortal: () => (this.immortal = !this.immortal),
      replaying: () => state.sandbox,
      closed: () => this.thaw(),
    };
    showList(actions);
  }

  async replay(note: Note, before: boolean): Promise<void> {
    const from = before ? note.before : undefined;
    this.tape = undefined;
    this.shots.length = 0;
    this.steps = [];
    await restore(this.game, from?.shot ?? note.now);
    mark(true);
    if (!from) return;
    // Lo que ya estaba pulsado al empezar también cuenta.
    const first = note.steps.filter(([ago]) => ago >= from.ago).at(-1);
    const rest = note.steps.filter(([ago]) => ago < from.ago);
    this.tape = { steps: [[from.ago, 0, 0, first?.[3] ?? []], ...rest], start: this.clock, index: 0, held: [] };
  }

  /** Vuelve a la partida guardada, tal como estaba. */
  private leave(): void {
    state.sandbox = false;
    this.tape = undefined;
    state.load();
    for (const key of ['game', 'ui']) this.game.scene.stop(key);
    this.game.scene.start('title');
    mark(false);
  }
}

export function mountDevMode(game: Phaser.Game): void {
  new DevMode(game);
}
