/** El choque con el que empieza todo: Miri dobla la esquina corriendo y no ve a Rook. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { Miri } from '../entities/miri';
import type { GameScene } from '../scenes/game';

/** Carrera de quien huye: más rápida que la de siempre. */
const SPRINT = 270;
/** A esta distancia los cuerpos ya se tocan. */
const TOUCH_PX = 17;
/** El instante congelado del golpe, que es lo que lo hace pesar. */
const STOP_MS = 150;
const FLASH_MS = 50;
const THROWN = { rook: 26, miri: 44, ms: 380 } as const;
/** Dónde y con qué giro cae cada papel, contando desde el choque. Miri los junta de derecha a izquierda. */
const PAPERS = [[40, 350], [26, -374], [9, 372], [-5, -356]] as const;
const SHEET_SCALE = 0.62;
const STARS = { count: 3, wide: 13, tall: 4, turnMs: 900 } as const;
const HEAD_PX = 48;
/** Bronya sentada queda más baja que Rook. */
const BRONYA_HEAD_PX = 36;
/** Donde queda Miri al final, frente a Rook. */
const FACING_PX = 28;

type Sheet = Phaser.GameObjects.Image;

export async function crash(game: GameScene): Promise<void> {
  const { player } = game;
  player.frozen = true;
  // Si venía saltando, el golpe lo espera en el suelo.
  await game.until(() => player.grounded);
  player.face(1);
  const miri = game.addMiri(33, 19);
  // Recién puesta todavía no pisa, y sin suelo iría volando.
  miri.mode = 'stay';
  await game.until(() => miri.grounded);
  const steps = game.time.addEvent({ delay: 105, loop: true, callback: () => audio.sfx('step') });
  await miri.runTo(player.x + TOUCH_PX, SPRINT);
  steps.remove();

  const at = player.x + TOUCH_PX / 2;
  const floor = player.y;
  hit(game, miri, at, floor);
  await game.wait(STOP_MS);

  const papers = scatter(game, at, floor);
  audio.sfx('boing');
  game.tweens.add({ targets: player, x: player.x - THROWN.rook, duration: THROWN.ms, ease: 'Quad.out' });
  await miri.thrown(miri.x + THROWN.miri, THROWN.ms);
  player.pose('rook/sit');
  audio.sfx('rubble');
  game.fx.shake(4, 140);
  for (const { x } of [player, miri]) game.fx.puff(x, floor - 3, 0.9);

  const clear = [dazed(game, player, state.data.bronya ? BRONYA_HEAD_PX : HEAD_PX), dazed(game, miri, HEAD_PX)];
  await game.wait(650);
  await game.talk('P-06-crash');
  player.frozen = true;
  clear.forEach((stop) => stop());
  await gather(game, miri, papers);
  player.pose('rook/idle');
  await miri.runTo(player.x + FACING_PX);
  miri.face(-1);
  await game.wait(200);
}

function hit(game: GameScene, miri: Miri, x: number, floor: number): void {
  const { player } = game;
  player.pose('rook/hurt');
  miri.posed = 'scared';
  audio.sfx('hurt');
  audio.sfx('stamp');
  player.flash(FLASH_MS);
  miri.flash(FLASH_MS);
  game.fx.shake(11, 260);
  const y = floor - 30;
  const ring = game.add.circle(x, y, 14).setStrokeStyle(2, 0xfff1c8).setDepth(DEPTH.fx);
  game.tweens.add({ targets: ring, scale: 3.5, alpha: 0, duration: 420, ease: 'Cubic.out', onComplete: () => ring.destroy() });
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2;
    const star = game.add.image(x, y, ATLAS, 'fx/star/0').setTint(0xffd84a).setDepth(DEPTH.fx + 1);
    game.tweens.add({ targets: star, x: x + Math.cos(angle) * 46, y: y + Math.sin(angle) * 34, angle: 200, alpha: { from: 1, to: 0 }, duration: 520, ease: 'Quad.out', onComplete: () => star.destroy() });
  }
}

/** Los papeles saltan por el aire y bajan planeando. */
function scatter(game: GameScene, x: number, floor: number): Sheet[] {
  audio.sfx('paper');
  return PAPERS.map(([dx, angle], i) => {
    const sheet = game.add.image(x, floor - 32, ATLAS, 'fx/sheet/0').setScale(SHEET_SCALE).setDepth(DEPTH.fx);
    const peak = floor - 68 - (i % 2) * 20;
    game.tweens.add({ targets: sheet, x: x + dx, duration: 1050, ease: 'Sine.out' });
    game.tweens.add({ targets: sheet, angle, duration: 1050 });
    game.tweens.chain({ targets: sheet, tweens: [{ y: peak, duration: 300, ease: 'Quad.out' }, { y: floor - 3, duration: 750, ease: 'Sine.in' }] });
    return sheet;
  });
}

/** Estrellas que dan vueltas sobre la cabeza. Devuelve cómo quitarlas. */
function dazed(game: GameScene, who: Phaser.GameObjects.Sprite, head: number): () => void {
  const stars = Array.from({ length: STARS.count }, () => game.add.image(who.x, who.y - head, ATLAS, 'fx/star/0').setTint(0xffd84a));
  const turn = game.tweens.addCounter({
    from: 0, to: Math.PI * 2, duration: STARS.turnMs, repeat: -1,
    onUpdate: (tween) => stars.forEach((star, i) => {
      const angle = (tween.getValue() ?? 0) + (i / STARS.count) * Math.PI * 2;
      star.setPosition(who.x + Math.cos(angle) * STARS.wide, who.y - head + Math.sin(angle) * STARS.tall);
      star.setDepth(Math.sin(angle) < 0 ? who.depth - 1 : DEPTH.fx);
    }),
  });
  return () => {
    turn.remove();
    stars.forEach((star) => star.destroy());
  };
}

/** Los recoge sin respirar. */
async function gather(game: GameScene, miri: Miri, papers: Sheet[]): Promise<void> {
  miri.posed = '';
  for (const sheet of papers) {
    await miri.runTo(sheet.x + 6);
    miri.posed = 'sit';
    audio.sfx('paper');
    game.tweens.add({ targets: sheet, x: miri.x, y: miri.y - 20, scale: 0.2, duration: 110, onComplete: () => sheet.destroy() });
    await game.wait(130);
    miri.posed = '';
  }
}
