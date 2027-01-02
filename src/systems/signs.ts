/** Carteles de la sala: al acercarse, una placa dice qué hay hacia cada lado. No hace falta pulsar nada. */
import type * as Phaser from 'phaser';
import { COLOR, DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { borderSigns, type SignDef, SIGNS, type Way, woodenSigns } from '../data/signs';
import { t } from '../i18n';
import type { GameScene } from '../scenes/game';
import { label, panel } from '../ui/widgets';

/** A qué distancia se lee, en px. */
const NEAR = { x: 62, y: 44 } as const;
const FADE_MS = 140;
/** La placa queda por encima del aviso de botón, que va sobre la cabeza de Rook. */
const PLATE = { lift: 78, pad: 8, row: 18, gap: 6 } as const;
const ORDER: readonly Way[] = ['up', 'left', 'right', 'down'];

/** El dibujo que apunta adonde dice el texto. Si el camino sube o baja, eso manda: es lo menos evidente. */
function look(sign: SignDef, wooden: boolean): { frame: string; flip: boolean } {
  const kind = sign.up ? 'up' : sign.left && sign.right ? 'both' : sign.left || sign.right ? 'side' : 'down';
  const wood = { up: 'prop/sign/up', down: 'prop/sign/down', both: 'prop/signpost', side: 'prop/sign' } as const;
  return { frame: wooden ? wood[kind] : `prop/waysign/${kind}`, flip: kind === 'side' && !sign.right };
}

/** Renglón con su flecha, del lado al que apunta. */
function line(scene: Phaser.Scene, way: Way, text: string): { parts: Phaser.GameObjects.BitmapText[]; width: number } {
  const arrow = label(scene, 0, 0, way === 'up' ? '▴' : way === 'down' ? '▾' : '▸', COLOR.gold);
  const name = label(scene, 0, 0, text);
  // Se guarda antes de darla vuelta: con escala negativa, el ancho también lo es.
  const { width: tip } = arrow;
  const width = tip + PLATE.gap + name.width;
  if (way === 'right') arrow.x = name.width + PLATE.gap;
  else name.x = tip + PLATE.gap;
  // No hay una flecha a la izquierda en la letra: es la misma, dada vuelta.
  if (way === 'left') arrow.setScale(-1, 1).setX(tip);
  return { parts: [arrow, name], width };
}

export class Signs {
  private readonly list: { x: number; y: number; plate: Phaser.GameObjects.Container; on: boolean }[] = [];

  constructor(private readonly game: GameScene) {
    const { def } = game.room;
    const firm = (column: number, row: number): boolean => game.room.isSolid(column * TILE + 8, row * TILE + 8);
    const wooden = woodenSigns(def);
    for (const sign of [...(SIGNS[def.id] ?? []), ...borderSigns(def, firm)]) this.raise(sign, wooden);
  }

  private raise(sign: SignDef, wooden: boolean): void {
    const [x, y] = [Math.round(sign.x * TILE), Math.round(sign.y * TILE)];
    const { frame, flip } = look(sign, wooden);
    this.game.room.decorate(this.game.add.image(x, y + 1, ATLAS, frame).setOrigin(0.5, 1).setFlipX(flip).setDepth(DEPTH.prop));
    this.list.push({ x, y, plate: this.plate(sign, x, y), on: false });
  }

  private plate(sign: SignDef, x: number, y: number): Phaser.GameObjects.Container {
    const { game } = this;
    const rows = ORDER.flatMap((way) => (sign[way] ? [{ way, ...line(game, way, t(sign[way])) }] : []));
    const wide = Math.max(...rows.map(({ width }) => width));
    const [w, h] = [Math.round(wide) + PLATE.pad * 2, rows.length * PLATE.row + PLATE.pad];
    const back = game.add.graphics();
    panel(back, 0, 0, w, h, 0.92);
    rows.forEach(({ way, parts, width }, i) => {
      const from = way === 'left' ? PLATE.pad : way === 'right' ? w - PLATE.pad - width : (w - width) / 2;
      for (const part of parts) part.setPosition(Math.round(part.x + from), Math.round(PLATE.pad / 2 + i * PLATE.row - 2));
    });
    const { widthPx } = game.room;
    const left = Math.max(4, Math.min(widthPx - w - 4, x - w / 2));
    return game.add.container(Math.round(left), y - PLATE.lift - h, [back, ...rows.flatMap(({ parts }) => parts)]).setDepth(DEPTH.light + 1).setAlpha(0);
  }

  tick(): void {
    const { player, tweens } = this.game;
    for (const sign of this.list) {
      const on = !player.frozen && Math.abs(player.x - sign.x) < NEAR.x && Math.abs(player.y - sign.y) < NEAR.y;
      if (on === sign.on) continue;
      sign.on = on;
      tweens.add({ targets: sign.plate, alpha: on ? 1 : 0, duration: FADE_MS });
    }
  }
}
