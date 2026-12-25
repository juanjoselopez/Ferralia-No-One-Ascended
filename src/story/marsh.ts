/** La Linde y Promedio: el carro sin luces, un prado que mira y un pueblo que contesta siempre lo mismo. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { stage } from './headcount';
import type { Story } from './index';
import { talkOnce } from './undercity';

// ------------------------------------------------- antes de salir

/** La Linterna: Lía no pregunta nada. Devuelve true si la escena ocurre ahora. */
export function quietGirl(game: GameScene): boolean {
  if (!state.has('ch6.done') || state.has('C7-01')) return false;
  stage(game, 44, 1);
  const { things, ui } = game;
  for (const id of ['miri', 'barnaby']) things.npcs.get(id)?.destroy();
  for (const [id, x, left] of [['miri', 41.4, false], ['lia', 48.4, true], ['barnaby', 52, true]] as const) things.addPerson(id, x, 19, left);
  audio.music('chamber');
  void game.wait(1500).then(async () => {
    await ui.talk('C7-01');
    state.set('C7-01');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    await ui.titleCard('chapter.7', 'chapter.7a.sub', 3);
    ui.letterbox(false);
    await ui.interlude('room.s_quay', 'time.night');
    game.travel({ room: 's_quay', spawn: 'cart', by: 'fade' });
  });
  return true;
}

/** El carro espera en el muelle, con las luces apagadas. */
export function darkCart(game: GameScene): void {
  if (!state.has('C7-01')) return;
  game.add.image(12.6 * TILE, 22 * TILE + 1, ATLAS, 'prop/vialcart').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3).setTint(0x9a9ab8);
}

// --------------------------------------------------------- La Linde

/** Polen que flota y flores que siguen a Rook con la mirada, y cada tanto parpadean. */
function watched(game: GameScene): void {
  game.fx.motes(0xffc0d8, true, 5);
  const flowers = game.children.list.filter((child): child is Phaser.GameObjects.Image => 'frame' in child && String((child as Phaser.GameObjects.Image).frame?.name).startsWith('prop/eyeflower'));
  listen(game, 'update', () => {
    const now = game.time.now;
    flowers.forEach((flower, i) => {
      if (Math.abs(game.player.x - flower.x) > 18) flower.setFlipX(game.player.x < flower.x);
      if (!flower.frame.name.endsWith('/s')) flower.setFrame((now / 1000 + i * 1.7) % 4.6 < 0.14 ? 'prop/eyeflower/1' : 'prop/eyeflower/0');
    });
  });
}

const road: Story = (game) => {
  watched(game);
  talkOnce(game, 20, 'C7-02');
  talkOnce(game, 79, 'C7-wash');
  talkOnce(game, 94, 'C7-stump');
};

const field: Story = (game) => watched(game);

// --------------------------------------------------------- Promedio

const DOORS = [['nico', 33], ['volunteer', 50], ['sloth', 54.4]] as const;

/** Suena el timbre, salen a la puerta y contestan. */
const square: Story = (game) => {
  if (wakes(game) || state.has('C7-03')) return;
  const def = game.room.def.npcs ?? [];
  const people = [...DOORS.map(([id, x]) => game.things.addPerson(id, x, 19, x > 44).setAlpha(0)), game.things.addPerson('remedios', 46, 19, true)];
  game.when(39, () => void (async () => {
    const { player, miri, ui } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    if (miri) {
      await miri.runTo(player.x - 32);
      miri.face(1);
    }
    audio.sfx('chime2');
    await game.wait(500);
    audio.sfx('door');
    people.forEach((person) => game.tweens.add({ targets: person, alpha: 1, duration: 420 }));
    await game.wait(1000);
    await ui.talk('C7-03');
    state.set('C7-03');
    state.healFully();
    state.save({ room: 'pr_square', spawn: 'beacon' });
    // Vuelven adentro, y quedan los que se quedan afuera.
    audio.sfx('door');
    people.forEach((person) => game.tweens.add({ targets: person, alpha: 0, duration: 500, onComplete: () => person.destroy() }));
    await game.wait(620);
    def.filter(({ requires }) => requires === 'C7-03').forEach((npc) => {
      game.things.addNpc(npc);
      const person = game.things.npcs.get(npc.id);
      if (person) game.tweens.add({ targets: person, alpha: { from: 0, to: 1 }, duration: 500 });
    });
    ui.letterbox(false);
    game.locked = false;
    player.frozen = false;
    // La puerta de la enfermería recién ahora se puede abrir: se arma de nuevo la sala.
    game.things.add({ x: 64 * TILE, y: 19 * TILE, range: 16, label: 'ui.enter', run: () => undefined });
  })());
};

