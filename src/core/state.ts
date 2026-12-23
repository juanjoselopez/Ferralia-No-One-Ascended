/**
 * Estado de la partida y guardado.
 * Es la única fuente de verdad: las salas se reconstruyen a partir de aquí.
 */
import { ROOK } from '../config/physics';
import type { PlayLog } from './playlog';
import type { Ability } from './types';

const SAVE_KEY = 'ferralia.save';
const SETTINGS_KEY = 'ferralia.settings';
const SAVE_VERSION = 1;

export interface Checkpoint {
  room: string;
  spawn: string;
}

interface SaveData {
  version: number;
  checkpoint: Checkpoint;
  hp: number;
  maxHp: number;
  abilities: Ability[];
  /** Hechos ocurridos: escenas vistas, puertas abiertas, decisiones. */
  flags: string[];
  visited: string[];
  relics: string[];
  /** Vínculo con Miri, de 0 a 100. */
  bond: number;
  log: PlayLog;
}

function freshSave(): SaveData {
  return {
    version: SAVE_VERSION,
    checkpoint: { room: 'dump', spawn: 'start' },
    hp: ROOK.startHp,
    maxHp: ROOK.startHp,
    abilities: [],
    flags: [],
    visited: [],
    relics: [],
    bond: 20,
    log: { rooms: {}, shots: 0, swings: 0 },
  };
}

export interface Settings {
  lang: 'es' | 'en';
  music: number;
  sfx: number;
  /** Reduce temblor y destellos. */
  calm: boolean;
  /** Modo asistido: Rook recibe daño la mitad de las veces. */
  assist: boolean;
}

/** El almacenamiento puede fallar (modo privado, archivo local): el juego sigue sin él. */
function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

class GameState {
  data: SaveData = freshSave();

  hasSave(): boolean {
    return read<SaveData>(SAVE_KEY)?.version === SAVE_VERSION;
  }

  newGame(): void {
    this.data = freshSave();
  }

  load(): void {
    const saved = read<SaveData>(SAVE_KEY);
    this.data = saved?.version === SAVE_VERSION ? { ...freshSave(), ...saved } : freshSave();
  }

  /** Guarda en un punto de control. Devuelve false si el navegador no lo permite. */
  save(checkpoint: Checkpoint): boolean {
    this.data.checkpoint = checkpoint;
    return write(SAVE_KEY, this.data);
  }

  /** Actualiza el guardado sin mover el punto de regreso. */
  keep(): void {
    if (this.hasSave()) write(SAVE_KEY, this.data);
  }

  has(flag: string): boolean {
    return this.data.flags.includes(flag);
  }

  set(flag: string): void {
    if (!this.has(flag)) this.data.flags.push(flag);
  }

  can(ability: Ability): boolean {
    return this.data.abilities.includes(ability);
  }

  learn(ability: Ability): void {
    if (!this.can(ability)) this.data.abilities.push(ability);
  }

  visit(room: string): void {
    if (!this.data.visited.includes(room)) this.data.visited.push(room);
  }

  addBond(amount: number): void {
    this.data.bond = Math.min(100, Math.max(0, this.data.bond + amount));
  }

  healFully(): void {
    this.data.hp = this.data.maxHp;
  }
}

export const state = new GameState();

export const settings: Settings = {
  lang: 'es',
  music: 0.6,
  sfx: 0.8,
  calm: false,
  assist: false,
  ...read<Partial<Settings>>(SETTINGS_KEY),
};

export function saveSettings(): void {
  write(SETTINGS_KEY, settings);
}
