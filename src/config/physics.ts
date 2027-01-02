/** Valores que definen cómo se siente el control. Distancias en px y tiempos en ms. */
const JUMP_HEIGHT_PX = 68; // Algo más de 4 baldosas
const JUMP_APEX_S = 0.36;

export const GRAVITY = (2 * JUMP_HEIGHT_PX) / JUMP_APEX_S ** 2;

export const ROOK = {
  runSpeed: 150,
  accelGround: 1500,
  accelAir: 1050,
  jumpSpeed: GRAVITY * JUMP_APEX_S,
  /** Al soltar el salto, la velocidad de subida se multiplica por esto. */
  jumpCut: 0.42,
  fallGravityFactor: 1.28,
  maxFallSpeed: 380,
  coyoteMs: 100,
  jumpBufferMs: 120,
  dashSpeed: 400,
  dashMs: 200,
  dashCooldownMs: 420,
  /** Tras un golpe, tiempo para encadenar el siguiente. */
  comboWindowMs: 280,
  /** Agarre de muro: caída lenta y salto que se aleja de la pared. */
  gripFallSpeed: 48,
  gripCoyoteMs: 110,
  wallJumpX: 175,
  /** Tiempo en que el salto de muro manda sobre la dirección pulsada. */
  wallJumpLockMs: 130,
  /** Parte del salto que se usa para coronar un borde. */
  crestFactor: 0.74,
  /** Golpe en picada: baja rápido y rebota en lo que golpea. */
  diveSpeed: 430,
  diveBounce: 0.94,
  diveGraceMs: 220,
  diveDamage: 2,
  /** Manto de peregrino: caída al planear y subida sobre aire caliente. */
  glideFallSpeed: 52,
  draftRise: 165,
  shotDamage: 1,
  shotSpeed: 420,
  shotCooldownMs: 170,
  maxShots: 3,
  /** Con Recarga rápida. */
  rapidShots: 5,
  rapidCooldownMs: 115,
  /** Uno de cada tantos disparos golpea doble. */
  heavyShotEvery: 4,
  hurtLockMs: 260,
  /** Después del golpe, cuánto más se evita que el retroceso lo saque de la sala. */
  reelMs: 220,
  invulnerableMs: 1000,
  startHp: 5,
} as const;

/** Calor del Yermo: tiempo en llenarse al sol y en vaciarse a la sombra, aviso y lo que queda tras quemar. */
export const SUN = { fillMs: 7000, coolMs: 1700, warnAt: 0.7, afterBurn: 0.55, sailSpeed: 44 } as const;

/** Rayos de luz: cuánto tardan en calentarse tras girar un espejo y cuánto dura encendida una celda por disparo. */
export const BEAM = { warmMs: 480, chargedMs: 4500 } as const;

/** Recuerdo de Eco: cuánto hay que mantener el botón, cuánto dura y cuánto descansa. */
export const RECALL = { holdMs: 380, ms: 5200, soundMs: 7600, restMs: 1600 } as const;

/** Disparo cargado. `core` es la mejora que deja el Rompecaravanas. */
export const CHARGE = { ms: 620, quickMs: 330, damage: 5, coreDamage: 8, burstRadius: 44, burstDamage: 3 } as const;

/** Lo que suma Brazo firme a cada golpe de llave. */
export const TEMPER_DAMAGE = 1;

/** A la veta: lo que gana el tercer golpe. */
export const GRAIN = { damage: 2, reachPx: 14 } as const;

/** Contragolpe: margen tras iniciar un golpe de llave, daño a jefes y aturdimiento al resto. */
export const COUNTER = { windowMs: 170, damage: 4, stunMs: 1300 } as const;

/** Metal fundido: tramos del ciclo (de 0 a 1), aviso antes de subir y tiempo que aguanta frío. */
export const MOLTEN = { rise: 0.42, top: 0.54, fall: 0.76, warnMs: 850, coolMs: 6200, crackMs: 1300 } as const;

/** Botas propulsoras: parte del salto normal que da el segundo. */
export const BOOTS = { factor: 0.9, landingPx: 12 } as const;

/** Chip de Brasa: lo que quema la Chispa a quien alcanza. */
export const EMBER = { damage: 3 } as const;

