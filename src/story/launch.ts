/** Principio y final del capítulo 9: siete papeles con el mismo agujero, un viaje río abajo, una noche de fiesta y una estrella. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { stage, walk } from './headcount';
import type { Story } from './index';
import { clear } from './stands';
import { blankWall, unseen } from './welders';

const FLOOR = 19;

/** Papeles de siete fábricas en fila. A todos les falta un pedazo en el mismo lugar. */
function sevenPapers(game: GameScene): void {
  const g = game.add.graphics().setDepth(DEPTH.prop + 4);
  for (let i = 0; i < 7; i++) {
    const [x, y] = [(39.6 + i * 1.32) * TILE, FLOOR * TILE - 5];
    g.fillStyle(0x1a1428).fillRect(x - 1, y - 1, 18, 7).fillStyle([0xf0e8d0, 0xe8dcc0][i % 2] ?? 0xf0e8d0).fillRect(x, y, 16, 5);
    // El agujero.
    g.fillStyle(0x1a1428).fillRect(x + 10, y, 5, 3);
    g.fillStyle(0x9a8a78).fillRect(x + 2, y + 1, 6, 1).fillRect(x + 2, y + 3, 6, 1);
  }
}

/** La Linterna: adónde va lo que falta. Devuelve true si la escena ocurre ahora. */
export function sevenGaps(game: GameScene): boolean {
  if (!state.has('ch8.done') || state.has('C9-01')) return false;
  stage(game, 44, 1);
  const { things, ui } = game;
  clear(game, 'miri', 'barnaby');
  things.addPerson('miri', 41.4, FLOOR);
  things.addPerson('barnaby', 48.6, FLOOR, true);
  sevenPapers(game);
  void game.wait(1900).then(async () => {
    await ui.talk('C9-01');
    state.set('C9-01');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    await ui.titleCard('chapter.9', 'chapter.9a.sub', 3);
    ui.letterbox(false);
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** El Muelle de Salvia: la Draga levanta las palas por primera vez. */
export function furtherOn(game: GameScene): void {
  if (!state.has('C9-01') || state.has('C9-02')) return;
  const { player, things, ui } = game;
  const miri = things.addPerson('miri', 32.2, 22);
  void game.until(() => Math.abs(player.x - 34 * TILE) < 70 && player.grounded && Math.abs(player.y - 22 * TILE) < 8 && !player.frozen).then(async () => {
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(34.6 * TILE);
    player.face(1);
    miri.setFlipX(false);
    await game.wait(300);
    await ui.talk('C9-02');
    const dredge = game.children.list.find((child): child is Phaser.GameObjects.Image => (child as Phaser.GameObjects.Image).frame?.name === 'dredge/idle/0');
    audio.sfx('creak');
    game.fx.shake(3, 500);
    dredge?.setFrame('dredge/dig/0');
    await game.wait(700);
    audio.sfx('splash');
    await game.wait(700);
    await ui.talk('C9-02-yes');
    state.set('C9-02');
    state.healFully();
    state.save({ room: 'va_shore', spawn: 'draga' });
    ui.letterbox(false);
    await ui.interlude('room.va_shore', 'time.later');
    game.travel({ room: 'va_shore', spawn: 'draga', by: 'fade' });
  });
}

// ------------------------------------------------------------- la fiesta

/** Las guirnaldas que sobraron de la Grada. */
export function garlands(game: GameScene): void {
  const g = game.add.graphics().setDepth(DEPTH.prop + 1);
  const colors = [0xe8a03a, 0x3e8a9e, 0xc4523a, 0xf0e8d4];
  for (let k = 0; k < 6; k++) {
    const [x0, x1, y] = [(26 + k * 7) * TILE, (33 + k * 7) * TILE, 8.6 * TILE];
    const sag = (t: number): number => y + Math.sin(t * Math.PI) * 22;
    g.lineStyle(1, 0x1a1428);
    for (let i = 0; i < 10; i++) g.lineBetween(x0 + ((x1 - x0) * i) / 10, sag(i / 10), x0 + ((x1 - x0) * (i + 1)) / 10, sag((i + 1) / 10));
    for (let i = 1; i < 8; i++) {
      const [x, top] = [x0 + ((x1 - x0) * i) / 8, sag(i / 8)];
      g.fillStyle(colors[(i + k) % colors.length] ?? 0xffffff).fillTriangle(x - 5, top, x + 5, top, x, top + 9);
    }
  }
}

/** El cielo deja de tener humo, sin salir de la sala. */
function clearSky(game: GameScene): void {
  for (const child of game.children.list) {
    const picture = child as Phaser.GameObjects.Image;
    if (picture.texture?.key === 'smoky-sky') picture.setTexture('starry-sky');
  }
}

/** Ocho de ocho, una estrella y una hoja doblada en cuatro. Devuelve true si la escena ocurre ahora. */
export function party(game: GameScene): boolean {
  if (!state.has('C9-15') || state.has('C9-18')) return false;
  const guests = ['miri', 'barnaby', 'pip', 'nela', 'celia', 'lia'] as const;
  clear(game, ...guests);
  void (async () => {
    if (!state.has('C9-16')) await eight(game);
    if (!state.has('C9-17')) await star(game);
    await page(game);
  })();
  return true;
}

async function eight(game: GameScene): Promise<void> {
  stage(game, 44, 1);
  garlands(game);
  const { things, ui } = game;
  things.addPerson('miri', 41.4, FLOOR);
  things.addPerson('barnaby', 47.4, FLOOR, true);
  things.addPerson('pip', 50.4, FLOOR, true);
  things.addPerson('nela', 52.8, FLOOR, true);
  things.addPerson('celia', 37.6, 17);
  things.addPerson('lia', 33.6, 17, true);
  await game.wait(2400);
  await ui.talk('C9-16');
  await game.wait(700);
  state.set('C9-16');
  state.save({ room: 'lantern', spawn: 'beacon' });
  await ui.closeCurtain('fade');
  clear(game, 'miri', 'barnaby', 'pip', 'nela', 'celia', 'lia');
}

/** Sube de un salto a la tarima del telescopio. */
const hop = (game: GameScene, sprite: Phaser.GameObjects.Sprite, column: number, row: number): Promise<void> => new Promise((resolve) => {
  const [x0, y0, x1, y1] = [sprite.x, sprite.y, column * TILE, sprite.y - (FLOOR - row) * TILE];
  game.tweens.addCounter({ from: 0, to: 1, duration: 320, onUpdate: (tween) => {
    const t = tween.getValue() ?? 1;
    sprite.setPosition(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * 15);
  }, onComplete: () => {
    sprite.setPosition(x1, y1);
    resolve();
  } });
});

/** Todos corren al telescopio. Es chica y blanca y no hace nada. */
async function star(game: GameScene): Promise<void> {
  stage(game, 41.6, -1);
  if (state.has('C9-16') && !game.children.list.some((child) => (child as Phaser.GameObjects.Image).name === 'garland')) garlands(game);
  const { things, ui, player } = game;
  const lia = things.addPerson('lia', 33.4, 17, true);
  const crowd = (['miri', 'barnaby', 'pip', 'nela', 'celia'] as const).map((id, i) => ({ id, sprite: things.addPerson(id, 44 + i * 2.2, FLOOR, true) }));
  game.cameras.main.centerOn(player.x, player.y);
  await game.wait(500);
  ui.openCurtain('fade');
  await game.wait(2000);
  await ui.talk('C9-17');
  lia.setFlipX(false);
  clearSky(game);
  audio.sfx('glint');
  // Se amontonan contra el vidrio: suben a la tarima uno detrás de otro.
  await Promise.all(crowd.map(async ({ id, sprite }, i) => {
    await game.wait(i * 240);
    await walk(game, sprite, id, 41.2, 420 + i * 260);
    await hop(game, sprite, 39.3, 17);
    await walk(game, sprite, id, [31, 35.2, 29.4, 36.9, 38.6][i] ?? 36, 1300);
    sprite.setFlipX((sprite.x / TILE) > 33);
  }));
  await game.wait(500);
  await ui.talk('C9-17-star');
  await game.wait(1500);
  state.set('C9-17');
  state.save({ room: 'lantern', spawn: 'beacon' });
  await ui.closeCurtain('fade');
  clear(game, 'miri', 'barnaby', 'pip', 'nela', 'celia', 'lia');
}

/** Los demás duermen donde los agarró el sueño. Miri saca un papel. */
async function page(game: GameScene): Promise<void> {
  stage(game, 46.4, 1);
  const { things, ui, player } = game;
  things.addPerson('nela', 36.6, 17).play('nela/doze');
  things.addPerson('pip', 38.9, 17).play('pip/read');
  things.addPerson('lia', 33.6, 17, true);
  const miri = things.addPerson('miri', 49, FLOOR, true);
  const { width, height } = game.cameras.main;
  game.add.rectangle(0, 0, width, height, 0x0a0c20, 0.42).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.front + 1);
  game.fx.glow(50 * TILE, 16.4 * TILE, 1.3).setDepth(DEPTH.front + 2);
  game.cameras.main.centerOn(player.x, player.y);
  await game.wait(900);
  ui.openCurtain('fade');
  await game.wait(2300);
  await ui.talk('C9-18');
  // A la vista de todos, al lado del mapa.
  miri.setFlipX(false);
  await game.wait(500);
  game.add.image(51.8 * TILE, 15.6 * TILE, ATLAS, 'item/order/0').setDepth(DEPTH.front + 2);
  audio.sfx('knock');
  await game.wait(900);
  miri.setFlipX(true);
  await ui.talk('C9-18-pinned');
  audio.sfx('ping');
  await game.wait(1500);
  state.set('C9-18');
  state.healFully();
  state.save({ room: 'lantern', spawn: 'beacon' });
  ui.letterbox(false);
  await ui.interlude('room.ask', 'time.meanwhile');
  game.travel({ room: 'ask_hall', spawn: 'start', by: 'fade' });
}

/** La Linterna retoma lo que quedó pendiente al cerrar el juego. */
export function otherSide(game: GameScene): boolean {
  if (!state.has('C9-18') || state.has('C9-19')) return false;
  game.travel({ room: 'ask_hall', spawn: 'start', by: 'fade' });
  return true;
}

// ------------------------------------------- del otro lado de la puerta

const hall: Story = (game) => {
  unseen(game);
  blankWall(game, 4, 36);
  const { things, ui } = game;
  const tallyman = things.addPerson('tallyman', 13.4, FLOOR).play('tallyman/sit');
  const tray = game.add.image(17 * TILE, FLOOR * TILE + 1, ATLAS, 'prop/fulltray').setOrigin(0.5, 1).setDepth(DEPTH.npc + 1);
  void game.wait(2100).then(async () => {
    await ui.talk('C9-19');
    await game.wait(700);
    audio.sfx('door');
    const auditor = things.addPerson('auditor', 24, FLOOR, true).setAlpha(0);
    game.tweens.add({ targets: auditor, alpha: 1, duration: 300 });
    await walk(game, auditor, 'auditor', 20.4, 900);
    auditor.play('auditor/gloves');
    tallyman.play('tallyman/idle').setPosition(14.4 * TILE, FLOOR * TILE);
    await game.wait(600);
    await ui.talk('C9-19-out');
    await walk(game, auditor, 'auditor', 6, 2600);
    auditor.destroy();
    audio.sfx('step');
    tray.setX(16.4 * TILE);
    await game.wait(2300);
    state.set('C9-19');
    state.keep();
    ui.letterbox(false);
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
};

export const launchStories: Record<string, Story> = { ask_hall: hall };
