/** Ventanas del modo desarrollador. Van en HTML, por encima del juego, para poder escribir con cualquier teclado. */
import { copyText } from '../core/playlog';
import { t, type TextKey } from '../i18n';
import { type Note, notes, whereabouts } from './notes';

export interface PanelActions {
  write(): void;
  /** Vuelve a la situación de una nota; con `before`, unos segundos antes y con los mismos botones. */
  replay(note: Note, before: boolean): void;
  /** Termina la repetición y recupera la partida. */
  leave(): void;
  immortal(): boolean;
  toggleImmortal(): void;
  replaying(): boolean;
  closed(): void;
}

let root: HTMLElement | undefined;
let badge: HTMLElement | undefined;

export const isOpen = (): boolean => Boolean(root);

function element<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function button(label: TextKey, run: () => void): HTMLButtonElement {
  const node = element('button', t(label));
  node.type = 'button';
  node.addEventListener('click', run);
  return node;
}

function open(title: TextKey, onEscape: () => void): HTMLElement {
  close();
  root = element('div');
  root.id = 'dev';
  const box = element('section');
  box.append(element('h2', t(title)));
  root.append(box);
  // Lo que se escribe aquí no llega al juego.
  for (const kind of ['keydown', 'keyup', 'pointerdown'] as const) root.addEventListener(kind, (event) => event.stopPropagation());
  root.addEventListener('keydown', (event) => event.key === 'Escape' && onEscape());
  document.body.append(root);
  return box;
}

export function close(): void {
  root?.remove();
  root = undefined;
}

/** Pide el texto de una nota. Devuelve null si se cancela. */
export function ask(image: string | undefined): Promise<string | null> {
  return new Promise((resolve) => {
    const finish = (value: string | null) => {
      close();
      resolve(value);
    };
    const box = open('dev.new', () => finish(null));
    if (image) {
      const picture = element('img');
      picture.src = image;
      picture.alt = '';
      box.append(picture);
    }
    const area = element('textarea');
    area.rows = 3;
    area.placeholder = t('dev.ask');
    const send = () => finish(area.value.trim() || t('dev.blank'));
    area.addEventListener('keydown', (event) => {
      if (event.key !== 'Enter' || event.shiftKey) return;
      event.preventDefault();
      send();
    });
    const row = element('footer');
    row.append(button('dev.save', send), button('dev.cancel', () => finish(null)));
    box.append(area, element('p', t('dev.keys'), 'soft'), row);
    area.focus();
  });
}

function download(): void {
  const link = element('a');
  link.href = URL.createObjectURL(new Blob([notes.report(true)], { type: 'application/json' }));
  link.download = `ferralia-notas-${new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-')}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 5000);
}

export function showList(actions: PanelActions): void {
  const done = () => {
    close();
    actions.closed();
  };
  const box = open('dev.title', done);
  const again = () => showList(actions);
  box.append(element('p', t(notes.list.length ? 'dev.help' : 'dev.empty'), 'soft'));
  const list = element('ol');
  for (const note of [...notes.list].reverse()) {
    const item = element('li');
    const row = element('footer');
    row.append(button('dev.replay', () => actions.replay(note, false)));
    if (note.before) row.append(button('dev.before', () => actions.replay(note, true)));
    row.append(button('dev.delete', () => {
      notes.remove(note.id);
      again();
    }));
    item.append(element('strong', `${note.id}. ${note.text}`), element('p', whereabouts(note), 'soft'), row);
    list.append(item);
  }
  const row = element('footer');
  row.append(button('dev.write', actions.write));
  if (notes.list.length) {
    const copy = button('dev.copy', () => void copyText(notes.report(false)).then(() => (copy.textContent = t('log.copied'))));
    row.append(button('dev.download', download), copy);
  }
  row.append(button(actions.immortal() ? 'dev.mortal' : 'dev.immortal', () => {
    actions.toggleImmortal();
    again();
  }));
  if (actions.replaying()) row.append(button('dev.leave', actions.leave));
  row.append(button('dev.close', done));
  box.append(list, row);
  row.querySelector('button')?.focus();
}

/** Recordatorio discreto de que el modo está activo. */
export function mark(replaying: boolean): void {
  if (!badge) {
    badge = element('div');
    badge.id = 'dev-badge';
    document.body.append(badge);
  }
  badge.textContent = `${t(replaying ? 'dev.badgeReplay' : 'dev.badge')} · ${notes.list.length}`;
}
