/** La Geoda y Oído Nueve: cristales que cantan, compuertas que escuchan, bocinas y puertas de silencio. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { CHIME, HUSH, NOISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { ChoirDef, HushDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Light } from '../systems/gloom';
import { panned } from '../systems/hearing';
import type { Sound } from '../systems/noise';
import { addGate } from './devices';

export function buildCrystals(game: GameScene): void {
  const { chimes = [], choirs = [], horns = [], hushes = [] } = game.room.def;
  chimes.forEach(([x, y], i) => game.chimes.push(new Chime(game, x * TILE, y * TILE, i)));
  choirs.forEach((choir) => addChoir(game, choir));
  horns.forEach(([a, b]) => addHorns(game, a, b));
  hushes.forEach((hush) => addHush(game, hush));
  addSparkle(game);
}

/** Los racimos de la Geoda guardan un poco de luz: marcan el camino sin alumbrarlo. */
function addSparkle(game: GameScene): void {
  for (const { frame, x, y } of game.room.def.props ?? []) {
    if (frame.startsWith('prop/crystalbed')) game.gloom?.lights.push({ x: x * TILE, y: y * TILE - 12, r: 58, on: true, strength: 0.5 });
  }
}

// ---------------------------------------------------------- cristales

/** Melodía de una puerta: cada cuánto la repite, separación entre notas y cuánto brilla cada una. */
const SONG = { everyMs: 5200, gapMs: 460, showMs: 340, litMs: 1300, nearPx: 560 } as const;

/** Dormido, el cristal apenas se adivina; cantando, alumbra el tramo entero. */
const ASLEEP = { r: 40, on: true, strength: 0.42 };
const AWAKE = { r: CHIME.r, on: true, strength: 0.95 };

const NOTES = ['chime0', 'chime1', 'chime2', 'chime3', 'chime4'] as const;

/** El ruido lo enciende y él lo repite. Con Resonancia, el Foco también lo hace cantar. */
export class Chime {
  /** A quién avisar cuando canta. */
  readonly onRing: ((index: number) => void)[] = [];
  readonly y: number;
  /** Cuánto suena. En una melodía es menos: así se puede repetir la nota enseguida. */
  litMs: number = CHIME.litMs;
  private left = 0;
  private heat = 0;
  private shown = 0;
  private readonly light: Light;
  private readonly image: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;

  constructor(private readonly game: GameScene, readonly x: number, base: number, readonly index: number) {
    // Crece del suelo o cuelga del techo, según dónde haya roca.
    const hangs = !game.room.isSolid(x, base + 4) && !game.room.isPlatform(x, base + 4);
    this.y = base + (hangs ? 18 : -18);
    this.image = game.add.image(x, base + (hangs ? -1 : 1), ATLAS, 'prop/chime/0').setOrigin(0.5, 1).setScale(1, hangs ? -1 : 1).setDepth(DEPTH.prop + 5);
    this.glow = game.fx.glow(x, this.y, 0.9, true).setVisible(false);
    this.light = { x, y: this.y, ...ASLEEP };
    game.gloom?.lights.push(this.light);
    this.image.once('destroy', game.noise.add(this));
    listen(game, 'update', () => this.tick(game.game.loop.delta));
  }

  get singing(): boolean {
    return this.left > 0;
  }

  hear(): void {
    if (!this.singing) this.ring();
  }

  ring(): void {
    const { game } = this;
    this.left = this.litMs;
    this.heat = 0;
    Object.assign(this.light, AWAKE);
    this.image.setFrame('prop/chime/1');
    this.glow.setVisible(true);
    audio.sfx(NOTES[this.index % NOTES.length] ?? 'chime0', panned(game, this.x, this.y));
    this.onRing.forEach((react) => react(this.index));
    void game.wait(CHIME.delayMs).then(() => this.image.active && game.noise.emit({ x: this.x, y: this.y, power: CHIME.power, source: this }));
  }

  /** La puerta enseña su melodía: el cristal brilla y suena bajo, sin que nadie lo oiga. */
  show(): void {
    if (this.singing) return;
    this.shown = SONG.showMs;
    audio.sfx(NOTES[this.index % NOTES.length] ?? 'chime0', panned(this.game, this.x, this.y, 0.45));
  }

  private tick(dt: number): void {
    this.left -= dt;
    this.shown -= dt;
    if (this.glow.visible) {
      if (this.left > 0) {
        this.glow.setAlpha(0.32 + Math.sin(this.left / 70) * 0.1);
        return;
      }
      Object.assign(this.light, ASLEEP);
      this.image.setFrame('prop/chime/0');
      this.glow.setVisible(false);
    }
    const aimed = state.can('chime') && this.game.lamp.aims(this.x, this.y);
    // De paso apenas se calienta: para que cante hay que apuntarle a propósito.
    const steady = Math.abs(this.game.player.body.velocity.x) < CHIME.steadyPx;
    this.heat = aimed ? this.heat + dt * (steady ? 1 : CHIME.passing) : Math.max(0, this.heat - dt);
    this.image.setTint(this.heat > 0 && Math.floor(this.heat / 60) % 2 ? 0xd8f8ff : 0xffffff);
    this.image.setFrame(this.shown > 0 ? 'prop/chime/1' : 'prop/chime/0');
    this.game.lamp.warm(this.x, this.y, this.heat / CHIME.focusMs);
    if (this.heat > CHIME.focusMs) this.ring();
  }
}

// -------------------------------------------------------- compuertas

const DOT = { off: 0x5a4a86, on: 0x9cf0ff } as const;

