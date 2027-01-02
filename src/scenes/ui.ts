/** Interfaz sobre el juego. Sigue activa aunque la sala cambie o esté en pausa. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, TILE, VIEW_H, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { getRoom } from '../data/rooms';
import { type SkillDef, type WeaponId, WEAPONS } from '../data/skills';
import { listen } from '../core/listen';
import { DEV_EVENT } from '../dev/event';
import { state, type Tally } from '../core/state';
import type { RoomDef } from '../core/types';
import type { BossView } from '../entities/boss';
import { t, type TextKey } from '../i18n';
import { rush } from '../rush/run';
import { input } from '../systems/input';
import { lastBeacon, safeSpot } from '../systems/rescue';
import { Barks } from '../ui/barks';
import { Curtain } from '../ui/curtain';
import { DialogueBox } from '../ui/dialogueBox';
import type { Bearing } from '../ui/guideLabel';
import { Hud } from '../ui/hud';
import { Menu, type MenuItem } from '../ui/menu';
import type { Spot } from '../ui/map';
import { Notebook, type PageId } from '../ui/notebook';
import { TravelMap } from '../ui/travel';
import { bigTitle, centered, panel, wrap } from '../ui/widgets';
import type { GameScene, Passage } from './game';

const BAR_H = 34;
/** Recuadro de un Faro: descansar, viajar o volver. */
const BEACON_BOX = { y: 104, w: 240, h: 128 } as const;
export class UiScene extends Phaser.Scene {
  private dialogue!: DialogueBox;
  private hud!: Hud;
  private room?: RoomDef;
  private menu?: { menu: Pick<Menu, 'tick' | 'destroy'>; layer?: Phaser.GameObjects.Container } | undefined;
  private shade?: Phaser.GameObjects.Rectangle;
  private subtitle?: Phaser.GameObjects.BitmapText;
  private notebook?: Notebook | undefined;
  private bars: Phaser.GameObjects.Rectangle[] = [];
  /** Pantalla de derrota; `ready` evita elegir por accidente al seguir pulsando. */
  private death?: { menu: Menu; layer: Phaser.GameObjects.Container; ready: number } | undefined;
  /** Tarjetas a pantalla completa que esperan una pulsación. */
  private card?: { ready: number; close: () => void } | undefined;
  private cinematic = false;
  /** Telón negro que tapa el cambio de sala. */
  private curtain!: Curtain;
  private barks!: Barks;

  constructor() {
    super('ui');
  }

  create(): void {
    this.menu = undefined;
    this.notebook = undefined;
    this.card = undefined;
    this.death = undefined;
    this.cinematic = false;
    this.dialogue = new DialogueBox(this);
    this.hud = new Hud(this);
    this.barks = new Barks(this);
    this.bars = [-BAR_H, VIEW_H].map((y) => this.add.rectangle(0, y, VIEW_W, BAR_H, 0x000000).setOrigin(0).setDepth(40));
    this.curtain = new Curtain(this, 75);
    // Al cambiar de pestaña el juego se pausa solo.
    const autoPause = () => {
      if (document.hidden && this.scene.isActive('game') && !this.death) this.openMenu();
    };
    document.addEventListener('visibilitychange', autoPause);
    listen(this, Phaser.Scenes.Events.SHUTDOWN, () => document.removeEventListener('visibilitychange', autoPause));
  }

  private get game_(): GameScene {
    return this.scene.get('game') as GameScene;
  }

