/** Menú vertical con submenús de opciones y controles. Lo usan el título y la pausa. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, VIEW_H } from '../config/display';
import { applyArt } from '../core/assets';
import { HINT_MODES, type HintMode, saveSettings, settings } from '../core/state';
import { t } from '../i18n';
import { input } from '../systems/input';
import { LogView } from './logView';
import { centered, LINE_HEIGHT, panel } from './widgets';

/** Panel para las listas que no caben bajo el título. Lo cubre entero. */
const SHEET = { w: 440, y: 42, h: 276 } as const;

export interface MenuItem {
  text: () => string;
  /** Se ejecuta al confirmar. */
  select?: () => void;
  /** Se ejecuta con izquierda (-1) o derecha (1). */
  adjust?: (direction: number) => void;
}

/** El renglón que sigue. Con la flecha sostenida se detiene en la punta; una pulsación nueva da la vuelta. */
export function step(index: number, move: number, size: number): number {
  const next = index + move;
  if (next >= 0 && next < size) return next;
  return input.pressed('up') || input.pressed('down') ? (next + size) % size : index;
}

export class Menu {
  private items: MenuItem[] = [];
  private index = 0;
  private readonly layer: Phaser.GameObjects.Container;
  private note = '';
  private log?: LogView | undefined;

  constructor(private readonly scene: Phaser.Scene, private readonly x: number, private readonly y: number, private readonly root: () => MenuItem[]) {
    this.layer = scene.add.container();
    this.open(root());
  }

  private open(items: MenuItem[], note = '', index = 0): void {
    this.items = items;
    this.note = note;
    this.index = index;
    this.draw();
  }

  /** Cambia las entradas sin mover la elección. */
  show(items: MenuItem[]): void {
    this.items = items;
    this.draw();
  }

  private back(): MenuItem {
    return { text: () => t('menu.back'), select: () => this.open(this.root()) };
  }

  /** Antes de una partida nueva: qué tan difícil. Empieza siempre en Normal. */
  askHard(next: (hard: boolean) => void): void {
    this.open([
      { text: () => t('hard.normal'), select: () => next(false) },
      { text: () => t('hard.hard'), select: () => next(true) },
      this.back(),
    ], `${t('hard.ask')}\n\n${t('hard.ask.note')}`);
  }

  /** Antes de una partida nueva: con o sin brújula. Empieza en lo que ya estaba elegido, para no cambiarlo sin querer. */
  askCompass(start: () => void): void {
    const choose = (on: boolean) => () => {
      settings.compass = on;
      start();
    };
    this.open([
      { text: () => t('opt.yes'), select: choose(true) },
      { text: () => t('opt.no'), select: choose(false) },
      this.back(),
    ], `${t('compass.ask')}\n\n${t('compass.ask.note')}`, settings.compass ? 0 : 1);
  }

  /** Antes de una partida nueva: cuántos consejos. Empieza en lo que ya estaba elegido. */
  askHints(start: () => void): void {
    const choose = (mode: HintMode): MenuItem => ({
      text: () => `${t(`hints.${mode}`)}${mode === 'always' ? ` (${t('hints.best')})` : ''}`,
      select: () => {
        settings.hints = mode;
        start();
      },
    });
    this.open([...HINT_MODES.map(choose), this.back()], `${t('hints.ask')}\n\n${t('hints.ask.note')}`, HINT_MODES.indexOf(settings.hints));
  }

  /** Unas pocas opciones bajo un texto, con la de volver al final. */
  ask(note: string, items: MenuItem[]): void {
    this.open([...items, this.back()], note);
  }

  openControls(): void {
    this.open([this.back()], `${t('controls.keyboard')}\n\n${t('controls.gamepad')}`);
  }

  /** El registro ocupa la pantalla y manda mientras está abierto. */
  openLog(): void {
    this.layer.removeAll(true);
    this.log = new LogView(this.scene, this.layer, () => {
      this.log?.destroy();
      this.log = undefined;
      audio.sfx('select');
      this.open(this.root());
    });
  }

