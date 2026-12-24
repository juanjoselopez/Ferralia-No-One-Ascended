/** Recorre las misiones secundarias hablando con quien corresponde y comprueba que se completan en orden. */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const START = ['prologue.done', 'garm.fell', 'garm.dead', 'alley.done', 'C1-01', 'C1-02', 'C1-lock', 'C1-camp', 'C1-camp-rest', 'C1-plaza', 'P-03-olmo', 'P-03-speech', 'C1-03', 'C1-shrine',
  'C1-06', 'miri.base', 'shortcut.well', 'P-10-exit', 'P-10-memory-1', 'P-10-memory-2', 'P-10-memory-3', 'C1-memory-1', 'C1-memory-2'];
let progress = { flags: START, pickups: [], kills: {}, xp: { wrench: 0, gauntlet: 0 } };

/** Entra a una sala con lo avanzado hasta ahora. */
async function visit(room, spawn) {
  await g.enter(room, spawn, { abilities: ['dash', 'spark', 'dive', 'grip'], flags: progress.flags });
  await g.page.evaluate(({ pickups, kills, xp }) => Object.assign(window.ferralia.state.data, { pickups, kills, xp }), progress);
  await g.wait(900);
}

async function keep() {
  await g.wait(600);
  await g.skipTalk();
  progress = await g.page.evaluate(() => {
    const { flags, pickups, kills, xp } = window.ferralia.state.data;
    return { flags, pickups, kills, xp };
  });
}

/** Habla con quien esté más cerca de una columna y devuelve las conversaciones registradas. */
async function speak(room, spawn, column) {
  await visit(room, spawn);
  await g.page.evaluate((x) => {
    const { list } = window.ferralia.game.scene.getScene('game').things;
    const near = [...list].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    void near.run();
  }, column * 16);
  await g.wait(150);
  await g.skipTalk();
  await keep();
}

const gain = (...items) => progress.pickups.push(...items);
const check = (id) => {
  const ok = progress.flags.includes(`quest.${id}`);
  console.log(`${ok ? 'bien ' : 'FALLA'} · misión ${id}`);
  if (!ok) failures.push(id);
};

const TULA = ['u_camp', 'left', 47.5];
const MOSS = ['u_camp', 'left', 27];
const LIA = ['plaza', 'beacon', 68];
const OLMO = ['plaza', 'beacon', 62];

await speak(...TULA);
gain('item.clock');
await speak(...TULA);
check('clock');
await speak(...MOSS);
progress.kills.blob = 8;
await speak(...MOSS);
check('plague');
await speak(...LIA);
gain('item.filter');
await speak(...TULA);
await speak(...LIA);
check('glass');
await speak(...OLMO);
await speak('u_shrine', 'left', 25.6);
await speak(...OLMO);
check('doubt');
gain('letter.1', 'letter.2', 'letter.3');
await speak('lantern', 'beacon', 21);
check('mail');
await speak('u_shrine', 'left', 33);
check('voices');
progress.flags.push('C2-01', 'C2-inn', 'C2-wall', 'C2-memory-1', 'caravan.dead', 'mantle.got', 'C2-back');
const BRUNO = ['g_inn', 'beacon', 31];
const DUNIA = ['g_inn', 'beacon', 46];
await speak(...BRUNO);
gain('cloth.1', 'cloth.2', 'cloth.3');
await speak(...BRUNO);
check('shade');
await speak(...DUNIA);
progress.kills.scorpion = 10;
await speak(...DUNIA);
check('tails');
gain('badge.1');
await speak(...DUNIA);
await speak('lantern', 'beacon', 47.5);
for (const talk of ['C2-dunia-3', 'C2-miri-wall']) if (!progress.flags.includes(talk)) failures.push(talk);
progress.flags.push('C2-north-go', 'mirrors.done', 'C2-recall-2', 'order.dead');
gain('badge.2', 'badge.3');
await speak(...DUNIA);
check('badges');
progress.flags.push('C2-recall-wall');
await speak('g_inn', 'beacon', 63.5);
check('cover');
await speak(...TULA);
gain('item.mirror');
await speak(...TULA);
check('mirror');
await speak('lantern', 'beacon', 21);
await speak('g_inn', 'beacon', 78);
await speak('plaza', 'beacon', 39.5);
await speak('lantern', 'beacon', 21);
check('bread');
progress.flags.push('crisol.gate', 'C2-07', 'C2-dorm');
const NADIA = ['f_dorm', 'beacon', 19.5];
await speak(...NADIA);
gain('plate.1', 'plate.2', 'plate.3');
await speak(...NADIA);
check('shift');
progress.flags.push('C2-archive', 'colada.dead', 'brakk.dead', 'ossia.dead', 'C2-13', 'saved.1', 'saved.2', 'saved.3', 'saved.all', 'crisol.fallen', 'C2-14', 'C2-15');
gain('report.1', 'report.2', 'report.3');
await speak('lantern', 'beacon', 47.5);
check('numbers');
check('nobody');
check('furnace');
console.log('experiencia final:', JSON.stringify(progress.xp));

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
