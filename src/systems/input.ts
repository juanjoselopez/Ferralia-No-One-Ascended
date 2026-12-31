/**
 * Une teclado, control y botones táctiles en acciones.
 * Escucha al navegador directamente para no perder pulsaciones más cortas que un cuadro.
 */
export type Action = 'left' | 'right' | 'up' | 'down' | 'jump' | 'attack' | 'shoot' | 'dash' | 'spark' | 'interact' | 'map' | 'notes' | 'tools' | 'pause' | 'arm' | 'gun';

const KEYS: Record<string, Action[]> = {
  ArrowLeft: ['left'], KeyA: ['left'],
  ArrowRight: ['right'], KeyD: ['right'],
  ArrowUp: ['up'], KeyW: ['up'],
  ArrowDown: ['down'], KeyS: ['down'],
  Space: ['jump'], KeyZ: ['jump'],
  KeyX: ['attack'], KeyJ: ['attack'],
  KeyC: ['shoot'], KeyK: ['shoot'],
  ShiftLeft: ['dash'], ShiftRight: ['dash'], KeyL: ['dash'],
  KeyV: ['spark'], KeyF: ['spark'],
  Enter: ['interact'], KeyE: ['interact'],
  KeyQ: ['arm'], KeyR: ['gun'],
  KeyH: ['tools'], KeyM: ['map'], KeyI: ['notes'], Tab: ['notes'], Escape: ['pause'], KeyP: ['pause'],
};

const OPPOSITE: Partial<Record<Action, Action>> = { left: 'right', right: 'left', up: 'down', down: 'up' };

/** Índices del mapeo estándar de controles. */
const PAD: Record<number, Action> = {
  0: 'jump', 1: 'shoot', 2: 'attack', 3: 'interact', 4: 'spark', 5: 'dash', 6: 'arm', 7: 'gun', 10: 'tools', 8: 'map', 9: 'pause',
  12: 'up', 13: 'down', 14: 'left', 15: 'right',
};
const STICK_DEADZONE = 0.4;
/** Flecha sostenida: cuánto espera antes de repetir, y entre qué ritmos acelera. */
const REPEAT = { waitMs: 300, fromMs: 120, toMs: 42, quicker: 0.88 } as const;

export type Device = 'keyboard' | 'gamepad' | 'touch';

class Input {
  device: Device = 'keyboard';
  /** Mareo por esporas: izquierda y derecha se cambian. Solo lo usa Rook. */
  mirrored = false;
  private readonly held = new Set<string>();
  private readonly touched = new Set<Action>();
  private readonly queued = new Set<Action>();
  /** Tocadas de nuevo: cuentan como pulsación aunque se soltaran y volvieran entre dos cuadros. */
  private readonly renewed = new Set<Action>();
  private now = new Set<Action>();
  private before = new Set<Action>();
  private listening = false;
  /** Flechas sostenidas en un menú: cuándo toca el próximo paso. */
  private readonly runs = new Map<Action, { next: number; gap: number }>();

  start(): void {
    if (this.listening) return;
    this.listening = true;
    addEventListener('keydown', (event) => {
      const actions = KEYS[event.code];
      if (!actions) return;
      event.preventDefault();
      if (event.repeat) return;
      this.device = 'keyboard';
      this.held.add(event.code);
      actions.forEach((action) => this.queued.add(action));
    });
    addEventListener('keyup', (event) => this.held.delete(event.code));
    addEventListener('blur', () => {
      this.held.clear();
      this.touched.clear();
    });
  }

  /** Suelta todo, por ejemplo al abrir una ventana encima del juego. */
  release(): void {
    this.held.clear();
    this.touched.clear();
    this.queued.clear();
    this.renewed.clear();
  }

  /** Acciones activas en este cuadro. */
  active(): Action[] {
    return [...this.now].sort();
  }

  touch(action: Action, down: boolean): void {
    this.device = 'touch';
    if (down) {
      if (!this.touched.has(action)) this.renewed.add(action);
      this.touched.add(action);
      this.queued.add(action);
      // Al girar deprisa manda la última flecha: las dos a la vez se anularían.
      const other = OPPOSITE[action];
      if (other) this.queued.delete(other);
    } else {
      this.touched.delete(action);
    }
  }

  /** Se llama una vez por cuadro, antes de actualizar las escenas. */
  poll(): void {
    this.before = new Set([...this.now].filter((action) => !this.renewed.has(action)));
    this.renewed.clear();
    this.now = new Set([...this.touched, ...this.queued]);
    this.queued.clear();
    for (const code of this.held) KEYS[code]?.forEach((action) => this.now.add(action));
    this.readGamepad();
  }

  down(action: Action): boolean {
    return this.now.has(this.seen(action));
  }

  pressed(action: Action): boolean {
    const real = this.seen(action);
    return this.now.has(real) && !this.before.has(real);
  }

  /**
   * Para recorrer listas: responde al pulsar y, si se sostiene, sigue avanzando cada vez más rápido.
   * En las puntas conviene mirar `pressed`: solo una pulsación nueva da la vuelta.
   */
  nudged(action: Action): boolean {
    const now = performance.now();
    if (this.pressed(action)) {
      this.runs.set(action, { next: now + REPEAT.waitMs, gap: REPEAT.fromMs });
      return true;
    }
    const run = this.runs.get(action);
    if (!run) return false;
    if (!this.down(action)) return !this.runs.delete(action);
    if (now < run.next) return false;
    run.gap = Math.max(REPEAT.toMs, run.gap * REPEAT.quicker);
    run.next = now + run.gap;
    return true;
  }

  private seen(action: Action): Action {
    if (!this.mirrored) return action;
    return action === 'left' ? 'right' : action === 'right' ? 'left' : action;
  }

  private readGamepad(): void {
    const pad = navigator.getGamepads?.().find((candidate) => candidate?.connected);
    if (!pad) return;
    const size = this.now.size;
    pad.buttons.forEach((button, i) => {
      const action = PAD[i];
      if (action && button.pressed) this.now.add(action);
    });
    const [x = 0, y = 0] = pad.axes;
    if (x < -STICK_DEADZONE) this.now.add('left');
    if (x > STICK_DEADZONE) this.now.add('right');
    if (y < -STICK_DEADZONE) this.now.add('up');
    if (y > STICK_DEADZONE) this.now.add('down');
    if (this.now.size > size) this.device = 'gamepad';
  }
}

export const input = new Input();
