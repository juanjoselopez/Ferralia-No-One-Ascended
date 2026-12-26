/** Lo que cuelga tiene de dónde colgar, y los caños vienen de algún lado y van a otro. */
import type * as Phaser from 'phaser';
import { DEPTH, TILE } from '../config/display';
import { ATLAS, TILES } from '../core/assets';
import type { PropDef } from '../core/types';
import type { Room } from './room';

/** Por objeto colgado: a qué distancia del centro sale cada cuerda, en píxeles, y cuánto hay de aire arriba del dibujo. */
const HUNG: readonly { frame: RegExp; ends: readonly number[]; slack: number }[] = [
  { frame: /^prop\/chandelier/, ends: [0], slack: 2 },
  { frame: /^prop\/(lantern10|lantern\/on|oillamp)$/, ends: [0], slack: 3 },
  { frame: /^prop\/cocoon$/, ends: [0], slack: 8 },
  { frame: /^prop\/hammock\//, ends: [-41, 41], slack: 4 },
  { frame: /^prop\/washline$/, ends: [-29, 29], slack: 4 },
  { frame: /^prop\/clothesline$/, ends: [-58, 58], slack: 4 },
  { frame: /^prop\/namestrings$/, ends: [-62, 62], slack: 4 },
  { frame: /^prop\/curtain$/, ends: [-17, 17], slack: 3 },
  { frame: /^prop\/vests$/, ends: [-39, 39], slack: 5 },
  { frame: /^prop\/dropsign$/, ends: [-20, 20], slack: 5 },
  { frame: /^prop\/tubes$/, ends: [-74, 74], slack: 4 },
  { frame: /^prop\/bigclock$/, ends: [-40, 40], slack: 14 },
  { frame: /^prop\/greenlamp$/, ends: [0], slack: 1 },
  { frame: /^prop\/salesign$/, ends: [-26, 26], slack: 4 },
];
/** Columnas de la hoja de baldosas, contando desde la primera de apoyos: ver tools/art/supports.py. */
const SHEET = { start: 24, post: 0, foot: 2, hang: 3, anchor: 4, tip: 16 } as const;
/** Hasta dónde sigue un caño que no encuentra pared. */
const MAX_COPIES = 12;
/** Los tramos que se agregan van un poco más oscuros: acompañan, no distraen. */
const DIM = 0xb4b0bc;
const RIG_DEPTH = DEPTH.prop - 1;
/** Alto del trozo de corteza que se repite. */
const BARK_PX = 48;
const BARK_FROM = 64;
/** Cuánta luz pierde algo que está lejos: rojo, verde y azul, para una distancia de 1. */
const DISTANT = [0.62, 0.6, 0.5] as const;

/** Lejos se ve más apagado, no transparente: a través de una casa no se ve nada. */
export const distant = (nearness: number): number => DISTANT.reduce((tint, loss) => tint * 256 + Math.round(255 * (1 - loss * (1 - nearness))), 0);

export function rig(scene: Phaser.Scene, room: Room, sheetRow: number): void {
  const texture = scene.textures.get(TILES);
  const part = (name: Exclude<keyof typeof SHEET, 'start'>): string => {
    const frame = `rig/${sheetRow}/${name}`;
    if (!texture.has(frame)) texture.add(frame, 0, (SHEET.start + SHEET[name]) * TILE, sheetRow * TILE, TILE, TILE);
    return frame;
  };
  const piece = (name: Exclude<keyof typeof SHEET, 'start'>, x: number, y: number): void => {
    scene.add.image(x, y, TILES, part(name)).setOrigin(0.5, 0).setDepth(RIG_DEPTH);
  };
  const run = (name: 'post' | 'hang', x: number, top: number, bottom: number): void => {
    if (bottom > top) scene.add.tileSprite(x, top, TILE, bottom - top, TILES, part(name)).setOrigin(0.5, 0).setDepth(RIG_DEPTH);
  };

  /** De arriba si hay techo; si arriba hay cielo, de un poste. */
  const hold = (x: number, y: number): void => {
    for (let row = Math.floor(y / TILE) - 1; row >= 0; row--) {
      const at = row * TILE;
      if (!room.isSolid(x, at + 8) && !room.isPlatform(x, at + 2)) continue;
      const roof = room.isSolid(x, at + 8) ? at + TILE : at + 8;
      if (y - roof < 3) return;
      run('hang', x, roof, y);
      return piece('anchor', x, roof);
    }
    if (room.def.solids.some(([left, top, w]) => top <= 0 && left * TILE <= x && x < (left + w) * TILE)) return;
    const floor = room.floorBelow(x, y);
    run('post', x, y, floor - TILE);
    piece('tip', x, y - 5);
    piece('foot', x, floor - TILE);
  };

  /** Repite el tramo hacia los dos lados hasta meterse en una pared. */
  const extend = ({ frame, x, y }: PropDef, flat: boolean): void => {
    const { width, height } = scene.textures.getFrame(ATLAS, frame);
    const length = flat ? width : height;
    for (const way of [-1, 1]) {
      for (let k = 1; k <= MAX_COPIES; k++) {
        const [cx, cy] = flat ? [x * TILE + way * k * length, y * TILE] : [x * TILE, y * TILE + way * k * length];
        const [nearX, nearY] = flat ? [cx - way * (length / 2 - 4), cy - height / 2] : [cx, way > 0 ? cy - length + 4 : cy - 4];
        if (room.isSolid(nearX, nearY) || nearX < 0 || nearX > room.widthPx || nearY < 0 || nearY > room.heightPx) break;
        scene.add.image(Math.round(cx), Math.round(cy) + 1, ATLAS, frame).setOrigin(0.5, 1).setDepth(RIG_DEPTH - 1).setTint(DIM);
      }
    }
  };

  /** Un tronco sigue hasta perderse arriba: repite la parte alta de su dibujo. */
  const grow = ({ frame, x, y, alpha = 1 }: PropDef): void => {
    const atlas = scene.textures.get(ATLAS);
    const whole = atlas.get(frame);
    const bark = `rig/${frame}`;
    if (!atlas.has(bark)) atlas.add(bark, whole.sourceIndex, whole.cutX, whole.cutY + BARK_FROM, whole.cutWidth, BARK_PX);
    const top = Math.round(y * TILE) + 1 - whole.height;
    for (let at = top; at > -TILE && !room.isSolid(x * TILE, at - 4); at -= BARK_PX) {
      const image = scene.add.image(Math.round(x * TILE), at, ATLAS, bark).setOrigin(0.5, 1).setDepth(RIG_DEPTH);
      if (alpha < 1) image.setTint(distant(alpha));
    }
  };

  for (const prop of room.def.props ?? []) {
    if (/^prop\/trunk\//.test(prop.frame)) grow(prop);
    if (prop.frame === 'prop/pipe/h' || prop.frame === 'prop/pipe/v') extend(prop, prop.frame.endsWith('h'));
    const hung = HUNG.find(({ frame }) => frame.test(prop.frame));
    if (!hung) continue;
    const top = Math.round(prop.y * TILE) + 1 - scene.textures.getFrame(ATLAS, prop.frame).height + hung.slack;
    for (const dx of hung.ends) hold(Math.round(prop.x * TILE) + dx, top);
  }
}
