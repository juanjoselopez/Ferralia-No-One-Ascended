/** Cierre del capítulo 6: la cuenta en la boca del túnel, un pueblo que aprende a gritar y una seña que nadie explica. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { settings, state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { fromShadow } from './passing';

const HOLE = 44;
const FLOOR = 19;
/** Telas de Susurro: distinguen a la gente que pasa corriendo. */
const CLOTH = [0xf0d0a0, 0xb8d8d0, 0xe0b8b4, 0xd0c4e8] as const;

export function stage(game: GameScene, column: number, facing: 1 | -1, row = FLOOR): void {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  player.body.reset(column * TILE, row * TILE);
  player.face(facing);
  player.pose('rook/idle');
  ui.letterbox(true);
}

/** Se acerca a quienes hablan. Con `floor`, el suelo queda sobre la franja de abajo. */
export function closeUp(game: GameScene, column: number, floor: number, ms = 1800, zoom = 1.5): void {
  const { main } = game.cameras;
  main.stopFollow().pan(column * TILE, floor * TILE - 122 / zoom, ms, 'Sine.easeInOut');
  if (!settings.calm) main.zoomTo(zoom, ms, 'Sine.easeInOut');
}

/** Alguien camina hasta una columna y se detiene. */
export const walk = (game: GameScene, person: Phaser.GameObjects.Sprite, id: string, column: number, ms: number): Promise<void> => new Promise((resolve) => {
  person.play(`${id}/run`).setFlipX(column * TILE < person.x);
  game.tweens.add({ targets: person, x: column * TILE, duration: ms, onComplete: () => {
    person.play(`${id}/idle`);
    resolve();
  } });
});

/** Los de Susurro salen uno por uno. Alguien sabe contar. Devuelve true si la escena ocurre ahora. */
export function headcount(game: GameScene): boolean {
  if (!state.has('C6-bell-end') || state.has('C6-count-3')) return false;
  stage(game, 38.6, 1);
  const things = game.things;
  things.npcs.get('tula')?.setPosition(53 * TILE, FLOOR * TILE).setFlipX(true);
  const moss = things.npcs.get('moss')?.setPosition(33 * TILE, FLOOR * TILE).setFlipX(false) ?? things.addPerson('moss', 33, FLOOR);
  things.addPerson('ines', 47.6, FLOOR, true).play('ines/write');
  things.addPerson('miri', 36.4, FLOOR);
  audio.music('song');
  // Pasan corriendo hacia el oeste mientras Inés cuenta.
  const crowd = ['neighbor', 'traveler', 'rocco', 'neighbor', 'timo', 'traveler', 'vera'] as const;
  crowd.forEach((id, i) => void game.wait(i * 520).then(() => {
    const person = things.addPerson(id, HOLE, FLOOR, true).play(`${id}/run`);
    const cloth = id === 'neighbor' || id === 'traveler' ? CLOTH[i % CLOTH.length] : undefined;
    void fromShadow(game, person, 420).then(() => cloth && person.active && person.setTint(cloth));
    game.tweens.add({ targets: person, x: 12 * TILE, duration: 5200, onComplete: () => person.destroy() });
  }));
  void game.wait(3300).then(async () => {
    const { ui } = game;
    await ui.talk('C6-count');
    await game.wait(1500);
    const boss = things.addPerson('basalto', HOLE, FLOOR, true);
    const grit = things.addPerson('grit', HOLE - 0.6, FLOOR, true);
    for (const figure of [boss, grit]) void fromShadow(game, figure);
    await Promise.all([walk(game, grit, 'grit', 41, 1500), walk(game, boss, 'basalto', 43.6, 1500)]);
    await game.wait(300);
    await ui.talk('C6-count-2');
    audio.music('none');
    await game.wait(900);
    await walk(game, moss, 'moss', 39.9, 2300);
    await game.wait(700);
    await ui.talk('C6-count-3');
    await game.wait(1900);
    state.set('C6-count');
    state.set('C6-count-2');
    state.set('C6-count-3');
    state.healFully();
    state.save({ room: 's_square', spawn: 'beacon' });
    ui.letterbox(false);
    await ui.interlude('room.s_square', 'time.next');
    game.travel({ room: 's_square', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** Puerto Salvia: aquí no se cae nada. */
export function loudPier(game: GameScene): boolean {
  if (!state.has('C6-count-3') || state.has('C6-12')) return false;
  stage(game, 56, 1, 22);
  const { things, ui } = game;
  const cast = [['miri', 53.8, false], ['celia', 58.6, true], ['timo', 61.4, false], ['rocco', 50.6, false], ['vera', 66, false], ['basalto', 68.4, true], ['grit', 71.6, true]] as const;
  things.npcs.get('celia')?.setVisible(false);
  const people = new Map(cast.map(([id, x, left]) => [id as string, things.addPerson(id, x, 22, left)] as const));
  people.get('vera')?.play('vera/sign');
  audio.music('song');
  void game.wait(1500).then(async () => {
    await ui.talk('C6-12');
    await game.wait(700);
    await ui.talk('C6-12-2');
    state.set('C6-12');
    state.save({ room: 'lantern', spawn: 'beacon' });
    ui.letterbox(false);
    await ui.interlude('room.lantern', 'time.night');
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** La Linterna: Miri practica. Hay una seña que no quiere traducir. */
export function nameSign(game: GameScene): boolean {
  if (!state.has('C6-12') || state.has('C6-13')) return false;
  stage(game, 44, 1);
  const { things, ui } = game;
  things.npcs.get('miri')?.destroy();
  const miri = things.addPerson('miri', 47.5, FLOOR, true).play('miri/sign');
  audio.music('miri');
  void game.wait(2200).then(async () => {
    await ui.talk('C6-13');
    miri.play('miri/idle');
    await game.wait(1500);
    state.set('C6-13');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
  return true;
}
