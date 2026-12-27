/** Arranque: crea el juego, carga el arte y ajusta el lienzo a la ventana. */
import { QUESTS } from './data/quests';
import { placesOf, seek } from './systems/route';
import { ROOMS } from './data/rooms';
import * as Phaser from 'phaser';
import { audio } from './audio/engine';
import { perform, type Score } from './audio/music/arrange';
import { SCORES } from './audio/music/scores';
import { VIEW_H, VIEW_W } from './config/display';
import { GRAVITY } from './config/physics';
import { applyArt, loadAssets } from './core/assets';
import { settings, state } from './core/state';
import { GameScene } from './scenes/game';
import { CreditsScene, TitleScene } from './scenes/title';
import { UiScene } from './scenes/ui';
import { input } from './systems/input';
import { supportGrid } from './systems/supports';
import { mountDevMode } from './dev';
import { mountTouchControls } from './ui/touch';

class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create(): void {
    loadAssets(this)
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
  scene: [BootScene, TitleScene, GameScene, UiScene, CreditsScene],
});

/** Amplía por números enteros de pixel cuando hay espacio, para que el arte no se deforme. */
function fit(): void {
  const { canvas } = game;
  if (!canvas) return;
  const ratio = window.devicePixelRatio || 1;
  const free = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H) * ratio;
  const zoom = (free >= 2 ? Math.floor(free) : free) / ratio;
  // La cámara conserva su sistema de coordenadas. Solo aumenta la resolución del destino.
  const density = Math.max(1, Math.min(3, Math.floor(free)));
  const renderer = game.renderer;
  if (renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer) {
    const context = renderer.baseDrawingContext;
    if (canvas.width !== VIEW_W * density) {
      canvas.width = VIEW_W * density;
      canvas.height = VIEW_H * density;
    }
    Object.assign(context.state.viewport!, [0, 0, canvas.width, canvas.height]);
    context.setScissorEnable(density === 1);
  }
  canvas.style.width = `${VIEW_W * zoom}px`;
  canvas.style.height = `${VIEW_H * zoom}px`;
}

game.events.once(Phaser.Core.Events.READY, fit);
addEventListener('resize', fit);

input.start();
game.events.on(Phaser.Core.Events.PRE_STEP, () => input.poll());
for (const gesture of ['keydown', 'pointerdown'] as const) addEventListener(gesture, () => audio.unlock());
mountTouchControls();
if (__NOTES__) mountDevMode(game);

// Acceso para las pruebas automáticas: solo se activa con ?test en la dirección.
if (new URLSearchParams(location.search).has('test')) Object.assign(window, { ferralia: { game, state, settings, applyArt, input, rooms: ROOMS, supportGrid, quests: QUESTS, route: { seek, placesOf }, music: { audio, scores: SCORES, perform, render: (score: Score, rate?: number) => audio.render(score, undefined, rate) } } });
