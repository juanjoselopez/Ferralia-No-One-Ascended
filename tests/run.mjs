/** Juega todo lo construido, de principio a fin, y falla si algo lo impide. Uso: npm test */
import { mkdirSync } from 'node:fs';
import { installBot } from './bot.mjs';
import { openGame } from './browser.mjs';

const ORDER = ['dump', 'sink', 'plaza', 'roofs', 'alley', 'market', 'watch', 'dock', 'chamber', 'shaft', 'dockfire', 'abyss', 'study',
  'u_gate', 'u_canal', 'u_lock', 'u_camp', 'u_sump', 'u_junction', 'u_station', 'u_archive', 'u_webs', 'u_nest', 'u_pipes', 'u_shrine', 'u_works',
  'u_vault', 'u_throne', 'u_climb', 'lantern', 'g_door', 'g_flats', 'g_inn', 'g_dunes', 'g_tracks', 'g_wall', 'g_canyon', 'g_camp', 'g_pass', 'g_shrine'];
/** Estado de quien ya terminó el prólogo, para probar solo el capítulo 1 con --desde=sala. */
const DONE = { abilities: ['dash', 'spark'], flags: ['prologue.done', 'garm.fell', 'garm.dead', 'alley.done', 'sink.gate', 'roofs.gate', 'market.hacked', 'P-07', 'P-08'] };
const STUCK_MS = 60_000;
const BOSS_ROOMS = ['dock', 'dockfire', 'u_sump', 'u_nest', 'u_vault', 'u_throne', 'u_archive', 'g_pass'];

mkdirSync('/tmp/shots', { recursive: true });
const g = await openGame();
const from = process.argv.find((arg) => arg.startsWith('--desde='))?.slice(8);
if (from && ORDER.indexOf(from) > ORDER.indexOf('u_nest')) DONE.abilities.push('dive');
if (from?.startsWith('g_')) {
  DONE.abilities.push('grip');
  DONE.flags.push('C1-06', 'miri.base');
}
if (from) await g.enter(from, from === 'u_gate' ? 'top' : 'right', { ...DONE, flags: [...DONE.flags, ...(process.argv.find((arg) => arg.startsWith('--hechos='))?.slice(9).split(',') ?? [])] });
else await g.enter('dump', 'start');
await g.page.evaluate(installBot, { immortal: !process.argv.includes('--mortal') });

const seen = [];
let since = Date.now();
let failure = '';
const begun = Date.now();
while (!failure) {
  await g.wait(400);
  const info = await g.info();
  if (info.flags.includes('C2-back')) break;
  if (seen.at(-1) !== info.room) {
    seen.push(info.room);
    since = Date.now();
    console.log(`${Math.round((Date.now() - begun) / 1000)} s · ${info.room} · daño acumulado ${await g.page.evaluate(() => window.bot.log.hurts)}`);
  }
  if (seen.length > ORDER.length + 12) failure = `Da vueltas entre salas: ${seen.slice(-4).join(', ')}`;
  if (Date.now() - since > (BOSS_ROOMS.includes(info.room) ? STUCK_MS * 3 : STUCK_MS)) failure = `Atascado: ${JSON.stringify(info)}`;
}
if (failure) await g.shot('atasco');
else await g.shot('credits');
console.log('Armas:', JSON.stringify(await g.page.evaluate(() => window.ferralia.state.data.xp)), 'misiones cumplidas:', await g.page.evaluate(() => window.ferralia.state.data.flags.filter((flag) => /^quest\.\w+$/.test(flag)).join(', ')));
const missing = ORDER.slice(from ? ORDER.indexOf(from) : 0).filter((room) => !seen.includes(room));
await g.browser.close();
if (failure) console.error(failure);
if (missing.length) console.error('Salas sin visitar:', missing.join(', '));
if (g.errors.length) console.error('Errores:', g.errors.slice(0, 5));
const ok = !failure && !missing.length && !g.errors.length;
console.log(ok ? 'Partida completa sin errores' : 'La prueba falló');
process.exit(ok ? 0 : 1);
