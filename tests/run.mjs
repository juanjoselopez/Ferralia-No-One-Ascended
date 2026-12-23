/** Juega el prólogo completo de principio a fin y falla si algo lo impide. Uso: npm test */
import { mkdirSync } from 'node:fs';
import { installBot } from './bot.mjs';
import { openGame } from './browser.mjs';

const ORDER = ['dump', 'sink', 'plaza', 'roofs', 'alley', 'market', 'watch', 'dock', 'chamber', 'shaft', 'dockfire', 'abyss', 'study'];
const STUCK_MS = 60_000;
const BOSS_ROOMS = ['dock', 'dockfire'];

mkdirSync('/tmp/shots', { recursive: true });
const g = await openGame();
await g.enter('dump', 'start');
await g.page.evaluate(installBot, { immortal: !process.argv.includes('--mortal') });

const seen = [];
let since = Date.now();
let failure = '';
const begun = Date.now();
while (!failure) {
  await g.wait(400);
  const info = await g.info();
  if (info.active.includes('credits')) break;
  if (seen.at(-1) !== info.room) {
    seen.push(info.room);
    since = Date.now();
    console.log(`${Math.round((Date.now() - begun) / 1000)} s · ${info.room} · daño acumulado ${await g.page.evaluate(() => window.bot.log.hurts)}`);
  }
  if (Date.now() - since > (BOSS_ROOMS.includes(info.room) ? STUCK_MS * 3 : STUCK_MS)) failure = `Atascado: ${JSON.stringify(info)}`;
}
if (failure) await g.shot('atasco');
else await g.shot('credits');
const missing = ORDER.filter((room) => !seen.includes(room));
await g.browser.close();
if (failure) console.error(failure);
if (missing.length) console.error('Salas sin visitar:', missing.join(', '));
if (g.errors.length) console.error('Errores:', g.errors.slice(0, 5));
const ok = !failure && !missing.length && !g.errors.length;
console.log(ok ? 'Prólogo completo sin errores' : 'La prueba falló');
process.exit(ok ? 0 : 1);
