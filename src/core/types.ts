import type { TextKey } from '../i18n';

export type Ability = 'dash' | 'spark' | 'dive' | 'grip' | 'mantle' | 'charge' | 'recall' | 'counter' | 'ricochet' | 'ember' | 'boots' | 'lance' | 'rise' | 'frost' | 'sound' | 'roll' | 'mines' | 'hook' | 'wind' | 'disc' | 'lamp' | 'drill' | 'cell' | 'chime' | 'seismic' | 'hammer' | 'seal' | 'mirror' | 'phase' | 'storm' | 'arc' | 'sprint' | 'rail' | 'shackle' | 'swap' | 'suit' | 'fins' | 'drylight' | 'spiral' | 'cannon' | 'share' | 'pack';
export type Theme = 'scrap' | 'town' | 'dock' | 'sewer' | 'maker' | 'glass' | 'trench' | 'forge' | 'office' | 'river' | 'harbor' | 'gallery' | 'drowned' | 'sluice' | 'stumps' | 'timber' | 'woods' | 'kiln' | 'manor' | 'tar' | 'stilt' | 'tank' | 'ward' | 'burn' | 'pit' | 'quarry' | 'felt' | 'shaft' | 'geode' | 'listen' | 'vein' | 'marsh' | 'mean' | 'hothouse' | 'lab' | 'calm' | 'still' | 'line' | 'noon' | 'grid' | 'coil' | 'cage' | 'crown' | 'strand' | 'stand' | 'dry' | 'weld' | 'hull' | 'flag' | 'posts' | 'bilge' | 'tween' | 'store' | 'books' | 'deckhouse' | 'abyssal' | 'school' | 'avenue' | 'shelter' | 'ascent' | 'supply' | 'silo11' | 'archive' | 'rail12' | 'manse' | 'garden' | 'library' | 'kitchen' | 'salon' | 'nursery' | 'core12';
export type Backdrop = 'dump' | 'town' | 'roofs' | 'dock' | 'chamber' | 'abyss' | 'sewer' | 'dome' | 'glass' | 'mirrors' | 'trench' | 'forge' | 'office' | 'river' | 'harbor' | 'gallery' | 'drowned' | 'sluice' | 'lake' | 'stumps' | 'mill' | 'woods' | 'kiln' | 'manor' | 'deck' | 'cabin' | 'tar' | 'candle' | 'tank' | 'ward' | 'burn' | 'pit' | 'rock' | 'quarry' | 'felt' | 'shaft' | 'geode' | 'listen' | 'vein' | 'marsh' | 'mean' | 'hothouse' | 'lab' | 'calm' | 'still' | 'line' | 'noon' | 'grid' | 'coil' | 'cage' | 'crown' | 'strand' | 'stand' | 'dry' | 'weld' | 'hull' | 'flag' | 'afloat' | 'posts' | 'bilge' | 'tween' | 'store' | 'silo' | 'books' | 'storm' | 'cabin10' | 'deepsea' | 'school' | 'avenue' | 'shelter' | 'plaza' | 'ascent' | 'supply' | 'silo11' | 'archive' | 'sibyl' | 'citylit' | 'funicular' | 'hall12' | 'garden' | 'library' | 'kitchen' | 'salon' | 'nursery' | 'senate' | 'core12' | 'unlit' | 'office12' | 'dawnyard' | 'townnoon';
export type MusicId = 'title' | 'hope' | 'vow' | 'bloom' | 'journey' | 'dump' | 'festival' | 'chase' | 'boss' | 'rival' | 'dread' | 'miri' | 'chamber' | 'sewer' | 'glass' | 'inn' | 'mirrors' | 'trench' | 'forge' | 'office' | 'river' | 'harbor' | 'gallery' | 'drowned' | 'sluice' | 'stumps' | 'knot' | 'song' | 'mill' | 'woods' | 'kiln' | 'manor' | 'tar' | 'candle' | 'tank' | 'ward' | 'burn' | 'pit' | 'quarry' | 'felt' | 'shaft' | 'geode' | 'listen' | 'vein' | 'marsh' | 'mean' | 'hothouse' | 'lab' | 'calm' | 'still' | 'line' | 'noon' | 'grid' | 'coil' | 'cage' | 'crown' | 'shift' | 'strand' | 'stand' | 'standafter' | 'dry' | 'weld' | 'hull' | 'hull2' | 'hull3' | 'hull4' | 'flag' | 'foreman' | 'posts' | 'bilge' | 'tween' | 'store' | 'books' | 'weather' | 'mask' | 'audit' | 'sinking' | 'school' | 'recess' | 'avenue' | 'shelter' | 'plaza' | 'ascent' | 'supply' | 'argus' | 'archive' | 'uprun' | 'sentinel' | 'choir' | 'diver11' | 'cerberus' | 'argument' | 'funicular' | 'waltz' | 'garden' | 'library' | 'kitchen' | 'salon' | 'nursery' | 'senate' | 'guardian' | 'varro' | 'meridian' | 'doubt' | 'rust' | 'dawn' | 'none';

