/**
 * Botones en pantalla para teléfonos y tabletas.
 * Cada dedo se sigue por separado: el de la cruceta gira sin levantarse, y ninguno suelta lo que sostiene otro.
 */
import { input, type Action } from '../systems/input';

/** Centro de la cruceta desde la esquina inferior izquierda, y cuánto se aparta cada flecha. En vmin, como todo aquí. */
const PAD = { x: 27, y: 23, side: 13, rise: 12, reach: 30 } as const;
/** Cerca del centro se conserva el rumbo, para que un dedo quieto no tiemble entre dos flechas. */
const STEADY = { x: 3, y: 6 } as const;
/** Pendientes que separan los ocho rumbos. Los lados son más anchos: correr no debe agachar ni apuntar arriba. */
const SLOPE = { side: 0.6, rise: 0.85 } as const;
/** Cuánto se perdona al tocar fuera de un botón. */
const SLACK = 4;
const SIZE = 15;

const ARROWS: [label: string, action: Action, x: number, y: number][] = [
  ['◀', 'left', -PAD.side, 0],
  ['▶', 'right', PAD.side, 0],
  ['▲', 'up', 0, PAD.rise],
  ['▼', 'down', 0, -PAD.rise],
];

interface Spec { label: string; action: Action; css: string; size?: number; slides?: boolean }

/** Entre los que llevan `slides`, el pulgar pasa de uno a otro sin levantarse. */
const BUTTONS: Spec[] = [
  { label: 'Z', action: 'jump', css: 'right:3.5vmin;bottom:3.5vmin', size: 18, slides: true },
  { label: 'X', action: 'attack', css: 'right:23vmin;bottom:9vmin', slides: true },
  { label: 'C', action: 'shoot', css: 'right:9vmin;bottom:23vmin', slides: true },
  { label: '»', action: 'dash', css: 'right:27vmin;bottom:27vmin', slides: true },
  { label: 'V', action: 'spark', css: 'right:42vmin;bottom:15vmin' },
  { label: '…', action: 'interact', css: 'right:5vmin;top:24vmin' },
  { label: 'II', action: 'pause', css: 'right:4vmin;top:4vmin' },
  { label: 'M', action: 'map', css: 'right:21vmin;top:4vmin' },
  { label: 'H', action: 'tools', css: 'right:38vmin;top:4vmin' },
  { label: '⚒', action: 'arm', css: 'right:41vmin;bottom:33vmin' },
  { label: '➶', action: 'gun', css: 'right:24vmin;bottom:43vmin' },
];

type Heading = { x: number; y: number };
/** Lo que hace un dedo: lleva la cruceta o sostiene un botón. */
type Finger = { pad: Heading } | { button: Spec };

const vmin = (): number => Math.min(innerWidth, innerHeight) / 100;

/** Rumbo de la cruceta según dónde está el dedo respecto del centro. */
function steer(x: number, y: number, was: Heading): Heading {
  const [wide, tall] = [Math.abs(x), Math.abs(y)];
  if (wide < STEADY.x && tall < STEADY.y) return was;
  return {
    x: wide >= STEADY.x && wide >= tall * SLOPE.side ? Math.sign(x) : 0,
    y: tall >= STEADY.y && tall >= wide * SLOPE.rise ? Math.sign(y) : 0,
  };
}

export function mountTouchControls(): void {
  const root = document.getElementById('touch');
  if (!root || !matchMedia('(pointer: coarse)').matches) return;
  root.hidden = false;
  const drawn = new Map<Action, HTMLElement>();
  const draw = (label: string, action: Action, css: string, size = SIZE): void => {
    const button = document.createElement('button');
    button.textContent = label;
    button.setAttribute('aria-label', action);
    button.style.cssText = `${css};width:${size}vmin;height:${size}vmin`;
    drawn.set(action, button);
    root.append(button);
  };
  for (const [label, action, x, y] of ARROWS) draw(label, action, `left:${PAD.x + x - SIZE / 2}vmin;bottom:${PAD.y + y - SIZE / 2}vmin`);
  for (const { label, action, css, size } of BUTTONS) draw(label, action, css, size);

  const fingers = new Map<number, Finger>();
  let held = new Set<Action>();

  /** Botón más cercano al dedo, con el margen dado alrededor de su borde. */
  const nearest = (event: PointerEvent, slack: number): Spec | undefined => {
    let [best, least] = [undefined as Spec | undefined, slack * vmin()];
    for (const spec of BUTTONS) {
      const box = drawn.get(spec.action)?.getBoundingClientRect();
      if (!box) continue;
      const away = Math.hypot(event.clientX - box.x - box.width / 2, event.clientY - box.y - box.height / 2) - box.width / 2;
      if (away <= least) [best, least] = [spec, away];
    }
    return best;
  };
  const fromPad = (event: PointerEvent): Heading => ({ x: event.clientX / vmin() - PAD.x, y: (innerHeight - event.clientY) / vmin() - PAD.y });

  /** Junta lo que sostienen todos los dedos y avisa solo de lo que cambió. */
  const apply = (): void => {
    const next = new Set<Action>();
    const heading: Heading = { x: 0, y: 0 };
    for (const finger of fingers.values()) {
      if ('button' in finger) next.add(finger.button.action);
      else {
        // Con dos dedos en la cruceta manda el último en cada eje.
        heading.x = finger.pad.x || heading.x;
        heading.y = finger.pad.y || heading.y;
      }
    }
    if (heading.x) next.add(heading.x < 0 ? 'left' : 'right');
    if (heading.y) next.add(heading.y < 0 ? 'down' : 'up');
    const was = held;
    held = next;
    for (const action of was) if (!next.has(action)) input.touch(action, false);
    for (const action of next) if (!was.has(action)) input.touch(action, true);
    for (const [action, button] of drawn) button.classList.toggle('on', next.has(action));
  };

  root.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const at = fromPad(event);
    const button = nearest(event, SLACK);
    if (button) fingers.set(event.pointerId, { button });
    else if (Math.abs(at.x) <= PAD.reach && Math.abs(at.y) <= PAD.reach) fingers.set(event.pointerId, { pad: steer(at.x, at.y, { x: 0, y: 0 }) });
    else return;
    // El dedo sigue siendo nuestro aunque salga de la capa.
    root.setPointerCapture(event.pointerId);
    apply();
  });
  root.addEventListener('pointermove', (event) => {
    const finger = fingers.get(event.pointerId);
    if (!finger) return;
    if ('pad' in finger) {
      const at = fromPad(event);
      finger.pad = steer(at.x, at.y, finger.pad);
    } else if (finger.button.slides) {
      const over = nearest(event, 0);
      if (over?.slides) finger.button = over;
    }
    apply();
  });
  const lift = (event: PointerEvent): void => {
    if (fingers.delete(event.pointerId)) apply();
  };
  for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'] as const) root.addEventListener(name, lift);
  // Mantener pulsado no abre el menú del navegador, que cortaría la pulsación.
  root.addEventListener('contextmenu', (event) => event.preventDefault());
  addEventListener('blur', () => {
    fingers.clear();
    apply();
  });
}
