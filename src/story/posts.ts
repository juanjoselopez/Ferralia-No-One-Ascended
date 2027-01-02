/** El camino de los postes, capítulo 10: una niña que saluda faroles por su número, y alguien que los va apagando. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { TAKEN } from '../data/seizures';
import { Reaper, type ReaperId } from '../entities/bosses/reaper';
import { Follower } from '../entities/follower';
import type { GameScene } from '../scenes/game';
import { dropGate } from './devices';
import { stage } from './headcount';
import type { Story } from './index';
import { fromShadow } from './passing';
import { clear, release } from './stands';
import { talkOnce } from './undercity';
import { walk } from './walking';

const FLOOR = 19;

// ----------------------------------------------------------- la Linterna

/** Lía no se durmió. Devuelve true si la escena ocurre ahora. */
export function lastNight(game: GameScene): boolean {
  if (!state.has('ch9.done') || state.has('C10-taken')) return false;
  if (state.has('C10-01')) return waitsAtTheDoor(game);
  stage(game, 45.4, 1);
  const { things, ui } = game;
  clear(game, 'miri', 'barnaby', 'lia');
  things.addPerson('miri', 42.6, FLOOR);
  const barnaby = things.addPerson('barnaby', 53.4, FLOOR, true).play('barnaby/sit');
  things.addPerson('lia', 48.6, FLOOR, true);
  carry(game, () => things.npcs.get('lia'));
  void game.wait(1900).then(async () => {
    await ui.talk('C10-01');
    // Barnaby se levanta, se queda parado, y se vuelve a sentar.
    barnaby.play('barnaby/idle');
    await game.wait(1500);
    barnaby.play('barnaby/sit');
    await game.wait(700);
    await ui.talk('C10-01-nothing');
    state.set('C10-01');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    await ui.titleCard('chapter.10', 'chapter.10a.sub', 3);
    ui.letterbox(false);
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** Se sale cuando quien juega quiere. */
function waitsAtTheDoor(game: GameScene): boolean {
  clear(game, 'miri', 'lia');
  game.things.addPerson('miri', 60, FLOOR).setFlipX(false);
  game.things.addNpc({ id: 'lia', x: 62.6, y: FLOOR, talk: 'C10-ready', faceLeft: true });
  carry(game, () => game.things.npcs.get('lia'));
  game.ui.hint('hint.go', 6000);
  void game.until(() => state.has('C10-go') && !game.player.frozen).then(() => {
    state.healFully();
    state.save({ room: 'po_first', spawn: 'left' });
    game.travel({ room: 'po_first', spawn: 'left', by: 'up' });
  });
  return true;
}

/** Ya le dejó a Rook el farol de repuesto. */
const SPARE_GIVEN = 'lia.spare';

/** El farol de mano de Lía, y otro por si se apaga. */
function carry(game: GameScene, who: () => Phaser.GameObjects.Sprite | undefined): Phaser.GameObjects.Image {
  const lamp = game.add.image(0, 0, ATLAS, 'item/lamp/0').setScale(0.75).setDepth(DEPTH.player).setVisible(false);
  // El de repuesto, apagado, en la otra mano. En el puente deja uno.
  const spare = game.add.image(0, 0, ATLAS, 'item/lamp/0').setScale(0.68).setTint(0x7a7488).setDepth(DEPTH.player - 2).setVisible(false);
  const glow = game.fx.glow(0, 0, 0.8).setVisible(false);
  listen(game, 'postupdate', () => {
    const owner = who();
    const held = Boolean(owner?.active);
    lamp.setVisible(held || lamp.getData('left') === true);
    glow.setVisible(lamp.visible);
    spare.setVisible(held && !game.registry.get(SPARE_GIVEN) && !state.has('C10-03'));
    if (owner?.active) {
      lamp.setPosition(owner.x + (owner.flipX ? -9 : 9), owner.y - 13);
      spare.setPosition(owner.x + (owner.flipX ? 8 : -8), owner.y - 12);
    }
    glow.setPosition(lamp.x, lamp.y);
  });
  return lamp;
}

// ------------------------------------------------------------ los postes

type PostSpot = readonly [number: number, column: number, row: number];

/** Veintidós: uno por cada quien vuelve tarde. */
const POSTS: Record<string, readonly PostSpot[]> = {
  po_first: [[1, 14, 19], [2, 28, 19], [3, 43, 15], [4, 57, 17], [5, 66, 19], [6, 84.4, 19]],
  po_slope: [[7, 11, 28], [8, 29, 25], [9, 46.4, 22], [10, 78.4, 16], [11, 89, 16]],
  po_bridge: [[12, 6, 19], [13, 13, 19], [14, 21, 19], [15, 63, 19], [16, 72, 19], [17, 80, 19]],
  po_last: [[18, 5, 19], [19, 12.5, 19], [20, 20, 19], [21, 27.5, 19], [22, 35, 19]],
};

/** Cifras de tres por cinco: caben en la chapa de un poste. */
const DIGITS: Record<string, readonly string[]> = {
  0: ['111', '101', '101', '101', '111'], 1: ['010', '110', '010', '010', '111'], 2: ['111', '001', '111', '100', '111'], 3: ['111', '001', '011', '001', '111'], 4: ['101', '101', '111', '001', '001'],
  5: ['111', '100', '111', '001', '111'], 6: ['111', '100', '111', '101', '111'], 7: ['111', '001', '010', '010', '010'], 8: ['111', '101', '111', '101', '111'], 9: ['111', '101', '111', '001', '111'],
};

function paintNumber(g: Phaser.GameObjects.Graphics, x: number, y: number, number: number): void {
  g.fillStyle(0xf0e4c8).fillRect(x - 7, y - 4, 15, 8).fillStyle(0x3a2a2a);
  const digits = String(number);
  [...digits].forEach((digit, i) => DIGITS[digit]?.forEach((bits, line) => [...bits].forEach((bit, column) => {
    if (bit === '1') g.fillRect(Math.round(x + 0.5 - digits.length * 2 + i * 4) + column, y - 2 + line, 1, 1);
  })));
}

/** Cuántas rayas hay en cada poste rayado. */
const STROKES: Record<number, number> = { 6: 1, 9: 2, 10: 3, 15: 4, 22: 5 };

/** Una sola mano: empieza arriba, firme, y afloja al final. La quinta cruza a las otras. */
function chalk(g: Phaser.GameObjects.Graphics, x: number, y: number, count: number): void {
  for (let i = 0; i < count; i++) {
    const [x0, y0, x1, y1] = i === 4 ? [x - 3, y + 10, x + 18, y - 1] : [x + i * 4, y - 3, x + i * 4 - 2, y + 11];
    for (let k = 0; k <= 12; k++) {
      const size = k < 7 ? 2 : 1;
      g.fillStyle(0xf4f0ea, 1 - k * 0.045).fillRect(Math.round(x0 + ((x1 - x0) * k) / 12), Math.round(y0 + ((y1 - y0) * k) / 12), size, size);
    }
  }
}

class Post {
  readonly x: number;
  private readonly image: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;

  constructor(game: GameScene, [number, column, row]: PostSpot, public lit: boolean) {
    this.x = column * TILE;
    this.image = game.add.image(this.x, row * TILE + 1, ATLAS, `prop/lamppost/${lit ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
    this.glow = game.fx.glow(this.x, row * TILE - 58, 1.5).setVisible(lit);
    const g = game.add.graphics().setDepth(DEPTH.prop + 4);
    paintNumber(g, this.x - 2, row * TILE - 30, number);
    chalk(g, this.x + 11, row * TILE - 34, STROKES[number] ?? 0);
  }

  set(lit: boolean): void {
    if (lit === this.lit) return;
    this.lit = lit;
    this.image.setFrame(`prop/lamppost/${lit ? 1 : 0}`);
    this.glow.setVisible(lit);
    audio.sfx(lit ? 'flare' : 'dissolve');
  }
}

/** Los enciende el primero que pasa. Es la regla. */
function addPosts(game: GameScene, lit: boolean, walkers: () => readonly { x: number }[]): Post[] {
  const posts = (POSTS[game.room.def.id] ?? []).map((spot) => new Post(game, spot, lit && spot[0] !== 22));
  if (!lit) {
    const waiting = new Set(posts);
    listen(game, 'update', () => waiting.forEach((post) => {
      if (!walkers().some(({ x }) => Math.abs(x - post.x) < 12)) return;
      waiting.delete(post);
      post.set(true);
    }));
  }
  return posts;
}

const walking = (): boolean => state.has('C10-go') && !state.has('C10-taken');

/** Lía camina detrás de Rook, con su farol. */
function withLia(game: GameScene): Follower {
  const lia = new Follower(game, 'lia');
  if (game.miri) game.miri.rear = true;
  carry(game, () => (lia.sprite.active ? lia.sprite : undefined));
  return lia;
}

const first: Story = (game) => {
  if (!walking()) return void addPosts(game, true, () => []);
  const lia = withLia(game);
  addPosts(game, false, () => [game.player, lia.sprite]);
  talkOnce(game, 12, 'C10-02');
  talkOnce(game, 47, 'C10-02-star');
  talkOnce(game, 83, 'C10-02-mark');
};

const GLANCE = { leastMs: 520, msPerPx: 1.5 } as const;

const slope: Story = (game) => {
  if (!walking()) return void addPosts(game, true, () => []);
  state.save({ room: 'po_slope', spawn: 'left' });
  const lia = withLia(game);
  const posts = addPosts(game, false, () => [game.player, lia.sprite]);
  if (state.has('C10-02-dark')) return;
  game.when(80, () => void (async () => {
    const { player, ui } = game;
    player.frozen = true;
    ui.letterbox(true);
    audio.music('none');
    lia.sprite.setFlipX(true);
    player.face(-1);
    await game.wait(500);
    // De a uno, sin apuro, desde el primero.
    const { main } = game.cameras;
    let from = main.midPoint.x;
    const look = async (x: number): Promise<void> => {
      // La primera mirada cruza toda la cuesta: cuanto más lejos, más tarda.
      const ms = Math.max(GLANCE.leastMs, Math.abs(x - from) * GLANCE.msPerPx);
      main.stopFollow().pan(x, Math.max(180, player.y - 40), ms, 'Sine.easeInOut');
      from = x;
      await game.wait(ms + 160);
    };
    for (const post of posts.slice(0, 4)) {
      await look(Math.max(320, post.x + 160));
      post.set(false);
      await game.wait(420);
    }
    await look(player.x);
    main.startFollow(player, true, 0.14, 0.16, 0, 34);
    await game.wait(300);
    await ui.talk('C10-02-dark');
    state.set('C10-02-dark');
    state.keep();
    ui.letterbox(false);
    player.frozen = false;
  })());
};

// ------------------------------------------------------------- el puente

const bridge: Story = (game) => {
  if (!walking()) return void addPosts(game, true, () => []);
  audio.music('none');
  if (state.has('C10-03')) return void addPosts(game, true, () => []);
  state.save({ room: 'po_bridge', spawn: 'left' });
  game.registry.set(SPARE_GIVEN, false);
  const lia = withLia(game);
  const walkers: { x: number }[] = [game.player, lia.sprite];
  addPosts(game, false, () => walkers);
  game.when(20, () => void howLong(game, lia, walkers));
};

/** Rook se queda del lado de acá. Los faroles que faltan los encienden ellas al pasar. */
async function howLong(game: GameScene, lia: Follower, walkers: { x: number }[]): Promise<void> {
  const { player, miri, ui, cameras: { main } } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  await Promise.all([player.walkTo(22.4 * TILE), miri?.runTo(19.6 * TILE)]);
  player.face(-1);
  miri?.face(1);
  lia.led = true;
  await walk(game, lia.sprite, 'lia', 18.2, 300);
  lia.sprite.setFlipX(false);
  await game.wait(300);
  await ui.talk('C10-03');
  await walk(game, lia.sprite, 'lia', 21, 500);
  await ui.talk('C10-03-lia');
  // Enciende el de repuesto y lo deja en el suelo.
  game.registry.set(SPARE_GIVEN, true);
  const left = game.add.image(21.4 * TILE, FLOOR * TILE - 7, ATLAS, 'item/lamp/0').setScale(0.75).setDepth(DEPTH.npc + 1);
  game.fx.glow(left.x, left.y, 0.9);
  audio.sfx('step');
  await game.wait(600);
  player.face(1);
  const runner = game.things.addPerson('miri', (miri?.x ?? 19.6 * TILE) / TILE, FLOOR);
  miri?.destroy();
  delete game.miri;
  walkers.push(runner);
  const cross = (sprite: Phaser.GameObjects.Sprite, id: string, delay: number): Promise<void> => game.wait(delay).then(() => walk(game, sprite, id, 82, 5600));
  main.stopFollow();
  const run = Promise.all([cross(lia.sprite, 'lia', 0), cross(runner, 'miri', 180)]);
  main.pan(62 * TILE, main.midPoint.y, 4700, 'Sine.easeInOut');
  await run;
  lia.sprite.destroy();
  runner.destroy();
  await game.wait(900);
  main.pan(player.x, main.midPoint.y, 1100, 'Sine.easeInOut');
  await game.wait(1200);
  main.startFollow(player, true, 0.14, 0.16, 0, 34);
  state.set('C10-03');
  state.save({ room: 'po_bridge', spawn: 'left' });
  release(game);
}

// ------------------------------------------------------------ la emboscada

/** Lo que tarda en apagarse cada farol, y dónde espera cada quien. */
const LAMP_MS = 9000;
const TOUCHED_MS = 1500;
const WAITING: readonly (readonly [ReaperId, number, number])[] = [['agua', 26, 19], ['grano', 36, 19], ['aire', 29, 8.4], ['auditor', 31, 19]];
const LINES = ['C10-04-first', 'C10-04-second', 'C10-04-third', 'C10-04-fourth'] as const;

const last: Story = (game) => {
  if (state.has('C10-taken')) return void addPosts(game, true, () => []);
  const posts = (POSTS.po_last ?? []).map((spot) => new Post(game, spot, true));
  void endure(game, posts);
};

/** No se gana: se aguanta. Cada farol que se apaga se lleva algo. */
async function endure(game: GameScene, posts: readonly Post[]): Promise<void> {
  const { player, ui, fx } = game;
  audio.music('none');
  game.locked = true;
  // Quien vuelve a intentarlo empieza otra vez con todo encima.
  state.data.seized = [];
  const four = WAITING.map(([id, x, y]) => {
    const reaper = new Reaper(game, x * TILE, y * TILE, id);
    reaper.setFlipX(true).setVisible(false);
    game.combat.add(reaper);
    game.collide(reaper);
    return reaper;
  });
  await game.wait(700);
  player.frozen = true;
  ui.letterbox(true);
  await player.walkTo(11 * TILE);
  player.face(1);
  [0, 39].forEach((column) => dropGate(game, column, FLOOR));
  for (const reaper of four) {
    // Salen de la noche: primero el contorno.
    reaper.setVisible(true);
    void fromShadow(game, reaper);
    audio.sfx('step');
    await game.wait(420);
  }
  await ui.talk('C10-04');
  ui.letterbox(false);
  audio.music('dread');
  ui.hint('hint.endure', 7000);
  game.spare = true;
  player.frozen = false;
  // Un toque del Auditor adelanta el farol siguiente.
  let [clock, touched] = [0, false];
  four.forEach((reaper) => (reaper.onTouch = () => (touched = true)));
  listen(game, 'update', () => {
    if (!player.frozen) clock += Math.min(40, game.game.loop.delta);
  });
  for (const [i, post] of posts.entries()) {
    [clock, touched] = [0, false];
    await game.until(() => clock > LAMP_MS || (touched && clock > TOUCHED_MS));
    post.set(false);
    take(game, i);
    const line = LINES[i];
    if (line) void ui.bark(line);
    // Eco va en el tercer grupo: lo tapan con una bolsa.
    if (i === 2) {
      if (game.eco) fx.puff(game.eco.x, game.eco.y, 1.4);
      game.eco?.destroy();
      delete game.eco;
    }
  }
  await theyMadeIt(game, four);
}

function take(game: GameScene, group: number): void {
  const { player, fx } = game;
  state.seize(TAKEN[group] ?? []);
  player.shed();
  audio.sfx('stamp');
  fx.shake(4, 200);
  fx.spark(player.x, player.y - 24);
  for (let k = 0; k < 4; k++) fx.puff(player.x + (k - 1.5) * 8, player.y - 24 - (k % 2) * 10, 0.7);
}

/** Lejos, una campana. */
async function theyMadeIt(game: GameScene, four: readonly Reaper[]): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  ui.letterbox(true);
  audio.music('none');
  game.combat.hazards.clear();
  await game.until(() => player.body.velocity.y === 0 || player.grounded);
  player.pose('chained/kneel');
  four.forEach((reaper) => reaper.body.setVelocity(0, 0));
  await game.wait(1500);
  audio.sfx('townbell');
  await game.wait(1500);
  audio.sfx('townbell');
  await game.wait(900);
  await ui.talk('C10-04-bell');
  audio.sfx('townbell');
  await game.wait(1200);
  state.seize(TAKEN.flat());
  state.set('C10-taken');
  state.healFully();
  state.save({ room: 'bi_cell', spawn: 'start' });
  ui.letterbox(false);
  await ui.interlude('room.bi_cell', 'time.dawn');
  game.travel({ room: 'bi_cell', spawn: 'start', by: 'fade' });
}

export const postStories: Record<string, Story> = { po_first: first, po_slope: slope, po_bridge: bridge, po_last: last };
