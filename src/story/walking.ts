/**
 * Moverse a pie en una escena. Nadie se arrastra: las piernas van al ritmo de lo que avanza el cuerpo.
 * Toda escena que lleve a alguien de un lado a otro usa `walk` (o `stride`, si el destino no es una columna).
 * Un personaje nuevo no necesita nada: si su lámina trae pasos se usan, y si no, avanza a saltitos.
 */
import * as Phaser from 'phaser';
import { TILE } from '../config/display';
import { bodyOf } from '../data/bodies';
import type { GameScene } from '../scenes/game';

/** Velocidad, en px/s, a la que los dibujos de cada paso calzan con el suelo sin resbalar. */
const NATURAL = { walk: 78, run: 168 } as const;
/** Desde esta velocidad se corre, si el personaje sabe hacerlo de las dos formas. */
const RUN_FROM = 120;
/** Cuánto se puede acelerar o frenar el paso antes de que se vea raro. */
const TEMPO = { least: 0.45, most: 1.6 } as const;
/** Saltitos de quien no tiene pasos dibujados: alto en px, grados de vaivén y cuánto avanza en cada uno. */
const WADDLE = { lift: 3, tilt: 3, px: 15 } as const;

/** Con qué se mueve a esa velocidad: el paso que mejor le quede de los que tiene dibujados. */
function gaitOf(game: GameScene, id: string, speed: number): 'walk' | 'run' | undefined {
  const order = speed < RUN_FROM ? (['walk', 'run'] as const) : (['run', 'walk'] as const);
  return order.find((gait) => game.anims.exists(`${bodyOf(id)}/${gait}`));
}

/** Una figura sola, o varias piezas que se mueven juntas: esas siempre van a saltitos. */
type Mover = Phaser.GameObjects.Sprite | Phaser.GameObjects.Container;

/** Lleva a alguien hasta `x`, en px, y lo deja de pie. */
export function stride(game: GameScene, person: Mover, id: string, x: number, ms: number): Promise<void> {
  const far = Math.abs(x - person.x);
  if (far < 1) return Promise.resolve();
  const speed = (far / ms) * 1000;
  const figure = person instanceof Phaser.GameObjects.Sprite ? person : undefined;
  const gait = figure && gaitOf(game, id, speed);
  const { y, angle } = person;
  figure?.setFlipX(x < person.x);
  if (gait) {
    figure.play(`${bodyOf(id)}/${gait}`);
    figure.anims.timeScale = Math.min(TEMPO.most, Math.max(TEMPO.least, speed / NATURAL[gait]));
  }
  return new Promise((resolve) => {
    game.tweens.add({
      targets: person, x, duration: ms,
      onUpdate: (tween) => {
        if (gait) return;
        const step = (tween.progress * far) / WADDLE.px;
        person.setY(y - Math.abs(Math.sin(step * Math.PI)) * WADDLE.lift).setAngle(angle + Math.sin(step * Math.PI) * WADDLE.tilt);
      },
      onComplete: () => {
        if (!gait) person.setY(y).setAngle(angle);
        if (figure) {
          figure.anims.timeScale = 1;
          if (game.anims.exists(`${bodyOf(id)}/idle`)) figure.play(`${bodyOf(id)}/idle`);
        }
        resolve();
      },
    });
  });
}

/** Alguien camina hasta una columna y se detiene. */
export const walk = (game: GameScene, person: Phaser.GameObjects.Sprite, id: string, column: number, ms: number): Promise<void> => stride(game, person, id, column * TILE, ms);