  override update(_time: number, delta: number): void {
    // El mareo es de Rook, no de los menús.
    if (this.menu || this.notebook || this.death) input.mirrored = false;
    const playing = this.scene.isActive('game');
    this.dialogue.tick(delta);
    const hidden = this.dialogue.open || this.cinematic || Boolean(this.card) || Boolean(this.death) || !playing;
    this.hud.tick(delta, this.room, playing ? this.game_.player : undefined, hidden, playing ? (this.game_.sun?.heat ?? this.game_.air?.choke) : undefined, playing ? this.game_.eco?.suited : undefined);
    this.barks.tick(delta, this.dialogue.open || Boolean(this.card) || Boolean(this.death) || !playing);
    if (this.death) {
      this.death.ready -= delta;
      if (this.death.ready <= 0) this.death.menu.tick();
      return;
    }
    if (this.card) {
      this.card.ready -= delta;
      if (this.card.ready <= 0 && (input.pressed('interact') || input.pressed('jump') || input.pressed('attack'))) this.card.close();
      return;
    }
    if (this.notebook) {
      if (input.pressed('map') || input.pressed('pause') || input.pressed('notes') || input.pressed('tools')) this.closeNotebook();
      else this.notebook.tick();
      return;
    }
    if (this.menu) {
      if (input.pressed('pause')) this.closeMenu();
      else this.menu.menu.tick();
      return;
    }
    if (!playing || this.cinematic) return;
    if (input.pressed('pause')) this.openMenu();
    else if (this.dialogue.open) return;
    else if (input.pressed('map')) this.openNotebook('map');
    else if (input.pressed('notes')) this.openNotebook('status');
    else if (input.pressed('tools')) this.openNotebook('tools');
  }

  // --------------------------------------------------------- pausa y cuaderno

  private openMenu(): void {
    if (this.menu) return;
    this.scene.pause('game');
    audio.sfx('select');
    const g = this.add.graphics().fillStyle(0x0d0a18, 0.78).fillRect(0, 0, VIEW_W, VIEW_H);
    panel(g, 100, 40, VIEW_W - 200, VIEW_H - 80);
    const layer = this.add.container(0, 0, [g, centered(this, VIEW_W / 2, 52, t('menu.paused'), COLOR.gold)]).setDepth(80);
    const menu: Menu = new Menu(this, VIEW_W / 2, 92, () => rush.on ? [
      { text: () => t('menu.resume'), select: () => this.closeMenu() },
      { text: () => t('menu.notebook'), select: () => (this.closeMenu(), this.openNotebook('tools')) },
      { text: () => t('menu.controls'), select: () => menu.openControls() },
      { text: () => t('menu.options'), select: () => menu.openOptions() },
      { text: () => t('rush.retreat'), select: () => this.quit() },
    ] : [
      { text: () => t('menu.resume'), select: () => this.closeMenu() },
      {
        text: () => t('menu.notebook'), select: () => {
          this.closeMenu();
          this.openNotebook('status');
        },
      },
      { text: () => t('menu.controls'), select: () => menu.openControls() },
      { text: () => t('menu.options'), select: () => menu.openOptions() },
      { text: () => t('menu.log'), select: () => menu.openLog() },
      ...(__NOTES__ ? [{ text: () => t('menu.dev'), select: () => dispatchEvent(new Event(DEV_EVENT)) }] : []),
      ...(this.game_.busy ? [] : [{ text: () => t('menu.again'), select: () => (this.closeMenu(), this.game_.again()) }]),
      { text: () => t('menu.retry'), select: () => this.retry() },
      ...this.beaconItem(() => {
        this.closeMenu();
        this.resetOverlay();
      }),
      { text: () => t('menu.quit'), select: () => this.quit() },
    ]);
    menu.setDepth(81);
    this.menu = { menu, layer };
  }

  /** Junto a un Faro: descansar o viajar. */
  openBeacon(rest: () => void): void {
    if (this.menu) return;
    this.scene.pause('game');
    audio.sfx('select');
    const g = this.add.graphics().fillStyle(0x0d0a18, 0.5).fillRect(0, 0, VIEW_W, VIEW_H);
    panel(g, VIEW_W / 2 - BEACON_BOX.w / 2, BEACON_BOX.y, BEACON_BOX.w, BEACON_BOX.h);
    const menu = new Menu(this, VIEW_W / 2, BEACON_BOX.y + 42, () => [
      { text: () => t('ui.rest'), select: () => (this.closeMenu(), rest()) },
      { text: () => t('ui.travel'), select: () => (this.closeMenu(), this.openTravel()) },
      { text: () => t('menu.back'), select: () => this.closeMenu() },
    ]);
    menu.setDepth(81);
    this.menu = { menu, layer: this.add.container(0, 0, [g, centered(this, VIEW_W / 2, BEACON_BOX.y + 12, t('ui.beacon'), COLOR.gold)]).setDepth(80) };
  }

