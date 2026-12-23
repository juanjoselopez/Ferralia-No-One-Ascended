import type { TextKey } from '../i18n';

export type Ability = 'dash' | 'spark' | 'dive' | 'grip' | 'mantle';
export type Theme = 'scrap' | 'town' | 'dock' | 'sewer' | 'maker' | 'glass';
export type Backdrop = 'dump' | 'town' | 'roofs' | 'dock' | 'chamber' | 'abyss' | 'sewer' | 'dome' | 'glass';
export type MusicId = 'dump' | 'festival' | 'chase' | 'boss' | 'miri' | 'chamber' | 'sewer' | 'glass' | 'inn' | 'none';

/** Rectángulo en baldosas: x, y, ancho, alto. */
export type TileRect = readonly [x: number, y: number, w: number, h: number];
/** Tira horizontal en baldosas: x, y, ancho. */
export type TileStrip = readonly [x: number, y: number, w: number];

export type EnemyKind = 'rat' | 'bat' | 'scout' | 'shield' | 'tallyman' | 'blob' | 'crawler' | 'meter' | 'collector' | 'scorpion' | 'roller' | 'vulture';

export interface PropDef {
  frame: string;
  /** Centro horizontal y base, en baldosas. */
  x: number;
  y: number;
  flip?: boolean;
  front?: boolean;
  alpha?: number;
}

/** Qué se dice cuando ya ocurrió algo. */
export interface LaterTalk {
  /** Hechos necesarios; ver `state.done`. */
  when: readonly string[];
  talk: string;
  /** Se dice una sola vez y tiene prioridad; si no, vale la última condición cumplida. */
  once?: boolean;
}

export interface NpcDef {
  id: string;
  x: number;
  y: number;
  talk: string;
  /** Diálogo de las visitas siguientes; si falta, se repite el primero. */
  again?: string;
  after?: readonly LaterTalk[];
  /** Solo está presente si ocurrió este suceso. */
  requires?: string;
  /** Deja de estar presente tras este suceso. */
  until?: string;
  faceLeft?: boolean;
}

/** Objeto que se examina con el botón de hablar. */
export interface ExamineDef {
  x: number;
  y: number;
  talk: string;
  after?: readonly LaterTalk[];
}

export interface ExitDef {
  rect: TileRect;
  to: string;
  spawn: string;
  /** Las puertas exigen pulsar el botón de hablar. */
  door?: boolean;
  /** Fuerza el tipo de transición; por defecto se deduce del borde. */
  by?: 'up' | 'down';
  /** Solo se puede cruzar después de este suceso. */
  requires?: string;
}

/** Objeto que se recoge una sola vez y queda registrado para siempre. */
export interface PickupDef {
  kind: 'gear' | 'relic' | 'item';
  /** Identificador único en todo el juego. */
  id: string;
  x: number;
  y: number;
  /** Conversación al recogerlo. */
  talk?: string;
}

/** Compuerta que se abre para siempre al dar energía a su nodo. */
export interface SparkDoorDef {
  id: string;
  column: number;
  floor: number;
  node: readonly [x: number, y: number];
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
  /** Agua contaminada: daña y devuelve al último lugar firme. */
  liquids?: readonly TileRect[];
  pickups?: readonly PickupDef[];
  sparkDoors?: readonly SparkDoorDef[];
  /** Columnas de vapor que elevan a Rook desde el suelo hasta una fila. */
  vents?: readonly (readonly [x: number, floor: number, top: number])[];
  /** Balsas que van y vienen entre dos columnas. */
  rafts?: readonly (readonly [from: number, to: number, y: number])[];
  /** Aire caliente: solo levanta a quien planea. Centro, suelo y altura máxima. */
  drafts?: readonly (readonly [x: number, floor: number, top: number])[];
  /** A pleno sol: el calor sube fuera de la sombra. */
  sun?: boolean;
  /** Toldos que dan sombra: x, y, ancho. */
  awnings?: readonly TileStrip[];
  /** Toldos con globo que van y vienen: desde, hasta, y, ancho. */
  sails?: readonly (readonly [from: number, to: number, y: number, w: number])[];
  /** Boyas y otros objetos sobre los que rebota el golpe en picada. */
  buoys?: readonly (readonly [x: number, y: number])[];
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
  /** Escena sin juego: nadie acompaña a Rook. */
  cutscene?: boolean;
  /** Tras un suceso, entrar aquí lleva a otra sala con los mismos puntos de llegada. */
  becomes?: { flag: string; room: string };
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
