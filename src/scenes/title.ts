/** Pantallas de inicio y de cierre. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH, VIEW_H, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { neededFor, stock } from '../core/scenery';
import { settings, state } from '../core/state';
import { getRoom } from '../data/rooms';
import { t } from '../i18n';
import { PERSON_FEET } from '../entities/actor';
import { Effects } from '../systems/effects';
import { rush } from '../rush/run';
import { resumeSpot } from '../systems/rescue';
import { type Action, input } from '../systems/input';
import { Menu, type MenuItem } from '../ui/menu';
import { bigTitle, centered } from '../ui/widgets';
import type { Arrival } from './game';

/** Arriba dos veces y abajo nueve: la partida nueva empieza con la apariencia secreta. */
const SECRET: readonly Action[] = ['up', 'up', ...Array<Action>(9).fill('down')];

/** Fondo del abismo con los ocho complejos humeando. Siempre el cuadro entero: jugando, a estas mismas imágenes se les agrega un recorte. */
export function drawHorizon(scene: Phaser.Scene): Phaser.GameObjects.TileSprite {
  for (const layer of ['sky', 'far', 'mid']) scene.add.image(0, 0, `abyss-${layer}`, '__BASE').setOrigin(0);
  return scene.add.tileSprite(0, 0, VIEW_W, VIEW_H, 'abyss-near', '__BASE').setOrigin(0);
}

/** El cielo que se ve cuando ya no hay humo. */
function starlight(scene: Phaser.Scene): void {
  const g = scene.add.graphics();
  for (let i = 0; i < 120; i++) {
    const [x, y] = [(i * 151 + 37) % VIEW_W, (i * i * 7 + i * 29) % 170];
    g.fillStyle(i % 5 ? 0xfff0d0 : 0xbfe0ff, 0.5 + (i % 4) * 0.14).fillRect(x, y, i % 11 ? 1 : 2, i % 11 ? 1 : 2);
  }
}

function person(scene: Phaser.Scene, id: string, x: number, y: number): void {
  scene.add.sprite(x, y, ATLAS, `${id}/idle/0`).setOrigin(0.5, PERSON_FEET / 64).setDepth(DEPTH.player).play(`${id}/idle`);
}

export class TitleScene extends Phaser.Scene {
  private menu?: Menu | undefined;
  private secret = false;
  private progress = 0;

  constructor() {
    super('title');
  }

  create(): void {
    this.menu = undefined;
    this.secret = false;
    this.progress = 0;
    drawHorizon(this);
    this.add.graphics().fillStyle(0x0c0a1c).fillRect(0, 332, VIEW_W, 28).fillStyle(0x3a2c50).fillRect(0, 332, VIEW_W, 1);
    const last = settings.seen.at(-1);
    if (last === 'dawn') starlight(this);
    person(this, 'rook', 92, 333);
    // Con «Óxido» queda una sola figura, y un farol.
    if (last === 'rust') this.add.image(122, 333, ATLAS, 'prop/lamppost12').setOrigin(0.5, 1).setScale(0.6);
    else person(this, 'miri', 128, 333);
    new Effects(this).motes(0xffc0a0, true, 9);
    bigTitle(this, 38, t('title.name'), 4).setDropShadow(1, 1, COLOR.rust, 1).setDepth(DEPTH.light);
    // Sombra detrás del menú para que se lea sobre las chimeneas.
    this.add.graphics().fillStyle(0x0c0a1c, 0.62).fillRect(170, 178, 300, 134);
    centered(this, VIEW_W / 2, 126, t('title.sub'), COLOR.gold).setDepth(DEPTH.light);
    centered(this, VIEW_W / 2, 336, t('title.version'), COLOR.grey).setDepth(DEPTH.light);
    this.menu = new Menu(this, VIEW_W / 2, 190, () => this.items());
    this.menu.setDepth(DEPTH.light);
    audio.music('title');
  }

  /** El código se lee de las acciones del juego: sirve con teclado, con control y con los botones táctiles. */
  private readSecret(): void {
    if (!this.menu || this.secret) return;
    const step = input.active().find((action) => input.pressed(action));
    if (!step) return;
    if (step === SECRET[this.progress]) this.progress++;
    else this.progress = step === 'up' ? (this.progress === 2 ? 2 : 1) : 0;
    if (this.progress < SECRET.length) return;
    this.secret = true;
    audio.sfx('chime0');
    centered(this, VIEW_W / 2, 313, 'BRONYA', 0xb9caff).setDepth(DEPTH.light);
  }

  private items(): MenuItem[] {
    const items: MenuItem[] = [
      { text: () => t('title.new'), select: () => this.menu?.askHard((hard) => this.menu?.askCompass(() => this.menu?.askHints(() => this.begin(true, hard)))) },
      { text: () => t('rush.title'), select: () => this.askRush() },
      { text: () => t('title.options'), select: () => this.menu?.openOptions() },
      { text: () => t('menu.controls'), select: () => this.menu?.openControls() },
      { text: () => t('title.credits'), select: () => this.scene.start('credits') },
    ];
    if (state.hasSave()) items.unshift({ text: () => t('title.continue'), select: () => this.begin(false) });
    return items;
  }

  /** El boss rush tiene su propia partida, aparte de la historia. El código secreto vale para una nueva. */
  private askRush(): void {
    const play = (start: () => void) => () => {
      start();
      this.menu = undefined;
      this.scene.start('rush', { screen: 'choose' });
    };
    this.menu?.ask(t('rush.about'), [
      ...(rush.hasSave() ? [{ text: () => t('rush.continue'), select: play(() => rush.resume()) }] : []),
      { text: () => t('rush.new'), select: play(() => rush.start(this.secret)) },
    ]);
  }

  private begin(fresh: boolean, hard = false): void {
    if (fresh) { state.newGame(); state.data.bronya = this.secret; state.data.hard = hard; }
    else state.load();
    const { menu } = this;
    this.menu = undefined;
    menu?.setDepth(-1);
    const arrival: Arrival = fresh ? state.data.checkpoint : resumeSpot();
    this.cameras.main.fadeOut(400, 13, 10, 24);
    const ready = stock(this.textures, neededFor(getRoom(arrival.room).backdrop));
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => void ready.then(() => {
      this.scene.launch('ui');
      this.scene.start('game', arrival);
    }));
  }

  override update(): void {
    this.readSecret();
    this.menu?.tick();
  }
}

export class CreditsScene extends Phaser.Scene {
  private menu!: Menu;

  constructor() {
    super('credits');
  }

  create(): void {
    drawHorizon(this).setTint(0x8080a0);
    this.add.graphics().fillStyle(0x0c0a1c, 0.6).fillRect(110, 54, 420, 250);
    audio.music('title');
    this.cameras.main.fadeIn(800, 13, 10, 24);
    centered(this, VIEW_W / 2, 66, t('title.name'), COLOR.gold);
    centered(this, VIEW_W / 2, 94, t('title.sub'));
    centered(this, VIEW_W / 2, 140, t('end.idea'));
    centered(this, VIEW_W / 2, 162, t('end.made'));
    centered(this, VIEW_W / 2, 186, 'Phaser 4 (MIT) · Jersey 10 (OFL)', COLOR.grey);
    centered(this, VIEW_W / 2, 208, t('end.sounds'), COLOR.grey);
    centered(this, VIEW_W / 2, 224, 'VCSL · Virtuosity Drums (CC0)', COLOR.grey);
    this.menu = new Menu(this, VIEW_W / 2, 262, () => [
      { text: () => t('menu.quit'), select: () => this.scene.start('title') },
    ]);
  }

  override update(): void {
    this.menu.tick();
  }
}
