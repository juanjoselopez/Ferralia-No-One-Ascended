/** Cierre del capítulo 11: una puerta en el suelo, tres que quedaron y un micrófono colgando. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { stage, walk } from './headcount';
import type { Story } from './index';

const FLOOR = 19;
const RADIO = 45;

const put = (game: GameScene, frame: string, x: number, y = FLOOR, depth = 2, flip = false): void => void game.add.image(x * TILE, y * TILE + 1, ATLAS, `prop/${frame}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + depth).setFlipX(flip);

/** Lo que dejaron cinco personas que entraron sin tocar. */
function wreck(game: GameScene): void {
  put(game, 'downdoor', 64.6, FLOOR, 6);
  put(game, 'strewn/0', 56, FLOOR, 5);
  put(game, 'strewn/1', 49.6, FLOOR, 5, true);
  put(game, 'strewn/0', 36, 17, 5, true);
  put(game, 'strewn/1', 29, 17, 5);
  put(game, 'crate', 60, FLOOR, 3);
  // El brote sigue en pie.
  game.add.image(43.6 * TILE, FLOOR * TILE - 26, ATLAS, 'prop/potsprout').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  game.add.image(52.6 * TILE, 15.2 * TILE, ATLAS, 'prop/chalkmark').setDepth(DEPTH.prop + 2);
}

const ruin: Story = (game) => {
  const { player, things, ui, fx, cameras: { main } } = game;
  wreck(game);
  // Una lámpara en el suelo, y la noche que entra por donde estaba la puerta.
  fx.glow(42.6 * TILE, 17.6 * TILE, 1.2);
  game.gloom?.lights.push({ x: 43 * TILE, y: 17 * TILE, r: 150, on: true }, { x: 68 * TILE, y: 16 * TILE, r: 120, on: true, strength: 0.7 });
  stage(game, 68, -1);
  player.setVisible(false);
  const barnaby = things.addPerson('barnaby', 41.2, FLOOR).play('barnaby/sit');
  const ines = things.addPerson('ines', 42.7, FLOOR, true).play('ines-wrap/sit');
  const mic = game.add.image(RADIO * TILE + 13, FLOOR * TILE - 22, ATLAS, 'prop/handmic').setOrigin(0.5, 0).setDepth(DEPTH.prop + 7);
  game.tweens.add({ targets: mic, angle: { from: -7, to: 7 }, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  main.stopFollow().centerOn(46 * TILE, 12 * TILE);
  void game.wait(1700).then(async () => {
    main.pan(56 * TILE, main.midPoint.y, 1900, 'Sine.easeInOut');
    await game.wait(1500);
    player.setVisible(true);
    audio.sfx('step');
    void player.walkTo(48.6 * TILE);
    await game.wait(900);
    main.pan(46 * TILE, main.midPoint.y, 2400, 'Sine.easeInOut');
    await game.wait(2700);
    ines.play('ines-wrap/idle');
    await ui.talk('C11-08', (line) => {
      if (line === 5) ines.setFlipX(true);
      if (line === 7) player.face(1);
      if (line === 8) player.face(-1);
    });
    state.set('C11-08');
    await game.wait(900);
    await walk(game, ines, 'ines', 42.5, 400);
    ines.setFlipX(true).play('ines-wrap/sit');
    await player.walkTo((RADIO + 1.6) * TILE);
    player.face(-1);
    await game.wait(700);
    game.tweens.killTweensOf(mic);
    mic.setAngle(0);
    player.pose('rook/hold');
    audio.sfx('clank');
    fx.glow(RADIO * TILE, 17.6 * TILE, 0.7, true);
    main.pan(47 * TILE, main.midPoint.y, 1800, 'Sine.easeInOut');
    await game.wait(1100);
    await nightOne(game);
    barnaby.setFlipX(false);
  });
};

/** Espera lo que esperó Miri catorce veces. */
async function nightOne(game: GameScene): Promise<void> {
  const { ui } = game;
  await ui.talk('C11-end');
  audio.sfx('hum');
  await game.wait(3600);
  for (const flag of ['C11-end', 'ch11.done']) state.set(flag);
  state.healFully();
  state.save({ room: 'lantern', spawn: 'beacon' });
  await ui.titleCard('chapter.11.end', 'chapter.11.end.sub', 3);
  // Mientras no exista el capítulo siguiente, la última escena avisa que la historia sigue.
  await ui.unfinished();
  ui.letterbox(false);
  game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
}

/** Después de esa noche ordenaron lo que pudieron. */
export function afterDoor(game: GameScene): void {
  if (!state.has('C11-08') || state.has('C12-home')) return;
  put(game, 'downdoor', 66, FLOOR, 4);
  put(game, 'paperpile/0', 53, FLOOR, 4);
  game.add.image(52.6 * TILE, 15.2 * TILE, ATLAS, 'prop/chalkmark').setDepth(DEPTH.prop + 2);
  game.things.npcs.get('barnaby')?.play('barnaby/sit');
}

// ------------------------------------------------ el mural del Vertedero

const PAINTED = ['mural.lamp', 'mural.sky', 'mural.door'] as const;
/** Donde se cayó la pintura: el círculo de luz de la derecha, en px. */
const GAP = { x: 638, y: 214 } as const;

const choice = (): number => PAINTED.findIndex((flag) => state.has(flag));

function finished(game: GameScene): void {
  if (choice() >= 0) game.add.image(GAP.x, GAP.y, ATLAS, `prop/topmural/${choice()}`).setDepth(DEPTH.prop + 1);
}

/** Tres tarros en el suelo. Nadie más lo va a terminar. */
export function paintTop(game: GameScene): void {
  if (state.has('C11-paint-1')) return finished(game);
  if (!state.has('ch11.done')) return;
  [33.6, 35, 36.4].forEach((x, k) => put(game, 'paintcan', x, FLOOR, 5, k % 2 > 0));
  const { things, player, ui } = game;
  const spot = things.add({ x: 35 * TILE, y: FLOOR * TILE, range: 30, label: 'ui.paint', run: async () => {
    things.remove(spot);
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(38 * TILE);
    player.face(-1);
    await ui.talk('C11-paint-1');
    await ui.closeCurtain('fade');
    audio.sfx('chalk');
    finished(game);
    await game.wait(900);
    ui.openCurtain('fade');
    await game.wait(1500);
    await ui.talk('C11-paint-2');
    for (const flag of ['C11-paint-1', 'C11-paint-2']) state.set(flag);
    state.keep();
    ui.letterbox(false);
    game.locked = false;
    player.frozen = false;
  } });
}

export const doorStories: Record<string, Story> = { la_ruin: ruin };