/** El timbre de siempre, y por primera vez alguien contesta otra cosa. */
function wakes(game: GameScene): boolean {
  if (!state.has('C7-10') || state.has('C7-11')) return false;
  stage(game, 41, 1);
  const { things, ui } = game;
  const cast = [['gowned', 38.4, false], ['remedios', 46, true], ['nico', 43.6, false], ['volunteer', 49, true], ['sloth', 52, true]] as const;
  for (const id of ['nico', 'volunteer', 'sloth', 'remedios']) things.npcs.get(id)?.destroy();
  const people = cast.map(([id, x, left]) => things.addPerson(id, x, 19, left));
  audio.music('none');
  void game.wait(1300).then(async () => {
    audio.sfx('chime2');
    await game.wait(900);
    await ui.talk('C7-11');
    state.set('C7-11');
    state.healFully();
    state.save({ room: 'pr_square', spawn: 'beacon' });
    audio.music('song');
    await game.wait(700);
    await ui.closeCurtain('fade');
    people.forEach((person) => person.destroy());
    ui.letterbox(false);
    game.travel({ room: 'pr_square', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** Dónde están las ventanas de la enfermería, en baldosas. */
const PANES = [[9, 10], [20, 10], [31, 10]] as const;
const PANE = { w: 5, h: 4 } as const;
const PAINT = { wall: 0x8e9a86, low: 0x6f7c6c, trim: 0xb8c0a4, frame: 0xc8ceb4, shade: 0x5e6a5e } as const;

/** Pared pintada hasta la mitad, como en cualquier enfermería. El pueblo se ve solo por las ventanas. */
function plaster(game: GameScene): void {
  const g = game.add.graphics().setDepth(DEPTH.prop - 10);
  const [top, floor, sill, head] = [7 * TILE, 19 * TILE, (PANES[0][1] + PANE.h) * TILE, PANES[0][1] * TILE];
  const [left, right] = [TILE, 39 * TILE];
  g.fillStyle(PAINT.wall).fillRect(left, top, right - left, head - top).fillRect(left, sill, right - left, floor - sill);
  let from = left;
  for (const [x] of PANES) {
    g.fillStyle(PAINT.wall).fillRect(from, head, x * TILE - from, sill - head);
    from = (x + PANE.w) * TILE;
  }
  g.fillStyle(PAINT.wall).fillRect(from, head, right - from, sill - head);
  g.fillStyle(PAINT.low).fillRect(left, floor - 34, right - left, 34);
  g.fillStyle(PAINT.trim).fillRect(left, floor - 36, right - left, 2);
  for (const [x, y] of PANES) {
    const [px, py, w, h] = [x * TILE, y * TILE, PANE.w * TILE, PANE.h * TILE];
    g.lineStyle(3, PAINT.frame).strokeRect(px, py, w, h);
    g.lineStyle(2, PAINT.frame).lineBetween(px + w / 2, py, px + w / 2, py + h).lineBetween(px, py + h / 2, px + w, py + h / 2);
    g.fillStyle(PAINT.trim).fillRect(px - 4, py + h + 1, w + 8, 4);
    g.fillStyle(PAINT.shade, 0.6).fillRect(px - 4, py + h + 5, w + 8, 2);
  }
}

/** Miri se toma la muestra antes de que nadie pueda opinar. */
const ward: Story = (game) => {
  plaster(game);
  if (state.has('C7-04')) return;
  const { player, ui } = game;
  const nurse = game.things.addPerson('remedios', 15, 19, true);
  player.frozen = true;
  game.locked = true;
  void game.wait(800).then(async () => {
    const { miri } = game;
    ui.letterbox(true);
    if (miri) miri.mode = 'stay';
    await player.walkTo(11 * TILE);
    if (miri) await miri.runTo(8.6 * TILE);
    miri?.face(1);
    player.face(1);
    await game.wait(300);
    await ui.talk('C7-04');
    state.set('C7-04');
    state.healFully();
    state.keep();
    if (miri) {
      await miri.runTo(6 * TILE);
      audio.sfx('door');
      game.tweens.add({ targets: miri, alpha: 0, duration: 260 });
      await game.wait(320);
      miri.destroy();
      delete game.miri;
    }
    nurse.destroy();
    const def = game.room.def.npcs?.find(({ id }) => id === 'remedios');
    if (def) game.things.addNpc(def);
    ui.letterbox(false);
    game.locked = false;
    player.frozen = false;
  });
};

export const marshStories: Record<string, Story> = { li_road: road, li_lake: field, li_field: field, li_gate: field, pr_square: square, pr_ward: ward };