/** Rectángulo en baldosas: x, y, ancho, alto. */
export type TileRect = readonly [x: number, y: number, w: number, h: number];
/** Tira horizontal en baldosas: x, y, ancho. */
export type TileStrip = readonly [x: number, y: number, w: number];

export type EnemyKind = 'rat' | 'bat' | 'scout' | 'shield' | 'tallyman' | 'blob' | 'crawler' | 'meter' | 'collector' | 'scorpion' | 'roller' | 'vulture' | 'mirrorer' | 'moth' | 'helio' | 'sapper' | 'sentry' | 'broken' | 'slag' | 'bellows' | 'anvil' | 'welder' | 'lamprey' | 'net' | 'soldier' | 'eel' | 'jelly' | 'turtle' | 'suit' | 'saw' | 'feller' | 'logworm' | 'spore' | 'bramble' | 'soot' | 'pruner' | 'tar' | 'burner' | 'lamper' | 'walker' | 'torch' | 'absent' | 'dropper' | 'queue' | 'mole' | 'golem' | 'echobat' | 'prospector' | 'dangler' | 'listener' | 'vial' | 'twin' | 'sprayer' | 'vine' | 'aseptic' | 'reagent' | 'rodman' | 'polar' | 'jumper' | 'shifter' | 'toll' | 'spool' | 'barnacle' | 'riveter' | 'captain' | 'marine' | 'plated' | 'claw' | 'marker' | 'taker' | 'abacus' | 'stamper' | 'weevil' | 'folder' | 'wire' | 'diver' | 'angler' | 'warder' | 'signal' | 'porter' | 'footman' | 'duster' | 'swan' | 'sitter' | 'cooker' | 'gilded';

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
  /** Ya no tiene sentido después de este suceso. */
  unless?: string;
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
  /** Está en otro lado entre estos sucesos. */
  away?: readonly (readonly [from: string, to: string])[];
  faceLeft?: boolean;
}

/** Troncos que ruedan: dónde caen, hacia qué lado y cada cuánto. */
export interface LogDef {
  x: number;
  y: number;
  direction: 1 | -1;
  ms: number;
  offset?: number;
  /** Solo ruedan después de este suceso. */
  needs?: string;
  /** Deja de haber troncos tras este suceso. */
  until?: string;
  /** Cuántas veces rebota contra un muro antes de astillarse. */
  turns?: number;
}

/** Hueco del tamaño de un tronco: el primero que cae en él queda de puente. */
export interface SlotDef {
  id: string;
  x: number;
  y: number;
  w: number;
}

/** Sierra sobre un riel que va y viene por los puntos dados. */
export interface BladeDef {
  path: readonly (readonly [x: number, y: number])[];
  /** Px por segundo. */
  speed: number;
}

/** Dos plataformas unidas por una soga: una baja y la otra sube. */
export interface WeightDef {
  a: readonly [x: number, y: number];
  b: readonly [x: number, y: number];
  /** Cuánto puede bajar cada una desde el equilibrio, en baldosas. */
  travel: number;
}

/** Plataforma colgada que el Viento empuja hasta otro lugar; vuelve sola. */
export interface HangerDef {
  x: number;
  y: number;
  /** Desplazamiento en baldosas, con signo. */
  push: number;
  ms?: number;
}

