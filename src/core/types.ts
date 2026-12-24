import type { TextKey } from '../i18n';

export type Ability = 'dash' | 'spark' | 'dive' | 'grip' | 'mantle' | 'charge' | 'recall' | 'counter' | 'ricochet' | 'ember' | 'boots' | 'lance' | 'rise' | 'frost' | 'sound' | 'roll' | 'mines';
export type Theme = 'scrap' | 'town' | 'dock' | 'sewer' | 'maker' | 'glass' | 'trench' | 'forge' | 'office' | 'river' | 'harbor' | 'gallery' | 'drowned' | 'sluice';
export type Backdrop = 'dump' | 'town' | 'roofs' | 'dock' | 'chamber' | 'abyss' | 'sewer' | 'dome' | 'glass' | 'mirrors' | 'trench' | 'forge' | 'office' | 'river' | 'harbor' | 'gallery' | 'drowned' | 'sluice' | 'lake';
export type MusicId = 'dump' | 'festival' | 'chase' | 'boss' | 'miri' | 'chamber' | 'sewer' | 'glass' | 'inn' | 'mirrors' | 'trench' | 'forge' | 'office' | 'river' | 'harbor' | 'gallery' | 'drowned' | 'sluice' | 'none';

/** Rectángulo en baldosas: x, y, ancho, alto. */
export type TileRect = readonly [x: number, y: number, w: number, h: number];
/** Tira horizontal en baldosas: x, y, ancho. */
export type TileStrip = readonly [x: number, y: number, w: number];

export type EnemyKind = 'rat' | 'bat' | 'scout' | 'shield' | 'tallyman' | 'blob' | 'crawler' | 'meter' | 'collector' | 'scorpion' | 'roller' | 'vulture' | 'mirrorer' | 'moth' | 'helio' | 'sapper' | 'sentry' | 'broken' | 'slag' | 'bellows' | 'anvil' | 'welder' | 'lamprey' | 'net' | 'soldier' | 'eel' | 'jelly' | 'turtle' | 'suit';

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
  /** No está cerrada, pero la brújula no la propone antes de este hecho. */
  needs?: string;
}

/** Objeto que se recoge una sola vez y queda registrado para siempre. */
export interface PickupDef {
  /** `core` da experiencia a las dos armas. */
  kind: 'gear' | 'relic' | 'item' | 'core';
  /** Identificador único en todo el juego. */
  id: string;
  x: number;
  y: number;
  /** Conversación al recogerlo. */
  talk?: string;
  /** Aparece después de este suceso. */
  needs?: string;
}

/** Compuerta que se abre para siempre al dar energía a su nodo. */
export interface SparkDoorDef {
  id: string;
  column: number;
  floor: number;
  node: readonly [x: number, y: number];
}

/** Rayos, espejos y celdas de una sala. */
export interface LightDef {
  emitters: readonly (readonly [x: number, y: number, direction: 'left' | 'right' | 'up' | 'down'])[];
  /** Inclinación: 1 es «/», -1 es «\\». */
  mirrors: readonly (readonly [x: number, y: number, tilt: 1 | -1])[];
  cells: readonly {
    /** Suceso que la da por resuelta. */
    id: string;
    x: number;
    y: number;
    gate: readonly [column: number, floor: number];
    /** Solo abre mientras recibe luz. */
    hold?: boolean;
  }[];
  /** Espejo que gira Miri desde una consola, por un tiempo. */
  asked?: { mirror: number; x: number; y: number; ms: number };
}

/** Foso de metal fundido. Filas de la superficie en reposo y en su punto más alto; `ms` es el ciclo completo. */
export interface PoolDef {
  x: number;
  /** Ancho múltiplo de 3. */
  w: number;
  low: number;
  high?: number;
  ms?: number;
  /** Desfase del ciclo, de 0 a 1. */
  offset?: number;
  valve?: readonly [x: number, y: number];
}

