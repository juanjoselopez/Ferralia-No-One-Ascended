/** Cuaderno de Rook: estado, habilidades, armas, colección, misiones y mapa. Izquierda y derecha cambian de página. */
import type * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { COLOR, VIEW_H, VIEW_W } from '../../config/display';
import { t, type TextKey } from '../../i18n';
import { input } from '../../systems/input';
import { rush } from '../../rush/run';
import { drawMap } from '../mapView';
import { step } from '../menu';
import { centered, label, panel } from '../widgets';
import { collectionEntries, type Entry, questEntries, skillEntries, toolEntries } from './entries';
import { drawList } from './listPage';
import { drawStatus } from './statusPage';

export type PageId = 'status' | 'tools' | 'skills' | 'items' | 'quests' | 'map';

interface Page {
  id: PageId;
  title: TextKey;
  entries?: () => Entry[];
}

const PAGES: readonly Page[] = [
  { id: 'status', title: 'notebook.status' },
  { id: 'tools', title: 'notebook.tools', entries: toolEntries },
  { id: 'skills', title: 'notebook.skills', entries: skillEntries },
  { id: 'items', title: 'notebook.items', entries: collectionEntries },
  { id: 'quests', title: 'notebook.quests', entries: questEntries },
  { id: 'map', title: 'notebook.map' },
];
const TAB_W = 100;
/** En el boss rush no hay misiones, objetos ni mapa. */
const pages = (): readonly Page[] => (rush.data ? PAGES.filter(({ id }) => id === 'tools' || id === 'skills') : PAGES);

export class Notebook {
  private page: number;
  private index = 0;
  private layer?: Phaser.GameObjects.Container;

  constructor(private readonly scene: Phaser.Scene, first: PageId, private readonly room: string) {
    this.page = Math.max(0, pages().findIndex((page) => page.id === first));
    this.draw();
  }

  tick(): void {
    const turn = Number(input.pressed('right')) - Number(input.pressed('left'));
    const move = Number(input.nudged('down')) - Number(input.nudged('up'));
    if (turn) {
      this.page = (this.page + turn + pages().length) % pages().length;
      this.index = 0;
    } else if (move) {
      const size = pages()[this.page]?.entries?.().length ?? 0;
      if (!size) return;
      const next = step(this.index, move, size);
      if (next === this.index) return;
      this.index = next;
    } else if (input.pressed('interact') || input.pressed('jump') || input.pressed('attack')) {
      const pick = pages()[this.page]?.entries?.()[this.index]?.pick;
      if (!pick) return;
      pick.run();
    } else {
      return;
    }
    audio.sfx('select');
    this.draw();
  }

  private draw(): void {
    this.layer?.destroy();
    const { scene } = this;
    const page = pages()[this.page];
    if (!page) return;
    const g = scene.add.graphics().fillStyle(0x0d0a18, 0.6).fillRect(0, 0, VIEW_W, VIEW_H);
    panel(g, 14, 10, VIEW_W - 28, VIEW_H - 20, 0.98);
    const tabs = pages().map((item, i) => {
      const x = VIEW_W / 2 + (i - (pages().length - 1) / 2) * TAB_W;
      if (i === this.page) g.fillStyle(0x4a3560).fillRect(x - TAB_W / 2 + 4, 16, TAB_W - 8, 22).fillStyle(COLOR.gold).fillRect(x - TAB_W / 2 + 4, 37, TAB_W - 8, 2);
      return centered(scene, x, 16, t(item.title), i === this.page ? COLOR.gold : COLOR.grey);
    });
    const content = page.entries ? drawList(scene, page.entries(), this.index) : page.id === 'map' ? drawMap(scene, this.room) : drawStatus(scene, this.room);
    this.layer = scene.add.container(0, 0, [g, ...tabs, ...content, label(scene, 28, VIEW_H - 34, t('notebook.close'), COLOR.grey)]).setDepth(80);
  }

  destroy(): void {
    this.layer?.destroy();
  }
}
