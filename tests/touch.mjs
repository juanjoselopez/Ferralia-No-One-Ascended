/** Comprueba los botones táctiles con varios dedos a la vez. Uso: node tests/touch.mjs */
import { mkdirSync } from 'node:fs';
import { openGame } from './browser.mjs';

mkdirSync('/tmp/shots', { recursive: true });
const g = await openGame({ page: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } });
const cdp = await g.page.context().newCDPSession(g.page);
let failed = 0;
const check = (name, ok, seen = '') => { console.log(`${ok ? 'bien ' : 'FALLA'} ${name} ${ok ? '' : JSON.stringify(seen)}`); if (!ok) failed++; };

const fingers = new Map();
const send = (type) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: [...fingers].map(([id, at]) => ({ id, ...at })) });
const press = (id, at) => { fingers.set(id, at); return send('touchStart'); };
/** En este protocolo, touchEnd lleva solo el dedo que se levanta. */
const lift = (id) => {
  const at = fingers.get(id);
  fingers.delete(id);
  return cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [{ id, ...at }] });
};
const slide = async (id, to, steps = 6) => {
  const from = fingers.get(id);
  for (let i = 1; i <= steps; i++) {
    fingers.set(id, { x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps });
    await send('touchMove');
  }
};
const spots = await g.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('#touch button')].map((button) => {
  const box = button.getBoundingClientRect();
  return [button.getAttribute('aria-label'), { x: box.x + box.width / 2, y: box.y + box.height / 2 }];
})));
const held = async () => { await g.wait(80); return g.page.evaluate(() => window.ferralia.input.active().join()); };
const is = async (name, wanted) => { const seen = await held(); check(name, seen === wanted, { seen, wanted }); };
const clear = async () => { for (const id of [...fingers.keys()]) await lift(id); await g.wait(60); };
const moving = () => g.page.evaluate(() => { const { player } = window.ferralia.game.scene.getScene('game'); return { vx: player.body.velocity.x, vy: player.body.velocity.y, facing: player.facing }; });

await g.enter('market', 'left');
await g.page.evaluate(() => { window.lifted = []; document.addEventListener('pointerup', (event) => window.lifted.push(event.clientX), true); });
await press(1, spots.left);
await is('la flecha izquierda responde', 'left');
await slide(1, spots.right);
await is('al deslizar a la derecha gira sin levantar el dedo', 'right');
await press(2, spots.jump);
await is('salta mientras corre', 'jump,right');
await slide(1, spots.left);
await is('gira en el aire con el salto sostenido', 'jump,left');
await lift(2);
const [raised] = await g.page.evaluate(() => window.lifted);
check('la prueba levantó el dedo del salto y no el otro', Math.abs(raised - spots.jump.x) < 2, raised);
await is('soltar el salto no suelta la dirección', 'left');
await clear();
await is('sin dedos no queda nada pulsado', '');

await press(1, spots.left);
await press(2, spots.right);
await is('con dos dedos en la cruceta manda el último', 'right');
await lift(2);
await is('y al levantarlo vuelve el primero', 'left');
await clear();

await press(1, { x: (spots.left.x + spots.right.x) / 2 + 20, y: spots.left.y });
await is('entre las dos flechas no hay hueco', 'right');
await clear();

await press(1, spots.jump);
await press(2, { x: spots.jump.x - 10, y: spots.jump.y });
await lift(2);
await is('dos dedos en un botón: uno no suelta al otro', 'jump');
await clear();

await press(1, { x: spots.right.x, y: spots.up.y });
await is('la esquina de la cruceta da las dos flechas', 'right,up');
await clear();
await press(1, spots.attack);
await slide(1, spots.jump);
await is('el pulgar rueda de golpear a saltar', 'jump');
await slide(1, { x: spots.pause.x, y: spots.pause.y });
check('arrastrar no abre la pausa', !(await held()).includes('pause'));
await clear();

const twice = await g.page.evaluate(() => {
  const { input } = window.ferralia;
  input.touch('jump', true); input.poll();
  input.touch('jump', false); input.touch('jump', true); input.poll();
  const again = input.pressed('jump');
  input.touch('jump', false); input.poll();
  input.touch('left', true); input.touch('left', false); input.touch('right', true); input.poll();
  const turn = input.active().join();
  input.touch('right', false); input.poll();
  return { again, turn };
});
check('dos toques muy seguidos cuentan como dos', twice.again, twice);
check('un giro muy rápido no anula las flechas', twice.turn === 'right', twice);
await g.shot('touch');

// Lo mismo dentro de una partida: corre, salta y vuelve en el aire.
await g.enter('market', 'left');
await g.skipTalk();
await press(1, spots.right);
await g.wait(350);
const run = await moving();
await press(2, spots.jump);
await g.wait(100);
const up = await moving();
await slide(1, spots.left);
await g.wait(250);
const back = await moving();
await g.shot('touch-game');
await clear();
check('corre, salta y gira en el aire', run.vx > 100 && up.vy < -50 && up.vx > 100 && back.vx < -30 && back.facing === -1, { run, up, back });
check(`sin errores ${g.errors.slice(0, 3)}`, !g.errors.length);
await g.browser.close();
process.exit(failed ? 1 : 0);
