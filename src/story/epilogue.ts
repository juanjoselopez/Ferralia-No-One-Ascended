/** Principio y cierre del capítulo 3: el Parador sin pan, el río que vuelve y el mapa de los alfileres. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { state } from '../core/state';
import { RIVER_FLAG } from '../core/world';
import type { TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import { NETWORK } from '../ui/travel';

/** Escena sin control: detiene a Rook, habla y sigue. */
async function scene(game: GameScene, talk: string, before = 700): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  await game.wait(before);
  await ui.talk(talk);
  state.set(talk);
  state.keep();
}

/** En el Parador falta pan, y el río tiene la culpa. */
export function startRiver(game: GameScene): void {
  if (!state.has('C2-15')) return;
  if (state.has('C3-01')) return joinBeacons(game);
  const miri = game.things.addPerson('miri', 29.5, 22, true);
  void game.until(() => Math.abs(game.player.x - 31 * TILE) < 100 && game.player.grounded && game.player.y > 20 * TILE && !game.player.frozen).then(async () => {
    game.player.face(miri.x - game.player.x);
    await scene(game, 'C3-01', 300);
    await game.ui.titleCard('chapter.3', 'chapter.3a.sub', 3);
    game.ui.letterbox(false);
    state.healFully();
    state.save({ room: 'g_inn', spawn: 'beacon' });
    game.travel({ room: 'g_inn', spawn: 'beacon', by: 'fade' });
  });
}

/** Eco contesta por primera vez a la señal de los Faros: desde ahora se viaja entre ellos. */
function joinBeacons(game: GameScene): void {
  if (state.has(NETWORK)) return;
  void game.wait(900).then(async () => {
    await game.talk(NETWORK);
    state.set(NETWORK);
    state.keep();
    game.ui.hint('hint.travel', 9000);
  });
}

/** Las escenas del mapa ajeno, en orden: cuándo toca cada una, cuántos alfileres quedan y adónde sigue el juego. */
const PINS = [
  { talk: 'C2-16', after: 'C2-15', until: 'C3-01', left: 7, back: 'lantern', hidden: true },
  { talk: 'C3-14', after: 'C3-13', left: 6, back: 's_square', end: { flag: 'ch3.done', title: 'chapter.3.end', caption: 'chapter.3b.sub' } },
  { talk: 'C4-pin', after: 'C4-end', left: 5, back: 'lantern', end: { flag: 'ch4.done', title: 'chapter.4.end', caption: 'chapter.4b.sub' } },
  { talk: 'C5-pin', after: 'C5-12', left: 4, back: 'lantern', end: { flag: 'ch5.done', title: 'chapter.5.end', caption: 'chapter.5.end.sub' } },
  { talk: 'C6-pin', after: 'C6-13', left: 3, back: 'lantern', end: { flag: 'ch6.done', title: 'chapter.6.end', caption: 'chapter.6.end.sub' } },
  { talk: 'C7-pin', after: 'C7-13', left: 3, back: 'lantern', end: { flag: 'ch7.done', title: 'chapter.7.end', caption: 'chapter.7.end.sub' } },
  { talk: 'C8-pin', after: 'C8-14', left: 2, back: 'lantern', end: { flag: 'ch8.done', title: 'chapter.8.end', caption: 'chapter.8.end.sub' } },
  // Los últimos salen juntos: ya no hace falta el mapa.
  { talk: 'C9-pin', after: 'C9-19', from: 2, left: 0, back: 'lantern', letters: 4, end: { flag: 'ch9.done', title: 'chapter.9.end', caption: 'chapter.9.end.sub' } },
  { talk: 'C10-pin', after: 'C10-hall', left: 0, from: 0, back: 'fo_lock', end: { flag: 'ch10.done', title: 'chapter.10.end', caption: 'chapter.10.end.sub' } },
] as const satisfies readonly { talk: string; after: string; until?: string; left: number; from?: number; letters?: number; back: string; hidden?: boolean; end?: { flag: string; title: TextKey; caption: TextKey } }[];

type PinScene = (typeof PINS)[number];

const pending = (): PinScene | undefined => PINS.find((item) => state.has(item.after) && !state.has(item.talk) && !('until' in item && state.has(item.until)));

/**
 * Lleva a la escena del mapa a quien cerró el juego antes de verla,
 * o guardó al final del capítulo 2 cuando todavía no existía.
 */
export function returnToPins(game: GameScene): boolean {
  if (!pending()) return false;
  game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  return true;
}

