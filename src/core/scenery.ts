/** Los fondos pintados: qué capas tiene hoy cada lugar, y leerlas recién cuando hacen falta. */
import type * as Phaser from 'phaser';
import tones from '../assets/tones.json';
import { loadImage } from './image';
import { facesOf } from './world';
import type { Backdrop } from './types';

const FILES = import.meta.glob<string>('../assets/bg/*.webp', { query: '?inline', import: 'default', eager: true });
const URLS: ReadonlyMap<string, string> = new Map(Object.entries(FILES).map(([path, url]) => [path.split('/').pop()?.replace('.webp', '') ?? path, url]));

/** De lo más lejos a lo más cerca, y cuánto se mueve cada capa cuando se mueve la cámara. */
const LAYERS = [['sky', 0], ['far', 0.14], ['mid', 0.27], ['near', 0.44]] as const;
/** Cuántas capas quedan en memoria: alcanza para ir y volver entre zonas vecinas sin leerlas de nuevo. */
const KEEP = 26;
/** El título las usa siempre. */
const PINNED = /^abyss-/;

export interface Look {
  readonly key: string;
  readonly factor: number;
}

/** Las capas de un lugar tal como está hoy: lo que cambió con la historia reemplaza, capa por capa, a lo que había. */
export function looksOf(backdrop: Backdrop): Look[] {
  const faces = facesOf(backdrop);
  return LAYERS.flatMap(([layer, factor]) => {
    const face = [...faces].reverse().find((name) => URLS.has(`${name}-${layer}`));
    return face ? [{ key: `${face}-${layer}`, factor }] : [];
  });
}

/** El color que queda en el ojo después de mirar un lugar: rojo, verde y azul. */
export function toneOf(backdrop: Backdrop): readonly number[] {
  const known = tones as Record<string, number[]>;
  return facesOf(backdrop).reverse().map((name) => known[name]).find(Boolean) ?? [40, 36, 56];
}

const recent: string[] = [];

export const isStocked = (textures: Phaser.Textures.TextureManager, looks: readonly Look[]): boolean => looks.every(({ key }) => textures.exists(key));

/** Lee las capas que falten. Se llama con el telón cerrado, así nadie espera. */
export async function stock(textures: Phaser.Textures.TextureManager, looks: readonly Look[]): Promise<void> {
  await Promise.all(looks.map(async ({ key }) => {
    if (textures.exists(key)) return;
    const image = await loadImage(URLS.get(key) ?? '');
    if (!textures.exists(key)) textures.addImage(key, image);
  }));
}

/** Suelta las capas que hace rato no se miran. */
export function tidy(textures: Phaser.Textures.TextureManager, looks: readonly Look[]): void {
  for (const { key } of looks) {
    const at = recent.indexOf(key);
    if (at >= 0) recent.splice(at, 1);
    recent.push(key);
  }
  while (recent.length > KEEP) {
    const key = recent.shift();
    if (key && !PINNED.test(key)) textures.remove(key);
  }
}
