/**
 * Lo que el juego dice de sí mismo, y que tiene que ser verdad: los consejos salen junto a lo suyo, las puertas se alcanzan de pie,
 * el agua no sube por encima de sus orillas, lo que gira se distingue, una salida que pide un poder está cerrada con algo que se ve
 * y los Faros dejan elegir entre descansar y viajar sobre el mapa.
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` · ${typeof extra === 'string' ? extra : JSON.stringify(extra)}`}`);
  if (!ok) failures.push(name);
};
const ev = (run, arg) => g.page.evaluate(run, arg);
const put = (x, y) => ev(([x, y]) => window.ferralia.game.scene.getScene('game').player.body.reset(x * 16, y * 16), [x, y]);
const hint = () => ev(() => window.ferralia.game.scene.getScene('ui').hud.current);

// ------------------------------------------------ lo que dicen los datos

const data = await ev(() => {
  const inside = (list, x, y) => (list ?? []).some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
  const [doors, hints, banks] = [[], [], []];
  for (const def of window.ferralia.rooms.values()) {
    const height = def.height ?? 23;
    const solid = (x, y) => x < 0 || x >= def.width || (inside(def.solids, x, y) && !inside(def.carve, x, y));
    const floors = [...(def.solids ?? []), ...(def.platforms ?? [])];
    for (const { door, to, rect: [x, y, w, h] } of def.exits) if (door && !floors.some(([a, b, wide]) => b === y + h && a < x + w && a + wide > x)) doors.push(`${def.id} → ${to}`);
    // En una sala alta con varios pisos en la misma columna, el consejo tiene que decir en cuál vale.
    for (const { x, rows, text } of def.hints ?? []) {
      const levels = new Set(floors.filter(([a, b, wide]) => b > 2 && x >= a && x < a + wide).map(([, b]) => b));
      if (height > 30 && levels.size > 1 && !rows) hints.push(`${def.id}: ${text}`);
    }
    // Lo que queda bajo la superficie a los lados tiene que ser pared. Las crecidas del río tapan la sala entera.
    for (const { x, w, level, other = level, needs } of def.water ?? []) for (const top of [level, other]) {
      const row = Math.floor(top + 0.05);
      if (!needs && row < height - 4 && (!solid(x - 1, row) || !solid(x + w, row))) banks.push(`${def.id}: ${top}`);
    }
  }
  return { doors, hints, banks };
});
check('toda puerta se alcanza de pie', !data.doors.length, data.doors);
check('cada consejo dice en qué piso vale', !data.hints.length, data.hints);
// En la sentina la inundación sube a propósito por encima de la entrada.
check('el agua no pasa por encima de sus orillas', data.banks.every((name) => name.startsWith('bi_sump') || name.startsWith('r_')), data.banks);

// ------------------------------------------------------- salidas y cierres

const ABILITIES = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'ember'];
const LATER = ['prologue.done', 'garm.dead', 'alley.done', 'miri.base', 'ch1.done', 'C2-15', 'C2-16', 'crisol.fallen', 'C3-01', 'C3-beacons', 'C3-lock', 'C3-siren', 'C3-flood', 'C3-boats', 'C3-05', 'C3-celia-1'];
await g.enter('r_wreck', 'top', { flags: LATER, abilities: ABILITIES });
await g.wait(300);
await g.tap('Enter');
await g.wait(900);
check('del remolcador se sale por donde se entró', (await g.info()).room === 'r_boats', await g.info());

const gate = () => ev(() => {
  const { exitGates, room } = window.ferralia.game.scene.getScene('game');
  return { room: room.def.id, shut: exitGates.list.filter(({ shut }) => shut).length };
});
const crisol = ['prologue.done', 'garm.dead', 'alley.done', 'miri.base', 'ch1.done', 'C2-01', 'C2-dorm', 'C2-dorm-1'];
await g.enter('f_dorm', 'left', { flags: crisol, abilities: ABILITIES });
await g.wait(300);
const without = await gate();
await g.enter('f_dorm', 'left', { flags: crisol, abilities: [...ABILITIES, 'boots'] });
await g.skipTalk();
await put(78, 21);
await g.wait(1600);
const withBoots = await gate();
check('sin las botas, una compuerta cierra el paso, y con ellas se abre', without.shut > 0 && withBoots.shut < without.shut, { without, withBoots });

// ------------------------------------------------------------ los consejos

await g.enter('s_stairs', 'bottom', { flags: LATER, abilities: ABILITIES });
await g.wait(300);
await put(20, 46);
await g.wait(200);
const empty = await hint();
await ev(() => window.ferralia.game.registry.set('bucket', true));
await g.wait(200);
const laden = await hint();
await ev(() => window.ferralia.game.registry.set('bucket', false));
check('el consejo del balde es para quien lleva el balde', !empty && Boolean(laden), { empty, laden });

await g.enter('c_locks', 'left', { flags: LATER, abilities: [...ABILITIES, 'frost'] });
await g.wait(300);
await put(6, 18);
await g.wait(300);
const wheel = await ev(() => {
  const { things, water } = window.ferralia.game.scene.getScene('game');
  return { marks: [...things.beckon.icons.keys()].filter((item) => item.mark() === 'turn').length, prompt: things.prompt.visible, goal: water.basins[0].goal };
});
await g.tap('Enter');
await g.wait(200);
const turned = await ev(() => window.ferralia.game.scene.getScene('game').water.basins[0].goal);
check('las ruedas de agua llevan su marca y también se giran con el botón de usar', wheel.marks >= 4 && wheel.prompt && turned !== wheel.goal, { ...wheel, turned });

await g.enter('w_frost', 'left', { flags: LATER, abilities: [...ABILITIES, 'frost'] });
await g.wait(300);
const chip = () => ev(() => ({ chosen: window.ferralia.state.chip, shown: window.ferralia.game.scene.getScene('ui').hud.chip.frame.name }));
await put(10, 34);
await g.wait(200);
const far = await chip();
await put(27, 34);
await g.wait(200);
const near = await chip();
check('el ícono del chip adelanta cuál usará Eco', far.chosen === 'ember' && far.shown.includes('ember') && near.chosen === 'ember' && near.shown.includes('frost'), { far, near });

// ------------------------------------------------------- la crecida y la Draga

await g.enter('r_dredge', 'left', { flags: [...LATER.filter((flag) => flag !== 'C3-05'), 'C3-dredge'], abilities: ABILITIES, hp: 5 });
await g.skipTalk();
await g.wait(1500);
await g.skipTalk();
const flooded = await ev(async () => {
  const scene = window.ferralia.game.scene.getScene('game');
  const boss = scene.combat.enemies.find(({ title }) => title === 'boss.dredge');
  const { player, flood } = scene;
  const frames = (n) => new Promise((done) => { let left = n; const tick = () => (--left ? requestAnimationFrame(tick) : done()); requestAnimationFrame(tick); });
  boss.flood();
  // En la cubierta, y después al agua justo cuando la Draga ya se movió.
  player.body.reset(boss.x, boss.y - 47);
  for (let i = 0; i < 600 && !(flood.surface <= flood.high + 2); i++) await frames(1);
  const before = window.ferralia.state.data.hp;
  boss.x += boss.x > 320 ? -90 : 90;
  player.body.reset(boss.x > 320 ? 60 : 580, flood.high - 20);
  await frames(150);
  const stood = Math.abs(player.x - boss.x) < 80 && player.y <= boss.y - 40;
  const moved = Math.abs(boss.body.velocity.x);
  return { lost: before - window.ferralia.state.data.hp, stood, running: flood.running, moved };
});
check('quien cae al agua vuelve a la cubierta, y solo pierde una vida', flooded.lost === 1 && flooded.stood, flooded);

// ------------------------------------------------------------- los Faros

const CITIES = ['plaza', 'u_camp', 'lantern', 'g_inn', 'g_flats', 'g_gate', 's_square', 'r_lock'];
const travel = async () => {
  await g.enter('u_camp', 'beacon', { flags: LATER, abilities: ABILITIES, hp: 2 });
  await g.skipTalk();
  await ev((rooms) => void (window.ferralia.state.data.visited = rooms), CITIES);
  await g.wait(300);
  await g.tap('Enter');
  await g.wait(150);
};
await travel();
await g.tap('Enter');
await g.wait(300);
const rested = await g.info();
check('en el Faro se puede descansar', rested.hp === 5 && rested.room === 'u_camp', rested);
await travel();
await g.tap('ArrowDown');
await g.tap('Enter');
await g.wait(200);
const map = () => ev(() => {
  const { menu } = window.ferralia.game.scene.getScene('ui').menu ?? {};
  return menu && { pick: menu.pick?.room.id, page: menu.page, stops: menu.stops.map(({ room }) => room.id) };
});
const first = await map();
check('o viajar: el mapa ofrece los Faros conocidos y no el de ahora', first?.stops.length >= 4 && !first.stops.includes('u_camp'), first);
const seen = new Set();
for (let i = 0; i < first.stops.length; i++) {
  seen.add((await map()).pick);
  await g.tap('ArrowRight');
}
check('con la flecha se recorren todos', seen.size === first.stops.length && (await map()).pick === first.pick, [...seen]);
await g.tap('Enter');
await g.wait(1900);
check('y se llega al elegido', (await g.info()).room === first.pick, await g.info());

check('sin errores', !g.errors.length, g.errors);
await g.browser.close();
console.log(failures.length ? `Fallan ${failures.length}` : 'Las señales dicen la verdad.');
if (failures.length) process.exit(1);