  /** Elige en el mapa el Faro al que viajar. */
  openTravel(): void {
    if (this.menu) return;
    this.scene.pause('game');
    audio.sfx('select');
    const menu = new TravelMap(this, this.spot, ({ id, beacon }) => {
      this.closeMenu();
      this.game_.travel({ room: id, spawn: beacon?.spawn ?? 'beacon', by: 'fade' });
    }, this.game_.compass.guide?.travel);
    this.menu = { menu };
  }

  private closeMenu(): void {
    this.menu?.menu.destroy();
    this.menu?.layer?.destroy();
    this.menu = undefined;
    this.scene.resume('game');
  }

  showDeath(): void {
    this.barks.clear();
    const { room } = safeSpot(state.data.checkpoint);
    const g = this.add.graphics().fillStyle(0x0d0a18, 0.86).fillRect(0, 0, VIEW_W, VIEW_H);
    const lantern = this.add.image(VIEW_W / 2, 58, ATLAS, 'prop/lantern/off').setOrigin(0.5, 0).setScale(2);
    const layer = this.add.container(0, 0, [
      g, lantern, bigTitle(this, 118, t('death.title'), 2),
      centered(this, VIEW_W / 2, 170, `${t('death.where')}: ${t(getRoom(room).name)}`, COLOR.grey),
    ]).setDepth(72).setAlpha(0);
    this.tweens.add({ targets: layer, alpha: 1, duration: 500 });
    audio.sfx('lanternOff');
    const menu = new Menu(this, VIEW_W / 2, 212, () => [
      { text: () => t('death.retry'), select: () => this.leaveDeath(() => this.game_.respawn()) },
      ...this.beaconItem(() => this.leaveDeath(() => undefined)),
      { text: () => t('death.quit'), select: () => this.leaveDeath(() => this.quit()) },
    ]);
    menu.setDepth(73);
    this.death = { menu, layer, ready: 600 };
  }

  /** «Volver al último Faro», si hay uno desde donde se pueda regresar hasta aquí. */
  private beaconItem(before: () => void): MenuItem[] {
    const spot = lastBeacon(this.room?.id ?? '');
    return spot ? [{ text: () => t('menu.beacon'), select: () => (before(), this.game_.returnToBeacon(spot)) }] : [];
  }

  private leaveDeath(then: () => void): void {
    this.death?.menu.destroy();
    this.death?.layer.destroy();
    this.death = undefined;
    then();
  }

  private retry(): void {
    this.closeMenu();
    this.resetOverlay();
    this.game_.respawn();
  }

  private quit(): void {
    if (this.menu) this.closeMenu();
    if (rush.on) rush.leave();
    this.scene.stop('game');
    this.scene.start('title');
  }

  /** Descarta diálogos y avisos a medias. */
  private resetOverlay(): void {
    const room = this.room;
    this.children.removeAll(true);
    this.create();
    if (room) this.room = room;
  }

  /** Dónde está Rook, para el mapa. */
  private get spot(): Spot {
    return { room: this.room?.id ?? 'dump', x: this.game_.player.x / TILE, y: this.game_.player.y / TILE };
  }

  private openNotebook(page: PageId): void {
    this.scene.pause('game');
    audio.sfx('select');
    this.notebook = new Notebook(this, page, this.spot);
  }

  private closeNotebook(): void {
    this.notebook?.destroy();
    this.notebook = undefined;
    this.scene.resume('game');
  }

  // --------------------------------------------- lo que usa la historia

  enterRoom(def: RoomDef, by?: Passage): void {
    // Detrás de una ola está el mismo lugar: no hace falta presentarlo otra vez.
    const fresh = this.room?.id !== def.id && by !== 'wave';
    this.room = def;
    this.hud.trackBoss(null);
    if (fresh && !def.cutscene && !rush.on) this.hud.roomName(def);
  }

  /** Barre la pantalla en el sentido de la marcha. */
  closeCurtain(by: Passage): Promise<void> {
    return this.curtain.close(by);
  }

