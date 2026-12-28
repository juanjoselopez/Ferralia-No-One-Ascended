/** Lleva el cuadro de 640 × 360 a todo el espacio que haya, sin deformar el pixel art. */
import * as Phaser from 'phaser';
import { VIEW_H, VIEW_W } from '../config/display';

/** Desde este aumento, un pixel de más o de menos ya no se nota: no hace falta la copia. */
const PLAIN_FROM = 5;

/**
 * Cuando el aumento no es entero (2,6 veces, por ejemplo), unos pixeles del juego medirían 2 y otros 3.
 * Ahí se dibuja una copia al entero siguiente, con los pixeles parejos, y el navegador la reduce suavemente.
 */
export function fillScreen(game: Phaser.Game): void {
  const copy = document.createElement('canvas');
  copy.className = 'smooth';
  const context = copy.getContext('2d', { alpha: false });
  let copying = false;

  const fit = (): void => {
    const { canvas } = game;
    if (!canvas) return;
    const zoom = Math.min(innerWidth / VIEW_W, innerHeight / VIEW_H);
    const real = zoom * (window.devicePixelRatio || 1);
    copying = Boolean(context) && real > 1 && real < PLAIN_FROM && Math.abs(real - Math.round(real)) > 0.005;
    if (copying) {
      copy.width = VIEW_W * Math.ceil(real);
      copy.height = VIEW_H * Math.ceil(real);
      if (!copy.isConnected) canvas.after(copy);
    } else copy.remove();
    for (const { style } of [canvas, copy]) {
      style.width = `${VIEW_W * zoom}px`;
      style.height = `${VIEW_H * zoom}px`;
    }
  };

  game.events.once(Phaser.Core.Events.READY, fit);
  addEventListener('resize', fit);
  // El cuadro recién dibujado solo se puede leer aquí: después, el navegador lo borra.
  game.events.on(Phaser.Core.Events.POST_RENDER, () => {
    if (!copying || !context) return;
    context.imageSmoothingEnabled = false;
    context.drawImage(game.canvas, 0, 0, copy.width, copy.height);
  });
}
