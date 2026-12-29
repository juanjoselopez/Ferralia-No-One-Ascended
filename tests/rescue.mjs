/** Nadie puede quedar sin salida: Faro y punto de control por separado, partidas que se saltaron un poder y fosos de púas. Uso: node tests/rescue.mjs */
import { mkdirSync } from 'node:fs';
import { openGame } from './browser.mjs';

mkdirSync('/tmp/shots', { recursive: true });
const g = await openGame();
let failed = 0;
const check = (name, ok, detail = '') => { console.log(`${ok ? 'bien ' : 'FALLA'} · ${name} ${ok ? '' : detail}`); if (!ok) failed++; };

const roads = await g.page.evaluate(() => {
  const { rooms, state, rescue: { PASSES, TAUGHT, walk } } = window.ferralia;
  state.newGame();
  // Con las puertas de la historia abiertas, salvo el poder que falta.
  state.data.flags = [...new Set([...rooms.values()].flatMap(({ exits }) => exits.map(({ requires }) => requires)).filter(Boolean))];
  const all = Object.keys(TAUGHT);
  return PASSES.flatMap(({ room, asks, back }) => asks.map((ability) => {
    state.data.abilities = ['mantle', 'lamp', 'boots', 'recall', ...all].filter((other) => other !== ability);
    return { room, ability, ok: Boolean(rooms.get(back)?.beacon) && walk(back, TAUGHT[ability]) !== undefined };
  })).filter(({ ok }) => !ok).map(({ room, ability }) => `${room}: ${ability}`);
});
check('desde cada Faro de rescate se llega a pie al poder que falta', !roads.length, roads.join(', '));

const FLAGS = ['prologue.done', 'garm.fell', 'garm.dead', 'alley.done', 'C1-06', 'miri.base', 'C2-01', 'C2-02', 'C2-inn', 'C2-wall', 'caravan.dead', 'mantle.got', 'C2-back', 'C2-north-go', 'mirrors.done', 'C2-04', 'breaker.2', 'breaker.3'];
const POWERS = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge'];
const save = (room, spawn, abilities, extra = {}) => ({ version: 1, checkpoint: { room, spawn }, hp: 5, maxHp: 5, abilities, flags: FLAGS, visited: ['u_camp', 'lantern', 'g_flats', 'g_inn', 'g_cellar', 'g_sunken', 'g_well'], pickups: [], xp: { wrench: 100, gauntlet: 100 }, kills: {}, bond: 40, log: { rooms: {}, shots: 0, swings: 0 }, ...extra });
async function resume(data) {
  await g.page.evaluate((data) => localStorage.setItem('ferralia.save', JSON.stringify(data)), data);
  await g.page.reload();
  await g.page.waitForFunction(() => window.ferralia?.game.scene.isActive('title'), null, { timeout: 20_000 });
  await g.wait(500);
  await g.tap('Enter');
  await g.page.waitForFunction(() => window.ferralia.game.scene.getScene('game')?.player?.active && window.ferralia.game.scene.isActive('game'), null, { timeout: 20_000 });
  await g.wait(1500);
}
const inRoom = (id) => g.page.waitForFunction((id) => { const s = window.ferralia.game.scene; return s.isActive('game') && s.getScene('game').room?.def.id === id; }, id, { timeout: 8000 }).then(() => true, () => false);
const items = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('ui').menu?.menu.items.map((item) => item.text()) ?? []);
async function choose(label) {
  await g.tap('Escape');
  await g.wait(200);
  const at = (await items()).indexOf(label);
  if (at < 0) return false;
  for (let i = 0; i < at; i++) await g.tap('ArrowDown');
  await g.shot('rescue-menu');
  await g.tap('Enter');
  return true;
}
const BEACON = 'Volver al último Faro';
const CHECKPOINT = 'Volver al último punto de control';

// La partida del amigo del autor: con el Rompecaravanas abierto y sin el Recuerdo.
await resume(save('g_well', 'left', POWERS));
const banner = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('ui').hud.warning?.text ?? '');
const fighting = async () => { for (let i = 0; i < 60; i++) { await g.skipTalk(); if (await g.page.evaluate(() => Boolean(window.ferralia.game.scene.getScene('ui').hud.boss))) return true; await g.wait(300); } return false; };
const flags = () => g.page.evaluate(() => window.ferralia.state.data.flags);
check('quien guardó en el jefe sin el Recuerdo sigue en el jefe', (await g.info()).room === 'g_well' && await fighting(), (await g.info()).room);
check('y lee qué le falta y dónde buscarlo', /No podrás derrotar.*Recuerdo.*\n.*Faro/s.test(await banner()), await banner());
await g.wait(400);
await g.shot('boss-hopeless');
await g.page.evaluate(() => { window.ferralia.state.data.hp = window.ferralia.state.data.maxHp = 90; });
await g.wait(12_000);
check('el aviso sigue ahí a mitad de la pelea', Boolean(await banner()));
await choose('Volver al último Faro');
check('el Faro lleva a donde se puede buscar', await inRoom('g_inn'));
await g.wait(1800);
await g.shot('rescue-inn');
check('y el aviso de la pelea se va', !(await banner()));
await g.page.evaluate(() => { const { state, game } = window.ferralia; state.learn('recall'); game.scene.getScene('game').travel({ room: 'g_well', spawn: 'left', by: 'right' }); });
await inRoom('g_well');
check('al volver con el Recuerdo la pelea empieza de cero', !(await flags()).some((flag) => ['breaker.2', 'breaker.3', 'g_well.lacking'].includes(flag)), String(await flags()));
await g.page.waitForFunction(() => window.ferralia.state.has('C2-04'), null, { timeout: 8000 });
await g.wait(600);
check('con su escena', await g.page.evaluate(() => window.ferralia.game.scene.getScene('ui').dialogue.open));
check('se pelea sin aviso, en la primera fase', await fighting() && !(await banner()) && await g.page.evaluate(() => [...window.ferralia.game.scene.getScene('game').combat.enemies].some((enemy) => enemy.phase_ === 1)));

