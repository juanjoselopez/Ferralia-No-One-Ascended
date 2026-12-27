/** Principio y final del capítulo 8: las ocho en punto, la primera noche de Mediodía, los turnos y una vela en la ventana. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { ambientOf, NIGHT_FLAG } from '../core/world';
import type { GameScene } from '../scenes/game';
import { stage } from './headcount';
import { comeOut, setDown } from './passing';

const FLOOR = 19;

/** Velo de oscuridad sobre toda la pantalla. */
function dusk(game: GameScene, from: number): Phaser.GameObjects.Rectangle {
  const { width, height } = game.cameras.main;
  return game.add.rectangle(0, 0, width, height, 0x0a0c20, 1).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.front + 1).setAlpha(from);
}

/** La Linterna, a las ocho: se corta la luz y nadie se sorprende. Devuelve true si la escena ocurre ahora. */
export function eightSharp(game: GameScene): boolean {
  if (!state.has('ch7.done') || state.has('C8-01')) return false;
  stage(game, 44, 1);
  const { things, ui } = game;
  for (const id of ['miri', 'barnaby']) things.npcs.get(id)?.destroy();
  things.addPerson('miri', 41.4, FLOOR);
  things.addPerson('barnaby', 48.6, FLOOR, true);
  // El tema de siempre, hasta que se corta junto con la luz.
  const veil = dusk(game, 0);
  void game.wait(1700).then(async () => {
    audio.sfx('pulseOff');
    audio.music('none');
    game.tweens.add({ targets: veil, alpha: 0.62, duration: 160 });
    await game.wait(900);
    game.fx.glow(48 * TILE, 17 * TILE, 1.3).setDepth(DEPTH.front + 2);
    await ui.talk('C8-01');
    state.set('C8-01');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    await ui.titleCard('chapter.8', 'chapter.8a.sub', 3);
    ui.letterbox(false);
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** Lo que tarda en aparecer el cielo una vez que los ojos se acostumbran. */
const STARS_MS = 2600;

/** Mediodía de noche, sin salir de la sala: el cielo, la luz de las paredes y los focos. */
function nightSky(game: GameScene): void {
  state.set(NIGHT_FLAG);
  void game.room.backdrop.turn('noon', STARS_MS * 0.6);
  const ambient = ambientOf(game.room.def);
  if (ambient) game.room.dye(ambient, STARS_MS);
  for (const child of game.children.list) {
    const picture = child as Phaser.GameObjects.Image;
    if (picture.frame?.name === 'prop/noonlamp/1') picture.setFrame('prop/noonlamp/0');
  }
}

/** La cabina de mantenimiento, en el último tejado. */
export function parkedCabin(game: GameScene): void {
  if (!state.has('C8-01')) return;
  const [x, y] = [90 * TILE, 19 * TILE];
  const wire = game.add.graphics().setDepth(DEPTH.prop).lineStyle(3, 0x1a1428).lineBetween(x - 90, y - 78, x + 120, y - 108).lineStyle(1, 0x8a94a4).lineBetween(x - 90, y - 78, x + 120, y - 108);
  wire.setAlpha(0.9);
  game.add.image(x, y + 1, ATLAS, 'prop/cabin').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4);
}

/** La luz de Mediodía se va de a un foco por vez. Devuelve true si la escena ocurre ahora. */
export function powerless(game: GameScene): boolean {
  if (!state.has('kade.dead') || state.has(NIGHT_FLAG)) return false;
  stage(game, 47, 1);
  const { things, ui } = game;
  for (const id of ['casimiro', 'dominga', 'abel']) things.npcs.get(id)?.destroy();
  const cast = (['dominga', 'casimiro', 'abel', 'salas'] as const).map((id, i) => things.addPerson(id, [51.4, 54.6, 57.8, 61.4][i] ?? 52, FLOOR, true));
  things.addPerson('miri', 44, FLOOR);
  audio.music('none');
  const veil = dusk(game, 0);
  void game.wait(1300).then(async () => {
    for (let i = 1; i <= 5; i++) {
      audio.sfx('pulseOff');
      game.tweens.add({ targets: veil, alpha: i * 0.12, duration: 180 });
      await game.wait(620);
    }
    await game.wait(700);
    await ui.talk('C8-12');
    // Un momento a oscuras del todo; cuando los ojos se acostumbran, hay cielo.
    game.tweens.add({ targets: veil, alpha: 0.96, duration: 900 });
    await game.wait(1100);
    nightSky(game);
    audio.music('chamber');
    game.tweens.add({ targets: veil, alpha: 0.12, duration: STARS_MS, ease: 'Sine.out' });
    await game.wait(3000);
    cast[2]?.play('abel-stars/idle');
    await ui.talk('C8-12-stars');
    await game.wait(700);
    // A los diez minutos no queda nadie de pie.
    for (const [i, person] of cast.entries()) {
      person.play(`${person.anims.currentAnim?.key.split('/')[0] ?? 'dominga'}/doze`);
      if (i % 2) audio.sfx('snore');
      await game.wait(520);
    }
    audio.sfx('snore');
    await ui.talk('C8-12-snore');
    state.save({ room: 'mi_square', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'mi_boiler', spawn: 'door', by: 'fade' });
  });
  return true;
}

/** Nadie sostiene esto por su cuenta. Devuelve true si la escena ocurre ahora. */
export function takingTurns(game: GameScene, boiler: { set(lit: boolean): void }): boolean {
  if (!state.has(NIGHT_FLAG) || state.has('C8-13')) return false;
  stage(game, 17.4, 1);
  const { things, ui, player } = game;
  for (const id of ['nela', 'pip']) things.npcs.get(id)?.destroy();
  boiler.set(true);
  const nela = things.addPerson('nela', 21, FLOOR).play('nela/shovel');
  const miri = things.addPerson('miri', 14.6, FLOOR);
  const pip = things.addPerson('pip', 12.4, FLOOR);
  audio.music('shift');
  void game.wait(1500).then(async () => {
    nela.play('nela/idle').setFlipX(true);
    const salas = things.addPerson('salas', 6, FLOOR).setVisible(false);
    void game.wait(1400).then(() => comeOut(game, [salas], 4.6));
    await ui.talk('C8-13');
    await ui.closeCurtain('fade');
    // Rook palea. Nela, en el catre, y Pip a su lado con las cartas.
    nela.setPosition(34 * TILE, FLOOR * TILE - 9).setFlipX(true).play('nela/doze');
    pip.setPosition(31 * TILE, FLOOR * TILE).setFlipX(false).play('pip/read');
    miri.setPosition(28.6 * TILE, FLOOR * TILE).setFlipX(false);
    salas.destroy();
    player.body.reset(21 * TILE, FLOOR * TILE);
    player.face(1);
    player.pose('rook/hold');
    await game.wait(1100);
    ui.openCurtain('fade');
    await game.wait(1300);
    await ui.talk('C8-13-letters');
    await game.wait(1700);
    state.set('C8-13');
    state.healFully();
    state.save({ room: 'mi_square', spawn: 'beacon' });
    ui.letterbox(false);
    await ui.interlude('room.lantern', 'time.days');
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** Ocho y uno. No pasa nada. Devuelve true si la escena ocurre ahora. */
export function candle(game: GameScene): boolean {
  if (!state.has('C8-13') || state.has('C8-14')) return false;
  stage(game, 44, 1);
  const { things, ui } = game;
  for (const id of ['miri', 'barnaby']) things.npcs.get(id)?.destroy();
  things.addPerson('miri', 41.4, FLOOR);
  things.addPerson('barnaby', 48.6, FLOOR, true);
  void game.wait(2300).then(async () => {
    await ui.talk('C8-14');
    game.fx.glow(51 * TILE, 15.4 * TILE, 1.1);
    setDown(game, game.add.image(51 * TILE, 16 * TILE, ATLAS, 'prop/paperlamp').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4).setScale(0.7));
    audio.sfx('lampOn');
    await game.wait(2000);
    state.set('C8-14');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
  return true;
}
