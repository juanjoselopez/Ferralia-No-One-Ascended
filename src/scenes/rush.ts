/**
 * Las pantallas del boss rush entre un combate y otro: elegir rival, la previa, la victoria, la derrota y el final.
 * El combate mismo ocurre en la escena del juego, en la sala del rival.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, VIEW_H, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { neededFor, stock } from '../core/scenery';
import { state } from '../core/state';
import { getRoom } from '../data/rooms';
import { t } from '../i18n';
import { clock, faceBox, heatOf, levelRow, type Part, prizeRow, purse, sign, warning } from '../rush/pieces';
import { describe } from '../rush/rewards';
import { FINALS, rivalOf } from '../rush/roster';
import { MIRI_CARDS, MOST_FIGHTS, type Offer, rush, type Spoils, TOP_LEVEL } from '../rush/run';
import { Effects } from '../systems/effects';
import { input } from '../systems/input';
import { faceOf } from '../ui/dialogueBox';
import { Menu, type MenuItem } from '../ui/menu';
import { Notebook } from '../ui/notebook';
import { bigTitle, centered, label, panel, wrap } from '../ui/widgets';
import { drawHorizon } from './title';

export type RushArrival = { screen: 'choose' | 'lost' } | { screen: 'won'; spoils: Spoils | undefined };

const CARD = { w: 200, h: 208, gap: 6, y: 33 } as const;
const cardX = (i: number, count: number): number => Math.round((VIEW_W - count * CARD.w - (count - 1) * CARD.gap) / 2) + i * (CARD.w + CARD.gap);
const FACE = 84;
const DETAIL = { x: 14, y: 246, w: VIEW_W - 28, h: 92 } as const;
/** Un momento sin responder, para no elegir con la pulsación que venía de antes. */
const READY_MS = 350;

const confirmed = (): boolean => input.pressed('interact') || input.pressed('jump') || input.pressed('attack');

export class RushScene extends Phaser.Scene {
  private layer!: Phaser.GameObjects.Container;
  private horizon!: Phaser.GameObjects.TileSprite;
  private chosen = 0;
  private ready = 0;
  private menu?: Menu | undefined;
  private paused?: { menu: Menu; back: Phaser.GameObjects.Graphics } | undefined;
  private notebook?: Notebook | undefined;
  /** Miri viene al próximo combate. */
  private helped = false;
  private leaving = false;
  private act: () => void = () => undefined;

  constructor() {
    super('rush');
  }