/** Lanza de fuego: cuánto se mantiene el golpe, daño y alcance. */
export const LANCE = { ms: 560, showMs: 260, damage: 7, speed: 620, flightMs: 420 } as const;

/** Agua limpia: cuánto se hunden los pies al flotar, fuerza con que sube, y qué parte conservan el nado y el Impulso de Rook. */
export const WATER = { floatPx: 24, afloatPx: 36, lift: 7, rise: 150, sink: 130, accel: 1700, swimFactor: 0.82, dashFactor: 0.5, levelSpeed: 74 } as const;

/** Barro: cuánto frena, cuánto hunde quieto y en marcha (px por segundo), y hasta dónde se aguanta. */
export const MUD = { factor: 0.55, still: 38, moving: 12, deepPx: 26 } as const;
/** En Difícil traga más rápido: caminando se aguanta cerca de segundo y medio antes de tener que saltar. */
export const MUD_HARD = { still: 56, moving: 19 } as const;

/** Crecidas: aviso de la sirena y duración de cada tramo. */
export const FLOOD = { warnMs: 4200, riseMs: 620, stayMs: 2600, fallMs: 1300 } as const;

/** Chip de Escarcha: cuánto dura el hielo en el agua, en una cascada y sobre un enemigo. */
export const FROST = { patchMs: 6500, fallMs: 8200, foeMs: 3000, patches: 3, blinkMs: 1300 } as const;

/** Rodada: mide menos de una baldosa. `edgeMs` es el margen para el golpe reforzado. */
export const ROLL = { speed: 285, crawl: 120, ms: 430, height: 14, edgeMs: 520, bonus: 2 } as const;

/** Alzada: parte del salto normal con que sube. */
export const RISE = { factor: 0.98, launch: -330, stunMs: 700 } as const;

/** Minas de marea. `pullPx` y `rollSpeed`: en el suelo ruedan hacia el enemigo que tengan cerca. */
export const MINES = { max: 3, fuseMs: 1500, radius: 60, damage: 9, sinkSpeed: 95, pullPx: 118, rollSpeed: 92, wetFuse: 0.6 } as const;

/** Garfio: alcance, largo de la soga al columpiarse, envión y velocidad al tirar. */
export const HOOK = {
  rangePx: 172, minPx: 42, maxPx: 104, reelSpeed: 300, stiffness: 14, pump: 560, maxSpeed: 330,
  /** Al soltarse se gana un poco de velocidad y se conserva hasta tocar suelo. */
  flingFactor: 1.12, flingUp: -200, drag: 90, restMs: 260, missMs: 160,
  /** La orden vale este tiempo: aunque llegue antes de poder cumplirse, o con arriba un poco después del Impulso. */
  orderMs: 190,
  /** Descanso al pasar de una argolla a otra, y cuánto se evita volver a la que se soltó. */
  againMs: 60, avoidMs: 520,
  /** En el aire alcanza un poco más, y también una argolla apenas por debajo de la mano. */
  airReachPx: 18, airBelowPx: 30, foePx: 132, pullSpeed: 380, pullMs: 260,
  /** Hasta este tamaño, en px cuadrados, el enemigo viene a Rook; si es mayor, Rook va hacia él. */
  lightArea: 900,
} as const;

/** Chip de Viento: alcance del soplido, empuje y cuánto dura despejado el humo. */
export const GALE = { reachPx: 130, push: 330, stunMs: 520, clearMs: 5200, burstMs: 900 } as const;

/** Disco sierra: ida, rebotes, vuelta y daño por pasada. */
export const DISC = { speed: 410, outMs: 560, backSpeed: 470, bounces: 3, damage: 3, restMs: 260 } as const;

/**
 * Foco de Eco: alcance y apertura del cono, inclinación con arriba o abajo, y Destello.
 * `outMs` es lo que Eco tarda en recuperar la luz después de un Destello.
 */
export const LAMP = { reachPx: 236, spread: 0.36, tilt: 0.72, turnMs: 130, burstPx: 220, stunMs: 1300, outMs: 3000, warnMs: 900 } as const;

/** Golpe a ciegas: margen tras un Destello para que el primer golpe pegue doble. */
export const BLINDSIDE = { ms: 3200, factor: 2 } as const;

