/** El Entrepuente, capítulo 10: cuarenta y una personas detrás de una cortina, y un recuento que da mal a propósito. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { stage, walk } from './headcount';
import type { Story } from './index';
import { clear, release } from './stands';

const FLOOR = 23;
/** Dónde se sienta quien no tiene nombre en la historia. En la de Ofelia, sí. */
const CROWD: readonly (readonly [id: 'worker' | 'neighbor' | 'traveler', column: number, row: number, left: boolean])[] = [
  ['neighbor', 32, 23, true], ['worker', 35, 23, true], ['traveler', 62.6, 23, false], ['neighbor', 33, 13, false], ['worker', 49, 13, true], ['traveler', 81, 13, false], ['worker', 90, 23, true],
];

/** La gente del Entrepuente está, salvo entre los botes y el fin del capítulo. */
export const aboard = (): boolean => !state.has('C10-aboard') || state.has('ch10.done');

function crowd(game: GameScene): Phaser.GameObjects.Sprite[] {
  if (!aboard()) return [];
  return CROWD.map(([id, column, row, left]) => game.things.addPerson(id, column, row, left).play(`${id}/sit`));
}

const hall: Story = (game) => {
  const people = crowd(game);
  if (!state.has('C10-08')) return void ofOurs(game);
  if (!state.has('C10-count')) return game.when(70, () => void headcount(game, people));
  if (!state.has('C10-count-after')) void afterwards(game);
};

/** «Es de los nuestros». */
async function ofOurs(game: GameScene): Promise<void> {
  const { things, ui } = game;
  stage(game, 9.6, 1, FLOOR);
  game.ui.openCurtain('fade');
  clear(game, 'ofelia', 'girl');
  const ofelia = things.addPerson('ofelia', 17.6, FLOOR, true);
  things.addPerson('girl', 21.4, FLOOR, true).play('girl/sit');
  things.addPerson('nemesio', 25, FLOOR, true).play('nemesio/cuffed');
  things.addPerson('baltasar', 28.4, FLOOR, true).play(state.has('C10-baltasar-3') ? 'baltasar-hat/sit' : 'baltasar/sit');
  audio.music('none');
  await game.wait(1500);
  await ui.talk('C10-08');
  audio.music('tween');
  await game.wait(500);
  await ui.talk('C10-08-debt');
  ofelia.setFlipX(false);
  await game.wait(600);
  ofelia.setFlipX(true);
  await ui.talk('C10-08-plan');
  state.set('C10-08');
  state.healFully();
  state.save({ room: 'en_hall', spawn: 'left' });
  ui.letterbox(false);
  await ui.interlude('room.en_hall', 'time.later');
  game.travel({ room: 'en_hall', spawn: 'beacon', by: 'fade' });
}

/** La hamaca donde se esconde Rook, y el paseo del Contador. */
const BED = { column: 74, row: 18 } as const;

async function headcount(game: GameScene, people: readonly Phaser.GameObjects.Sprite[]): Promise<void> {
  const { player, ui, things, cameras: { main } } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  audio.music('none');
  audio.sfx('bell');
  await game.wait(900);
  await ui.closeCurtain('fade');
  stage(game, 60, 1, FLOOR);
  clear(game, 'ofelia', 'girl');
  people.forEach((sprite) => sprite.setVisible(false));
  player.setVisible(false);
  game.eco?.setVisible(false);
  main.stopFollow().centerOn(BED.column * TILE - 40, 15 * TILE);
  const { width, height } = main;
  game.add.rectangle(0, 0, width, height, 0x0a0c20, 0.46).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.front + 1);
  // Debajo de la manta asoma la punta de una cola.
  const tail = game.add.graphics().setDepth(DEPTH.front + 2);
  const [bx, by] = [BED.column * TILE + 3, BED.row * TILE - 25];
  const [tx, ty] = [bx + 27, by + 5];
  const drawTail = (lift: number): void => {
    tail.clear();
    tail.fillStyle(0x1a1428).fillEllipse(tx, ty - lift, 21, 11).fillStyle(0xb86a34).fillEllipse(tx - 1, ty - lift, 18, 8).fillStyle(0xd8c4a8).fillEllipse(tx + 6, ty - lift, 7, 6);
    tail.fillStyle(0x1a1428).fillEllipse(bx, by, 52, 21).fillStyle(0x3e5458).fillEllipse(bx, by, 49, 18).fillStyle(0x4e686a).fillEllipse(bx - 5, by - 3, 30, 8);
  };
  drawTail(0);
  await game.wait(600);
  ui.openCurtain('fade');
  await game.wait(900);
  await ui.talk('C10-count');
  audio.sfx('door');
  const counter = things.addPerson('tallyman', 58, FLOOR);
  const glow = game.fx.glow(0, 0, 1.4).setDepth(DEPTH.front + 2);
  const follow = game.time.addEvent({ delay: 30, loop: true, callback: () => glow.setPosition(counter.x + 8, counter.y - 22) });
  for (const column of [62.6, 67]) {
    await walk(game, counter, 'tallyman', column, 1500);
    audio.sfx('tick');
    await game.wait(500);
  }
  await ui.talk('C10-count-walk');
  await walk(game, counter, 'tallyman', BED.column - 1.2, 1700);
  await game.wait(900);
  // Se mueve sola, una vez.
  drawTail(3);
  await game.wait(160);
  drawTail(0);
  await game.wait(500);
  await ui.talk('C10-count-tail');
  audio.sfx('paper');
  await game.wait(900);
  await walk(game, counter, 'tallyman', 90, 3600);
  follow.remove();
  state.set('C10-count');
  state.healFully();
  state.save({ room: 'en_hall', spawn: 'after' });
  game.travel({ room: 'en_hall', spawn: 'after', by: 'fade' });
}

/** Con la luz otra vez encendida. */
async function afterwards(game: GameScene): Promise<void> {
  stage(game, 70, 1, FLOOR);
  const ofelia = game.things.npcs.get('ofelia');
  const home = 50;
  ofelia?.setPosition(73.6 * TILE, FLOOR * TILE).setFlipX(true);
  await game.wait(1500);
  await game.ui.talk('C10-count-after');
  state.set('C10-count-after');
  state.save({ room: 'en_hall', spawn: 'beacon' });
  release(game);
  // Vuelve a su lugar, al lado de las cuerdas con nudos.
  if (ofelia) await walk(game, ofelia, 'ofelia', home, 6400);
}

export const tweenStories: Record<string, Story> = { en_hall: hall };
