/**
 * Nadie aparece de la nada ni se vuelve transparente: se llega y se va por algún lado.
 * Una puerta se abre y adentro está oscuro; por una escotilla se baja de a escalones; lo demás se camina.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';

type Figure = Phaser.GameObjects.Sprite;

/** El negro cálido de un interior sin luz. */
const SHADE = 0x0e0a16;
const LEAF = { width: 28, height: 48, openMs: 170, shutMs: 200, frame: 0x4a3a4c, rim: 0x8a7468 } as const;
/** Lo que tarda alguien en perderse en la sombra de un umbral, y cuánto se achica al alejarse. */
const STEP = { ms: 340, scale: 0.93, gapMs: 170 } as const;
const BOARD = { hopMs: 360, arc: 22, rail: 18, sit: 26, sitMs: 260 } as const;
const DROP = { px: 300, ms: 420, gapMs: 150, settleMs: 640 } as const;
const HATCH = { width: 44, liftMs: 260, rungs: 4, rungMs: 210, deep: 78, share: 0.92 } as const;

const tinted = (game: GameScene, figure: Figure, from: number, to: number, ms: number): Promise<void> => new Promise((resolve) => {
  const [a, b] = [from, to].map((color) => Phaser.Display.Color.ValueToColor(color)) as [Phaser.Display.Color, Phaser.Display.Color];
  game.tweens.addCounter({ from: 0, to: 100, duration: ms, onUpdate: (tween) => {
    const { r, g, b: blue } = Phaser.Display.Color.Interpolate.ColorWithColor(a, b, 100, tween.getValue() ?? 100);
    if (figure.active) figure.setTint(Phaser.Display.Color.GetColor(r, g, blue));
  }, onComplete: () => {
    if (figure.active && to === 0xffffff) figure.clearTint();
    resolve();
  } });
});

const tween = (game: GameScene, config: Phaser.Types.Tweens.TweenBuilderConfig): Promise<void> => new Promise((resolve) => {
  game.tweens.add({ ...config, onComplete: () => resolve() });
});

/** Abre un hueco oscuro, del alto de quien va a pasar. Devuelve cómo cerrarlo. */
async function openLeaf(game: GameScene, x: number, floor: number, tall: number): Promise<() => Promise<void>> {
  const height = Math.max(LEAF.height, tall);
  const rim = game.add.rectangle(x, floor, LEAF.width + 4, height + 3, LEAF.rim).setOrigin(0.5, 1).setDepth(DEPTH.npc - 2).setScale(0.06, 1);
  const hollow = game.add.rectangle(x, floor, LEAF.width, height, SHADE).setOrigin(0.5, 1).setDepth(DEPTH.npc - 1).setScale(0.06, 1);
  audio.sfx('door');
  await tween(game, { targets: [rim, hollow], scaleX: 1, duration: LEAF.openMs, ease: 'Quad.out' });
  return async () => {
    await tween(game, { targets: [rim, hollow], scaleX: 0.02, duration: LEAF.shutMs, ease: 'Quad.in' });
    rim.destroy();
    hollow.destroy();
  };
}

const tallest = (figures: readonly Figure[]): number => Math.min(74, Math.max(...figures.map(({ height, scaleY }) => height * scaleY * 0.8)));

/** Entran por una puerta y no vuelven a verse. Con `keep`, la figura queda escondida en vez de irse. */
export async function goIn(game: GameScene, figures: readonly Figure[], column: number, keep = false): Promise<void> {
  const [first] = figures;
  if (!first) return;
  const shut = await openLeaf(game, column * TILE, first.y, tallest(figures));
  for (const figure of figures) {
    void tween(game, { targets: figure, x: column * TILE, scaleX: figure.scaleX * STEP.scale, scaleY: figure.scaleY * STEP.scale, duration: STEP.ms });
    await tinted(game, figure, 0xffffff, SHADE, STEP.ms);
    figure.setVisible(false);
  }
  await shut();
  if (!keep) figures.forEach((figure) => figure.destroy());
}

/** Salen por una puerta: primero una sombra, después alguien. Con `ajar`, la puerta queda abierta. */
export async function comeOut(game: GameScene, figures: readonly Figure[], column: number, ajar = false): Promise<void> {
  const [first] = figures;
  if (!first) return;
  figures.forEach((figure) => figure.setVisible(false).setAlpha(1));
  const shut = await openLeaf(game, column * TILE, first.y, tallest(figures));
  for (const figure of figures) {
    const { x, scaleX, scaleY } = figure;
    figure.setPosition(column * TILE, figure.y).setScale(scaleX * STEP.scale, scaleY * STEP.scale).setTint(SHADE).setVisible(true);
    void tween(game, { targets: figure, x, scaleX, scaleY, duration: STEP.ms });
    await tinted(game, figure, SHADE, 0xffffff, STEP.ms);
    await game.wait(STEP.gapMs);
  }
  if (!ajar) await shut();
}

/** Da un paso adelante desde lo oscuro, sin puerta: ya estaba ahí. */
export const fromShadow = (game: GameScene, figure: Figure, ms = 700): Promise<void> => {
  figure.setAlpha(1).setTint(SHADE);
  return tinted(game, figure, SHADE, 0xffffff, ms);
};

/** Se mete en un hueco que ya se ve oscuro: un conducto, una boca de túnel. */
export async function intoShadow(game: GameScene, figure: Figure, ms = 420): Promise<void> {
  void tween(game, { targets: figure, scaleX: figure.scaleX * 0.86, scaleY: figure.scaleY * 0.86, duration: ms });
  await tinted(game, figure, 0xffffff, SHADE, ms);
  figure.setVisible(false);
}

