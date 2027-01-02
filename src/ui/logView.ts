/** Registro de la partida a pantalla completa: una tabla que se recorre, con los totales siempre a la vista. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, VIEW_H, VIEW_W } from '../config/display';
import { clock, copyText, type LogRow, playlog } from '../core/playlog';
import { state } from '../core/state';
import { t, type TextKey } from '../i18n';
import { input } from '../systems/input';
import { centered, label, panel } from './widgets';

const BOX = { x: 50, y: 14, w: VIEW_W - 100, h: VIEW_H - 28 } as const;
const TABLE = { head: 44, top: 66, row: 18, visible: 10 } as const;
/** Borde izquierdo de los nombres y borde derecho de cada columna de números. */
const COLUMNS = { name: BOX.x + 22, time: 400, hits: 480, deaths: 560 } as const;
const FOOT = { total: 252, extra: 274, keys: 306 } as const;
const NUMBERS: readonly { text: TextKey; x: number; of: (row: LogRow) => string }[] = [
  { text: 'log.time', x: COLUMNS.time, of: ({ ms }) => clock(ms) },
  { text: 'log.hits', x: COLUMNS.hits, of: ({ hits }) => String(hits) },
  { text: 'log.deaths', x: COLUMNS.deaths, of: ({ deaths }) => String(deaths) },
];

export class LogView {
  private layer?: Phaser.GameObjects.Container;
  private first = 0;
  /** 0: copiar. 1: volver. */
  private choice = 1;
  private copied = false;
  private readonly table = playlog.table();

  constructor(private readonly scene: Phaser.Scene, private readonly parent: Phaser.GameObjects.Container, private readonly leave: () => void) {
    this.draw();
  }

  tick(): void {
    const move = Number(input.nudged('down')) - Number(input.nudged('up'));
    const side = Number(input.pressed('right')) - Number(input.pressed('left'));
    if (move) {
      const last = Math.max(0, this.table.rows.length - TABLE.visible);
      const next = Math.min(last, Math.max(0, this.first + move));
      if (next === this.first) return;
      this.first = next;
    } else if (side) {
      this.choice = 1 - this.choice;
    } else if (input.pressed('interact') || input.pressed('jump') || input.pressed('attack')) {
      if (this.choice) return this.leave();
      this.copied = true;
      void copyText(playlog.report());
    } else {
      return;
    }
    audio.sfx('select');
    this.draw();
  }

  /** Un renglón de la tabla: el nombre a la izquierda y los números alineados por la derecha. */
  private line(y: number, row: LogRow, tint?: number): Phaser.GameObjects.BitmapText[] {
    return [label(this.scene, COLUMNS.name, y, row.name, tint), ...NUMBERS.map(({ x, of }, i) => this.flushRight(x, y, of(row), i === 2 && row.deaths ? COLOR.red : tint))];
  }

  private flushRight(x: number, y: number, text: string, tint?: number): Phaser.GameObjects.BitmapText {
    const item = label(this.scene, 0, y, text, tint);
    return item.setX(Math.round(x - item.width));
  }

  private draw(): void {
    this.layer?.destroy();
    const { scene, first } = this;
    const { rows, total } = this.table;
    const { shots, swings } = state.data.log;
    const g = scene.add.graphics();
    panel(g, BOX.x, BOX.y, BOX.w, BOX.h, 1);
    g.fillStyle(0x4a3560).fillRect(COLUMNS.name - 4, TABLE.head + 21, COLUMNS.deaths - COLUMNS.name + 8, 1).fillRect(COLUMNS.name - 4, FOOT.total - 2, COLUMNS.deaths - COLUMNS.name + 8, 1);
    if (rows.length > TABLE.visible) {
      const tall = TABLE.visible * TABLE.row;
      g.fillStyle(0x4a3560).fillRect(COLUMNS.deaths + 12, TABLE.top + 2, 3, tall);
      g.fillStyle(COLOR.gold).fillRect(COLUMNS.deaths + 12, TABLE.top + 2 + (first / rows.length) * tall, 3, (TABLE.visible / rows.length) * tall);
    }
    const buttons = [t(this.copied ? 'log.copied' : 'log.copy'), t('menu.back')].map((text, i) => {
      const chosen = i === this.choice;
      return centered(scene, VIEW_W / 2 + (i ? 70 : -70), FOOT.keys, chosen ? `▸ ${text}` : text, chosen ? COLOR.gold : COLOR.grey);
    });
    this.layer = scene.add.container(0, 0, [
      g, centered(scene, VIEW_W / 2, BOX.y + 6, t('log.title'), COLOR.gold),
      label(scene, COLUMNS.name, TABLE.head, t('log.room'), COLOR.teal), ...NUMBERS.map(({ text, x }) => this.flushRight(x, TABLE.head, t(text), COLOR.teal)),
      ...rows.slice(first, first + TABLE.visible).flatMap((row, i) => this.line(TABLE.top + i * TABLE.row, row)),
      ...this.line(FOOT.total, { name: t('log.total'), ...total }, COLOR.gold),
      label(scene, COLUMNS.name, FOOT.extra, `${t('log.shots')}: ${shots} · ${t('log.swings')}: ${swings}`, COLOR.grey),
      ...(rows.length > TABLE.visible ? [this.flushRight(COLUMNS.deaths, FOOT.extra, t('log.scroll'), COLOR.grey)] : []),
      ...buttons,
    ]);
    this.parent.add(this.layer);
  }

  destroy(): void {
    this.layer?.destroy();
  }
}
