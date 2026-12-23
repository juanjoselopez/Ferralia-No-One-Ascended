import { settings } from '../core/state';
import { en } from './en';
import { es } from './es';

export type TextKey = keyof typeof es;

/** Devuelve el texto en el idioma elegido. */
export function t(key: TextKey): string {
  return settings.lang === 'en' ? en[key] : es[key];
}