/** Sube a un bote de un salto y se sienta: el casco le tapa las piernas, y a medida que se acomoda, el resto. */
export async function climbAboard(game: GameScene, figure: Figure, boat: Phaser.GameObjects.Image): Promise<void> {
  const [x0, y0] = [figure.x, figure.y];
  const seat = { x: Phaser.Math.Clamp(x0, boat.x - boat.width * 0.3, boat.x + boat.width * 0.3), y: boat.y - boat.height * boat.originY + BOARD.rail };
  await new Promise<void>((resolve) => {
    game.tweens.addCounter({ from: 0, to: 1, duration: BOARD.hopMs, onUpdate: (counter) => {
      const t = counter.getValue() ?? 1;
      figure.setPosition(x0 + (seat.x - x0) * t, y0 + (seat.y - y0) * t - Math.sin(t * Math.PI) * BOARD.arc);
      if (t > 0.5) figure.setDepth(boat.depth - 0.5);
    }, onComplete: () => resolve() });
  });
  audio.sfx('step');
  await tween(game, { targets: figure, y: seat.y + BOARD.sit, duration: BOARD.sitMs, ease: 'Sine.inOut' });
}

/** Desde dónde se cae: por detrás del techo, si hay uno a la vista, o desde afuera de la pantalla. */
function aloft(game: GameScene, x: number, y: number): number {
  const { top } = game.cameras.main.worldView;
  for (let row = Math.floor(y / TILE) - 3; row * TILE > top - TILE; row--) if (game.room.isSolid(x, row * TILE + 8)) return (row + 1) * TILE - 2;
  return top - 8;
}

/** Cae de arriba, aterriza y levanta polvo. Las baldosas del techo lo tapan hasta que asoma. */
export async function dropIn(game: GameScene, figure: Figure, delay = 0): Promise<void> {
  const { y, depth } = figure;
  const body = figure.body as Phaser.Physics.Arcade.Body | null;
  if (body) body.enable = false;
  figure.setAlpha(1).setY(aloft(game, figure.x, y)).setDepth(DEPTH.tiles - 1);
  await tween(game, { targets: figure, y, delay, duration: DROP.ms * Math.sqrt((y - figure.y) / DROP.px), ease: 'Quad.in' });
  if (!figure.active) return;
  figure.setDepth(depth);
  if (body) body.enable = true;
  audio.sfx('land');
  game.fx.puff(figure.x, y - 4, 1.2);
  game.fx.shake(5, 160);
}

/** Una tanda de enemigos que entra: cada uno cae un poco después que el anterior, y los que vuelan bajan sin golpe. */
export function descend(game: GameScene, foes: readonly Enemy[]): void {
  foes.forEach((foe, i) => {
    const delay = i * DROP.gapMs;
    foe.lands(delay + DROP.settleMs);
    if (foe.body.allowGravity) return void dropIn(game, foe, delay);
    const { y } = foe;
    foe.setY(game.cameras.main.worldView.top - 8);
    void tween(game, { targets: foe, y, delay, duration: DROP.settleMs, ease: 'Sine.out' });
  });
}

/** Alguien lo apoya: baja los últimos centímetros y se asienta. */
export function setDown<T extends Phaser.GameObjects.Image>(game: GameScene, thing: T): T {
  game.tweens.add({ targets: thing, y: { from: thing.y - 12, to: thing.y }, scaleX: { from: thing.scaleX * 0.7, to: thing.scaleX }, scaleY: { from: thing.scaleY * 0.7, to: thing.scaleY }, duration: 260, ease: 'Back.out' });
  return thing;
}

/** Levanta una escotilla y baja escalón por escalón: el suelo lo va tapando de los pies a la cabeza. */
export async function goDown(game: GameScene, figure: Figure): Promise<void> {
  const { x, y } = figure;
  // Si la sala ya tiene una escotilla ahí, se usa esa: dibujar otra encima mostraría dos hojas.
  const real = game.room.hatches.some((hatch) => Math.abs(hatch.x - x) < HATCH.width / 2);
  const hole = game.add.rectangle(x, y - 1, HATCH.width, 3, SHADE).setOrigin(0.5, 0).setDepth(DEPTH.tiles + 1).setVisible(!real);
  const lid = game.add.rectangle(x - HATCH.width / 2, y, HATCH.width, 4, LEAF.frame).setStrokeStyle(1, LEAF.rim).setOrigin(0, 1).setDepth(DEPTH.npc - 1).setVisible(!real);
  audio.sfx('creak');
  await tween(game, { targets: lid, angle: -104, duration: HATCH.liftMs, ease: 'Quad.out' });
  const deep = Math.max(HATCH.deep, figure.displayHeight * HATCH.share);
  // Pasa por detrás de las baldosas del suelo, que son macizas.
  figure.setDepth(DEPTH.tiles - 1);
  for (let rung = 1; rung <= HATCH.rungs; rung++) {
    audio.sfx('step');
    await tween(game, { targets: figure, y: y + (deep * rung) / HATCH.rungs, duration: HATCH.rungMs * 0.62, ease: 'Sine.inOut' });
    await game.wait(HATCH.rungMs * 0.38);
  }
  figure.setVisible(false);
  await tween(game, { targets: lid, angle: 0, duration: HATCH.liftMs, ease: 'Quad.in' });
  audio.sfx('door');
  lid.destroy();
  hole.destroy();
}