/** Aspa que gira con el Viento, o soga que corta el Disco: abren una compuerta para siempre. */
export interface TriggerDef {
  id: string;
  x: number;
  y: number;
  gate: readonly [column: number, floor: number];
}

/** Objeto que se examina con el botón de hablar. */
export interface ExamineDef {
  x: number;
  y: number;
  talk: string;
  /** No hay ningún objeto ahí: se pone un hito para que se vea de lejos. */
  post?: boolean;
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
  /** Deja de poder cruzarse tras este suceso. */
  until?: string;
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
  /** Sigue caliente aunque Crisol se haya enfriado: no viene de ahí. */
  hot?: true;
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
  /** Agua de sentina: es negra hasta que ocurre este suceso. */
  foulUntil?: string;
  /** Tapón del fondo que abre una mina: el agua baja a `other` para siempre. */
  plug?: { id: string; x: number };
}

/** Cascada de tres baldosas: centro, fila de arriba y fila donde cae. */
export type FallDef = readonly [x: number, top: number, floor: number];

/** Bomba de petróleo que cabecea: centro de la cabeza, fila más alta donde se pisa, recorrido en baldosas y ritmo. */
export interface PumpDef {
  x: number;
  top: number;
  travel: number;
  /** Fila donde se apoya la torre. */
  floor: number;
  ms?: number;
  /** De 0 a 1. */
  offset?: number;
  /** La torre queda a la izquierda de la cabeza. */
  flip?: boolean;
}

/** Nube de gas: un disparo la enciende y estalla entera. Vuelve a juntarse sola. */
export interface GasDef {
  rect: TileRect;
  ms?: number;
}

/** Llamarada por turnos: centro, suelo, fila más alta, ciclo y desfase de 0 a 1. */
export type FlareDef = readonly [x: number, floor: number, top: number, ms: number, offset: number];

/** Lámpara de pared. Se enciende al tocarla o de un golpe. */
export interface LampDef {
  x: number;
  y: number;
  on?: boolean;
  /** Desde este suceso queda encendida para siempre. */
  until?: string;
}

/** Placa con el nombre de un Ausente: solo se lee alumbrándola. */
export interface PlateDef {
  id: string;
  x: number;
  y: number;
  /** Fila del suelo donde está de pie quien la lleva. */
  floor: number;
  flip?: boolean;
}

/** Algo que se abre una sola vez y queda registrado. */
export interface LatchDef {
  id: string;
  column: number;
  floor: number;
}

/** Puntal de madera que sostiene una losa. Al romperlo, la losa cae y queda de suelo. */
export interface StrutDef {
  /** Con nombre, la losa queda caída para siempre; sin él, vuelve al regresar. */
  id?: string;
  /** Columna del puntal y fila donde se apoya. */
  x: number;
  floor: number;
  /** Losa colgada: ancho múltiplo de 3. */
  slab: TileStrip;
  /** Fila donde queda la losa al caer. */
  drop: number;
}

/** Vagoneta que arranca cuando Rook se sube y vuelve sola. */
export interface CartDef {
  from: number;
  to: number;
  /** Fila del riel. */
  y: number;
  /** Px por segundo. */
  speed?: number;
}

/** Compuerta que se abre cuando varios cristales cantan a la vez, o uno tras otro. */
export interface ChoirDef extends LatchDef {
  /** Índices en `chimes`. */
  notes: readonly number[];
  /** Hay que respetar el orden. */
  ordered?: boolean;
}

/** Puerta Hacedora que solo se abre si nadie hace ruido cerca. */
export interface HushDef extends LatchDef {
  /** Columna donde hay que quedarse quieto. */
  x: number;
}

/** Los tres líquidos de Verdín: ácido, liviano y espuma. */
export type Liquid = 'green' | 'blue' | 'white';

/**
 * Pileta donde se mezclan. El verde solo quema; el azul da burbujas que levantan; el blanco se endurece y deja un escalón.
 * De a dos: verde y azul hacen una nube, verde y blanco se anulan, azul y blanco arman una balsa que sube y baja.
 */
