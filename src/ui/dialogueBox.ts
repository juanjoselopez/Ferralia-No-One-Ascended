/** Cuadro de diálogo: retrato, texto que se escribe solo y respuestas a elegir. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { type Choice, DIALOGUES, type Line } from '../data/dialogues';
import { LINE_SOUNDS } from '../data/dialogues/sounds';
import { t } from '../i18n';
import { input } from '../systems/input';
import { label, LINE_HEIGHT, panel, wrap } from './widgets';

const BOX = { x: 24, y: 10, w: VIEW_W - 48, h: 100 } as const;
/** El marco mide 92 y el retrato 84: van uno dentro del otro. */
const FRAME = { x: BOX.x + 4, y: BOX.y + 4, inset: 4 } as const;
const TEXT_X = BOX.x + 106;
const TEXT_W = BOX.w - 124;
const CHARS_PER_SECOND = 48;
export const PORTRAIT: Partial<Record<Line['who'], string>> = { unknown: 'miri', shadow: 'varro', record: 'voice', counter: 'tallyman' };
/** Retrato de quien habla, con la apariencia elegida para Rook. */
export function faceOf(who: Line['who']): string {
  return who === 'rook' && state.data.bronya ? 'portrait/bronya' : `portrait/${PORTRAIT[who] ?? who}`;
}
/** Color que deja un retrato en silueta. */
const SHADOW = 0x120c1e;
/** Lo que se dice en voz baja se ve más apagado. */
const WHISPER = 0xb8b0cc;

export class DialogueBox {
  private readonly layer: Phaser.GameObjects.Container;
  private readonly portrait: Phaser.GameObjects.Image;
  private readonly name: Phaser.GameObjects.BitmapText;
  private readonly text: Phaser.GameObjects.BitmapText;
  private readonly arrow: Phaser.GameObjects.BitmapText;
  private options?: Phaser.GameObjects.Container;
  private full = '';
  private shown = 0;
  /** En voz baja, o con las manos: no se oye al escribirse. */
  private mute = false;
  private advance?: () => void;
  private choose?: { list: Choice[]; index: number; done: (choice: Choice) => void };

  constructor(private readonly scene: Phaser.Scene) {
    const g = scene.add.graphics();
    panel(g, BOX.x, BOX.y, BOX.w, BOX.h);
    const frame = scene.add.image(FRAME.x, FRAME.y, ATLAS, 'ui/portrait').setOrigin(0);
    this.portrait = scene.add.image(FRAME.x + FRAME.inset, FRAME.y + FRAME.inset, ATLAS, 'portrait/rook').setOrigin(0);
    this.name = label(scene, TEXT_X, BOX.y + 7, '', COLOR.gold);
    this.text = label(scene, TEXT_X, BOX.y + 29, '');
    this.arrow = label(scene, BOX.x + BOX.w - 18, BOX.y + BOX.h - 24, '▸', COLOR.gold);
    this.layer = scene.add.container(0, 0, [g, frame, this.portrait, this.name, this.text, this.arrow]).setVisible(false).setDepth(50);
  }

  get open(): boolean {
    return this.layer.visible;
  }

  /** `onLine` se entera del renglón que empieza, contando desde uno: así una escena puede moverse al compás de lo que se dice. */
  async play(id: string, onLine?: (line: number) => void): Promise<void> {
    const steps = DIALOGUES[id];
    if (!steps) throw new Error(`No existe el diálogo «${id}»`);
    this.layer.setVisible(true);
    let line = 0;
    for (const step of steps) {
      if (!('choices' in step)) {
        onLine?.(++line);
        await this.say(step);
        continue;
      }
      const choice = await this.ask(step.choices);
      if (choice.bond) state.addBond(choice.bond);
      if (choice.flag) state.set(choice.flag);
      await this.say({ who: 'rook', text: choice.text });
      for (const line of choice.reply) await this.say(line);
    }
    this.layer.setVisible(false);
  }

  private say(line: Line): Promise<void> {
    // Antes de presentarse, Miri aparece como «???» pero con su propio rostro.
    this.portrait.setFrame(faceOf(line.who));
    this.portrait.setTint(line.who === 'shadow' ? SHADOW : 0xffffff);
    const words = state.data.bronya && line.text === 'P-08.4' ? 'Rook Bronya.' : t(line.text);
    this.mute = words.startsWith('(') || line.who === 'vera';
    this.text.setTint(line.who === 'record' ? COLOR.teal : words.startsWith('(') ? WHISPER : COLOR.cream);
    this.name.setText(t(`who.${line.who}`));
    this.full = wrap(this.scene, words, TEXT_W);
    this.shown = 0;
    const sound = LINE_SOUNDS[line.text];
    if (sound) for (let i = 0; i < sound.times; i++) this.scene.time.delayedCall(i * sound.everyMs, () => audio.sfx(sound.sfx));
    this.text.setText('');
    this.arrow.setVisible(false);
    return new Promise((resolve) => {
      this.advance = resolve;
    });
  }

  private ask(list: Choice[]): Promise<Choice> {
    return new Promise((done) => {
      this.choose = { list, index: 0, done };
      this.drawOptions();
    });
  }

  private drawOptions(): void {
    this.options?.destroy();
    if (!this.choose) return;
    const { list, index } = this.choose;
    let line = 0;
    const texts = list.map((choice, i) => {
      // Lo que no entra en un renglón sigue en el de abajo, debajo de su primera palabra.
      const words = wrap(this.scene, t(choice.text), TEXT_W - 34).split('\n');
      const item = label(this.scene, TEXT_X + 6, BOX.y + BOX.h + 11 + line * LINE_HEIGHT, `${i === index ? '▸ ' : '  '}${words.join('\n   ')}`, i === index ? COLOR.gold : COLOR.cream);
      line += words.length;
      return item;
    });
    const g = this.scene.add.graphics();
    panel(g, TEXT_X - 6, BOX.y + BOX.h + 4, Math.max(...texts.map((item) => item.width)) + 28, line * LINE_HEIGHT + 16);
    this.options = this.scene.add.container(0, 0, [g, ...texts]).setDepth(51);
  }

  tick(dt: number): void {
    if (!this.open) return;
    const confirm = input.pressed('interact') || input.pressed('jump') || input.pressed('attack');
    if (this.choose) return this.tickChoice(confirm);
    if (!this.advance) return;
    if (this.shown < this.full.length) {
      const before = Math.floor(this.shown);
      this.shown = confirm ? this.full.length : Math.min(this.full.length, this.shown + (dt / 1000) * CHARS_PER_SECOND);
      this.text.setText(this.full.slice(0, Math.floor(this.shown)));
      if (Math.floor(this.shown / 3) > Math.floor(before / 3) && !this.mute) audio.sfx('talk');
      return;
    }
    this.arrow.setVisible(Math.floor(this.scene.time.now / 350) % 2 === 0);
    if (!confirm) return;
    const next = this.advance;
    delete this.advance;
    next();
  }

  private tickChoice(confirm: boolean): void {
    const { choose } = this;
    if (!choose) return;
    const move = Number(input.pressed('down')) - Number(input.pressed('up'));
    if (move) {
      choose.index = (choose.index + move + choose.list.length) % choose.list.length;
      audio.sfx('select');
      this.drawOptions();
    }
    const picked = choose.list[choose.index];
    if (!confirm || !picked) return;
    audio.sfx('select');
    this.options?.destroy();
    delete this.options;
    delete this.choose;
    choose.done(picked);
  }
}