  openCurtain(by: Passage): void {
    this.curtain.open(by);
  }

  get talking(): boolean {
    return this.dialogue.open;
  }

  talk(id: string, onLine?: (line: number) => void): Promise<void> {
    // Nadie conversa con quien acaba de caer: la escena de esta sala ya no sigue.
    if (this.game_.fallen) return new Promise(() => undefined);
    if (rush.on) return Promise.resolve();
    return this.dialogue.play(id, onLine);
  }

  /** Una conversación dicha al pasar: la partida sigue. */
  bark(id: string): Promise<void> {
    return rush.on ? Promise.resolve() : this.barks.play(id);
  }

  /** `extra` agrega un dato que no necesita traducción, como «2/4». */
  toast(key: TextKey, extra = ''): void {
    this.hud.toast(key, extra);
  }

  /** Aviso breve en una esquina: misiones y objetivos. */
  /** `tally`: cuánto se lleva, si es algo que alguna misión pide de a varios. */
  notice(heading: TextKey, body: TextKey, tally?: Tally): void {
    this.hud.notices.push({ heading: t(heading), body: `${t(body)}${tally ? ` · ${tally.have}/${tally.need}` : ''}`, color: COLOR.teal });
  }

  /** Cuánto se lleva de lo que pide una misión. Los avisos de la misma cuenta se reemplazan. */
  tally(quest: TextKey, { have, need }: Tally): void {
    this.hud.notices.push({ heading: t(quest), body: `${have}/${need}`, color: COLOR.teal, key: quest });
  }

  levelUp(weapon: WeaponId, level: number, skill: SkillDef): void {
    this.hud.notices.push({ heading: `${t(WEAPONS[weapon].name)} · ${t('status.level')} ${level}: ${t(skill.name)}`, body: t(skill.text), color: COLOR.gold });
  }

  /** Rumbo de la brújula. */
  guide(bearing: Bearing | undefined): void {
    this.hud.point(bearing);
  }

  cry(key: TextKey): void {
    this.hud.cry(key);
  }

  hint(key: TextKey, ms: number, extra = ''): void {
    this.hud.hint(key, ms, extra);
  }

  /** Aviso sobre el poder que falta contra un jefe. Sin `ms`, queda hasta que termine la pelea o se deje la sala. */
  warn(text: string, ms = Infinity): void {
    this.hud.warn(text, ms);
  }

  trackBoss(boss: BossView | null): void {
    this.hud.trackBoss(boss);
  }

  letterbox(on: boolean): void {
    if (rush.on) return;
    this.cinematic = on;
    this.bars.forEach((bar, i) => {
      const y = i === 0 ? (on ? 0 : -BAR_H) : on ? VIEW_H - BAR_H : VIEW_H;
      this.tweens.add({ targets: bar, y, duration: 500, ease: 'Sine.out' });
    });
  }