export interface BrewDef {
  /** Columna, ancho (múltiplo de 3), fila del borde y cuántas filas tiene de hondo. */
  pool: readonly [x: number, w: number, rim: number, depth: number];
  /** Llaves que la llenan: líquido, columna y fila del suelo donde se golpean. */
  taps: readonly (readonly [liquid: Liquid, x: number, y: number])[];
  /** Fila hasta la que suben las burbujas y la balsa. */
  lift: number;
  /** Lo que el verde se come: queda abierto para siempre. */
  melts?: LatchDef;
}

/** Canilla que gotea por turnos: líquido, columna, fila de donde sale, ciclo y desfase de 0 a 1. */
export type SpoutDef = readonly [liquid: Liquid, x: number, y: number, ms: number, offset: number];

/** Espejo roto: solo sigue si Rook devuelve el rayo con la Guardia. */
export interface RelayDef extends LatchDef {
  /** De dónde sale el rayo y hacia qué lado. */
  from: readonly [x: number, y: number];
  direction: 1 | -1;
}

/** Con corriente o sin ella: cuándo existe algo que sigue el pulso. */
export type Phaselike = 'lit' | 'shade';
/** Peldaño de luz o de sombra: columna, fila, ancho (múltiplo de 3) y cuándo sostiene. */
export type StepDef = readonly [x: number, y: number, w: number, when: Phaselike];
/** Arco entre dos bornes, de arriba abajo: quema mientras está. */
export type ArcDef = readonly [x: number, top: number, floor: number, when: Phaselike];

/** Pararrayos: un golpe lo sube y otro lo baja. Levantado, llama al rayo. */
export interface RodDef {
  x: number;
  floor: number;
  up?: boolean;
  /** El primer rayo que recibe abre esta compuerta para siempre. */
  gate?: LatchDef;
}

export type Pole = 'plus' | 'minus';

/** Placa magnética de tres en tres baldosas. Con el signo de Rook empuja; con el contrario atrae. */
export interface MagnetDef {
  pole: Pole;
  /** Dónde está pegada: suelo, techo, o el muro que mira hacia la derecha o hacia la izquierda. */
  side: 'floor' | 'ceiling' | 'right' | 'left';
  /** Esquina y largo. En el suelo, la fila es la de su cara de arriba; en el techo, la de abajo. */
  x: number;
  y: number;
  w: number;
  /** Hasta dónde llega, en baldosas. */
  reach: number;
}

/** Llaves que se reparten poca corriente. La línea dos está siempre primero. */
export interface FeedDef {
  /** Cuántas pueden estar arriba a la vez. */
  capacity: number;
  /** Tablero con la luz del hospital. */
  lamp: readonly [x: number, y: number];
  breakers: readonly {
    x: number;
    y: number;
    /** Segunda manija de la misma llave, del otro lado de lo que abre. */
    also?: readonly [x: number, y: number];
    on?: boolean;
    /** Compuertas que abre mientras tiene corriente: columna y fila del suelo. */
    gates?: readonly (readonly [column: number, floor: number])[];
    /** Peldaños que enciende. */
    steps?: readonly TileStrip[];
  }[];
}

/** Compuerta con varios nodos: de tormenta, uno tras otro, o terminales que une la Cadena de arco. */
export interface CircuitDef extends LatchDef {
  nodes: readonly (readonly [x: number, y: number])[];
}

/**
 * Pedazo de barco que mueve una grúa. Con cada palancazo pasa al lugar siguiente, y siempre se puede volver a mover.
 * Quieto es suelo, pared o escudo; en movimiento solo sostiene desde arriba.
 */
export interface CraneDef {
  id: string;
  /** Tamaño en baldosas; el dibujo es `prop/container/ANCHOxALTO`. */
  size: readonly [w: number, h: number];
  /** Esquina superior izquierda en cada lugar. */
  spots: readonly (readonly [x: number, y: number])[];
  /** Fila del riel por el que corre el carro. */
  rail: number;
  /** Palancas: columna y fila del suelo. */
  levers: readonly (readonly [x: number, y: number])[];
  start?: number;
  /** Placa de peso: con la carga en este lugar, la compuerta queda abierta. */
  plate?: { spot: number; gate: readonly [column: number, floor: number] };
}

/** Contenedor colgado que se hamaca: columna y fila de donde cuelga, largo en baldosas, grados, ciclo, desfase de 0 a 1 y tamaño. */
export interface SwingDef {
  x: number;
  y: number;
  length: number;
  degrees: number;
  ms: number;
  offset?: number;
  size?: readonly [w: number, h: number];
}

