/** Los créditos: la cámara vuelve a los nueve pueblos y encuentra a su gente haciendo lo que dice el texto. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { TOWN_S } from '../audio/music/scores/aurelia';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import type { TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import { stage } from './headcount';
import type { Story } from './index';
import { walk } from './walking';

/** Cuánto tarda el telón entre un cuadro y el siguiente. */
const CUT_MS = 480;
const TOWN_MS = TOWN_S * 1000;

/** Cuándo empezó la música: cada pueblo entra con su compás. */
let begun = 0;

type Person = Phaser.GameObjects.Sprite;
type Part = readonly [who: string, x: number, left?: boolean, pose?: string];
interface Shot {
  text: TextKey;
  /** Centro del cuadro, en columna y fila. */
  at: readonly [column: number, row: number];
  /** Cuánto se corre la cámara, en columnas. */
  drift?: number;
  floor: number;
  play: (game: GameScene, floor: number) => void;
}

const put = (game: GameScene, frame: string, x: number, y: number, depth = 2): Phaser.GameObjects.Image => game.add.image(x * TILE, y * TILE + 1, ATLAS, `prop/${frame}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + depth);
const cast = (game: GameScene, floor: number, list: readonly Part[]): Person[] => list.map(([who, x, left = false, pose]) => {
  const person = game.things.addPerson(who, x, floor, left);
  if (pose) person.play(`${who}/${pose}`);
  return person;
});
/** Saltitos de contento, sin moverse del lugar. */
const hop = (game: GameScene, person: Person | undefined, everyMs: number, high = 7): void => {
  if (person) game.tweens.add({ targets: person, y: person.y - high, duration: 170, yoyo: true, repeat: -1, repeatDelay: everyMs, ease: 'Quad.out' });
};
const steam = (game: GameScene, x: number, y: number): void => void game.add.sprite(x * TILE, y * TILE, ATLAS, 'fx/steam/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 8).setAlpha(0.6).play('fx/steam');
/** Algo que se redibuja en cada cuadro mientras dura la escena. */
const each = (game: GameScene, draw: () => void): void => {
  game.events.on('update', draw);
  game.events.once('shutdown', () => game.events.off('update', draw));
};

const SHOTS: readonly Shot[] = [
  {
    text: 'end.town.1', at: [46, 11], drift: 3, floor: 19,
    play(game, floor) {
      put(game, 'fountain/on', 45, floor, 3);
      const water = game.add.graphics().setDepth(DEPTH.prop + 5);
      each(game, () => {
        water.clear();
        for (let i = 0; i < 22; i++) {
          const k = (game.time.now / 620 + i / 22) % 1;
          water.fillStyle(i % 3 ? 0x9ae0f4 : 0xf0fcff, 0.9).fillRect(45 * TILE + (i % 2 ? 1 : -1) * k * 19 - 1, floor * TILE - 40 - Math.sin(k * Math.PI) * 15 + k * 22, 2, 3);
        }
      });
      put(game, 'bucket', 41.7, floor, 5);
      const [first] = cast(game, floor, [['neighbor', 40.4], ['worker', 37.4], ['olmo', 53, true], ['traveler', 57, true]]);
      const lia = game.things.addPerson('lia', 60, floor, true);
      void walk(game, lia, 'lia', 48.6, 2600).then(() => hop(game, lia, 500));
      hop(game, first, 1700, 3);
    },
  },
  {
    text: 'end.town.2', at: [37, 14], drift: 3, floor: 22,
    play(game, floor) {
      put(game, 'cookpot', 33.6, floor, 5);
      steam(game, 33.6, floor - 2.6);
      put(game, 'setTable', 39.4, floor, 4);
      const [bruno, dunia] = cast(game, floor, [['bruno', 31], ['dunia', 36.4, true], ['nadia', 42.4, true], ['fermin', 45, true], ['pilgrim', 47.6, true]]);
      const plate = put(game, 'plate12', 34.6, floor - 2.6, 9);
      game.tweens.add({ targets: plate, x: 39.4 * TILE, y: (floor - 2) * TILE, duration: 1500, delay: 900, repeat: 2, repeatDelay: 300, ease: 'Sine.easeInOut' });
      hop(game, bruno, 1300, 3);
      hop(game, dunia, 1900, 3);
    },
  },
  {
    text: 'end.town.3', at: [25, 14], drift: 2, floor: 22,
    play(game, floor) {
      // Adentro hay luz. Celia abre y cierra, abre y cierra.
      game.add.rectangle(23 * TILE, floor * TILE, 26, 44, 0xffd890, 1).setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
      const door = put(game, 'door', 23, floor, 7);
      const swing = (): void => void game.tweens.add({ targets: door, scaleX: 0.18, x: 23 * TILE - 13, duration: 420, ease: 'Sine.inOut', yoyo: true, hold: 620, onComplete: () => audio.sfx('stamp') });
      for (const ms of [900, 3500]) game.time.delayedCall(ms, swing);
      const [celia] = cast(game, floor, [['celia', 26.4, true], ['beto', 30, true], ['ramona', 32.4, true], ['mateo', 17.6]]);
      hop(game, celia, 1500, 4);
    },
  },
  {
    text: 'end.town.4', at: [50, 14], drift: -3, floor: 22,
    play(game, floor) {
      const sprout = put(game, 'sprout12', 49.4, floor, 8).setScale(1, 0);
      game.tweens.add({ targets: sprout, scaleY: 1, duration: 2600, delay: 1200, ease: 'Back.out' });
      steam(game, 55, floor - 2.6);
      const [yema] = cast(game, floor, [['yema', 47.4], ['tilo', 43], ['rufina', 57.6, true], ['pico', 52, true]]);
      hop(game, yema, 700);
    },
  },
  {
    text: 'end.town.5', at: [30, 30], drift: 2, floor: 38,
    play(game, floor) {
      put(game, 'lonecup', 35.4, floor - 2, 6);
      put(game, 'oillamp', 37.2, floor - 2, 6);
      const glow = game.fx.glow(37.2 * TILE, (floor - 3) * TILE, 1.6);
      game.tweens.add({ targets: glow, alpha: 0.62, duration: 900, yoyo: true, repeat: -1 });
      cast(game, floor, [['candida', 32.6], ['tita', 39.6, true], ['gaspar', 27.4]]);
    },
  },
  {
    text: 'end.town.6', at: [22, 21], floor: 30,
    play(game, floor) {
      const bell = game.add.image(23 * TILE, 28 * TILE - 116, ATLAS, 'prop/bell').setOrigin(0.5, 0.02).setDepth(DEPTH.prop + 3).setAngle(-4);
      game.tweens.add({ targets: bell, angle: 4, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      const crowd = [...cast(game, 28, [['vera', 17, false, 'sign']]), ...cast(game, floor, [['timo', 12, false, 'sign'], ['rocco', 9], ['grit', 34, true], ['basalto', 38, true]])];
      // Se la oye con los pies: el golpe corre por el suelo y los levanta de a uno.
      const toll = (): void => {
        audio.sfx('bell');
        for (const side of [-1, 1]) {
          const wave = game.add.image((23 + side * 8) * TILE, floor * TILE, ATLAS, 'fx/ripple/0').setDepth(DEPTH.fx).setAlpha(0.9).setScale(0.6);
          game.tweens.add({ targets: wave, x: (23 + side * 17) * TILE, alpha: 0, scale: 1.4, duration: 1100, onComplete: () => wave.destroy() });
        }
        crowd.forEach((one, i) => game.tweens.add({ targets: one, y: `-=${4}`, duration: 90, delay: 160 + i * 90, yoyo: true }));
      };
      for (const ms of [700, 2700, 4700]) game.time.delayedCall(ms, toll);
    },
  },
  {
    text: 'end.town.7', at: [27, 11], drift: -2, floor: 19,
    play(game, floor) {
      const { width, height } = game.cameras.main;
      const night = game.add.rectangle(0, 0, width, height, 0x0a1030, 1).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.front).setAlpha(0.1);
      for (const [who, x] of [['nico', 24], ['girl', 30], ['beto', 36]] as const) {
        const sleeper = game.add.image(x * TILE - 13, floor * TILE - 20, ATLAS, `${who}/idle/0`).setAngle(-90).setDepth(DEPTH.prop + 4);
        game.tweens.add({ targets: sleeper, y: sleeper.y - 1.5, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
        // La manta, hasta el cuello.
        game.add.rectangle(x * TILE + 11, floor * TILE - 18, 44, 13, 0x5a7ea8, 1).setDepth(DEPTH.prop + 5).setStrokeStyle(1.5, 0x241c34);
      }
      // Remedios revisa que estén todos, y apaga.
      const lamp = game.fx.glow(18 * TILE, 15 * TILE, 1.5);
      cast(game, floor, [['remedios', 18.4]]);
      game.time.delayedCall(1700, () => {
        audio.sfx('pulseOff');
        lamp.setVisible(false);
        game.tweens.add({ targets: night, alpha: 0.5, duration: 700 });
      });
    },
  },
  {
    text: 'end.town.8', at: [52, 11], drift: 3, floor: 19,
    play(game, floor) {
      const [nela] = cast(game, floor, [['nela', 47], ['casimiro', 50.4, false, 'doze'], ['abel', 53.6, true], ['dominga', 58.6, true], ['salas', 43.4]]);
      hop(game, nela, 1600, 3);
      game.time.delayedCall(2300, () => {
        const star = game.add.rectangle(40 * TILE, 3.4 * TILE, 26, 2, 0xffffff, 1).setAngle(14).setDepth(DEPTH.prop - 6);
        game.tweens.add({ targets: star, x: 62 * TILE, y: 8.4 * TILE, alpha: 0, duration: 1100, onComplete: () => star.destroy() });
        audio.sfx('glint');
      });
    },
  },
  {
    text: 'end.town.9', at: [48, 13], drift: 2, floor: 21,
    play(game, floor) {
      const x = 46;
      put(game, 'swingframe', x, floor, 2);
      // Dos columpios: uno va cuando el otro vuelve.
      const ropes = game.add.graphics().setDepth(DEPTH.prop + 4);
      const kids = ['girl/sit/0', 'nilo/sit/0'].map((frame) => game.add.image(0, 0, ATLAS, frame).setOrigin(0.5, 1).setDepth(DEPTH.npc));
      each(game, () => {
        ropes.clear();
        kids.forEach((kid, i) => {
          const angle = Math.sin(game.time.now / 420 + i * Math.PI) * 0.62;
          const [top, y] = [(x + (i ? 1.35 : -1.35)) * TILE, floor * TILE - 68];
          const [sx, sy] = [top + Math.sin(angle) * 46, y + Math.cos(angle) * 46];
          ropes.lineStyle(2, 0x2a2030, 1).lineBetween(top - 5, y, sx - 5, sy).lineBetween(top + 5, y, sx + 5, sy).fillStyle(0x8a5a38).fillRect(sx - 8, sy, 16, 3);
          kid.setPosition(sx, sy + 7).setRotation(-angle * 0.6);
        });
      });
      const [, lia] = cast(game, floor, [['marga', 56, true, 'sew'], ['lia', 51, true], ['nico', 53, true], ['yara', 40]]);
      hop(game, lia, 420, 5);
    },
  },
];

/** Título, nueve pueblos y nombres. Con la música de *Amanecer*, cada pueblo entra con su propia melodía. */
export async function startCredits(game: GameScene, ending: 'rust' | 'dawn'): Promise<void> {
  const { ui } = game;
  await ui.blackout(true, 1100);
  audio.music(ending === 'dawn' ? 'journey' : 'rust');
  begun = performance.now();
  await ui.endingTitle(`chapter.12.${ending}`, TOWN_MS - 1600);
  // Si alguien pasó el título, los pueblos no esperan al compás.
  begun = Math.min(begun, performance.now() - TOWN_MS + CUT_MS * 2);
  ui.letterbox(true);
  game.travel({ room: 'fe_1', spawn: 'left', by: 'fade' });
}

const shotOf = (shot: Shot, i: number): Story => (game) => {
  const { ui, player, cameras: { main } } = game;
  stage(game, 4, 1, shot.floor);
  player.setVisible(false);
  const [x, y] = shot.at;
  const drift = (shot.drift ?? 0) * TILE;
  main.stopFollow().centerOn(x * TILE - drift / 2, y * TILE);
  if (drift) game.tweens.add({ targets: main, scrollX: main.scrollX + drift, duration: TOWN_MS, ease: 'Sine.easeInOut' });
  shot.play(game, shot.floor);
  void ui.blackout(false, 500);
  ui.caption(shot.text);
  const shown = performance.now();
  const until = Math.max(shown + TOWN_MS * 0.6, begun + TOWN_MS * (i + 2) - CUT_MS);
  const step = (): void => {
    const now = performance.now();
    const skip = now > shown + 700 && (input.pressed('interact') || input.pressed('jump') || input.pressed('attack'));
    if (now < until && !skip) return;
    game.events.off('update', step);
    if (now < until) begun -= until - now;
    void next(game, i + 1);
  };
  each(game, step);
};

async function next(game: GameScene, i: number): Promise<void> {
  const { ui } = game;
  ui.caption();
  if (i < SHOTS.length) return game.travel({ room: `fe_${i + 1}`, spawn: 'left', by: 'fade' });
  await ui.blackout(true, 900);
  await ui.credits();
  ui.letterbox(true);
  game.travel({ room: 'fz_archive', spawn: 'left', by: 'fade' });
}

export const creditStories: Record<string, Story> = Object.fromEntries(SHOTS.map((shot, i) => [`fe_${i + 1}`, shotOf(shot, i)]));
