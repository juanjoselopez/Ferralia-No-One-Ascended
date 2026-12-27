/** Principio y cierre del capítulo 5: el tren del turno, la fuente sin trabajo y una luz que Eco no apaga. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { walk } from './headcount';
import { goIn } from './passing';

/** La Linterna: se decide tomar el tren. Devuelve true si la escena ocurre ahora. */
export function nightPlan(game: GameScene): boolean {
  if (!state.has('ch4.done') || state.has('C5-01')) return false;
  const { player, ui } = game;
  player.frozen = true;
  void game.wait(900).then(async () => {
    ui.letterbox(true);
    audio.music('miri');
    await player.walkTo(43 * TILE);
    player.face(1);
    await ui.talk('C5-01');
    state.set('C5-01');
    ui.letterbox(false);
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

const TRAIN_COLUMN = 27;

/** El Andén de carga a medianoche. El tren espera hasta que Rook sube por primera vez, y desde entonces pasa todas las noches: es el camino a Candil. */
export function nightPlatform(game: GameScene): void {
  if (!state.has('C5-01')) return;
  game.add.image(TRAIN_COLUMN * TILE, 19 * TILE + 1, ATLAS, 'prop/nighttrain').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
  if (state.has('C5-03')) return;
  const queue = [['neighbor', 13], ['worker', 15.4], ['neighbor', 33.6], ['traveler', 35.4]] as const;
  queue.forEach(([id, x]) => game.things.addPerson(id, x, 19, x > TRAIN_COLUMN));
  const friend = game.things.addPerson('worker', 23, 19, true);
  audio.music('none');
  if (state.has('C5-02')) return addDeparture(game);
  void game.until(() => Math.abs(game.player.x - friend.x) < 74 && game.player.grounded && !game.player.frozen).then(async () => {
    game.player.face(friend.x - game.player.x);
    friend.setFlipX(game.player.x < friend.x);
    await game.talk('C5-02');
    state.set('C5-02');
    state.keep();
    addDeparture(game);
  });
}

/** La primera vez, subir es una escena: el tren arranca y el pueblo se queda atrás. */
function addDeparture(game: GameScene): void {
  const spot = game.things.add({ x: 29 * TILE, y: 19 * TILE, range: 26, label: 'ui.board.train', run: async () => {
    game.things.remove(spot);
    const { player, ui } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    audio.sfx('train');
    await goIn(game, [player], player.x / TILE, true);
    await game.wait(700);
    await ui.titleCard('chapter.5', 'chapter.5a.sub', 3);
    ui.letterbox(false);
    game.travel({ room: 'p_halt', spawn: 'train', by: 'fade' });
  } });
}

/** Cogsend, dos días después: el Obrero en la fuente. */
export function idleFountain(game: GameScene): boolean {
  if (!state.has('C5-10') || state.has('C5-11')) return false;
  const { player, ui, cameras } = game;
  player.body.reset(39 * TILE, 19 * TILE);
  player.face(1);
  cameras.main.centerOn(44 * TILE, 12 * TILE);
  game.things.addPerson('worker', 41.4, 19, true);
  const brakk = game.things.addPerson('brakk', 66, 19, true);
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  audio.music('none');
  void game.wait(1400).then(async () => {
    void game.wait(4600).then(() => walk(game, brakk, 'brakk', 46, 3000));
    await ui.talk('C5-11');
    await game.wait(900);
    state.set('C5-11');
    state.save({ room: 'lantern', spawn: 'beacon' });
    await ui.interlude('room.lantern', 'time.night');
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** Eco pasa la noche con el Foco encendido, apuntando al brote. */
export function lightLeftOn(game: GameScene): boolean {
  if (!state.has('C5-11') || state.has('C5-12')) return false;
  const { player, ui } = game;
  // Todos duermen: solo quedan Eco y quien se levantó a mirar.
  player.frozen = true;
  player.body.reset(44 * TILE, 19 * TILE);
  player.setVisible(false);
  game.things.npcs.forEach((npc) => npc.destroy());
  game.eco?.setVisible(false);
  const sprout = { x: 43.6 * TILE, y: 19 * TILE - 34 };
  const eco = game.add.sprite(41.2 * TILE, 19 * TILE - 54, ATLAS, 'eco/idle/0').setDepth(DEPTH.player + 1).play('eco/idle');
  game.tweens.add({ targets: eco, y: eco.y - 5, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  const night = game.add.rectangle(0, 0, game.room.widthPx, game.room.heightPx, 0x080a1c, 0.56).setOrigin(0).setDepth(DEPTH.front + 1);
  const beam = game.add.graphics().setDepth(DEPTH.front + 2);
  for (const [spread, alpha] of [[24, 0.1], [15, 0.12], [7, 0.14]] as const) beam.fillStyle(0xe0f4ff, alpha).fillTriangle(eco.x + 6, eco.y + 2, sprout.x + 12, sprout.y - spread, sprout.x + 12, sprout.y + spread);
  const miri = game.things.addPerson('miri', 52, 19, true);
  audio.music('song');
  ui.letterbox(true);
  void game.wait(1600).then(async () => {
    miri.play('miri/run');
    await new Promise<void>((resolve) => {
      game.tweens.add({ targets: miri, x: 47.4 * TILE, duration: 1400, onComplete: () => resolve() });
    });
    miri.play('miri/idle');
    await game.wait(500);
    await ui.talk('C5-12');
    await game.wait(2600);
    state.set('C5-12');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    [night, beam].forEach((part: Phaser.GameObjects.GameObject) => part.destroy());
    ui.letterbox(false);
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
  return true;
}
