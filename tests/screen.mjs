/** Comprueba que el juego llena la ventana en cualquier tamaño. Uso: node tests/screen.mjs */
import { mkdirSync } from 'node:fs';
import { openGame } from './browser.mjs';

mkdirSync('/tmp/shots', { recursive: true });
const g = await openGame();
let failed = 0;
const check = (name, ok) => { console.log(`${ok ? 'bien ' : 'FALLA'} ${name}`); if (!ok) failed++; };
for (const [width, height, copies] of [[640, 360, 0], [1280, 720, 0], [1366, 768, 1], [1920, 950, 1], [900, 1000, 1], [500, 300, 0], [3440, 1900, 0]]) {
  await g.page.setViewportSize({ width, height });
  await g.wait(400);
  const seen = await g.page.evaluate(() => {
    const all = [...document.querySelectorAll('#game canvas')];
    const box = all.at(-1).getBoundingClientRect();
    return { copies: all.length - 1, w: box.width, h: box.height, x: box.x, y: box.y };
  });
  const zoom = Math.min(width / 640, height / 360);
  const near = (a, b) => Math.abs(a - b) < 1.5;
  check(`${width}×${height}: llena y queda centrado ${JSON.stringify(seen)}`, near(seen.w, 640 * zoom) && near(seen.h, 360 * zoom)
    && near(seen.x, (width - seen.w) / 2) && near(seen.y, (height - seen.h) / 2) && seen.copies === copies);
  await g.shot(`screen-${width}`);
}
check(`sin errores ${g.errors.slice(0, 3)}`, !g.errors.length);
await g.browser.close();
process.exit(failed ? 1 : 0);
