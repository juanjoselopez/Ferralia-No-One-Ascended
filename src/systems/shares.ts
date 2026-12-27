/**
 * El Reparto. Cada ala de la casa tiene una cantidad fija de cargas, y todas están ocupadas en algo.
 * No se consiguen más: se sacan de un lugar y se ponen en otro. Rook lleva una por vez.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH, TILE, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { type LatchDef, overlaps, type SocketDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { addShutter, type Shutter } from '../story/devices';
import { type Plank, platformStrip } from '../story/fixtures';
import type { Light } from './gloom';

/** Hasta dónde alcanza la mano, y cuánto alumbra lo que lleva. En px. */
const REACH_PX = 28;
const GLOW = { hand: 132, socket: 96 } as const;
/** El cable que va de cada toma a lo que mueve. */
const WIRE = { deep: 5, dark: 0x5e5876, stepPx: 26 } as const;
const LIFT = { halfPx: 24, rise: 250 } as const;
const JET = { halfPx: 11 } as const;
const LIT = 0xffe08a;

/** Una toma puesta en la sala. */
export class Socket {
  readonly x: number;
  readonly y: number;
  on: boolean;
  private readonly art: Phaser.GameObjects.Image;
  private readonly halo: Phaser.GameObjects.Image;
  private readonly gates: Shutter[];
  private readonly steps: Plank[];
  private readonly light: Light;
  private readonly wires: [number, number][][];
  /** Ya no se le puede sacar: esta carga tiene dueño. */
  sealed = false;
  /** Alguien más quiere saber cuándo cambia. */
  onChange?: (on: boolean) => void;

  /** `clear`: llega por el lado de la salida. Lo que cerraba el paso ya se resolvió, y no se resuelve dos veces. */
  constructor(private readonly game: GameScene, readonly def: SocketDef, private readonly clear = false) {
    this.x = def.x * TILE;
    this.y = def.y * TILE;
    this.on = def.on === true;
    this.art = game.add.image(this.x, this.y + 1, ATLAS, this.frame).setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
    this.halo = game.fx.glow(this.x, this.y - 34, 0.9);
    this.light = { x: this.x, y: this.y - 34, r: GLOW.socket, on: this.on };
    game.gloom?.lights.push(this.light);
    this.gates = (def.gates ?? []).map(([column, floor]) => addShutter(game, column, floor));
    this.steps = (def.steps ?? []).flatMap((strip) => platformStrip(game, 'prop/pulsestep/1', strip));
    this.wires = this.route();
    this.apply(true);
  }

  /** Por el suelo hasta debajo de lo que mueve, y de ahí hasta ello. */
  private route(): [number, number][][] {
    const { gates = [], lift, jet, steps = [] } = this.def;
    const goals: [number, number][] = [
      ...gates.map(([column, floor]): [number, number] => [(column + 0.5) * TILE, floor * TILE]),
      ...(lift ? [[lift[0] * TILE, lift[1] * TILE] as [number, number]] : []), ...(jet ? [[jet[0] * TILE, jet[2] * TILE] as [number, number]] : []),
      ...steps.map(([x, y, w]): [number, number] => [(x + w / 2) * TILE, y * TILE + 8]),
    ];
    return goals.map(([x, y]) => this.path(x, y));
  }

  private path(x: number, y: number): [number, number][] {
    return [[this.x, this.y], [this.x, this.y + WIRE.deep], [x, this.y + WIRE.deep], [x, y]];
  }

  /** También mueve esto, junto con otras tomas. */
  link(column: number, floor: number): void {
    this.wires.push(this.path((column + 0.5) * TILE, floor * TILE));
  }