/** Se abre cuando sus cristales cantan juntos o, si es `ordered`, uno tras otro. */
function addChoir(game: GameScene, { id, column, floor, notes, ordered = false }: ChoirDef): void {
  if (state.has(id)) return;
  const gate = addGate(game, column, floor);
  const [x, y] = [(column + 0.5) * TILE, (floor - 4) * TILE - 12];
  const g = game.add.graphics().setDepth(DEPTH.front + 3);
  const chimes = notes.map((note) => game.chimes[note]);
  let step = 0;
  let open = false;
  /** Tiempo hasta volver a enseñar la melodía. */
  let rest = 1400;
  let taught = notes.length;
  if (ordered) game.chimes.forEach((chime) => {
    chime.litMs = SONG.litMs;
    chime.onRing.push((index) => {
      if (open || !notes.includes(index)) return;
      rest = SONG.everyMs;
      taught = notes.length;
      if (index === notes[step]) step++;
      else step = index === notes[0] ? 1 : 0;
      if (step === 0) audio.sfx('lampOff');
    });
  });
  listen(game, 'update', () => {
    g.clear();
    if (open) return;
    if (ordered && !game.player.frozen && Math.abs(game.player.x - x) < SONG.nearPx) {
      rest -= game.game.loop.delta;
      if (rest < 0) {
        if (taught >= notes.length) taught = 0;
        chimes[taught++]?.show();
        rest = taught < notes.length ? SONG.gapMs : SONG.everyMs;
      }
    }
    const lit = notes.map((_, i) => (ordered ? i < step : Boolean(chimes[i]?.singing)));
    lit.forEach((on, i) => g.fillStyle(on ? DOT.on : DOT.off).fillCircle(x + (i - (notes.length - 1) / 2) * 13, y, 5).lineStyle(1.5, 0xe8e0ff).strokeCircle(x + (i - (notes.length - 1) / 2) * 13, y, 5));
    if (!lit.every(Boolean)) return;
    open = true;
    state.set(id);
    state.keep();
    gate.open();
    game.eco?.celebrate();
  });
}

// ---------------------------------------------------------- bocinas

const HORN = { delayMs: 260, restMs: 900, power: 190 } as const;

/** Lo que suena frente a una bocina sale por la otra. */
function addHorns(game: GameScene, a: readonly [number, number], b: readonly [number, number]): void {
  let rest = 0;
  const ends = [a, b].map(([x, y]) => ({ x: x * TILE, y: y * TILE - 26 }));
  const images = ends.map(({ x, y }) => game.add.image(x, y, ATLAS, 'prop/horn').setDepth(DEPTH.prop + 5).setFlipX(!game.room.isSolid(x - 20, y)));
  ends.forEach((end, i) => {
    const other = ends[1 - i];
    const forget = game.noise.add({ ...end, hear: ({ source }: Sound) => {
      if (rest > 0 || source === ends || !other) return;
      rest = HORN.restMs;
      void game.wait(HORN.delayMs).then(() => {
        const image = images[1 - i];
        if (!image?.active) return;
        audio.sfx('horn', panned(game, other.x, other.y));
        game.tweens.add({ targets: image, scale: { from: 1.25, to: 1 }, duration: 260, ease: 'Back.out' });
        game.noise.emit({ ...other, power: HORN.power, source: ends, harsh: true });
      });
    } });
    images[i]?.once('destroy', forget);
  });
  listen(game, 'update', () => (rest -= game.game.loop.delta));
}

// ------------------------------------------------- puertas de silencio

const BULBS = 4;

/** Escucha. Si nadie hace ruido y Rook se queda quieto delante, se abre. */
function addHush(game: GameScene, { id, column, floor, x }: HushDef): void {
  if (state.has(id)) return;
  const gate = addGate(game, column, floor);
  const [cx, cy] = [(column + 0.5) * TILE, (floor - 4) * TILE - 18];
  const face = game.add.image(cx, cy, ATLAS, 'prop/hush/0').setDepth(DEPTH.front + 2);
  const g = game.add.graphics().setDepth(DEPTH.front + 3);
  let still = 0;
  let open = false;
  let lit = 0;
  const forget = game.noise.add({ x: cx, y: cy, hear: () => {
    if (open || still < 200) return;
    still = 0;
    audio.sfx('lampOff', panned(game, cx, cy));
    face.setFrame('prop/hush/1');
    game.time.delayedCall(500, () => face.active && face.setFrame('prop/hush/0'));
  } });
  face.once('destroy', forget);
  listen(game, 'update', () => {
    g.clear();
    if (open) return;
    const { player, noise } = game;
    const near = Math.abs(player.x - x * TILE) < HUSH.nearPx && Math.abs(player.y - floor * TILE) < 60;
    const quiet = near && player.grounded && Math.abs(player.body.velocity.x) < 8 && noise.calm > 160;
    still = quiet ? still + game.game.loop.delta : Math.max(0, still - game.game.loop.delta * 2);
    const now = Math.min(BULBS, Math.floor((still / HUSH.ms) * BULBS));
    if (now > lit) audio.sfx('tick', panned(game, cx, cy));
    lit = now;
    for (let i = 0; i < BULBS; i++) g.fillStyle(i < lit ? 0xb8ffd0 : 0x2a3438).fillCircle(cx + (i - (BULBS - 1) / 2) * 9, cy + 20, 3);
    if (still < HUSH.ms) return;
    open = true;
    state.set(id);
    state.keep();
    gate.open();
  });
}

/** Un ruido que no hace Rook, para las escenas. */
export const thump = (game: GameScene, x: number, y: number): void => game.noise.emit({ x, y, power: NOISE.charged });