/** Torreta naval: columna, fila donde se apoya y hacia dónde apunta. Un golpe la da vuelta. */
export interface TurretDef {
  x: number;
  floor: number;
  direction: 1 | -1;
  ms?: number;
  /** De 0 a 1. */
  offset?: number;
  /** Deja de disparar tras este suceso. */
  until?: string;
}

/**
 * Reja: frena a Rook y a los bultos, pero deja pasar la cadena, la tiza y los disparos.
 * Con argolla se abre para siempre al tirar de ella; sin argolla, solo se cruza con el Canje.
 */
export interface GrateDef {
  id?: string;
  column: number;
  floor: number;
  /** Alto en baldosas. */
  h?: number;
  tug?: readonly [x: number, y: number];
}

/** Balanza: se abre cuando los dos platos pesan lo mismo. Bultos y Rook pesan uno cada uno. */
export interface ScaleDef extends LatchDef {
  /** Centro y fila de cada plato en equilibrio. */
  a: readonly [x: number, y: number];
  b: readonly [x: number, y: number];
  /** Lo que ya viene cargado en cada plato. */
  load?: readonly [a: number, b: number];
  /** Cuánto sube o baja cada plato, en baldosas. */
  travel?: number;
}

/** Sello en la pared: mientras esté, en la sala no funcionan esos poderes. Se rompe a golpes o tirando de él. */
export interface BanDef {
  id: string;
  powers: readonly Ability[];
  x: number;
  y: number;
}

/** Farola de los Hacedores: encendida, abre un círculo sin agua. Centro y radio en baldosas. */
export interface GlobeDef {
  /** Con nombre, una vez encendida no se apaga más. */
  id?: string;
  x: number;
  y: number;
  r: number;
  on?: boolean;
  /** `fixed` no se puede golpear; `timer` se apaga sola; `buoy` está siempre prendida y se empuja a golpes. */
  mode?: 'switch' | 'fixed' | 'timer' | 'buoy';
  /** Cuánto dura encendida la que se apaga sola. */
  ms?: number;
  /** Las del mismo grupo se turnan: al encender una se apagan las otras. */
  turns?: number;
  needs?: string;
  /** Reja que está abierta solo mientras dura esta luz: columna y fila del suelo. */
  door?: readonly [column: number, floor: number];
  /** La luz viene del techo o de una pelea: no hay farola que ver. */
  hidden?: boolean;
}

/** Mamparo que se abre para siempre cuando todas sus farolas están encendidas. */
export interface IrisDef extends LatchDef {
  lamps: readonly string[];
}

/** Qué parece una toma: cambia el dibujo, no la regla. */
export type SocketLook = 'lamp' | 'fountain' | 'stove' | 'fan' | 'door';

/** Toma de la casa: con carga hace algo, sin ella no. Las cargas de cada sala son siempre las mismas. */
export interface SocketDef {
  x: number;
  /** Fila del suelo. */
  y: number;
  on?: boolean;
  look?: SocketLook;
  /** Compuertas abiertas mientras tiene carga: columna y fila del suelo. */
  gates?: readonly (readonly [column: number, floor: number])[];
  /** Cuánto tardan en cerrarse sus compuertas después de quedarse sin carga. */
  lingerMs?: number;
  /** Peldaños que enciende. Ancho múltiplo de 3. */
  steps?: readonly TileStrip[];
  /** Columna de aire que levanta: centro, suelo y fila de arriba. */
  lift?: readonly [x: number, floor: number, top: number];
  /** Chorro que cierra el paso mientras tiene carga: centro, fila de arriba y suelo. */
  jet?: readonly [x: number, top: number, floor: number];
}

/** Placa de peso: se abre con un tambor que cae encima. */
export interface PadDef {
  id: string;
  x: number;
  y: number;
  gate: readonly [column: number, floor: number];
}

/** Torre de altavoces: cada tanto empuja el agua. En seco no se oye más que un ruido. */
export interface SirenDef {
  x: number;
  /** Fila donde se apoya. */
  y: number;
  ms: number;
}

