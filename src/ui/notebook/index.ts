/** Cuaderno de Rook: estado, habilidades, armas, colección, misiones y mapa. Izquierda y derecha cambian de página. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { COLOR, VIEW_H, VIEW_W } from '../../config/display';
import { t, type TextKey } from '../../i18n';
import { input } from '../../systems/input';
import { rush } from '../../rush/run';
import { drawMap, knownSheets, sheetIndex, type Spot } from '../map';
import { step } from '../menu';
import { centered, label, panel } from '../widgets';
import { collectionSections, type Entry, questSections, type Section, skillEntries, toolEntries, unfold } from './entries';
import { drawList } from './listPage';
import { drawStatus } from './statusPage';

export type PageId = 'status' | 'tools' | 'skills' | 'items' | 'quests' | 'map';

interface Page {
  id: PageId;
  title: TextKey;
  entries?: () => Entry[];
  /** Para listas largas: por apartados que se abren y se cierran. */
  sections?: (room: string) => Section[];
}

const PAGES: readonly Page[] = [
  { id: 'status', title: 'notebook.status' },
  { id: 'tools', title: 'notebook.tools', entries: toolEntries },
  { id: 'skills', title: 'notebook.skills', entries: skillEntries },
  { id: 'items', title: 'notebook.items', sections: collectionSections },
  { id: 'quests', title: 'notebook.quests', sections: questSections },
  { id: 'map', title: 'notebook.map' },
];
const TAB_W = 100;
/** En el boss rush no hay misiones, objetos ni mapa. */
const pages = (): readonly Page[] => (rush.data ? PAGES.filter(({ id }) => id === 'tools' || id === 'skills') : PAGES);

export class Notebook {
  private page: number;
  private index = 0;
  private layer?: Phaser.GameObjects.Container;
  private readonly folds = new Map<string, boolean>();

  constructor(private readonly scene: Phaser.Scene, first: PageId, private readonly spot: Spot) {
    this.page = Math.max(0, pages().findIndex((page) => page.id === first));
    this.index = this.start();
    this.draw();
  }

  private get rows(): Entry[] {
    const page = pages()[this.page];
    return page?.sections ? unfold(page.sections(this.spot.room), this.folds) : (page?.entries?.() ?? []);
  }

  /** Cuántos lugares hay para subir y bajar: filas de la lista u hojas del mapa. */
  private get size(): number {
    return pages()[this.page]?.id === 'map' ? knownSheets(this.spot.room).length : this.rows.length;
  }

  /** Dónde empieza cada página: el mapa, en la región de ahora; una lista con apartados, en lo primero del que está abierto. */
  private start(): number {
    if (pages()[this.page]?.id === 'map') return sheetIndex(knownSheets(this.spot.room), this.spot.room);
    const { rows } = this;
    return rows[0]?.frame ? 0 : Math.max(0, rows.findIndex(({ frame }) => frame));
  }

  tick(): void {
    const turn = Number(input.pressed('right')) - Number(input.pressed('left'));
    const move = Number(input.nudged('down')) - Number(input.nudged('up'));
    if (turn) {
      this.page = (this.page + turn + pages().length) % pages().length;
      this.index = this.start();
    } else if (move) {
      const { size } = this;
      if (!size) return;
      const next = step(this.index, move, size);
      if (next === this.index) return;
      this.index = next;
    } else if (input.pressed('interact') || input.pressed('jump') || input.pressed('attack')) {
      const pick = this.rows[this.index]?.pick;
      if (!pick) return;
      pick.run();
    } else {
      return;
    }
    audio.sfx('select');
    this.draw();
  }

  private draw(): void {
    this.clear();
    const { scene, spot } = this;
    const page = pages()[this.page];
    if (!page) return;
    const g = scene.add.graphics().fillStyle(0x0d0a18, 0.6).fillRect(0, 0, VIEW_W, VIEW_H);
    panel(g, 14, 10, VIEW_W - 28, VIEW_H - 20, 0.98);
    const tabs = pages().map((item, i) => {
      const x = VIEW_W / 2 + (i - (pages().length - 1) / 2) * TAB_W;
      if (i === this.page) g.fillStyle(0x4a3560).fillRect(x - TAB_W / 2 + 4, 16, TAB_W - 8, 22).fillStyle(COLOR.gold).fillRect(x - TAB_W / 2 + 4, 37, TAB_W - 8, 2);
      return centered(scene, x, 16, t(item.title), i === this.page ? COLOR.gold : COLOR.grey);
    });
    const content = page.id === 'map' ? drawMap(scene, spot, knownSheets(spot.room), this.index) : page.id === 'status' ? drawStatus(scene, spot.room) : drawList(scene, this.rows, this.index);
    this.layer = scene.add.container(0, 0, [g, ...tabs, ...content, label(scene, 28, VIEW_H - 34, t('notebook.close'), COLOR.grey)]).setDepth(80);
  }

  private clear(): void {
    // Los íconos que laten en el mapa dejan de moverse con la página.
    if (this.layer) this.scene.tweens.killTweensOf(this.layer.list);
    this.layer?.destroy();
  }

  destroy(): void {
    this.clear();
  }
}