  create(arrival: RushArrival): void {
    this.menu = undefined;
    this.paused = undefined;
    this.notebook = undefined;
    this.leaving = false;
    this.chosen = Math.min(1, (rush.data?.offers.length ?? 1) - 1);
    drawHorizon(this).setTint(0x8878a0);
    this.horizon = this.children.list.at(-1) as Phaser.GameObjects.TileSprite;
    this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x140e22, 0.72).setOrigin(0);
    new Effects(this).motes(0xffb070, true, 12);
    this.layer = this.add.container();
    this.cameras.main.fadeIn(280, 13, 10, 24);
    if (arrival.screen === 'won' && arrival.spoils) this.won(arrival.spoils);
    else if (arrival.screen === 'lost') this.lost();
    else this.choose();
  }

  /** Cambia de pantalla: borra la anterior y espera un momento antes de escuchar. */
  private clear(act: () => void): void {
    this.menu?.destroy();
    this.menu = undefined;
    this.tweens.killAll();
    this.layer.removeAll(true).setAlpha(1);
    this.ready = READY_MS;
    this.act = act;
  }

  private put(...parts: (Part | Part[])[]): void {
    this.layer.add(parts.flat());
  }

  override update(_time: number, delta: number): void {
    this.horizon.tilePositionX += delta * 0.006;
    if (this.leaving) return;
    if (this.notebook) {
      if (input.pressed('map') || input.pressed('pause') || input.pressed('notes') || input.pressed('tools')) {
        this.notebook.destroy();
        this.notebook = undefined;
        audio.sfx('select');
      } else this.notebook.tick();
      return;
    }
    if (this.paused) {
      if (input.pressed('pause')) this.unpause();
      else this.paused.menu.tick();
      return;
    }
    this.ready -= delta;
    if (this.ready > 0) return;
    this.act();
  }

  // -------------------------------------------------------------- elegir

  private choose(): void {
    rush.dress();
    this.helped = false;
    audio.music('grid');
    this.clear(() => this.browse());
    this.drawChoice();
  }

  private browse(): void {
    const { offers = [] } = rush.data ?? {};
    const move = Number(input.nudged('right')) - Number(input.nudged('left'));
    if (move) {
      const next = Phaser.Math.Clamp(this.chosen + move, 0, offers.length - 1);
      if (next === this.chosen) return;
      this.chosen = next;
      audio.sfx('select');
      this.drawChoice();
    } else if (confirmed()) {
      const offer = offers[this.chosen];
      if (offer) this.versus(offer);
    } else if (input.pressed('pause')) this.pause();
    else if (input.pressed('tools') || input.pressed('notes') || input.pressed('map')) {
      audio.sfx('select');
      this.notebook = new Notebook(this, input.pressed('notes') ? 'skills' : 'tools', { room: '', x: 0, y: 0 });
    }
  }

  private drawChoice(): void {
    const { data } = rush;
    if (!data) return;
    this.layer.removeAll(true);
    this.put(
      label(this, 16, 6, `${t('rush.fight')} ${data.won + 1}/${MOST_FIGHTS}`, COLOR.grey),
      centered(this, VIEW_W / 2, 6, t('rush.choose'), COLOR.gold),
      purse(this, VIEW_W - 16, 6, data),
      centered(this, VIEW_W / 2, VIEW_H - 21, t(`rush.keys.${input.device}`), COLOR.grey),
    );
    data.offers.forEach((offer, i) => this.put(this.card(offer, cardX(i, data.offers.length), i === this.chosen)));
    const offer = data.offers[this.chosen];
    if (!offer) return;
    const { name, card, text } = describe(data, offer.reward);
    const warn = warning(rivalOf(offer.rival), data.abilities);
    const back = this.add.graphics();
    panel(back, DETAIL.x, DETAIL.y, DETAIL.w, DETAIL.h);
    const heading = label(this, DETAIL.x + 12, DETAIL.y + 4, name, COLOR.gold);
    const body = label(this, DETAIL.x + 12, DETAIL.y + 22, wrap(this, text, DETAIL.w - 24));
    this.put(back, heading, label(this, heading.x + heading.width + 10, heading.y, card.kind, COLOR.teal), body);
    if (!warn) return;
    const notice = label(this, 0, heading.y, warn, 0xffc23c);
    notice.x = DETAIL.x + DETAIL.w - 12 - Math.round(notice.width);
    this.put(sign(this, notice.x - 22, heading.y + 3), notice);
  }

  private card(offer: Offer, x: number, chosen: boolean): Part[] {
    const { data } = rush;
    if (!data) return [];
    const rival = rivalOf(offer.rival);
    const y = CARD.y + (chosen ? 0 : 5);
    const g = this.add.graphics();
    if (chosen) g.fillStyle(COLOR.gold).fillRect(x - 2, y - 2, CARD.w + 4, CARD.h + 4);
    panel(g, x, y, CARD.w, CARD.h, 1);
    if (chosen) g.fillStyle(0x3a2850).fillRect(x + 3, y + 3, CARD.w - 6, CARD.h - 6);
    const middle = x + CARD.w / 2;
    const name = centered(this, middle, y + 116, t(rival.title), chosen ? COLOR.white : COLOR.cream);
    const prize = describe(data, offer.reward);
    const parts: Part[] = [
      g, ...levelRow(this, middle, y + 4, rival, offer.level),
      ...faceBox(this, middle - FACE / 2, y + 29, FACE, rival.face, chosen ? heatOf(offer.level) : 0x5a4a6e),
      name, this.add.graphics().fillStyle(0x5a4a6e).fillRect(x + 12, y + 138, CARD.w - 24, 1),
      ...prizeRow(this, x + 7, y + 147, CARD.w - 11, prize.frame, prize.card),
    ];
    if (warning(rival, data.abilities)) parts.push(sign(this, middle + FACE / 2 + 12, y + 32, 20));
    return parts;
  }

  // ----------------------------------------------------- antes de pelear

  private versus(offer: Offer): void {
    const { data } = rush;
    if (!data) return;
    const rival = rivalOf(offer.rival);
    audio.sfx('gate');
    this.clear(() => this.menu?.tick());
    const heat = heatOf(offer.level);
    const g = this.add.graphics();
    g.fillStyle(0x1c3a44).fillPoints([{ x: 0, y: 34 }, { x: 348, y: 34 }, { x: 288, y: 226 }, { x: 0, y: 226 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(0x45182c).fillPoints([{ x: 352, y: 34 }, { x: VIEW_W, y: 34 }, { x: VIEW_W, y: 226 }, { x: 292, y: 226 }] as Phaser.Math.Vector2[], true);
    g.fillStyle(COLOR.gold).fillPoints([{ x: 347, y: 34 }, { x: 353, y: 34 }, { x: 293, y: 226 }, { x: 287, y: 226 }] as Phaser.Math.Vector2[], true);
    g.fillRect(0, 33, VIEW_W, 1).fillRect(0, 226, VIEW_W, 1);
    const size = 134;
    const rook = this.add.container(0, 0, [...faceBox(this, 96, 48, size, faceOf('rook') ?? 'portrait/rook', COLOR.teal), centered(this, 96 + size / 2, 192, state.data.bronya ? 'Bronya' : 'Rook')]);
    const foe = this.add.container(0, 0, [...faceBox(this, 410, 48, size, rival.face, heat), centered(this, 410 + size / 2, 192, t(rival.title))]);
    const vs = label(this, 0, 0, 'VS', COLOR.white).setScale(3).setDropShadow(1, 1, COLOR.rust, 1);
    vs.setPosition(Math.round(VIEW_W / 2 - vs.width / 2), 96);
    this.put(g, rook, foe, vs, label(this, 16, 8, `${t('rush.fight')} ${data.won + 1}/${MOST_FIGHTS}`, COLOR.grey), levelRow(this, VIEW_W / 2, 8, rival, offer.level), purse(this, VIEW_W - 16, 8, data));
    rook.x = -260;
    foe.x = 260;
    vs.setAlpha(0);
    this.tweens.add({ targets: [rook, foe], x: 0, duration: 260, ease: 'Cubic.out', onComplete: () => {
      audio.sfx('clank');
      this.cameras.main.shake(130, 0.006);
      vs.setAlpha(1);
    } });

    const prize = describe(data, offer.reward);
    const warn = warning(rival, data.abilities);
    this.put(label(this, 330, 234, `${t('rush.prize')}:`, COLOR.grey), prizeRow(this, 330, 258, 300, prize.frame, prize));
    if (warn) {
      const text = label(this, 354, 308, wrap(this, warn, 276), 0xffc23c);
      this.put(sign(this, 330, 312), text);
    }
    // Hay rivales que no caen a golpes: ahí sus bombas no harían nada, y las cartas se guardan para otro.
    const callable = data.cards >= MIRI_CARDS && !rival.gentle;
    const items = (): MenuItem[] => [
      { text: () => t('rush.start'), select: () => this.fight(offer) },
      ...(callable ? [{ text: () => `${t('rush.miri')}: ${t(this.helped ? 'opt.yes' : 'opt.no')}`, select: () => this.callMiri(), adjust: () => this.callMiri() }] : []),
      { text: () => t('rush.back'), select: () => this.choose() },
    ];
    this.menu = new Menu(this, 160, 246, items);
    if (data.cards >= MIRI_CARDS) this.put(centered(this, 160, 314, t(callable ? 'rush.miri.use' : 'rush.miri.no'), COLOR.grey));
  }

  /** Miri aparece al lado de Rook si se la llama. */
  private callMiri(): void {
    this.helped = !this.helped;
    this.layer.list.filter(({ name }) => name === 'miri').forEach((part) => part.destroy());
    if (!this.helped) return;
    const box = this.add.container(0, 0, faceBox(this, 18, 116, 66, 'portrait/miri', 0xe89a5c)).setName('miri');
    this.layer.add(box);
    box.x = -90;
    this.tweens.add({ targets: box, x: 0, duration: 220, ease: 'Back.out' });
    audio.sfx('jet');
  }

  private fight(offer: Offer): void {
    this.leaving = true;
    const { room, spawn = 'left' } = rush.engage(offer, this.helped);
    audio.music('none');
    audio.sfx('roar');
    this.cameras.main.fadeOut(380, 13, 10, 24);
    const ready = stock(this.textures, neededFor(getRoom(room).backdrop));
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => void ready.then(() => {
      this.scene.launch('ui');
      this.scene.start('game', { room, spawn, by: 'fade' });
    }));
  }

  // ------------------------------------------------------ fin del combate

  private won({ offer, prize, ms, hits, heart, card, helped }: Spoils): void {
    const { data } = rush;
    if (!data) return this.quit();
    const rival = rivalOf(offer.rival);
    this.clear(() => confirmed() && this.after());
    this.ready = 900;
    audio.sfx('ability');
    const back = this.add.graphics();
    panel(back, 40, 52, VIEW_W - 80, 270);
    const [frame, face] = faceBox(this, 66, 84, 110, rival.face, 0x5a4a6e);
    const level = rival.final ? levelRow(this, 121, 60, rival, offer.level) : centered(this, 121, 60, `${t('status.level')} 1`, COLOR.grey);
    (face as Phaser.GameObjects.Image).setTint(0x77708c);
    this.put(back, bigTitle(this, 6, t('rush.won'), 2).setTint(COLOR.gold), frame ?? [], face ?? [], level, centered(this, 121, 200, wrap(this, t(rival.title), 160)));
    this.put(
      label(this, 66, 246, `${t('rush.time')}: ${clock(ms)}`, COLOR.grey),
      label(this, 66, 264, `${t('rush.hits')}: ${hits}`, COLOR.grey),
      label(this, 66, 282, `${t('rush.won.count')}: ${data.won}/${MOST_FIGHTS}`, COLOR.grey),
    );
    this.put(label(this, 226, 60, t('rush.prize'), COLOR.gold), this.reveal(prizeRow(this, 226, 84, 350, prize.frame, prize), 200, 'ability'), this.reveal([label(this, 226, 132, wrap(this, prize.text, 352))], 260));
    let y = 236;
    if (heart) {
      this.put(this.reveal([this.add.image(236, y + 11, ATLAS, 'item/heal/0').setScale(1.6), label(this, 256, y, t('rush.heart.gain'), COLOR.teal)], 650, 'pickup'));
      y += 26;
    }
    if (card) {
      const image = this.add.image(236, y + 11, ATLAS, 'item/miricard/0').setScale(1.4);
      const have = `${t('rush.card.gain')} (${Math.min(data.cards, MIRI_CARDS)}/${MIRI_CARDS})`;
      this.put(this.reveal([image, label(this, 256, y, have, 0xf0a868)], heart ? 1050 : 650, 'glint'));
      y += 22;
      if (data.cards >= MIRI_CARDS) this.put(this.reveal([label(this, 256, y, t('rush.card.ready'), COLOR.grey)], heart ? 1250 : 850));
    }
    if (helped) this.put(faceBox(this, 510, 236, 56, 'portrait/miri_laugh', 0xe89a5c));
    this.put(centered(this, VIEW_W / 2, 330, `▸ ${t('rush.next')}`, COLOR.gold));
  }

  /** Aparece después de un momento, con un sonido. */
  private reveal(parts: Part[], delay: number, sound?: 'ability' | 'pickup' | 'glint'): Part[] {
    parts.forEach((part) => part.setAlpha(0));
    this.tweens.add({ targets: parts, alpha: 1, delay, duration: 220, onStart: () => sound && audio.sfx(sound) });
    return parts;
  }

  private after(): void {
    audio.sfx('select');
    if (rush.complete) this.crown();
    else this.choose();
  }

  // --------------------------------------------------- fin de la partida

  private lost(): void {
    const { offer } = rush;
    this.finish(state.data.bronya ? t('rush.lost').replace('Rook', 'Bronya') : t('rush.lost'), COLOR.red, offer && `${t('rush.lost.by')}: ${t(rivalOf(offer.rival).title)} · ${t('status.level')} ${offer.level}`);
    audio.sfx('lanternOff');
  }

  private crown(): void {
    this.finish(t('rush.crown'), COLOR.gold, t('rush.crown.text'));
    audio.music('hope');
    audio.sfx('ability');
  }

  /** Resumen: cuánto se llegó y con qué. */
  private finish(title: string, tint: number, text: string | undefined): void {
    const { data } = rush;
    if (!data) return this.quit();
    this.clear(() => this.menu?.tick());
    this.ready = 700;
    const back = this.add.graphics();
    panel(back, 40, 60, VIEW_W - 80, 212);
    this.put(back, bigTitle(this, 12, title, 2).setTint(tint));
    if (text) this.put(centered(this, VIEW_W / 2, 68, text, COLOR.cream));
    this.put(faceBox(this, 64, 98, FACE, faceOf('rook', tint === COLOR.red ? undefined : 'glad') ?? 'portrait/rook', COLOR.teal));
    const tops = FINALS.filter(({ id }) => (data.beaten[id] ?? 0) >= TOP_LEVEL).length;
    const facts = [`${t('rush.won.count')}: ${data.won}/${MOST_FIGHTS}`, `${t('rush.tops')}: ${tops}/${FINALS.length}`, `${t('rush.time')}: ${clock(data.ms)}`];
    this.put(facts.map((fact, i) => label(this, 170, 92 + i * 19, fact)));
    // Todo lo que alcanzó a juntar.
    const icons = rush.gear();
    this.put(icons.map((frame, i) => {
      const icon = this.add.image(180 + (i % 18) * 23, 166 + Math.floor(i / 18) * 23, ATLAS, frame);
      return icon.setScale(Math.min(1.3, 20 / Math.max(icon.width, icon.height)));
    }));
    // Los trece que cierran capítulo, con un rombo por nivel vencido.
    FINALS.forEach(({ id, face }, i) => {
      const level = data.beaten[id] ?? 0;
      const x = 55 + i * 41;
      const [frame, portrait] = faceBox(this, x, 208, 32, face, level ? heatOf(level) : 0x3a2c50) as [Part, Phaser.GameObjects.Image];
      if (!level) portrait.setTint(0x584d6c);
      this.put(frame, portrait, centered(this, x + 16, 243, '◆'.repeat(level), heatOf(level)));
    });
    this.menu = new Menu(this, VIEW_W / 2, 284, () => [
      { text: () => t('rush.new'), select: () => (rush.start(data.bronya), this.choose()) },
      { text: () => t('rush.quit'), select: () => this.quit() },
    ]);
  }

  // --------------------------------------------------------------- pausa

  private pause(): void {
    audio.sfx('select');
    const back = this.add.graphics().fillStyle(0x0d0a18, 0.8).fillRect(0, 0, VIEW_W, VIEW_H);
    panel(back, 150, 90, VIEW_W - 300, 180);
    const menu: Menu = new Menu(this, VIEW_W / 2, 130, () => [
      { text: () => t('menu.resume'), select: () => this.unpause() },
      { text: () => t('menu.controls'), select: () => menu.openControls() },
      { text: () => t('menu.options'), select: () => menu.openOptions() },
      { text: () => t('rush.retreat'), select: () => this.quit() },
    ]);
    back.setDepth(20);
    menu.setDepth(21);
    this.paused = { menu, back };
  }

  private unpause(): void {
    this.paused?.menu.destroy();
    this.paused?.back.destroy();
    this.paused = undefined;
    this.ready = 120;
    // Las opciones pudieron cambiar el idioma o los botones.
    this.drawChoice();
  }

  private quit(): void {
    this.leaving = true;
    rush.leave();
    this.scene.start('title');
  }
}