  private pause(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.time.delayedCall(ms, resolve);
    });
  }

  /** Muestra una tarjeta y espera a que la cierren. */
  private showCard(parts: Phaser.GameObjects.GameObject[], ready = 700): Promise<void> {
    const layer = this.add.container(0, 0, parts).setDepth(70).setAlpha(0);
    this.tweens.add({ targets: layer, alpha: 1, duration: 250 });
    return new Promise((resolve) => {
      this.card = {
        ready,
        close: () => {
          this.card = undefined;
          layer.destroy();
          resolve();
        },
      };
    });
  }

  showRelic(text: TextKey): Promise<void> {
    const g = this.add.graphics().fillStyle(0x0d0a18, 0.7).fillRect(0, 0, VIEW_W, VIEW_H);
    panel(g, 110, 116, VIEW_W - 220, 122);
    return this.showCard([
      g,
      this.add.image(VIEW_W / 2, 140, ATLAS, 'item/relic/0'),
      centered(this, VIEW_W / 2, 154, t('ui.relic'), COLOR.teal),
      centered(this, VIEW_W / 2, 182, wrap(this, t(text), VIEW_W - 260)),
    ]);
  }

  /** Telón negro que aguanta de una sala a la otra, para los créditos. */
  async blackout(on: boolean, ms = 700): Promise<void> {
    this.shade ??= this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x0a0814, 1).setOrigin(0).setDepth(74).setAlpha(0);
    const { shade } = this;
    this.tweens.killTweensOf(shade);
    this.tweens.add({ targets: shade, alpha: on ? 1 : 0, duration: ms });
    await this.pause(ms);
  }

  /** Muestra algo sobre el telón negro. Se puede pasar con un botón. */
  private async show(parts: Phaser.GameObjects.BitmapText[], ms: number): Promise<void> {
    parts.forEach((part) => part.setDepth(76).setAlpha(0));
    this.tweens.add({ targets: parts, alpha: 1, duration: 700 });
    const from = this.time.now;
    await new Promise<void>((resolve) => {
      const step = (): void => {
        const skip = this.time.now > from + 500 && (input.pressed('interact') || input.pressed('jump') || input.pressed('attack'));
        if (this.time.now < from + ms && !skip) return;
        this.events.off('update', step);
        resolve();
      };
      this.events.on('update', step);
    });
    this.tweens.add({ targets: parts, alpha: 0, duration: 420 });
    await this.pause(450);
    parts.forEach((part) => part.destroy());
  }

  /** El nombre del final, sobre negro. */
  endingTitle(ending: TextKey, ms: number): Promise<void> {
    return this.show([bigTitle(this, 128, t(ending), 3)], ms);
  }

  /** Lo que pasa en cada pueblo, en la franja de abajo. */
  caption(key?: TextKey): void {
    const old = this.subtitle;
    delete this.subtitle;
    if (old) this.tweens.add({ targets: old, alpha: 0, duration: 260, onComplete: () => old.destroy() });
    if (!key) return;
    this.subtitle = centered(this, VIEW_W / 2, VIEW_H - 28, t(key)).setDepth(73).setAlpha(0);
    this.tweens.add({ targets: this.subtitle, alpha: 1, duration: 500, delay: 250 });
  }

  credits(): Promise<void> {
    return this.show([centered(this, VIEW_W / 2, 118, t('end.credits'), COLOR.gold), centered(this, VIEW_W / 2, 152, t('end.idea')), centered(this, VIEW_W / 2, 176, t('end.made')), centered(this, VIEW_W / 2, 206, 'Phaser 4 (MIT) · Jersey 10 (OFL)', COLOR.grey), centered(this, VIEW_W / 2, 226, t('end.sounds'), COLOR.grey), centered(this, VIEW_W / 2, 246, 'VCSL · Virtuosity Drums (CC0)', COLOR.grey)], 6500);
  }

  /** Avisa que después de los créditos vuelve la víspera. */
  async eveCard(): Promise<void> {
    const g = this.add.graphics();
    const body = centered(this, VIEW_W / 2, 160, wrap(this, t('end.eve'), VIEW_W - 200)).setDepth(1);
    const high = Math.round(body.height);
    panel(g, 70, 124, VIEW_W - 140, high + 78);
    this.shade?.setDepth(69);
    await this.showCard([g, centered(this, VIEW_W / 2, 136, t('end.eve.title'), COLOR.gold), body, centered(this, VIEW_W / 2, 160 + high + 14, t(`end.eve.${input.device}`), COLOR.grey)], 1200);
    await this.closeCurtain('fade');
    this.shade?.destroy();
    delete this.shade;
  }

  abilityCard(name: TextKey, text: TextKey, heading: TextKey = 'ui.ability'): Promise<void> {
    audio.sfx('ability');
    const g = this.add.graphics().fillStyle(0x0d0a18, 0.7).fillRect(0, 0, VIEW_W, VIEW_H);
    const body = centered(this, VIEW_W / 2, 204, wrap(this, t(text), VIEW_W - 60));
    const bottom = Math.round(body.y + body.height + 12);
    g.fillStyle(0x1e4a50, 0.95).fillRect(0, 112, VIEW_W, bottom - 112);
    g.fillStyle(COLOR.teal).fillRect(0, 112, VIEW_W, 2).fillRect(0, bottom - 2, VIEW_W, 2);
    return this.showCard([
      g,
      centered(this, VIEW_W / 2, 122, t(heading), COLOR.teal),
      bigTitle(this, 146, t(name), 2),
      body,
      // El recordatorio del botón solo sirve si ya hay algo que ver en esa página.
      ...(state.data.abilities.length && heading !== 'ui.gears' ? [centered(this, VIEW_W / 2, bottom + 6, t(`tools.${input.device}`), COLOR.grey)] : []),
    ], 1200);
  }

  async bossIntro(name: TextKey, subtitle: TextKey): Promise<void> {
    const g = this.add.graphics().fillStyle(COLOR.ink, 0.9).fillRect(0, 128, VIEW_W, 84);
    g.fillStyle(COLOR.red).fillRect(0, 128, VIEW_W, 2).fillRect(0, 210, VIEW_W, 2);
    const title = bigTitle(this, 136, t(name), 2);
    const layer = this.add.container(-VIEW_W, 0, [g, title, centered(this, VIEW_W / 2, 184, t(subtitle), COLOR.red)]).setDepth(60);
    audio.sfx('warn');
    this.tweens.add({ targets: layer, x: 0, duration: 260, ease: 'Cubic.out' });
    await this.pause(1500);
    this.tweens.add({ targets: layer, x: VIEW_W, duration: 260, ease: 'Cubic.in', onComplete: () => layer.destroy() });
    await this.pause(260);
  }

  /** Barra de avance con cuenta atrás; se detiene mientras el juego está en pausa. */
  progress(title: TextKey, ms: number): Promise<void> {
    const text = centered(this, VIEW_W / 2, 14, t(title), COLOR.teal).setDepth(11);
    const g = this.add.graphics().setDepth(11);
    let elapsed = 0;
    return new Promise((resolve) => {
      const step = (_time: number, delta: number) => {
        if (!this.scene.isActive('game')) return;
        elapsed += delta;
        g.clear().fillStyle(COLOR.ink).fillRect(218, 34, 204, 10).fillStyle(COLOR.teal).fillRect(220, 36, Math.round(200 * Math.min(1, elapsed / ms)), 6);
        if (elapsed < ms && text.active) return;
        this.events.off('update', step);
        text.destroy();
        g.destroy();
        if (elapsed >= ms) resolve();
      };
      this.events.on('update', step);
    });
  }

  /** Título a pantalla completa: el del juego o el de un capítulo. */
  /** Entre un lugar y otro: pantalla negra con adónde se va y cuánto tiempo pasó. */
  async interlude(place: TextKey, when: TextKey): Promise<void> {
    await this.closeCurtain('fade');
    const lines = [centered(this, VIEW_W / 2, 150, t(when), COLOR.gold), centered(this, VIEW_W / 2, 176, t(place), COLOR.cream)];
    lines.forEach((line) => line.setDepth(76).setAlpha(0));
    this.tweens.add({ targets: lines, alpha: 1, duration: 600 });
    await this.pause(2300);
    this.tweens.add({ targets: lines, alpha: 0, duration: 450 });
    await this.pause(480);
    lines.forEach((line) => line.destroy());
  }

  async titleCard(name: TextKey = 'title.name', caption: TextKey = 'title.sub', scale = 4): Promise<void> {
    const title = bigTitle(this, scale > 3 ? 120 : 138, t(name), scale).setDepth(45).setAlpha(0);
    const subtitle = centered(this, VIEW_W / 2, scale > 3 ? 212 : 196, t(caption), COLOR.gold).setDepth(45).setAlpha(0);
    const shade = this.add.rectangle(0, 0, VIEW_W, VIEW_H, 0x0d0a18, 0.45).setOrigin(0).setDepth(44).setAlpha(0);
    audio.sfx('ability');
    this.tweens.add({ targets: [title, shade], alpha: 1, duration: 900 });
    this.tweens.add({ targets: subtitle, alpha: 1, duration: 900, delay: 1100 });
    await this.pause(4600);
    this.tweens.add({ targets: [title, subtitle, shade], alpha: 0, duration: 800 });
    await this.pause(850);
    [title, subtitle, shade].forEach((part) => part.destroy());
  }
}
