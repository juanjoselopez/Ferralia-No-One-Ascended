/** Lo que hace el Cauce: el barro, y las crecidas que suelta la represa después de tocar la sirena. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { FLOOD } from '../config/physics';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { RoomDef } from '../core/types';
import type { GameScene } from '../scenes/game';

const BROWN = { body: 0x7a5636, deep: 0x54381f, foam: 0xe8d0a0, crest: 0xb08a5a } as const;
/** El petróleo es negro con un brillo que cambia de color. */
const TAR = { body: 0x1a1622, deep: 0x0e0c14, foam: 0x7a6aa8, crest: 0x3a3450 } as const;

/** Trigo suelto: hunde igual, pero brilla. */
const WHEAT = { body: 0xd8ac58, deep: 0xa87a34, foam: 0xfff0b8, crest: 0xf0cc7c } as const;

/** Dibuja el barro por delante de los pies. */
export function drawMud(game: GameScene): void {
  const { mud = [], tar, grain } = game.room.def;
  if (!mud.length) return;
  const tone = grain ? WHEAT : tar ? TAR : BROWN;
  const g = game.add.graphics().setDepth(DEPTH.front - 2);
  listen(game, 'prerender', () => {
    const view = game.cameras.main.worldView;
    g.clear();
    for (const [x, y, w] of mud) {
      const [left, top, width] = [x * TILE, y * TILE, w * TILE];
      if (left > view.right || left + width < view.x) continue;
      g.fillStyle(tone.deep).fillRect(left, top + 5, width, 2 * TILE - 5).fillStyle(tone.body).fillRect(left, top + 5, width, 8);
      for (let i = 0; i < width; i += 16) {
        const pulse = Math.sin(game.time.now / 700 + i * 1.7);
        g.fillStyle(tone.crest).fillRect(left + i, top + 4 + Math.round(pulse), 16, 2);
        if (pulse > 0.93) g.fillStyle(tone.foam, 0.8).fillRect(left + i + 5, top + 2, 5, 3);
      }
    }
  });
}

/** Hasta aquí puede separarse el piso de los pies, en px, para que el lugar cuente como firme y no como una cubierta que se va. */
const FIRM_PX = 4;

export class Flood {
  private clock: number;
  private surface: number;
  /** Último lugar firme por encima de la crecida. */
  private readonly refuge = { x: 0, y: 0 };
  private readonly high: number;
  private sirens = 0;

  constructor(private readonly game: GameScene, private readonly def: NonNullable<RoomDef['flood']>) {
    this.high = def.high * TILE;
    this.clock = (def.offset ?? 0) * def.ms;
    this.surface = game.room.heightPx + 20;
    this.refuge = { x: game.player.x, y: game.player.y };
  }

  /** Mientras está detenido no corre el reloj; lo usa la primera sirena, que se explica sola. */
  held = false;

  /** Donde lo seco se mueve, como la cubierta de la Draga: a dónde vuelve quien cae al agua, allí donde esté en ese momento. */
  raft?: () => { x: number; y: number };

  /** Empieza la sirena en este instante. */
  call(): void {
    this.held = false;
    this.clock = this.calmMs;
  }

  /** Retoma un momento guardado por el modo desarrollador. */
  resume({ clock = this.clock, held = this.held }: { clock?: number; held?: boolean }): void {
    Object.assign(this, { clock, held });
  }

  private get warnMs(): number {
    return this.def.warnMs ?? FLOOD.warnMs;
  }

  private get calmMs(): number {
    return this.def.ms - this.warnMs - FLOOD.riseMs - FLOOD.stayMs - FLOOD.fallMs;
  }

  get warning(): boolean {
    const t = this.clock - this.calmMs;
    return t > 0 && t < this.warnMs;
  }

  /** Altura del agua, en px; el fondo de la sala si está seco. */
  private levelAt(): number {
    const dry = this.game.room.heightPx + 20;
    const t = this.clock - this.calmMs - this.warnMs;
    if (t < 0) return dry;
    if (t < FLOOD.riseMs) return dry + (this.high - dry) * (t / FLOOD.riseMs);
    if (t < FLOOD.riseMs + FLOOD.stayMs) return this.high;
    return this.high + (dry - this.high) * ((t - FLOOD.riseMs - FLOOD.stayMs) / FLOOD.fallMs);
  }

  get running(): boolean {
    return this.surface < this.game.room.heightPx;
  }

  tick(dt: number): void {
    const { player, room, fx } = this.game;
    if (this.def.until && state.has(this.def.until)) return;
    if (player.frozen || this.held) return;
    const before = this.running;
    this.clock = (this.clock + dt) % this.def.ms;
    this.surface = this.levelAt();
    if (this.warning) {
      const beat = Math.floor((this.clock - this.calmMs) / 2050);
      if (beat + 1 > this.sirens) {
        this.sirens = beat + 1;
        audio.sfx('siren');
      }
      if (Math.random() < 0.06) fx.shake(1.5, 200);
    } else this.sirens = 0;
    if (!before && this.running) {
      audio.sfx('boom');
      fx.shake(5, 900);
    }
    // Solo cuenta el piso de la sala: guardar el sitio donde estuvo algo que se mueve devolvía a Rook al aire, y otra vez al agua, sin fin.
    if (player.grounded && player.y <= this.high + 2 && room.supportBelow(player.x, player.y - 2) - player.y <= FIRM_PX) Object.assign(this.refuge, { x: player.x, y: player.y });
    if (!this.running || player.y - 6 < this.surface) return;
    player.hurt(1, player.x + 1, false, 'water');
    const dry = this.raft?.() ?? this.refuge;
    player.safe.x = dry.x;
    player.safe.y = dry.y;
    player.returnToSafety();
  }

  draw(g: Phaser.GameObjects.Graphics, time: number): void {
    const view = this.game.cameras.main.worldView;
    if (this.warning && Math.floor(time / 260) % 2) g.fillStyle(0xff4030, 0.1).fillRect(view.x, view.y, view.width, view.height);
    if (!this.running) return;
    const y = Math.round(this.surface);
    g.fillStyle(BROWN.body, 0.86).fillRect(view.x, y, view.width, Math.max(0, view.bottom - y));
    for (let i = -16; i < view.width + 16; i += 12) {
      const at = view.x + i - ((time * 0.35) % 12);
      const lift = Math.round(Math.sin(at / 23 + time / 90) * 3 + Math.sin(at / 11) * 2);
      g.fillStyle(BROWN.foam).fillRect(at, y + lift - 3, 12, 5);
      g.fillStyle(BROWN.crest).fillRect(at, y + lift + 2, 12, 5);
    }
    for (let k = 0; k < 9; k++) {
      const at = view.right - ((time * (0.5 + (k % 3) * 0.12) + k * 97) % (view.width + 60));
      g.fillStyle(BROWN.crest, 0.6).fillRect(at, y + 18 + k * 13, 34, 3);
    }
  }
}

/** Crea la crecida de la sala y la mantiene dibujada. */
export function addFlood(game: GameScene): Flood | undefined {
  const { flood } = game.room.def;
  if (!flood) return undefined;
  const surge = new Flood(game, flood);
  const g = game.add.graphics().setDepth(DEPTH.front + 2);
  listen(game, 'prerender', () => {
    g.clear();
    if (!flood.until || !state.has(flood.until)) surge.draw(g, game.time.now);
  });
  return surge;
}
