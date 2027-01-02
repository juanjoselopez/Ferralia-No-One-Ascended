/** Arranque: crea el juego, carga el arte y ajusta el lienzo a la ventana. */
import { BIOMES } from './data/biomes';
import { COLLECTION } from './data/collection';
import { PASSES, TAUGHT } from './data/passes';
import { QUESTS } from './data/quests';
import { lastBeacon, safeSpot, walk } from './systems/rescue';
import { placesOf, seek } from './systems/route';
import { regionOf, regionOfItem, REGIONS } from './data/regions';
import { ROOMS } from './data/rooms';
import { SIGNS } from './data/signs';
import * as Phaser from 'phaser';
import { audio } from './audio/engine';
import { perform, type Score } from './audio/music/arrange';
import { RIVALS } from './rush/roster';
import { rush } from './rush/run';
import { SCORES } from './audio/music/scores';
import { VIEW_H, VIEW_W } from './config/display';
import { GRAVITY } from './config/physics';
import { applyArt, loadAssets } from './core/assets';
import { settings, state } from './core/state';
import { GameScene } from './scenes/game';
import { CreditsScene, TitleScene } from './scenes/title';
import { RushScene } from './scenes/rush';
import { UiScene } from './scenes/ui';
import { input } from './systems/input';
import { supportGrid } from './systems/supports';
import { mountDevMode } from './dev';
import { playIntro } from './ui/intro';
import { fillScreen } from './ui/screen';
import { mountTouchControls } from './ui/touch';

const params = new URLSearchParams(location.search);
/** Las pruebas automáticas van directo a la portada. Con ?test&intro sí se ve el video. */
const SHOW_INTRO = !params.has('test') || params.has('intro');

class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    loadAssets(this)
      .then(() => (SHOW_INTRO ? playIntro() : undefined))
      .then(() => this.scene.start('title'))
      .catch((error: unknown) => {
        console.error(error);
        this.add.text(20, 20, 'No se pudo cargar el juego. Recarga la página.');
      });
  }
}

const game = new Phaser.Game({
  type: Phaser.WEBGL,
  parent: 'game',
  width: VIEW_W,
  height: VIEW_H,
  pixelArt: true,
  roundPixels: true,
  backgroundColor: '#0d0a18',
  scale: { mode: Phaser.Scale.NONE },
  audio: { noAudio: true },
  input: { keyboard: false, mouse: false, touch: false },
  physics: { default: 'arcade', arcade: { gravity: { x: 0, y: GRAVITY }, fps: 60, tileBias: 16 } },
  scene: [BootScene, TitleScene, GameScene, UiScene, CreditsScene, RushScene],
});

fillScreen(game);

input.start();
game.events.on(Phaser.Core.Events.PRE_STEP, () => input.poll());
for (const gesture of ['keydown', 'pointerdown'] as const) addEventListener(gesture, () => audio.unlock());
mountTouchControls();
if (__NOTES__) mountDevMode(game);

// Acceso para las pruebas automáticas: solo se activa con ?test en la dirección.
if (params.has('test')) Object.assign(window, { ferralia: { game, state, rush, RIVALS, settings, applyArt, input, rooms: ROOMS, supportGrid, quests: QUESTS, route: { seek, placesOf }, guide: { biomes: BIOMES, regions: REGIONS, regionOf, regionOfItem, collection: COLLECTION, signs: SIGNS }, rescue: { PASSES, TAUGHT, lastBeacon, safeSpot, walk }, music: { audio, scores: SCORES, perform, render: (score: Score, rate?: number) => audio.render(score, undefined, rate) } } });