// Un jefe que solo cuesta más.
for (const [abilities, told] of [[[...POWERS, 'hook'], true], [[...POWERS, 'hook', 'wind'], false]]) {
  await g.enter('k_roof', 'left', { flags: [...FLAGS, 'C4-ines'], abilities });
  await fighting();
  check(told ? 'sin el Viento, Inés avisa que costará más' : 'con el Viento no dice nada', /Viento.*\n.*estrategia/s.test(await banner()) === told, await banner());
  if (told) { await g.wait(400); await g.shot('boss-harder'); }
}
await resume(save('g_sunken', 'beacon', POWERS));
check('también quien descansó al otro lado del foso', (await g.info()).room === 'g_inn');

// Sin cerrar el juego, dentro de la pelea.
await g.enter('g_well', 'left', { flags: FLAGS, abilities: POWERS });
await g.page.evaluate(() => (window.ferralia.state.data.visited = ['g_inn', 'g_sunken', 'g_well']));
await g.wait(1500);
check('en plena pelea el menú ofrece las dos vueltas', await choose(BEACON));
check('y el Faro lleva al Parador, a buscar el Recuerdo', await inRoom('g_inn'));
check('el punto de control queda en ese Faro', await g.page.evaluate(() => window.ferralia.state.data.checkpoint.room === 'g_inn'));

// Con todo lo necesario, cada opción va a lo suyo.
const READY = [...POWERS, 'recall'];
await resume(save('g_well', 'left', READY, { beacon: { room: 'g_sunken', spawn: 'beacon' } }));
check('con el Recuerdo se continúa en el jefe', (await g.info()).room === 'g_well');
await choose(CHECKPOINT);
await g.wait(1500);
check('el punto de control sigue siendo el jefe', (await g.info()).room === 'g_well');
await choose(BEACON);
check('y el Faro es el último donde se descansó', await inRoom('g_sunken'));

// Una sala que no es de jefe sí cierra el paso sin el poder. Desde el último jefe hasta la casa se necesita el Viento.
await g.enter('k_roof', 'right', { flags: [...FLAGS, 'ines2.dead'], abilities: POWERS });
await g.wait(400);
await g.down('ArrowRight');
await g.wait(1500);
await g.shot('rescue-barred');
await g.up('ArrowRight');
check('sin el Viento no se entra a la casa', (await g.info()).room === 'k_roof');
await g.enter('k_roof', 'right', { flags: [...FLAGS, 'ines2.dead'], abilities: [...READY, 'wind'] });
await g.wait(400);
await g.down('ArrowRight');
check('con el Viento sí', await inRoom('v_hall'));
await g.up('ArrowRight');

// El truco: Impulso, picada en las púas, y otra vez.
await g.enter('g_sunken', 'left', { flags: FLAGS, abilities: POWERS });
await g.skipTalk();
await g.page.evaluate(() => { const { player } = window.ferralia.game.scene.getScene('game'); player.body.reset(16 * 16, 24 * 16); window.far = 0; window.ferralia.state.data.hp = window.ferralia.state.data.maxHp = 60; window.watch = setInterval(() => { const p = window.ferralia.game.scene.getScene('game').player; window.far = Math.max(window.far, p.x / 16); }, 16); });
await g.down('ArrowRight');
for (let i = 0; i < 14; i++) {
  await g.tap('KeyZ', 200);
  await g.tap('ShiftLeft', 40);
  await g.wait(160);
  await g.down('ArrowDown');
  await g.tap('KeyX', 40);
  await g.up('ArrowDown');
  await g.wait(260);
}
await g.up('ArrowRight');
const trick = await g.page.evaluate(() => { clearInterval(window.watch); return { far: window.far, hp: window.ferralia.state.data.hp }; });
check(`rebotar en las púas ya no cruza el foso (llegó a la columna ${trick.far.toFixed(1)} de 42)`, trick.far > 20 && trick.far < 41 && trick.hp < 60, JSON.stringify(trick));

// Una huida no tiene vuelta atrás.
const offers = await g.page.evaluate(() => {
  const { rooms, state, rescue: { lastBeacon } } = window.ferralia;
  state.newGame();
  state.data.visited = [...rooms.keys()];
  const out = {};
  for (const id of ['m_run', 'f_escape', 'ba_run', 'z_exit', 'bi_cell', 'mr_room', 'fo_sink', 'al_sea']) {
    state.data.beacon = { room: 'plaza', spawn: 'beacon' };
    out[id] = lastBeacon(id)?.room;
  }
  return out;
});
check('en las huidas no se ofrece el Faro', Object.values(offers).every((room) => !room), JSON.stringify(offers));

check(`sin errores ${g.errors.slice(0, 3)}`, !g.errors.length);
await g.browser.close();
process.exit(failed ? 1 : 0);
