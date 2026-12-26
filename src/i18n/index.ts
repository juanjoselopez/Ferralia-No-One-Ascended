import { settings, state } from '../core/state';
import { en } from './en';
import { es } from './es';

export type TextKey = keyof typeof es;

/** Nombres que se le pueden dar a la niña que nació a bordo. */
const GIRL = ['girl.alba', 'girl.isla', 'girl.lucia'] as const satisfies readonly TextKey[];

/** Devuelve el texto en el idioma elegido. `{girl}` es la niña del Entrepuente, con el nombre que se le haya dado. */
export function t(key: TextKey): string {
  const words: string = settings.lang === 'en' ? en[key] : es[key];
  return words.includes('{girl}') ? words.replace('{girl}', t(GIRL.find((name) => state.has(name)) ?? 'girl.none')) : words;
}