/** Red o reja fina que cierra un hueco de arriba: la rompe el Salto espiral. */
export interface NetDef {
  id: string;
  strip: TileStrip;
}

/** Antena de los Hacedores: guarda una noche que Miri llamó y nadie contestó. */
export interface AntennaDef {
  id: string;
  x: number;
  y: number;
}

/** Corriente del fondo: zona y empuje en px por segundo. No existe donde hay luz. */
export type CurrentDef = readonly [rect: TileRect, vx: number, vy: number];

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
  /** Filas donde vale, de arriba a abajo. En una sala alta se pasa varias veces por la misma columna, y el consejo es de una sola. */
  rows?: readonly [number, number];
  text: TextKey;
  /** Deja de mostrarse tras este suceso. */
  until?: string;
  /** Solo se muestra a quien ya tiene lo que el consejo pide, como `can.arc`. */
  needs?: string;
  /** Solo mientras Rook lleva algo en las manos, como el balde. */
  carrying?: true;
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
  logs?: readonly LogDef[];
  slots?: readonly SlotDef[];
  /** Empalizadas que solo rompe un tronco lanzado. */
  barricades?: readonly LatchDef[];
  /** Interruptores que registran un suceso con un golpe o un disparo. */
  switches?: readonly { id: string; x: number; y: number }[];
  /** Cintas que arrastran: x, fila del suelo, ancho y velocidad con signo. */
  belts?: readonly (readonly [x: number, y: number, w: number, speed: number])[];
  blades?: readonly BladeDef[];
  weights?: readonly WeightDef[];
  /** Argollas y ramas donde se engancha el Garfio. */
  rings?: readonly (readonly [x: number, y: number])[];
  /** Hongos que rebotan: centro, fila del suelo y fuerza en px por segundo. */
  caps?: readonly (readonly [x: number, y: number, power?: number])[];
  /** Humo que ahoga hasta que el Viento lo abre. */
  smoke?: readonly TileRect[];
  hangers?: readonly HangerDef[];
  turbines?: readonly TriggerDef[];
  ropes?: readonly TriggerDef[];
  /** Solo se ve cerca de Rook. Con `deep` no se ve casi nada sin el Foco. */
  dark?: boolean | 'dim' | 'deep';
  /** Lo que hay en `mud` es petróleo. */
  tar?: boolean;
  pumps?: readonly PumpDef[];
  gas?: readonly GasDef[];
  flares?: readonly FlareDef[];
  /** Tablones que solo vuelan con una explosión. */
  boards?: readonly LatchDef[];
  /** Suelos agrietados que rompe el Taladro: ancho múltiplo de 3. */
  floors?: readonly { id: string; strip: TileStrip }[];
  /** Vidrio Hacedor pintado de luz: solo sostiene mientras lo alumbra el Foco. Ancho múltiplo de 3. */
  glints?: readonly TileStrip[];
  lamps?: readonly LampDef[];
  /** El ruido importa: se dibuja hasta dónde llega. */
  quiet?: boolean;
  /** Techo suelto que cae si le llega un ruido: ancho par. */
  loose?: readonly TileStrip[];
  struts?: readonly StrutDef[];
  carts?: readonly CartDef[];
  /** Cristales: el ruido los enciende y los hace cantar. */
  chimes?: readonly (readonly [x: number, y: number])[];
  choirs?: readonly ChoirDef[];
  /** Bocinas unidas por un tubo: lo que suena en una sale por la otra. */
  horns?: readonly (readonly [from: readonly [x: number, y: number], to: readonly [x: number, y: number]])[];
  hushes?: readonly HushDef[];
  /** Roca marcada que abren las Cargas sísmicas. */
  marks?: readonly LatchDef[];
  /** Roca dura que solo parte el Martillo. */
  hardrocks?: readonly LatchDef[];
  /** Enredaderas que solo ceden con fuego, filo o una mina. */
  thickets?: readonly LatchDef[];
  /** Charcos que brillan: columna, fila del suelo y ancho. Un roce no hace nada; tres envenenan. */
  puddles?: readonly TileStrip[];
  /** Agua limpia: quita todos los estados y deja a Rook empapado. */
  showers?: readonly (readonly [x: number, floor: number])[];
  brews?: readonly BrewDef[];
  spouts?: readonly SpoutDef[];
  /** Espuma vieja que cierra el paso: cede ante una mina o el ácido. */
  foams?: readonly LatchDef[];
  /** Calmante en el aire: vuelve lento a Rook y le borra los estados. */
  calms?: readonly TileRect[];
  relays?: readonly RelayDef[];
  /** Ritmo de la corriente. `on` es la parte del ciclo en que hay luz. */
  pulse?: { ms: number; on?: number };
  steps?: readonly StepDef[];
  arcs?: readonly ArcDef[];
  /** Rejas de energía: solo se cruzan con el Impulso de fase. */
  fences?: readonly (readonly [column: number, floor: number])[];
  /** Tormenta: cada cuánto cae un rayo. */
  storm?: { ms: number };
  rods?: readonly RodDef[];
  /** Cables por los que se viaja colgado, siempre hacia el extremo más bajo. */
  cables?: readonly (readonly [x1: number, y1: number, x2: number, y2: number])[];
  /** Postes que cargan a Rook con su signo. */
  posts?: readonly (readonly [x: number, floor: number, pole: Pole])[];
  /** A oscuras, pero sin nada que temer: no se acumula miedo. */
  calm?: true;
  /** Ciudad hundida: fila desde la que todo es agua, salvo donde hay luz. */
  sea?: number;
  globes?: readonly GlobeDef[];
  currents?: readonly CurrentDef[];
  irises?: readonly IrisDef[];
  /** Tomas entre las que se reparte la carga de la sala. */
  sockets?: readonly SocketDef[];
  /** Puerta que se abre para siempre cuando estas tomas tienen carga a la vez. */
  locks?: readonly (LatchDef & { needs: readonly number[] })[];
  /** Miri llega con esta cantidad de cargas en la mano. */
  handed?: boolean;
  /** Tambores huecos: suben en el agua y caen en la luz. */
  casks?: readonly { x: number; y: number }[];
  pads?: readonly PadDef[];
  /** Tapas del suelo que solo hunde un tambor. */
  grounds?: readonly NetDef[];
  nets?: readonly NetDef[];
  /** Mamparos de los Hacedores: solo los abre el Cañón. */
  vaults?: readonly LatchDef[];
  sirens?: readonly SirenDef[];
  antennas?: readonly AntennaDef[];
  magnets?: readonly MagnetDef[];
  feed?: FeedDef;
  /** Nodos que solo enciende el Chip de Tormenta. */
  circuits?: readonly CircuitDef[];
  /** Terminales que solo une la Cadena de arco. */
  bridges?: readonly CircuitDef[];
  cranes?: readonly CraneDef[];
  swings?: readonly SwingDef[];
  turrets?: readonly TurretDef[];
  /** Mamparos oxidados: los rompe una bala de torreta, la Carrera límite o el Riel. */
  bulkheads?: readonly LatchDef[];
  /** Puertas blindadas: solo las cruza el Riel temblor. */
  blastdoors?: readonly LatchDef[];
  /** Suelo podrido: cede al primer paso, salvo a quien corre a toda velocidad. Ancho múltiplo de 3. */
  rotten?: readonly TileStrip[];
  /** Marejada: fila hasta donde sube, ciclo, desfase y hacia dónde queda el mar. */
  surge?: { high: number; ms: number; offset?: number; sea: 1 | -1 };
  /** Bultos de dos por dos: columna del centro y fila donde se apoyan. Vuelven a su lugar al salir de la sala. */
  parcels?: readonly (readonly [x: number, floor: number])[];
  grates?: readonly GrateDef[];
  scales?: readonly ScaleDef[];
  ban?: BanDef;
  /** Puertas tapiadas con una marca de tiza: las borra el agua o el Viento. */
  chalks?: readonly LatchDef[];
  /** Lo que hay en `mud` es grano. */
  grain?: boolean;
  /** Llueve: la tiza no dura. */
  rain?: boolean;
  plates?: readonly PlateDef[];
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
  /** Hasta ese suceso, quien viene hacia aquí pasa antes por otra sala: el viaje se ve entero. `when` es el cartel con el momento. */
  prelude?: { until: string; room: string; spawn: string; when: TextKey };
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
