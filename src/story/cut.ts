/** El Tajo y Susurro: la pared que se abrió, un pueblo que habla con las manos y la única vez que suena la campana. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import type { Hittable } from '../systems/combat';
import type { Story } from './index';
import { talkOnce } from './undercity';

/** Polvo de piedra en el aire. */
export const grit = (game: GameScene, count = 6): void => game.fx.motes(0xd8c4a0, false, count);

// ------------------------------------------------------------ la pared

/** La Linterna tiembla a horario. Devuelve true si la escena ocurre ahora. */
export function breach(game: GameScene): boolean {
  if (!state.has('ch5.done') || state.has('C6-01')) return false;
  const { player, ui, fx } = game;
  player.frozen = true;
  void game.wait(900).then(async () => {
    ui.letterbox(true);
    player.body.reset(43 * TILE, 19 * TILE);
    player.face(1);
    audio.sfx('quake');
    fx.shake(4, 1500);
    for (let i = 0; i < 9; i++) fx.puff((36 + i * 2) * TILE, (3 + (i % 3)) * TILE, 0.9);
    await game.wait(1700);
    const moss = game.things.addPerson('moss', 69, 19, true).play('moss/run');
    game.tweens.add({ targets: moss, x: 50.4 * TILE, delay: 5200, duration: 2100, onComplete: () => moss.play('moss/idle') });
    await ui.talk('C6-01');
    state.set('C6-01');
    state.healFully();
    state.save({ room: 'u_camp', spawn: 'beacon' });
    await ui.titleCard('chapter.6', 'chapter.6a.sub', 3);
    ui.letterbox(false);
    await ui.interlude('room.u_camp', 'time.later');
    game.travel({ room: 'u_camp', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

const HOLE = 44;

/** El campamento, con su ventana nueva. */
export function campHole(game: GameScene): void {
  if (!state.has('C6-01')) return;
  game.add.image(HOLE * TILE, 19 * TILE + 1, ATLAS, 'prop/wallhole').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
  if (state.has('C6-02')) return;
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  player.body.reset(39 * TILE, 19 * TILE);
  player.face(1);
  const miri = game.things.addPerson('miri', 36.6, 19);
  game.things.npcs.get('moss')?.setPosition(41.6 * TILE, 19 * TILE).setFlipX(false);
  audio.music('song');
  ui.letterbox(true);
  void game.wait(1200).then(async () => {
    await ui.talk('C6-02');
    miri.play('miri/run');
    game.tweens.add({ targets: miri, x: HOLE * TILE, duration: 1500, onComplete: () => miri.destroy() });
    await game.wait(1500);
    state.set('C6-02');
    state.save({ room: 'u_camp', spawn: 'hole' });
    ui.letterbox(false);
    game.travel({ room: 'u_camp', spawn: 'hole', by: 'fade' });
  });
}

// ------------------------------------------------------------- el Tajo

const crack: Story = (game) => {
  grit(game);
  talkOnce(game, 10, 'C6-03');
  if (state.has('C6-03-fall')) return;
  const speak = (): void => void game.wait(1000).then(async () => {
    await game.until(() => !game.player.frozen && game.player.grounded);
    if (game.once('C6-03-fall')) await game.talk('C6-03-fall');
  });
  game.rubble.push(speak);
  game.when(70, speak);
};

const rim: Story = (game) => {
  grit(game);
  talkOnce(game, 7, 'C6-rim');
  talkOnce(game, 40, 'C6-mole');
};

const open: Story = (game) => grit(game);

const gate: Story = (game) => {
  grit(game);
  if (state.has('C6-gate')) return;
  const def = game.room.def.npcs?.find((npc) => npc.id === 'rocco');
  const rocco = game.things.addPerson('rocco', 40, 19, true);
  game.when(31, () => void (async () => {
    const { player } = game;
    player.frozen = true;
    // Tropieza, y le pide perdón al suelo.
    game.tweens.add({ targets: rocco, angle: -16, duration: 130, yoyo: true });
    audio.sfx('land');
    await game.wait(700);
    await game.talk('C6-gate');
    state.set('C6-gate');
    state.keep();
    rocco.destroy();
    if (def) game.things.addNpc(def);
  })());
};

// ------------------------------------------------------------- Susurro

const wool = (game: GameScene): void => game.fx.motes(0xf0d8a8, true, 6);

const square: Story = (game) => {
  wool(game);
  if (state.has('C6-04')) return;
  const timo = game.things.addPerson('timo', 53, 19, true);
  const vera = game.things.addPerson('vera', 58, 19, true);
  game.when(43, () => void (async () => {
    const { player, miri, ui } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    if (miri) {
      await miri.runTo(player.x - 30);
      miri.face(1);
    }
    for (const person of [timo, vera]) game.tweens.add({ targets: person, x: `-=${5 * TILE}`, duration: 1300 });
    timo.play('timo/run');
    vera.play('vera/run');
    await game.wait(1350);
    timo.play('timo/idle');
    vera.play('vera/sign');
    await ui.talk('C6-04');
    state.set('C6-04');
    state.healFully();
    state.save({ room: 'y_square', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'y_square', spawn: 'beacon', by: 'fade' });
  })());
};

/** El Montón se mudó: vive aquí, con su balde, y nadie dijo nada. */
const homes: Story = (game) => {
  wool(game);
  if (state.has('heap.dead')) lodger(game, 21, 36);
};

export function lodger(game: GameScene, column: number, row: number): Phaser.GameObjects.Container {
  const body = game.add.sprite(0, 0, ATLAS, 'heap/bare/0').setOrigin(0.5, 1).setScale(0.8);
  const bucket = game.add.image(9, -36, ATLAS, 'prop/bucket').setOrigin(0.5, 1).setAngle(180);
  const both = game.add.container(column * TILE, row * TILE + 2, [body, bucket]).setDepth(DEPTH.npc);
  game.tweens.add({ targets: body, scaleY: 0.77, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return both;
}

// ---------------------------------------------------------- la campana

const BELL = { column: 23, row: 28 } as const;

/** Llega el momento de hacer ruido. */
const bell: Story = (game) => {
  wool(game);
  if (!state.has('vein.out') || state.has('C6-bell-end')) return;
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  player.body.reset(18 * TILE, BELL.row * TILE);
  player.face(1);
  game.things.addPerson('miri', 15.8, BELL.row).play('miri/sign');
  game.things.addPerson('vera', 28, BELL.row, true).play('vera/sign');
  const timo = game.things.addPerson('timo', 30, BELL.row, true);
  audio.music('none');
  void game.wait(1300).then(async () => {
    if (game.once('C6-bell')) await game.talk('C6-bell');
    player.frozen = false;
    ui.hint('hint.bell', 15_000);
    await struck(game);
    player.frozen = true;
    ui.letterbox(true);
    await toll(game);
    timo.play('timo/shout');
    await ui.talk('C6-bell-end');
    state.set('C6-bell-end');
    state.save({ room: 'u_camp', spawn: 'hole' });
    ui.letterbox(false);
    await ui.interlude('room.u_camp', 'time.later');
    game.travel({ room: 'u_camp', spawn: 'hole', by: 'fade' });
  });
};

/** Un golpe cualquiera apenas la mueve: hace falta el Martillo. */
function struck(game: GameScene): Promise<void> {
  const [x, y] = [BELL.column * TILE, BELL.row * TILE];
  return new Promise((resolve) => {
    const target: Hittable = { rect: { x: x - 38, y: y - 96, w: 76, h: 88 }, onHit: (_charged, blow) => {
      if (blow !== 'hammer') return audio.sfx('knock');
      game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
      resolve();
    } };
    game.combat.hittables.push(target);
  });
}

/** El sonido más fuerte del juego, dibujado también para quien juega sin sonido. */
async function toll(game: GameScene): Promise<void> {
  const [x, y] = [BELL.column * TILE, (BELL.row - 4) * TILE];
  const rings = game.add.graphics().setDepth(DEPTH.light);
  const image = game.children.list.find((child): child is Phaser.GameObjects.Image => 'frame' in child && (child as Phaser.GameObjects.Image).frame?.name === 'prop/bell');
  if (image) game.tweens.add({ targets: image, angle: { from: -5, to: 5 }, duration: 260, yoyo: true, repeat: 7, ease: 'Sine.inOut' });
  for (let k = 0; k < 3; k++) {
    if (k === 0) audio.sfx('bell');
    game.fx.shake(k ? 4 : 10, 700);
    const wave = { r: 10 };
    game.tweens.add({ targets: wave, r: 620, duration: 1500, ease: 'Sine.out', onUpdate: () => {
      rings.lineStyle(3, 0xffe6a0, Math.max(0, 0.5 - wave.r / 1240)).strokeCircle(x, y, wave.r);
    } });
    for (let t = 0; t < 10; t++) {
      await game.wait(100);
      rings.clear();
    }
  }
  await game.wait(900);
  rings.destroy();
}

export const cutStories: Record<string, Story> = { j_crack: crack, j_rim: rim, j_carts: open, j_terrace: open, j_crane: open, j_gate: gate, y_square: square, y_homes: homes, y_bell: bell };
