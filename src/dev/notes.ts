/** Notas de prueba: se escriben en la consola, se guardan en este navegador y se exportan en un solo archivo. */
import { ROOMS } from '../data/rooms';
import { TILE } from '../config/display';
import { t } from '../i18n';
import type { Action } from '../systems/input';
import type { Snapshot } from './snapshot';

/** Botones que estaban pulsados desde un instante, en ms antes de la nota. */
export type Step = [ago: number, x: number, y: number, held: Action[]];

export interface Note {
  id: number;
  at: string;
  build: string;
  text: string;
  /** El instante exacto en que se pidió la nota. */
  now: Snapshot;
  /** Unos segundos antes, para ver cómo se llegó. */
  before?: { ago: number; shot: Snapshot };
  steps: Step[];
  errors: string[];
  view: { w: number; h: number; agent: string };
  /** Imagen de la pantalla. */
  image?: string;
}

const KEY = 'ferralia.notes';
/** Cuántas imágenes se conservan si el navegador se queda sin espacio. */
const KEEP_IMAGES = 6;

function read(): Note[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Note[];
  } catch {
    return [];
  }
}

class Notes {
  list: Note[] = read();

  add(note: Omit<Note, 'id'>): Note {
    const full: Note = { id: (this.list.at(-1)?.id ?? 0) + 1, ...note };
    this.list.push(full);
    this.store();
    print(full);
    return full;
  }

  remove(id: number): void {
    this.list = this.list.filter((note) => note.id !== id);
    this.store();
  }

  clear(): void {
    this.list = [];
    this.store();
  }

  /** Si no entra todo, suelta primero las imágenes viejas: el texto y la situación nunca se pierden. */
  private store(): void {
    const slim = (from: number) => this.list.map(({ image, ...note }, i) => (image && i >= from ? { ...note, image } : note));
    for (const from of [0, this.list.length - KEEP_IMAGES, this.list.length]) {
      try {
        localStorage.setItem(KEY, JSON.stringify(slim(from)));
        return;
      } catch { /* Sin espacio: se intenta con menos imágenes. */ }
    }
    console.warn(t('dev.full'));
  }

  report(images: boolean): string {
    const notes = images ? this.list : this.list.map(({ image: _image, ...note }) => note);
    return JSON.stringify({ game: 'ferralia', build: __BUILD__, notes });
  }
}

export const notes = new Notes();

/** Una línea que dice dónde pasó, para la lista y la consola. */
export function whereabouts({ now }: Note): string {
  const room = ROOMS.get(now.arrival.room);
  return `${room ? t(room.name) : ''} (${now.arrival.room}) · ${(now.player.x / TILE).toFixed(1)}, ${(now.player.y / TILE).toFixed(1)}`;
}

export function print(note: Note): void {
  const { image: _image, ...data } = note;
  const { now } = note;
  console.group(`%c${t('dev.tag')} ${note.id}%c ${note.text}`, 'background:#c4622d;color:#fff;padding:2px 6px;border-radius:3px', 'font-weight:bold');
  console.log(`${t('dev.where')}: ${whereabouts(note)} · ${note.build} · ${note.at}`);
  console.log(`${t('dev.rook')}: ${now.player.animation} · ${now.save.hp}/${now.save.maxHp} · ${now.save.abilities.join(', ')}`);
  if (now.foes.length) console.table(now.foes.map(({ inner, ...foe }) => ({ ...foe, ...inner })));
  if (note.errors.length) console.warn(note.errors.join('\n'));
  console.log(`${t('dev.data')}:\n${JSON.stringify(data)}`);
  console.groupEnd();
}
