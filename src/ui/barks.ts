/** Frases dichas al pasar: retrato chico y texto, sin detener la partida. Para cuando hay que correr y hablar a la vez. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { DIALOGUES, type Line } from '../data/dialogues';
import { t } from '../i18n';
import { faceOf, isFar, signal } from './dialogueBox';
import { label, panel, wrap } from './widgets';

/** Bajo la fila de estados, para no tapar la vida ni el camino. */
const TOP = 78;
const FACE = 44;
const TEXT_W = 300;
const READ = { baseMs: 800, perCharMs: 36 } as const;

export class Barks {
  private readonly queue: { line: Line; far: boolean; done?: () => void }[] = [];
  private layer?: Phaser.GameObjects.Container | undefined;
  private left = 0;
  private done?: (() => void) | undefined;

  constructor(private readonly scene: Phaser.Scene) {}

  /** Dice una conversación del guion renglón por renglón. */
  play(id: string): Promise<void> {
    const lines = (DIALOGUES[id] ?? []).filter((step): step is Line => !('choices' in step));
    return new Promise((resolve) => {
      if (!lines.length) return resolve();
      lines.forEach((line, i) => this.queue.push({ line, far: isFar(id, line.who), ...(i === lines.length - 1 && { done: resolve }) }));
    });
  }

  clear(): void {
    this.queue.splice(0).forEach(({ done }) => done?.());
    this.close();
  }

  private close(): void {
    this.layer?.destroy();
    this.layer = undefined;
    const { done } = this;
    this.done = undefined;
    done?.();
  }

  tick(dt: number, hidden: boolean): void {
    this.layer?.setVisible(!hidden);
    if (hidden) return;
    this.left -= dt;
    if (this.left > 0) return;
    if (this.layer) this.close();
    const next = this.queue.shift();
    if (next) this.show(next.line, next.far, next.done);
  }

  private show({ who, text, mood }: Line, far: boolean, done: (() => void) | undefined): void {
    const words = t(text);
    this.left = READ.baseMs + words.length * READ.perCharMs;
    this.done = done;
    const g = this.scene.add.graphics();
    const key = faceOf(who, mood);
    const inset = key ? FACE : 0;
    // Sin retrato, el nombre identifica a quien habla.
    const speaker = far ? `${t(`who.${who}`)} · ${t('ui.radio')}` : !key ? t(`who.${who}`) : undefined;
    const name = speaker ? label(this.scene, inset + 12, 4, speaker, COLOR.gold) : undefined;
    const said = label(this.scene, inset + 12, name ? 24 : 5, wrap(this.scene, words, TEXT_W), who === 'eco' ? COLOR.teal : COLOR.cream);
    const width = inset + Math.max(said.width, name?.width ?? 0) + 24;
    const height = Math.max(inset + 6, said.y + said.height + 7);
    panel(g, 0, 0, width, height, 0.88);
    const items: Phaser.GameObjects.GameObject[] = [g];
    if (key) {
      const face = this.scene.add.image(4, 3, ATLAS, key).setOrigin(0).setDisplaySize(FACE, FACE);
      items.push(face);
      if (far) {
        face.setTint(0x9fe0e8);
        items.push(signal(this.scene.add.graphics(), 4, 3, FACE));
      }
    }
    if (name) items.push(name);
    items.push(said);
    this.layer = this.scene.add.container(Math.round((VIEW_W - width) / 2), TOP - 8, items).setDepth(14).setAlpha(0);
    this.scene.tweens.add({ targets: this.layer, alpha: 1, y: TOP, duration: 140 });
    audio.sfx(far ? 'hum' : 'talk');
  }
}
