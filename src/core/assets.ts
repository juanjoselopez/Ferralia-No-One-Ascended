/**
 * Carga el arte incrustado en el HTML.
 * No usa el cargador de Phaser porque sus peticiones fallan al abrir el juego como archivo local.
 */
import * as Phaser from 'phaser';
import atlasData from '../assets/atlas.json';
import bodiesUrl from '../assets/figures.webp?inline';

import { bindFigure, bindPose, FIGURES, POSES, DENSITY } from './figures';
import classicUrl from '../assets/atlas-classic.webp?inline';
import fineUrl from '../assets/atlas.webp?inline';
import fontData from '../assets/font.json';
import fontUrl from '../assets/font.png?inline';
import tilesUrl from '../assets/tiles.png?inline';
import { loadImage } from './image';
import { looksOf, stock } from './scenery';
import { settings } from './state';

const plates = import.meta.glob<string>('../assets/cast/plates-*.webp', { eager: true, query: '?inline', import: 'default' });
const rigs = import.meta.glob<string>('../assets/cast/rig-*.webp', { eager: true, query: '?inline', import: 'default' });
const plateUrls = [plates, rigs].flatMap(group => Object.keys(group).sort().map(key => group[key]));

export const ATLAS = 'atlas';
export const TILES = 'tiles';
export const FONT = 'jersey';

/** Cuadros por segundo de cada animación; el resto usa DEFAULT_FPS. */
const DEFAULT_FPS = 8;
const ANIMATION: Record<string, { fps: number; loop?: boolean }> = {
  run: { fps: 15 },
  brace: { fps: 5 },
  runshoot: { fps: 15 },
  slash: { fps: 17, loop: false },
  slash2: { fps: 17, loop: false },
  slash3: { fps: 10, loop: false },
  spin: { fps: 14, loop: false },
  arcback: { fps: 22, loop: false },
  archeavy: { fps: 13, loop: false },
  arcspin: { fps: 16, loop: false },
  arcthrust: { fps: 14, loop: false },
  arcspear: { fps: 18, loop: false },
  arcsweep: { fps: 14, loop: false },
  arcmaul: { fps: 16, loop: false },
  dustcloud: { fps: 12, loop: false },
  steam: { fps: 9 },
  disc: { fps: 14 },
  bigshot: { fps: 16 },
  charge: { fps: 12 },
  dig: { fps: 10 },
  upslash: { fps: 13, loop: false },
  shoot: { fps: 10, loop: false },
  shootup: { fps: 10, loop: false },
  throw: { fps: 4, loop: false },
  wind: { fps: 14 },
  fly: { fps: 14 },
  flyidle: { fps: 14 },
  spark: { fps: 24, loop: false },
  puff: { fps: 16, loop: false },
  boom: { fps: 16, loop: false },
  arc: { fps: 22, loop: false },
  arcup: { fps: 22, loop: false },
  fire: { fps: 12 },
  shot: { fps: 16 },
  lance: { fps: 16 },
  boost: { fps: 14, loop: false },
  rush: { fps: 20 },
  bow: { fps: 16 },
  muzzle: { fps: 18, loop: false },
  tremor: { fps: 14 },
  barrel: { fps: 14 },
  sew: { fps: 5 },
  gloves: { fps: 2 },
  chalkburst: { fps: 16, loop: false },
  beach: { fps: 6 },
  bare: { fps: 2 },
  flame: { fps: 11 },
  pierce: { fps: 14, loop: false },
  pound: { fps: 8, loop: false },
};

type FrameBox = [x: number, y: number, w: number, h: number, trimX: number, trimY: number, fullW: number, fullH: number];

/** Los dos acabados de los dibujos son dos imágenes de una misma textura, con cada cuadro en el mismo lugar. */
const FINE = 0;
const CLASSIC = 1;

