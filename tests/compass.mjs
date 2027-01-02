/** Brújula de misiones: destinos, caminos, rumbos y selección desde el cuaderno. Uso: node tests/compass.mjs */
import { mkdirSync } from 'node:fs';
import { openGame } from './browser.mjs';

mkdirSync('/tmp/shots', { recursive: true });
const g = await openGame();
let failed = 0;
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} ${name}`);
  if (!ok) failed++;
};

// ------------------------------------------------- destinos de cada paso
const places = await g.page.evaluate(() => {
  const { rooms, quests, route, state } = window.ferralia;
  const presence = [...new Set([...rooms.values()].flatMap(({ npcs = [] }) => npcs.map(({ requires }) => requires)).filter(Boolean))];
  /** Suelo a menos de tres filas bajo el punto, y nada sólido donde se para Rook. */
  const standing = ({ room, x, y }) => {
    const def = rooms.get(room);
    const inside = ([rx, ry, w, h], cx, cy) => cx >= rx && cx < rx + w && cy >= ry && cy < ry + h;
    const solid = (cx, cy) => def.solids.some((rect) => inside(rect, cx, cy)) && !(def.carve ?? []).some((rect) => inside(rect, cx, cy));
    const ledge = (cx, cy) => [...(def.platforms ?? []), ...(def.brittle ?? []), ...(def.echoes ?? [])].some(([px, py, w]) => cy === py && cx >= px && cx < px + w);
    const wet = [...(def.water ?? []), ...(def.molten ?? [])].some(({ x: wx, w }) => x >= wx && x < wx + w);
    if (solid(Math.floor(x), Math.ceil(y) - 1)) return false;
    return wet || [0, 1, 2, 3].some((down) => solid(Math.floor(x), Math.ceil(y) + down) || ledge(Math.floor(x), Math.ceil(y) + down));
  };
  const lost = [];
  const buried = [];
  for (const quest of quests) {
    for (const { done } of quest.steps) {
      state.newGame();
      let found = route.placesOf(done);
      for (const flag of presence) {
        if (found.length) break;
        state.data.flags = [flag];
        found = route.placesOf(done);
      }
      if (!found.length) {
        // Quien pide poderes o cargar algo.
        state.data.abilities = ['dash'];
        found = route.placesOf(done, { carrying: true });
      }
      // Entregar algo solo tiene lugar mientras Rook lo lleva encima: lo prueban ledger.mjs y hull.mjs.
      if (!found.length && !/^(C10-(tank|grain|air)-name|gift\.\d|C9-bottles-end)$/.test(done)) lost.push(`${quest.id}: ${done}`);
      if (!done.startsWith('kill.')) buried.push(...found.filter((place) => !standing(place)).map((place) => `${done} → ${place.room} ${place.x},${place.y}`));
    }
  }
  return { lost, buried };
});
check(`todo paso tiene un lugar ${places.lost}`, !places.lost.length);
check(`los lugares se pueden pisar ${places.buried.join(' | ')}`, !places.buried.length);

// ------------------------------------------- caminos con el mundo abierto
const roads = await g.page.evaluate(() => {
  const { rooms, quests, route, state } = window.ferralia;
  const facts = [...new Set([...rooms.values()].flatMap(({ exits }) => exits.flatMap(({ requires, needs }) => [requires, needs])).filter(Boolean))];
  // Quien se fue por un tiempo ya volvió.
  facts.push(...[...rooms.values()].flatMap(({ npcs = [] }) => npcs.flatMap(({ away = [] }) => away.map(([, back]) => back))));
  const cut = [];
  for (const quest of quests) {
    for (const step of quest.steps) {
      state.newGame();
      state.data.flags = [...facts.filter((fact) => !fact.startsWith('can.')), quest.start, ...quest.steps.slice(0, quest.steps.indexOf(step)).map(({ done }) => done)];
      state.data.abilities = ['mantle', 'charge', 'boots'];
      state.data.tracked = quest.id;
      if (!quest.steps.includes(step) || state.done(step.done) || quest.start.startsWith('kill')) continue;
      // Al muro de la represa y a la última corta ni a la salida de la cantera solo se llega por la historia.
      if (['h_wall', 'm_run', 'z_exit', 'ba_run'].includes(step.room)) continue;
      // El Saldo se recorre desde adentro, y un regalo pide llevarlo.
      if (/^(bi|en|st|bk|dk|fo)_/.test(step.room) || step.done.startsWith('gift.')) continue;
      if (!route.seek({ room: 'plaza', x: 14, y: 19 })) cut.push(`${quest.id}: ${step.done}`);
    }
  }
  return cut;
});
check(`desde Cogsend hay camino a todo ${roads.join(' | ')}`, !roads.length);

// ------------------------------------------------------------ rumbos
const compass = () => g.page.evaluate(() => {
  const { compass: tool, player } = window.ferralia.game.scene.getScene('game');
  return { on: tool.needle.visible, dx: Math.round(tool.needle.x - player.x), dy: Math.round(tool.needle.y - player.y + 24), pin: tool.pin.visible, guide: tool.guide };
});
const put = (x, y) => g.page.evaluate(([x, y]) => {
  const { player } = window.ferralia.game.scene.getScene('game');
  player.body.reset(x * 16, y * 16);
  player.setVelocity(0, 0);
}, [x, y]);
const turnOn = (on) => g.page.evaluate((on) => (window.ferralia.settings.compass = on), on);
const START = ['P-01', 'P-02'];

await g.enter('sink', 'left', { flags: START });
await g.skipTalk();
await g.wait(500);
check('apagada no muestra nada', !(await compass()).on);
await turnOn(true);
await g.wait(700);
let now = await compass();
check('apunta a la derecha', now.on && now.dx > 40 && Math.abs(now.dy) < 20);
await g.shot('compass-right');
await put(60, 19);
await g.wait(900);
now = await compass();
check('apunta a la izquierda', now.on && now.dx < -40);

// Objetivo encima: el paso está arriba del pozo de evacuación; debajo: la balsa del foso.
await g.enter('shaft', 'left', { flags: ['P-01', 'P-10-exit', 'garm.fell', 'chamber.gate', 'P-10-memory-3'], abilities: ['dash', 'spark'] });
await g.skipTalk();
await put(33, 42);
await g.wait(900);
now = await compass();
check('apunta hacia arriba', now.on && now.dy < -40 && Math.abs(now.dx) < 25);
await g.shot('compass-up');
await g.enter('g_mouth', 'top', { flags: ['C2-01', 'C2-inn', 'C2-wall', 'caravan.dead', 'mantle.got', 'C2-back', 'mirrors.done', 'C2-trench-1'], abilities: ['dash', 'spark', 'grip', 'mantle', 'dive', 'charge'] });
await g.skipTalk();
await put(6, 20);
await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').player.setGravityY(-9999));
await g.wait(60);
now = await compass();
check('apunta hacia abajo', now.guide?.y > 40);

// Un vecino que está justo al lado: la marca queda sobre él y la aguja se retira.
await g.enter('g_inn', 'beacon', { flags: ['C2-01', 'C2-inn', 'C2-bruno-1'], abilities: ['dash', 'spark', 'grip'] });
await g.page.evaluate(() => {
  const { state } = window.ferralia;
  state.data.pickups = ['cloth.1', 'cloth.2', 'cloth.3'];
  state.data.tracked = 'shade';
});
await g.skipTalk();
await put(34, 22);
await g.wait(900);
now = await compass();
check('al llegar queda solo la marca', !now.on && now.pin && now.guide?.via === 'goal');
await g.shot('compass-here');

// ---------------------------------------------- elegir en el cuaderno
await turnOn(false);
await g.page.evaluate(() => delete window.ferralia.state.data.tracked);
await g.tap('KeyI');
for (let i = 0; i < 4; i++) await g.tap('ArrowRight');
await g.tap('ArrowDown');
await g.shot('compass-notebook-0');
await g.tap('Enter');
await g.wait(120);
await g.shot('compass-notebook-1');
let chosen = await g.page.evaluate(() => ({ tracked: window.ferralia.state.data.tracked, on: window.ferralia.settings.compass }));
check('elegir una misión la sigue y enciende la brújula', chosen.on && chosen.tracked === 'shade');
await g.tap('ArrowRight');
await g.wait(120);
await g.shot('compass-map');
await g.tap('ArrowLeft');
await g.tap('ArrowDown');
await g.tap('Enter');
chosen = await g.page.evaluate(() => window.ferralia.state.data.tracked);
check('volver a elegirla la suelta', chosen === undefined);
await g.tap('Escape');
await g.wait(700);
now = await compass();
check('sin elección sigue la principal', now.guide?.room === 'g_wall');

// Con la red de Faros, propone viajar.
await g.enter('lantern', 'beacon', { flags: ['P-01', 'prologue.done', 'C1-06', 'miri.base', 'C2-01', 'C2-15', 'C3-01', 'C3-beacons', 'C3-lock', 'C3-quay', 'ines.dead', 'dredge.dead', 'crisol.fallen', 'C2-14', 'C2-16', 'C2-05', 'C2-06'], abilities: ['dash', 'spark'] });
await g.page.evaluate(() => (window.ferralia.state.data.visited = ['lantern', 's_square', 'g_inn', 'u_canal', 'u_lock']));
await g.skipTalk();
await g.wait(900);
now = await compass();
check('recomienda el Faro cuando queda lejos', now.guide?.travel === 's_square');
await g.shot('compass-beacon');

// Opciones: se activa y se desactiva.
await g.tap('Escape');
for (let i = 0; i < 3; i++) await g.tap('ArrowDown');
await g.tap('Enter');
for (let i = 0; i < 5; i++) await g.tap('ArrowDown');
await g.shot('compass-options');
const before = await g.page.evaluate(() => window.ferralia.settings.compass);
await g.tap('Enter');
const after = await g.page.evaluate(() => window.ferralia.settings.compass);
check('la opción la enciende y la apaga', before !== after);

// Partida nueva: pregunta por la brújula y respeta la respuesta.
const menu = () => g.page.evaluate(() => { const { menu: m } = window.ferralia.game.scene.getScene('title'); return m && { chosen: m.items[m.index].text(), items: m.items.map((item) => item.text()) }; });
const fresh = async (on) => {
  await turnOn(on);
  await g.page.evaluate(() => { const { game } = window.ferralia; for (const key of ['game', 'ui', 'title']) game.scene.stop(key); game.scene.start('title'); });
  await g.wait(900);
  for (let i = 0; i < 6 && (await menu()).chosen !== 'Nueva partida'; i++) await g.tap('ArrowDown');
  await g.tap('Enter');
  await g.wait(100);
  // Primero, la dificultad: se queda en Normal.
  await g.tap('Enter');
  await g.wait(100);
  return menu();
};
const begun = async () => {
  // Después de la brújula se pregunta por los consejos: se queda con lo elegido.
  await g.wait(100);
  await g.tap('Enter');
  await g.page.waitForFunction(() => window.ferralia.game.scene.isActive('game'), null, { timeout: 20_000 });
  return g.page.evaluate(() => ({ on: window.ferralia.settings.compass, saved: Object.values(localStorage).some((text) => text.includes('"compass":true')) }));
};
let asked = await fresh(false);
await g.shot('compass-ask');
check(`la partida nueva pregunta y parte en No ${asked.items}`, asked.items.join() === 'Sí,No,Volver' && asked.chosen === 'No');
await g.tap('ArrowDown');
await g.tap('Enter');
check('Volver regresa a la portada sin empezar', (await menu()).items.includes('Nueva partida'));
await fresh(false);
await g.tap('ArrowUp');
await g.tap('Enter');
let result = await begun();
check('con Sí empieza encendida y se guarda', result.on && result.saved);
asked = await fresh(true);
check('recuerda la última elección', asked.chosen === 'Sí');
await g.tap('ArrowDown');
await g.tap('Enter');
result = await begun();
check('con No empieza apagada y se guarda', !result.on && !result.saved);

check(`sin errores ${g.errors.slice(0, 3)}`, !g.errors.length);
await g.browser.close();
console.log(failed ? `${failed} fallas` : 'Brújula en orden');
process.exit(failed ? 1 : 0);