  /** Qué toma mueve qué cosa se ve en el cable: encendido, le corre la luz. */
  private wire(art: Phaser.GameObjects.Graphics): void {
    const run = (this.game.time.now / 14) % WIRE.stepPx;
    for (const path of this.wires) {
      const trace = (): void => {
        art.beginPath();
        path.forEach(([x, y], i) => (i ? art.lineTo(x, y) : art.moveTo(x, y)));
        art.strokePath();
      };
      art.lineStyle(4, COLOR.ink, 0.75);
      trace();
      art.lineStyle(1.6, this.on ? LIT : WIRE.dark, 1);
      trace();
      if (!this.on) continue;
      art.fillStyle(0xffffff, 0.95);
      let past = -run;
      path.slice(1).forEach(([x, y], i) => {
        const [fx, fy] = path[i] ?? [x, y];
        const long = Math.hypot(x - fx, y - fy);
        for (let at = -past; at < long; at += WIRE.stepPx) if (at >= 0) art.fillRect(Math.round(fx + ((x - fx) * at) / long) - 1.5, Math.round(fy + ((y - fy) * at) / long) - 1.5, 3, 3);
        past = (past + long) % WIRE.stepPx;
      });
    }
  }

  private get frame(): string {
    return `prop/socket12/${this.def.look ?? 'lamp'}/${this.on ? 1 : 0}`;
  }

  set(on: boolean): void {
    if (this.on === on) return;
    this.on = on;
    this.apply(false);
    this.onChange?.(on);
  }

  private apply(now: boolean): void {
    this.art.setFrame(this.frame);
    this.halo.setVisible(this.on);
    this.light.on = this.on;
    const { lingerMs } = this.def;
    if (this.clear) {
      if (now) this.gates.forEach((gate) => gate.set(true, true));
    } else if (this.on || now || !lingerMs) this.gates.forEach((gate) => gate.set(this.on, now));
    else this.game.time.delayedCall(lingerMs, () => !this.on && this.gates.forEach((gate) => gate.set(false)));
    for (const step of this.steps) {
      step.body.enable = this.on;
      step.setFrame(`prop/pulsestep/${this.on ? 1 : 0}`).setAlpha(this.on ? 1 : 0.28);
    }
  }

  tick(art: Phaser.GameObjects.Graphics): void {
    this.wire(art);
    if (this.on) this.drive(art);
    else if (this.def.lift) this.idle(art, this.def.lift);
  }

  /** Donde va a soplar cuando le den carga: unas rayas apagadas. */
  private idle(art: Phaser.GameObjects.Graphics, [x, floor, top]: readonly [number, number, number]): void {
    for (let y = floor * TILE - 20; y > top * TILE; y -= 44) art.fillStyle(0xbfd8d8, 0.16).fillRect(x * TILE - 8, y, 16, 2);
  }

  private drive(art: Phaser.GameObjects.Graphics): void {
    const { player, time, combat } = this.game;
    const { lift, jet } = this.def;
    if (lift) {
      const [x, low, high] = [lift[0] * TILE, lift[1] * TILE, lift[2] * TILE];
      for (let i = 0; i < Math.ceil((low - high) / 30); i++) {
        const y = low - (((time.now * 0.16 + i * 30) % (low - high)));
        art.fillStyle(0xe8fff4, 0.34).fillRect(x - 16 + ((i * 13) % 26), y, 2, 13);
      }
      if (!player.frozen && !player.dashing && Math.abs(player.x - x) < LIFT.halfPx && player.y < low + 4 && player.y > high - 12) {
        player.body.setVelocityY(player.y > high + 6 ? Math.min(player.body.velocity.y, -LIFT.rise) : Math.min(player.body.velocity.y, 0) - 22);
        player.airDashUsed = player.airJumpUsed = false;
      }
    }
    if (!jet || this.clear) return;
    const [x, top, floor] = [jet[0] * TILE, jet[1] * TILE, jet[2] * TILE];
    art.fillStyle(0x7ad0e8, 0.42).fillRect(x - JET.halfPx, top, JET.halfPx * 2, floor - top).fillStyle(0xe8fcff, 0.8);
    for (let i = 0; i < Math.ceil((floor - top) / 18); i++) art.fillRect(x - 8 + ((i * 7) % 16), top + ((time.now * 0.3 + i * 18) % (floor - top)), 2, 10);
    art.fillEllipse(x, floor, 34, 7);
    const box = { x: x - JET.halfPx, y: top, w: JET.halfPx * 2, h: floor - top };
    if (player.frozen || !overlaps(box, player.hitbox())) return;
    // El agua a presión no se cruza ni con el Impulso: empuja hacia el lado de donde venía.
    combat.hazards.strike(box, x);
    player.body.setVelocityX((player.x < x ? -1 : 1) * 210);
  }
}