/** Cadena con bandejas. La fila es la altura donde se pisa. El largo debe ser múltiplo de `gap`. */
export interface ChainDef {
  from: readonly [x: number, y: number];
  to: readonly [x: number, y: number];
  gap: number;
  /** Px por segundo. */
  speed: number;
  /** Palanca que la invierte. */
  lever?: string;
}

export type PressDef = readonly [x: number, floor: number, top: number, ms: number, offsetMs: number];

/** Agua limpia: Rook flota. Las filas son la altura de la superficie. */
export interface WaterDef {
  x: number;
  w: number;
  level: number;
  /** Otro nivel posible; se cambia con cualquiera de las ruedas. */
  other?: number;
  wheels?: ReadonlyArray<readonly [x: number, y: number]>;
  /** Compuertas de 4 baldosas que solo se abren cuando el agua baja: columna y fila del suelo. */
  shutters?: ReadonlyArray<readonly [column: number, floorRow: number]>;
  /** Corriente, en px por segundo; negativa hacia la izquierda. */
  flow?: number;
  /** Solo hay agua después de este suceso. */
  needs?: string;
  /** Tapón del fondo que abre una mina: el agua baja a `other` para siempre. */
  plug?: { id: string; x: number };
}

/** Cascada de tres baldosas: centro, fila de arriba y fila donde cae. */
export type FallDef = readonly [x: number, top: number, floor: number];

/** Algo que se abre una sola vez y queda registrado. */
export interface LatchDef {
  id: string;
  column: number;
  floor: number;
}

/** Lugar donde el Recuerdo de Eco muestra algo que comentar. */
export interface RecallDef {
  x: number;
  y: number;
  talk: string;
  needs?: string;
}

export interface HintDef {
  x: number;
  /** Alcance horizontal en baldosas. */
  range: number;
  text: TextKey;
  /** Deja de mostrarse tras este suceso. */
  until?: string;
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
  /** El río la limpia al final del capítulo 3. */
  rinses?: boolean;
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
  light?: LightDef;
  /** Vidrio grueso: cierra el paso hasta recibir un Disparo cargado. */
  panes?: readonly { id: string; column: number; floor: number }[];
  /** Tramos que solo existen en el Recuerdo. Ancho múltiplo de 3. */
  echoes?: readonly TileStrip[];
  recalls?: readonly RecallDef[];
  /** Gente que corre en el Recuerdo: columna, fila, dirección y cantidad. */
  runners?: readonly (readonly [x: number, y: number, direction: 1 | -1, count: number])[];
  /** Suelo que se quiebra bajo los pies y vuelve después. Ancho múltiplo de 3. */
  brittle?: readonly TileStrip[];
  molten?: readonly PoolDef[];
  chains?: readonly ChainDef[];
  levers?: readonly { id: string; x: number; y: number }[];
  presses?: readonly PressDef[];
  /** Raíces y ceras que solo cede el fuego. */
  seals?: readonly { id: string; column: number; floor: number }[];
  water?: readonly WaterDef[];
  falls?: readonly FallDef[];
  /** Barro que hunde a quien se queda quieto: superficie y ancho. Pide un hueco de dos filas debajo. */
  mud?: readonly TileStrip[];
  /** Crecidas con sirena: fila hasta donde sube el agua, ciclo y desfase. */
  flood?: { high: number; ms: number; offset?: number; until?: string; warnMs?: number };
  /** Techos agrietados que abre la Alzada: ancho múltiplo de 3. */
  lids?: readonly { id: string; strip: TileStrip }[];
  /** Muros agrietados que abren las Minas. */
  cracks?: readonly LatchDef[];
  /** Fugas que Gully deja escondidas. */
  leaks?: readonly { id: string; x: number; y: number }[];
  /** Viento constante, en px por segundo. */
  gale?: number;
  /** Solo se ve cerca de Rook. */
  dark?: boolean;
  /** Miri acompaña aquí mientras dura su visita al Yermo. */
  escort?: boolean;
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
