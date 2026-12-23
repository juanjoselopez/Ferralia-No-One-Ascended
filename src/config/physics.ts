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
  attackMs: 250,
  attackActiveFromMs: 45,
  attackActiveToMs: 150,
  meleeDamage: 2,
  shotDamage: 1,
  shotSpeed: 420,
  shotCooldownMs: 170,
  maxShots: 3,
  hurtLockMs: 260,
  invulnerableMs: 1000,
  startHp: 5,
} as const;

export const HIT_STOP_MS = 50;
/** Todo ataque de jefe avisa al menos este tiempo antes. */
export const BOSS_TELEGRAPH_MS = 550;