/** Vidrio Hacedor: cuánto sostiene después de recibir luz. */
export const GLINT = { holdMs: 2400, fadeMs: 700 } as const;

/** Gas: cuánto tarda en juntarse, demora antes de estallar y daño a lo que esté dentro. */
export const GAS = { fillMs: 5200, fuseMs: 110, foeDamage: 8 } as const;

/** Llamaradas: aviso y duración. */
export const FLARE = { warnMs: 760, burnMs: 1150, halfPx: 17 } as const;

/** Celda mayor: cuánto más se sostiene para guardar el segundo disparo, y hasta dónde llega la Chispa. */
export const CELL = { factor: 2.1, sparkPx: 260 } as const;

/**
 * Ruido: hasta dónde llega cada sonido, en px. Hacia arriba y hacia abajo llega más lejos (`rise`).
 * `fallPx` es la caída que ya se oye; `calmMs`, el silencio que pide el Golpe sordo.
 */
export const NOISE = { dash: 70, land: 96, fallPx: 100, hit: 150, shot: 165, charged: 260, blast: 340, rise: 0.6, ringMs: 420, calmMs: 1500, muffle: 2 } as const;

/** Techo suelto: aviso, daño a los enemigos, ruido al caer y cuánto tarda en juntarse otra vez. */
export const LOOSE = { warnMs: 680, damage: 8, power: 120, backMs: 5600 } as const;

/** Vagonetas: rapidez, y cuánto esperan antes de volver solas. */
export const CART = { speed: 118, restMs: 1500 } as const;

/** Cristales: luz que hace falta para que canten, cuánto suenan encendidos y hasta dónde se los oye. */
export const CHIME = { focusMs: 520, steadyPx: 40, passing: 0.2, litMs: 6500, power: 150, delayMs: 150, r: 92 } as const;

/** Puertas de silencio: cuánto hay que quedarse quieto y a qué distancia. */
export const HUSH = { ms: 3200, nearPx: 90 } as const;

/** Cargas sísmicas: cuánto se sostiene el botón, mecha, rapidez y alcance de la onda, y daño. */
export const SEISMIC = { holdMs: 380, fuseMs: 620, speed: 430, rangePx: 256, damage: 7 } as const;

/** Doble eco: lo que tarda y lo que hiere la repetición del Disparo cargado. */
export const REPLY = { ms: 430, damage: 3 } as const;

/** Troncos que ruedan. */
export const LOG = { speed: 122, radius: 15, warnMs: 900 } as const;

/** Humo de los Secaderos: cuánto se aguanta y cuánto tarda en volver el aire. */
export const SMOKE = { fillMs: 4200, clearMs: 1500, warnAt: 0.6, afterChoke: 0.5 } as const;

/** Esporas: cuánto dura el mareo que invierte los controles. */
export const DIZZY_MS = 1900;

/** Ritmo de los enemigos: cuánto más rápido corren sus esperas y sus avisos. */
export const TEMPO = { wait: 1.45, warn: 1.14 } as const;

/**
 * Cuánto crecen los enemigos con Rook: entre qué tuercas y qué niveles se mide, y lo que suma al máximo en vida y prisa.
 * `boss` y `foe` son las tuercas a partir de las cuales cada golpe quita una más.
 */
export const MENACE = { hearts: [8, 22], levels: [5, 18], hp: 0.6, haste: 0.24, boss: [13, 20], foe: [17] } as const;

/** Lo que tarda en ahogarse quien no sabe nadar, y a qué profundidad deja de pelear (parte de su altura). */
export const DROWN = { ms: 1500, depth: 0.6, bubbleMs: 240 } as const;

/** Fuego sobre un enemigo: cuánto dura, cada cuánto quita vida y cuánto más duele a lo que arde fácil. */
export const BLAZE = { ms: 2600, everyMs: 620, damage: 1, fuel: 1.75 } as const;

/** Charco de petróleo encendido: aviso, duración, descanso, rapidez con que corre el fuego y altura de las llamas. */
export const TARFIRE = { warnMs: 520, ms: 3400, restMs: 3200, speed: 260, gapPx: 15, high: 18, damage: 2, everyMs: 520 } as const;

export const HIT_STOP_MS = 50;
/** Todo ataque de jefe avisa al menos este tiempo antes. */
export const BOSS_TELEGRAPH_MS = 550;