/** Un mapa como el de Miri, en otra habitación. La primera vez no se ve de quién es la mano. */
export function pins(game: GameScene): boolean {
  const item = pending();
  if (!item) return false;
  drawPins(game, 'from' in item ? item.from : item.left + 1);
  if ('letters' in item) drawLetters(game, item.letters);
  // Con cartas sobre la mesa, cada quien queda a un lado para que se vean.
  const apart = 'letters' in item;
  const varro = game.things.addPerson('varro', apart ? 18.4 : 22, 19, apart);
  const tallyman = game.things.addPerson('tallyman', apart ? 8.6 : 13, 19);
  if ('hidden' in item) [varro, tallyman].forEach((person) => person.setTint(0x120c1e));
  void scene(game, item.talk, 1300).then(async () => {
    drawPins(game, item.left);
    audio.sfx('clank');
    await game.wait(1500);
    if ('end' in item) {
      state.set(item.end.flag);
      state.keep();
      await game.ui.titleCard(item.end.title, item.end.caption, 3);
      // Mientras no exista el capítulo siguiente, la última escena avisa que la historia sigue.
      if (item === PINS.at(-1)) await game.ui.unfinished();
    }
    game.ui.letterbox(false);
    game.travel({ room: item.back, spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** Cuatro cartas en fila, cada una con el sello de otra ciudad. */
function drawLetters(game: GameScene, count: number): void {
  const g = game.add.graphics().setDepth(DEPTH.prop + 6);
  const seals = [0xd8a83c, 0x3e8a8e, 0x8a3a6a, 0x3a7a9a];
  for (let i = 0; i < count; i++) {
    const [x, y] = [(11 + i * 1.42) * TILE, 16.7 * TILE];
    g.fillStyle(0x1a1428).fillRect(x - 1, y - 1, 20, 14).fillStyle(0xf0e8d4).fillRect(x, y, 18, 12).lineStyle(1, 0xb8a888).lineBetween(x, y, x + 9, y + 6).lineBetween(x + 18, y, x + 9, y + 6);
    g.fillStyle(seals[i % seals.length] ?? 0xffffff).fillCircle(x + 9, y + 7, 3);
  }
}

function drawPins(game: GameScene, count: number): void {
  const g = game.add.graphics().setDepth(DEPTH.prop + 1);
  g.fillStyle(0xd8c8a0).fillRect(26 * TILE, 8 * TILE, 9 * TILE, 6 * TILE).lineStyle(2, 0x5a4a3a).strokeRect(26 * TILE, 8 * TILE, 9 * TILE, 6 * TILE);
  g.lineStyle(1, 0x9a8a6a).beginPath().moveTo(27 * TILE, 13 * TILE).lineTo(29 * TILE, 10.6 * TILE).lineTo(31.6 * TILE, 11.6 * TILE).lineTo(34 * TILE, 9 * TILE).strokePath();
  for (let i = 0; i < count; i++) {
    const [x, y] = [(27.2 + (i % 4) * 2.1) * TILE, (9.6 + Math.floor(i / 4) * 2.4 + (i % 2) * 0.8) * TILE];
    g.fillStyle(0xc43a3a).fillCircle(x, y, 4).fillStyle(0xffd0c8).fillRect(x - 2, y - 3, 2, 2);
  }
}

/** El agua clara entra al Canal negro y lo limpia. */
export function riverArrives(game: GameScene): boolean {
  if (!state.has(RIVER_FLAG) || state.has('C3-11')) return false;
  const { player } = game;
  player.body.reset(21 * TILE, 19 * TILE);
  player.face(1);
  const miri = game.things.addPerson('miri', 19, 19);
  miri.setFlipX(false);
  audio.music('miri');
  // Lo negro se va mientras hablan.
  const stains = (game.room.def.liquids ?? []).map(([x, y, w, h], i) => {
    const stain = game.add.rectangle(x * TILE, y * TILE + 4, w * TILE, h * TILE - 4, 0x3a5a28, 0.92).setOrigin(1, 0).setDepth(DEPTH.front);
    stain.x = (x + w) * TILE;
    game.tweens.add({ targets: stain, scaleX: 0, delay: 1600 + (2 - i) * 900, duration: 5200, ease: 'Sine.inOut' });
    return stain;
  });
  void scene(game, 'C3-11', 1500).then(() => {
    stains.forEach((stain) => stain.destroy());
    void game.ui.interlude('room.plaza', 'time.night').then(() => game.travel({ room: 'plaza', spawn: 'beacon', by: 'fade' }));
  });
  return true;
}

/** La fuente de Cogsend vuelve a funcionar. */
export function fountainWakes(game: GameScene): boolean {
  if (!state.has('C3-11') || state.has('C3-12')) return false;
  const { player, cameras } = game;
  player.body.reset(38 * TILE, 19 * TILE);
  player.face(1);
  cameras.main.centerOn(44 * TILE, 12 * TILE);
  audio.music('festival');
  void game.wait(600).then(() => audio.sfx('splash'));
  void scene(game, 'C3-12', 1500).then(() => game.ui.interlude('room.s_square', 'time.next')).then(() => game.travel({ room: 's_square', spawn: 'beacon', by: 'fade' }));
  return true;
}

/** Puerto Salvia después del río: lo que se ganó y lo que costó. */
export function afterRiver(game: GameScene): boolean {
  if (!state.has('C3-12') || state.has('C3-13')) return false;
  const { player } = game;
  player.body.reset(56 * TILE, 22 * TILE);
  player.face(1);
  const cast = [['miri', 53.6, false], ['gully', 59, true], ['brakk', 66, true]] as const;
  cast.forEach(([id, x, left]) => game.things.addPerson(id, x, 22, left));
  audio.music('miri');
  void scene(game, 'C3-13', 1200).then(() => {
    state.save({ room: 's_square', spawn: 'beacon' });
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
  return true;
}
