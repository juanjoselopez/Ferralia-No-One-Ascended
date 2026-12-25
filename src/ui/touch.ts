/** Botones en pantalla para teléfonos y tabletas. */
import { input, type Action } from '../systems/input';

const BUTTONS: [label: string, action: Action, css: string][] = [
  ['◀', 'left', 'left:4vmin;bottom:12vmin'],
  ['▶', 'right', 'left:36vmin;bottom:12vmin'],
  ['▲', 'up', 'left:20vmin;bottom:24vmin'],
  ['▼', 'down', 'left:20vmin;bottom:3vmin'],
  ['Z', 'jump', 'right:5vmin;bottom:5vmin'],
  ['X', 'attack', 'right:23vmin;bottom:9vmin'],
  ['C', 'shoot', 'right:9vmin;bottom:23vmin'],
  ['»', 'dash', 'right:27vmin;bottom:27vmin'],
  ['V', 'spark', 'right:42vmin;bottom:15vmin'],
  ['…', 'interact', 'right:5vmin;top:24vmin'],
  ['II', 'pause', 'right:4vmin;top:4vmin'],
  ['M', 'map', 'right:21vmin;top:4vmin'],
  ['H', 'tools', 'right:38vmin;top:4vmin'],
  ['⚒', 'arm', 'right:41vmin;bottom:33vmin'],
  ['➶', 'gun', 'right:24vmin;bottom:43vmin'],
];

export function mountTouchControls(): void {
  const root = document.getElementById('touch');
  if (!root || !matchMedia('(pointer: coarse)').matches) return;
  root.hidden = false;
  for (const [label, action, css] of BUTTONS) {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-label', action);
    button.style.cssText = css;
    const set = (down: boolean) => (event: PointerEvent) => {
      event.preventDefault();
      button.classList.toggle('on', down);
      input.touch(action, down);
    };
    button.addEventListener('pointerdown', set(true));
    for (const name of ['pointerup', 'pointercancel', 'pointerleave'] as const) button.addEventListener(name, set(false));
    root.append(button);
  }
}