  openOptions(): void {
    const volume = (key: 'music' | 'sfx') => (direction: number) => {
      settings[key] = Phaser.Math.Clamp(Math.round((settings[key] + direction * 0.1) * 10) / 10, 0, 1);
      audio.applyVolume();
    };
    const toggle = (key: 'calm' | 'assist' | 'compass' | 'soft') => () => {
      settings[key] = !settings[key];
    };
    const turnHints = (direction = 1) => {
      settings.hints = HINT_MODES[(HINT_MODES.indexOf(settings.hints) + direction + HINT_MODES.length) % HINT_MODES.length] ?? 'always';
    };
    const swapLang = () => {
      settings.lang = settings.lang === 'es' ? 'en' : 'es';
    };
    const swapArt = () => {
      settings.classicArt = !settings.classicArt;
      applyArt(this.scene.textures);
    };
    const swapMusic = () => {
      settings.classicMusic = !settings.classicMusic;
      audio.restart();
    };
    const yes = (value: boolean) => t(value ? 'opt.yes' : 'opt.no');
    const bar = (value: number) => `${Math.round(value * 10)}/10`;
    this.open([
      { text: () => t('opt.lang'), select: swapLang, adjust: swapLang },
      { text: () => `« ${t('opt.music')}: ${bar(settings.music)} »`, adjust: volume('music') },
      { text: () => `${t('opt.tunes')}: ${t(settings.classicMusic ? 'opt.tunes.classic' : 'opt.tunes.fine')}`, select: swapMusic, adjust: swapMusic },
      { text: () => `« ${t('opt.sfx')}: ${bar(settings.sfx)} »`, adjust: volume('sfx') },
      { text: () => `${t('opt.art')}: ${t(settings.classicArt ? 'opt.art.classic' : 'opt.art.fine')}`, select: swapArt, adjust: swapArt },
      { text: () => `${t('opt.compass')}: ${yes(settings.compass)}`, select: toggle('compass'), adjust: toggle('compass') },
      { text: () => `« ${t('opt.hints')}: ${t(`hints.${settings.hints}`)} »`, select: () => turnHints(), adjust: turnHints },
      { text: () => `${t('opt.calm')}: ${yes(settings.calm)}`, select: toggle('calm'), adjust: toggle('calm') },
      { text: () => `${t('opt.soft')}: ${yes(settings.soft)}`, select: toggle('soft'), adjust: toggle('soft') },
      { text: () => `${t('opt.assist')}: ${yes(settings.assist)}`, select: toggle('assist'), adjust: toggle('assist') },
      this.back(),
    ]);
  }

  private draw(): void {
    this.layer.removeAll(true);
    let y = this.y;
    if (this.note) {
      const note = centered(this.scene, this.x, 0, this.note, COLOR.cream);
      if (note.height > 260) note.setLineSpacing(-6);
      const height = note.height + 14 + this.items.length * LINE_HEIGHT;
      note.y = Math.round((VIEW_H - height) / 2);
      const back = this.scene.add.graphics();
      panel(back, this.x - 200, note.y - 12, 400, height + 24, 1);
      this.layer.add([back, note]);
      y = note.y + note.height + 12;
    }
    if (!this.note && y + this.items.length * LINE_HEIGHT > SHEET.y + SHEET.h + 8) {
      const back = this.scene.add.graphics();
      panel(back, this.x - SHEET.w / 2, SHEET.y, SHEET.w, SHEET.h, 1);
      this.layer.add(back);
      y = Math.round(SHEET.y + (SHEET.h - this.items.length * LINE_HEIGHT) / 2) + 4;
    }
    this.items.forEach((item, i) => {
      const chosen = i === this.index;
      this.layer.add(centered(this.scene, this.x, y + i * LINE_HEIGHT, chosen ? `▸ ${item.text()}` : item.text(), chosen ? COLOR.gold : COLOR.grey));
    });
  }

  tick(): void {
    if (this.log) return this.log.tick();
    const move = Number(input.nudged('down')) - Number(input.nudged('up'));
    const side = Number(input.pressed('right')) - Number(input.pressed('left'));
    const item = this.items[this.index];
    if (move) {
      const next = step(this.index, move, this.items.length);
      if (next === this.index) return;
      this.index = next;
      audio.sfx('select');
      this.draw();
    } else if (side && item?.adjust) {
      item.adjust(side);
      saveSettings();
      audio.sfx('select');
      this.draw();
    } else if ((input.pressed('interact') || input.pressed('jump') || input.pressed('attack')) && item?.select) {
      audio.sfx('select');
      item.select();
      saveSettings();
      if (this.layer.active && !this.log) this.draw();
    }
  }

  setDepth(depth: number): void {
    this.layer.setDepth(depth);
  }

  destroy(): void {
    this.layer.destroy();
  }
}