export class Shares {
  readonly sockets: Socket[];
  /** Lleva una carga en la mano. */
  held = false;
  private readonly art: Phaser.GameObjects.Graphics;
  private readonly tally: Phaser.GameObjects.Graphics;
  private readonly orb: Phaser.GameObjects.Image;
  private readonly handLight: Light = { x: 0, y: 0, r: GLOW.hand, on: false };
  constructor(private readonly game: GameScene, defs: readonly SocketDef[], locks: readonly (LatchDef & { needs: readonly number[] })[], handed = false, private readonly clear = false) {
    this.sockets = [];
    defs.forEach((def) => this.add(def));
    this.art = game.add.graphics().setDepth(DEPTH.prop + 4);
    this.tally = game.add.graphics().setDepth(DEPTH.light + 1).setScrollFactor(0);
    this.orb = game.add.image(0, 0, ATLAS, 'fx/share/0').setDepth(DEPTH.player + 1).setVisible(false);
    game.gloom?.lights.push(this.handLight);
    this.held = handed;
    for (const { id, column, floor, needs } of locks) {
      const gate = addShutter(game, column, floor);
      needs.forEach((i) => this.sockets[i]?.link(column, floor));
      const ready = (): boolean => needs.every((i) => this.sockets[i]?.on);
      if (state.has(id)) gate.set(true, true);
      else void game.until(ready).then(() => {
        state.set(id);
        state.keep();
        gate.set(true);
        audio.sfx('chime0');
      });
    }
  }

  /**
   * Suma una toma. Se usa como todo lo demás en el juego: al acercarse aparece «Sacar» o «Poner», con el mismo botón de hablar.
   * La carga no se tira ni se pierde: o está en una toma, o está en la mano. Por eso nadie puede quedar sin salida.
   */
  add(def: SocketDef): Socket {
    const socket = new Socket(this.game, def, this.clear);
    this.sockets.push(socket);
    const shares = this;
    this.game.things.add({
      x: socket.x, y: socket.y, range: REACH_PX, get label() { return shares.held ? 'ui.put' as const : 'ui.pull' as const; },
      ready: () => shares.able && !socket.sealed && socket.on !== shares.held, run: () => shares.use(socket),
    });
    return socket;
  }

  private get able(): boolean {
    return state.guest || state.can('share');
  }

  private use(socket: Socket): void {
    const { fx } = this.game;
    this.held = socket.on;
    socket.set(!socket.on);
    audio.sfx(this.held ? 'glint' : 'lampOn');
    fx.spark(socket.x, socket.y - 34);
  }

  /** Se le va de la mano, sin efecto. */
  lose(): void {
    this.held = false;
  }

  tick(_dt: number): void {
    const { player, time } = this.game;
    this.art.clear();
    this.sockets.forEach((socket) => socket.tick(this.art));
    const [x, y] = [player.x - player.facing * 15, player.y - 40 + Math.sin(time.now / 240) * 3];
    this.orb.setVisible(this.held).setPosition(x, y).setScale(1 + Math.sin(time.now / 130) * 0.08);
    Object.assign(this.handLight, { x, y, on: this.held });
    // Con la carga en la mano, laten las tomas donde cabe.
    if (this.held && this.able && !player.frozen) for (const { x: at, y: floor, on, sealed } of this.sockets) if (!on && !sealed) {
      this.art.lineStyle(1.5, LIT, 0.45 + 0.35 * Math.sin(time.now / 190)).strokeCircle(at, floor - 34, 18);
    }
    this.count();
  }

  /** Arriba, la fila de la sala: cuántas hay, cuántas están puestas y cuál va en la mano. */
  private count(): void {
    const { tally } = this;
    tally.clear();
    const total = this.sockets.filter(({ on }) => on).length + (this.held ? 1 : 0);
    if (!total || this.game.player.frozen || !this.able) return;
    const left = VIEW_W / 2 - (total - 1) * 8;
    for (let i = 0; i < total; i++) {
      const inHand = this.held && i === total - 1;
      tally.fillStyle(COLOR.ink, 0.9).fillCircle(left + i * 16, 14, 6).fillStyle(inHand ? 0xffffff : LIT, 1).fillCircle(left + i * 16, 14, inHand ? 4.4 : 3.4);
    }
  }
}
