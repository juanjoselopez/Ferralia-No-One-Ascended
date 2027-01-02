/**
 * Red de Señales: desde un Faro se puede ir a cualquier otro que Rook ya conozca.
 * Se elige sobre el mismo mapa del cuaderno, con sus íconos y su leyenda: nadie tiene por qué saberse los nombres.
 */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, VIEW_H, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import type { RoomDef } from '../core/types';
import { ROOMS } from '../data/rooms';
import { t } from '../i18n';
import { input } from '../systems/input';
import { reachable } from '../systems/network';
import { drawMap, knownSheets, type Spot } from './map';
import { MAP_ICON } from './map/legend';
import { isDrawn, type Sheet, sheetIndex } from './map/sheet';
import { step } from './menu';
import { centered, label, panel } from './widgets';

/** Lo que tarda la señal en cruzar el mapa antes de viajar, en ms. */
const SIGNAL_MS = 420;
const TITLE_Y = 16;
const KEYS_Y = VIEW_H - 34;

interface Stop { room: RoomDef; page: number }

export class TravelMap {
  /** En el orden del viaje: por región y, dentro de ella, de izquierda a derecha. */
  readonly stops: readonly Stop[];
  private readonly sheets: readonly Sheet[];
  private page: number;
  private pick: Stop | undefined;
  private layer?: Phaser.GameObjects.Container;
  /** La señal ya salió: no se cambia de idea a mitad de camino. */
  private leaving = false;

  /** `advised` es el Faro que recomienda la brújula: la elección empieza en él. */
  constructor(private readonly scene: Phaser.Scene, private readonly spot: Spot, private readonly go: (room: RoomDef) => void, private readonly advised?: string) {
    this.sheets = knownSheets(spot.room);
    const from = (room: RoomDef, { boxOf }: Sheet): number => boxOf(room).x;
    this.stops = this.sheets.flatMap((sheet, page) => {
      const here = reachable(spot.room).filter((room) => isDrawn(room) && sheet.biomes.some(({ rooms }) => rooms.includes(room)));
      return here.sort((a, b) => from(a, sheet) - from(b, sheet)).map((room) => ({ room, page }));
    });
    const home = sheetIndex(this.sheets, spot.room);
    this.pick = this.stops.find(({ room }) => room.id === advised) ?? this.stops.find(({ page }) => page === home) ?? this.stops[0];
    this.page = this.pick?.page ?? home;
    this.draw();
  }

  tick(): void {
    if (this.leaving) return;
    const turn = Number(input.nudged('right')) - Number(input.nudged('left'));
    const move = Number(input.nudged('down')) - Number(input.nudged('up'));
    if (turn) this.next(turn);
    else if (move) this.flip(step(this.page, move, this.sheets.length));
    else if (this.pick && (input.pressed('interact') || input.pressed('jump') || input.pressed('attack'))) this.leave(this.pick);
  }

  /** El Faro de al lado. Al acabarse los de una región sigue con los de la próxima. */
  private next(turn: number): void {
    const { stops, page } = this;
    if (!stops.length) return;
    const size = stops.length;
    const ahead = turn > 0 ? stops.findIndex((stop) => stop.page > page) : stops.filter((stop) => stop.page < page).length - 1;
    const at = this.pick ? (stops.indexOf(this.pick) + turn + size) % size : ahead < 0 ? (turn > 0 ? 0 : size - 1) : ahead;
    this.pick = stops[at];
    this.page = this.pick?.page ?? page;
    audio.sfx('select');
    this.draw();
  }

  /** Otra región del mapa, tenga Faros o no: también sirve para mirar qué quedó pendiente. */
  private flip(page: number): void {
    if (page === this.page) return;
    this.page = page;
    const here = this.stops.filter((stop) => stop.page === page);
    this.pick = here.find(({ room }) => room.id === this.advised) ?? here[0];
    audio.sfx('select');
    this.draw();
  }

  /** Una luz va de un Faro al otro y después viaja Rook. */
  private leave({ room, page }: Stop): void {
    this.leaving = true;
    audio.sfx('chime2');
    const [sheet, start] = [this.sheets[page], ROOMS.get(this.spot.room)];
    const middle = (def: RoomDef, { boxOf }: Sheet): { x: number; y: number } => {
      const { x, y, w, h } = boxOf(def);
      return { x: x + w / 2, y: y + h / 2 };
    };
    if (!sheet || !this.layer) return this.go(room);
    const to = middle(room, sheet);
    const inSheet = start && isDrawn(start) && sheet.biomes.some(({ rooms }) => rooms.includes(start));
    const light = this.scene.add.image(0, 0, ATLAS, MAP_ICON.beacon).setScale(2);
    this.layer.add(light);
    // Desde otra región, la luz entra por el borde.
    light.setPosition(...(inSheet ? [middle(start, sheet).x, middle(start, sheet).y] as const : [page < sheetIndex(this.sheets, this.spot.room) ? VIEW_W - 20 : 20, to.y] as const));
    this.scene.tweens.add({ targets: light, ...to, duration: SIGNAL_MS, ease: 'Sine.inOut', onComplete: () => this.go(room) });
  }

  private draw(): void {
    this.clear();
    const { scene, pick } = this;
    const g = scene.add.graphics().fillStyle(0x0d0a18, 0.6).fillRect(0, 0, VIEW_W, VIEW_H);
    panel(g, 14, 10, VIEW_W - 28, VIEW_H - 20, 0.98);
    this.layer = scene.add.container(0, 0, [
      g, centered(scene, VIEW_W / 2, TITLE_Y, t('ui.travel.title'), COLOR.gold),
      ...drawMap(scene, this.spot, this.sheets, this.page, { pick: pick?.room, note: pick ? (pick.room.id === this.advised ? 'ui.travel.advised' : undefined) : 'ui.travel.none' }),
      label(scene, 28, KEYS_Y, t(`ui.travel.keys.${input.device}`), COLOR.grey),
    ]).setDepth(80);
  }

  private clear(): void {
    if (this.layer) this.scene.tweens.killTweensOf(this.layer.list);
    this.layer?.destroy();
  }

  destroy(): void {
    this.clear();
  }
}
