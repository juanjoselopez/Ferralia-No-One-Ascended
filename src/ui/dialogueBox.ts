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
import { step } from './menu';
import { label, LINE_HEIGHT, panel, wrap } from './widgets';

const BOX = { x: 24, y: 10, w: VIEW_W - 48, h: 100 } as const;
/** El marco mide 92 y el retrato 84: van uno dentro del otro. */
const FRAME = { x: BOX.x + 4, y: BOX.y + 4, inset: 4 } as const;
const TEXT_X = BOX.x + 106;
const TEXT_W = BOX.w - 124;
const CHARS_PER_SECOND = 48;
export const PORTRAIT: Partial<Record<Line['who'], string>> = { unknown: 'miri', shadow: 'varro', record: 'voice', counter: 'tallyman' };
/** Retrato de quien habla, con la apariencia elegida para Rook. */
export function faceOf(who: Line['who'], mood?: Line['mood']): string | undefined {
  if (who === 'marine') return undefined;
  // Bronya no tiene cara propia para el choque: queda con la de siempre.
  if (state.data.bronya && who === 'rook') return `portrait/bronya${mood && mood !== 'crash' ? `_${mood}` : ''}`;
  if (state.data.bronya && who === 'nine') return 'portrait/bronya_nine';
  return `portrait/${PORTRAIT[who] ?? who}${mood ? `_${mood}` : ''}`;
}
/** Color que deja un retrato en silueta. */
const SHADOW = 0x120c1e;
/** Lo que se dice en voz baja se ve más apagado. */
const WHISPER = 0xb8b0cc;

/** Quienes van con Rook: a ellos no se los oye por radio. */
const HERE: ReadonlySet<Line['who']> = new Set(['rook', 'eco', 'sibyl']);
const RADIO_TINT = 0x9fe0e8;
/** Conversaciones en las que los demás no están en la sala. */
const REMOTE = /^(C12-01$|C12-ans-|C12-plus-|C12-roll-|C7-radio-|C10-night-radio)/;
export const byRadio = (id: string): boolean => REMOTE.test(id);
/** Se oye desde lejos: no va con Rook, y la conversación llega por radio. */
export const isFar = (id: string, who: Line['who']): boolean => byRadio(id) && !HERE.has(who);

/** Las rayas de una señal que va y viene. */
export function signal(g: Phaser.GameObjects.Graphics, x: number, y: number, size: number): Phaser.GameObjects.Graphics {
  g.fillStyle(0x0c1a2c, 0.34);
  for (let row = 0; row < size; row += 3) g.fillRect(x, y + row, size, 1);
  // Tres arcos de antena en la esquina.
  for (let i = 0; i < 3; i++) g.lineStyle(1.5, 0x5ce0d0, 1 - i * 0.22).beginPath().arc(x + size - 5, y + 5 + size * 0.1, 3 + i * 3.4, Math.PI * 0.75, Math.PI * 1.25).strokePath();
  return g;
}

export class DialogueBox {
  private readonly layer: Phaser.GameObjects.Container;
  private readonly frame: Phaser.GameObjects.Image;
  private readonly portrait: Phaser.GameObjects.Image;
  /** Rayas de señal sobre el retrato de quien habla desde lejos. */
  private readonly waves: Phaser.GameObjects.Graphics;
  private readonly name: Phaser.GameObjects.BitmapText;
  private readonly text: Phaser.GameObjects.BitmapText;
  private readonly arrow: Phaser.GameObjects.BitmapText;
  private options?: Phaser.GameObjects.Container;
  private full = '';
  private shown = 0;
  /** Esta conversación llega por radio. */
  private remote = false;
  /** En voz baja, o con las manos: no se oye al escribirse. */
  private mute = false;
  private advance?: () => void;
  private choose?: { list: Choice[]; index: number; done: (choice: Choice) => void };

  constructor(private readonly scene: Phaser.Scene) {
    const g = scene.add.graphics();
    panel(g, BOX.x, BOX.y, BOX.w, BOX.h);
    this.frame = scene.add.image(FRAME.x, FRAME.y, ATLAS, 'ui/portrait').setOrigin(0);
    this.portrait = scene.add.image(FRAME.x + FRAME.inset, FRAME.y + FRAME.inset, ATLAS, faceOf('rook')).setOrigin(0);
    this.waves = signal(scene.add.graphics(), FRAME.x + FRAME.inset, FRAME.y + FRAME.inset, 84).setVisible(false);
    this.name = label(scene, TEXT_X, BOX.y + 7, '', COLOR.gold);
    this.text = label(scene, TEXT_X, BOX.y + 29, '');
    this.arrow = label(scene, BOX.x + BOX.w - 18, BOX.y + BOX.h - 24, '▸', COLOR.gold);
    this.layer = scene.add.container(0, 0, [g, this.frame, this.portrait, this.waves, this.name, this.text, this.arrow]).setVisible(false).setDepth(50);
  }

  get open(): boolean {
    return this.layer.visible;
  }

  /** `onLine` se entera del renglón que empieza, contando desde uno: así una escena puede moverse al compás de lo que se dice. */
  async play(id: string, onLine?: (line: number) => void): Promise<void> {
    const steps = DIALOGUES[id];
    if (!steps) throw new Error(`No existe el diálogo «${id}»`);
    this.layer.setVisible(true);
    this.remote = byRadio(id);
    if (this.remote) audio.sfx('hum');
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
    const face = faceOf(line.who, line.mood);
    this.frame.setVisible(!!face);
    this.portrait.setVisible(!!face);
    if (face) this.portrait.setFrame(face);
    const left = face ? TEXT_X : BOX.x + 12;
    this.name.x = this.text.x = left;
    const far = this.remote && !HERE.has(line.who);
    this.portrait.setTint(line.who === 'shadow' ? SHADOW : far ? RADIO_TINT : 0xffffff);
    this.waves.setVisible(far && !!face);
    const words = state.data.bronya && line.text === 'P-08.4' ? 'Rook Bronya.' : t(line.text);
    this.mute = words.startsWith('(') || line.who === 'vera';
    this.text.setTint(line.who === 'record' ? COLOR.teal : words.startsWith('(') ? WHISPER : COLOR.cream);
    this.name.setText(t(`who.${line.who}`) + (far ? ` · ${t('ui.radio')}` : ''));
    this.full = wrap(this.scene, words, TEXT_W + TEXT_X - left);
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
    const move = Number(input.nudged('down')) - Number(input.nudged('up'));
    const at = move ? step(choose.index, move, choose.list.length) : choose.index;
    if (at !== choose.index) {
      choose.index = at;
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