/** Pasa todos los dibujos al acabado elegido en Opciones. Vale para lo que ya está en pantalla. */
export function applyArt(textures: Phaser.Textures.TextureManager): void {
  const texture = textures.get(ATLAS);
  const index = settings.classicArt ? CLASSIC : FINE;
  const source = texture.source[index];
  if (!source) return;
  for (const name of texture.getFrameNames(false)) {
    const frame = texture.get(name);
    const box = (atlasData as unknown as Record<string, FrameBox>)[name];
    if (!box) continue;
    if (index === FINE && bindPose(frame, texture, box)) continue;
    if (index === FINE && bindFigure(frame, texture.source[FIGURES], box)) continue;
    frame.source = source;
    frame.sourceIndex = index;
    const [x, y, w, h, dx, dy, width, height] = box;
    frame.setSize(w, h, x, y).setTrim(width, height, dx, dy, w, h);
  }
}

function addAtlas(textures: Phaser.Textures.TextureManager, fine: HTMLImageElement, classic: HTMLImageElement, bodies: HTMLImageElement, poses: HTMLImageElement[]): void {
  const texture = textures.create(ATLAS, [fine, classic, bodies, ...poses] as unknown as HTMLImageElement[]);
  if (!texture) return;
  texture.source[FIGURES].resolution = DENSITY;
  const count = Object.keys(plates).length;
  for (const [i, source] of texture.source.slice(POSES).entries()) source.resolution = i < count ? DENSITY : 2;
  for (const [name, box] of Object.entries(atlasData as unknown as Record<string, FrameBox>)) {
    const [x, y, w, h, trimX, trimY, fullW, fullH] = box;
    texture.add(name, FINE, x, y, w, h)?.setTrim(fullW, fullH, trimX, trimY, w, h);
  }
  applyArt(textures);
}

/** Convierte las medidas de la fuente al formato que entiende Phaser. */
function addFont(scene: Phaser.Scene, image: HTMLImageElement): void {
  scene.textures.addImage(FONT, image);
  const { lineHeight, chars } = fontData as unknown as { lineHeight: number; chars: Record<string, number[]> };
  const rows = Object.entries(chars).map(
    ([id, [x, y, w, h, advance]]) =>
      `<char id="${id}" x="${x}" y="${y}" width="${w}" height="${h}" xoffset="-1" yoffset="0" xadvance="${advance}"/>`,
  );
  const xml = new DOMParser().parseFromString(
    `<font><info face="${FONT}" size="20"/><common lineHeight="${lineHeight}"/><chars>${rows.join('')}</chars></font>`,
    'text/xml',
  );
  const data = Phaser.GameObjects.BitmapText.ParseXMLBitmapFont(xml, scene.textures.getFrame(FONT));
  scene.cache.bitmapFont.add(FONT, { data, texture: FONT, frame: null, fromAtlas: false });
}

/** Crea una animación por cada grupo «personaje/acción/n» del atlas. */
function addAnimations(anims: Phaser.Animations.AnimationManager): void {
  const groups = new Map<string, string[]>();
  for (const name of Object.keys(atlasData)) {
    const match = /^(.+\/(.+))\/(\d+)$/.exec(name);
    if (match?.[1]) groups.set(match[1], [...(groups.get(match[1]) ?? []), name]);
  }
  for (const [key, frames] of groups) {
    const config = ANIMATION[key.split('/').pop() ?? ''];
    anims.create({
      key,
      frames: frames.map((frame) => ({ key: ATLAS, frame })),
      frameRate: config?.fps ?? DEFAULT_FPS,
      repeat: config?.loop === false ? 0 : -1,
    });
  }
}

export async function loadAssets(scene: Phaser.Scene): Promise<void> {
  const [fine, classic, tiles, font, bodies, ...poses] = await Promise.all([fineUrl, classicUrl, tilesUrl, fontUrl, bodiesUrl, ...plateUrls].map(loadImage));
  await stock(scene.textures, looksOf('abyss'));
  if (!fine || !classic || !tiles || !font || !bodies || !poses.length || poses.some(image => !image)) throw new Error('Faltan recursos gráficos');
  addAtlas(scene.textures, fine, classic, bodies, poses as HTMLImageElement[]);
  scene.textures.addImage(TILES, tiles);
  addFont(scene, font);
  addAnimations(scene.anims);
}
