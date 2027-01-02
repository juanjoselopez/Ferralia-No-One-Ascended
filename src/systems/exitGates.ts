/**
 * Salidas que todavía no dejan pasar: una compuerta las cierra a la vista, así nadie choca con una pared que no se ve.
 * Cierra por lo mismo que `exits` y `passes.ts` dicen: un suceso que aún no ocurre (`requires`, `until`) o un poder que falta.
 * Si es un poder, la compuerta lleva su dibujo y se abre delante de Rook la primera vez que vuelve con él.
 * Una salida nueva no necesita nada: basta con sus datos.
 */
import type * as Phaser from 'phaser';
import { COLOR, DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { Ability, ExitDef } from '../core/types';
import { TOOLS } from '../data/abilities';
import { rush } from '../rush/run';
import type { GameScene } from '../scenes/game';
import { addShutter, type Shutter } from '../story/devices';
import { askedBy, missingFor } from './rescue';
import { isOpen, leadsTo } from './route';

/** Alto de la compuerta, en baldosas. Una salida más alta que esto no lleva. */
const TALL = 4;
/** A qué distancia avisa qué falta, desde dónde se abre delante de Rook y cuánto espera a que se aleje quien acaba de entrar. En px. */
const NEAR = { say: 30, open: 150, clear: 40 } as const;
/** La placa con el poder que falta: a qué altura del suelo y cuánto mide. */
const SIGN = { up: 82, size: 26 } as const;

interface ExitGate {
  exit: ExitDef;
  x: number;
  floor: number;
  shutter: Shutter;
  shut: boolean;
  /** Poder que pide, lo tenga Rook o no. */
  asks: Ability | undefined;
  sign?: Phaser.GameObjects.Container | undefined;
}

const spotOf = (exit: ExitDef) => ({ room: leadsTo(exit), spawn: exit.spawn });
/** Nombre del suceso que recuerda que una compuerta ya se abrió. */
const openedBy = (room: string, exit: ExitDef): string => `way.${room}.${exit.to}`;

export class ExitGates {
  private readonly list: ExitGate[];

  constructor(private readonly game: GameScene, private readonly bar: (missing: Ability) => void) {
    // En el boss rush la arena tiene las suyas, y no se sale caminando.
    this.list = rush.on ? [] : game.room.def.exits.flatMap((exit) => this.place(exit));
  }

  private place(exit: ExitDef): ExitGate[] {
    const [column, row, w, h] = exit.rect;
    if (exit.door || exit.by || w !== 1 || h > TALL) return [];
    const asks = askedBy(spotOf(exit));
    const fresh = asks !== undefined && !state.data.visited.includes(leadsTo(exit)) && !state.has(openedBy(this.game.room.def.id, exit));
    if (!this.closed(exit) && !fresh) return [];
    const { player } = this.game;
    const floor = row + h;
    const x = (column + 0.5) * TILE;
    const shutter = addShutter(this.game, column, floor, () => !player.walking);
    const gate: ExitGate = { exit, x, floor: floor * TILE, shutter, shut: true, asks };
    if (asks) gate.sign = this.hang(x, floor * TILE, asks);
    // Quien acaba de entrar por aquí la encuentra abierta, y se cierra a su espalda.
    if (Math.abs(player.x - x) < NEAR.clear + TILE * 2) this.set(gate, false, true);
    return [gate];
  }

  private closed(exit: ExitDef): boolean {
    return !isOpen(exit) || missingFor(spotOf(exit)) !== undefined;
  }

  private set(gate: ExitGate, shut: boolean, now = false): void {
    gate.shut = shut;
    gate.shutter.set(!shut, now);
  }

  tick(): void {
    const { player, room } = this.game;
    for (const gate of this.list) {
      const far = Math.abs(player.x - gate.x);
      const closed = this.closed(gate.exit);
      if (closed && !gate.shut && far > NEAR.clear && !player.walking) this.set(gate, true);
      if (!closed && gate.shut && (!gate.asks || far < NEAR.open)) {
        this.set(gate, false);
        gate.sign?.destroy();
        gate.sign = undefined;
        if (gate.asks) state.set(openedBy(room.def.id, gate.exit));
      }
      if (!closed || far > NEAR.say || Math.abs(player.y - gate.floor) > TILE * 2 || player.frozen) continue;
      const missing = missingFor(spotOf(gate.exit));
      if (missing) this.bar(missing);
    }
  }

  /** Qué poder la abre, dibujado junto a la compuerta. */
  private hang(x: number, floor: number, ability: Ability): Phaser.GameObjects.Container | undefined {
    const frame = TOOLS.find((tool) => tool.ability === ability)?.frame;
    if (!frame) return undefined;
    const { game } = this;
    const half = SIGN.size / 2;
    const inward = x < game.room.widthPx / 2 ? 1 : -1;
    const back = game.add.graphics().fillStyle(COLOR.ink, 0.92).fillRoundedRect(-half, -half, SIGN.size, SIGN.size, 4).lineStyle(1, COLOR.gold).strokeRoundedRect(-half, -half, SIGN.size, SIGN.size, 4);
    const icon = game.add.image(0, 0, ATLAS, frame);
    return game.add.container(Math.round(x + inward * (half + TILE)), floor - SIGN.up, [back, icon]).setDepth(DEPTH.prop + 6);
  }
}
