import type { TextKey } from '../i18n';

export type Ability = 'dash' | 'spark';
export type Theme = 'scrap' | 'town' | 'dock' | 'maker';
export type Backdrop = 'dump' | 'town' | 'roofs' | 'dock' | 'chamber' | 'abyss';
export type MusicId = 'dump' | 'festival' | 'chase' | 'boss' | 'miri' | 'chamber' | 'none';

/** Rectángulo en baldosas: x, y, ancho, alto. */
export type TileRect = readonly [x: number, y: number, w: number, h: number];
/** Tira horizontal en baldosas: x, y, ancho. */
export type TileStrip = readonly [x: number, y: number, w: number];

export type EnemyKind = 'rat' | 'bat' | 'scout' | 'shield' | 'tallyman';

export interface PropDef {
  frame: string;
  /** Centro horizontal y base, en baldosas. */
  x: number;
  y: number;
  flip?: boolean;
  front?: boolean;
  alpha?: number;
}

export interface NpcDef {
  id: string;
  x: number;
  y: number;
  talk: string;
  /** Diálogo de las visitas siguientes; si falta, se repite el primero. */
  again?: string;
  faceLeft?: boolean;
}

/** Objeto que se examina con el botón de hablar. */
export interface ExamineDef {
  x: number;
  y: number;
  talk: string;
}

export interface ExitDef {
  rect: TileRect;
  to: string;
  spawn: string;
  /** Las puertas exigen pulsar el botón de hablar. */
  door?: boolean;
  /** Fuerza el tipo de transición; por defecto se deduce del borde. */
  by?: 'up';
}

export interface HintDef {
  x: number;
  /** Alcance horizontal en baldosas. */
  range: number;
  text: TextKey;
}

export interface RoomDef {
  id: string;
  name: TextKey;
  theme: Theme;
  backdrop: Backdrop;
  music: MusicId;
  width: number;
  height: number;
  /** Posición y tamaño en el mapa. */
  map: TileRect;
  solids: readonly TileRect[];
  /** Huecos que se restan de los sólidos. */
  carve?: readonly TileRect[];
  platforms?: readonly TileStrip[];
  spikes?: readonly TileStrip[];
  props?: readonly PropDef[];
  /** Guirnaldas de faroles: x inicial, x final, altura y cantidad. */
  lanterns?: readonly (readonly [x1: number, x2: number, y: number, count: number])[];
  enemies?: readonly (readonly [kind: EnemyKind, x: number, y: number])[];
  npcs?: readonly NpcDef[];
  examine?: readonly ExamineDef[];
  hints?: readonly HintDef[];
  /** Faro de Señal: cura, guarda y sirve de punto de regreso. */
  beacon?: { x: number; y: number; spawn: string };
  /** Guarda al entrar; se usa en las arenas de jefe. */
  autosave?: boolean;
  exits: readonly ExitDef[];
  spawns: Readonly<Record<string, readonly [x: number, y: number]>>;
  /** Tinte ambiental sobre el escenario, para salas nocturnas. */
  ambient?: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function overlaps(a: Rect, b: Rect): boolean {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
