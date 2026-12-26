/**
 * Lo propio del Archivo Hundido: nadar, la luz que aparta el agua, la boya, los tambores, las redes, el Cañón, las antenas
 * y los encargos del capítulo 11. Uso: node tests/sunken.mjs [poderes | encargos]
 */
import { openGame } from './browser.mjs';
import { sunken } from './sunken-kit.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` ${JSON.stringify(extra)}`}`);
  if (!ok) failures.push(name);
};
const run = (code, arg) => g.page.evaluate(`(${code})(window.ferralia.game.scene.getScene('game'), ${JSON.stringify(arg ?? null)}, window.ferralia)`);
await g.page.evaluate(() => {
  const scene = () => window.ferralia.game.scene.getScene('game');
  window.frame = () => new Promise((resolve) => scene().events.once('postupdate', resolve));
  window.frames = async (n, each) => {
    for (let i = 0; i < n; i++) {
      each?.(i);
      await window.frame();
    }
  };
  window.held = async (n, ...actions) => {
    const { input } = window.ferralia;
    await window.frames(n, () => actions.forEach((action) => input.touch(action, true)));
    actions.forEach((action) => input.touch(action, false));
  };
  window.dummy = (kind, x, floor) => {
    const foe = scene().spawn(kind, x, floor);
    foe.hp = foe.maxHp = 200;
    foe.think = foe.act = () => undefined;
    return foe;
  };
  window.barrels = () => scene().children.list.filter((item) => item.frame?.name.startsWith('prop/cask/'));
});

/** Entra a una sala del capítulo, sin enemigos, y se para donde haga falta. */
async function bench(room, x, y, { beyond = true, minus = [], plus = [], spawn = 'left', abilities = [], pickups = [] } = {}) {
  const state = sunken(room, beyond);
  await g.enter(room, spawn, { ...state, pickups, abilities: [...new Set([...state.abilities, 'suit', ...abilities])], flags: [...state.flags.filter((flag) => !minus.includes(flag)), ...plus], hp: 9 });
  await g.wait(700);
  await g.skipTalk();
  await run((s, [x, y]) => {
    [...s.combat.enemies].forEach((enemy) => (s.combat.retire(enemy), enemy.destroy()));
    s.player.body.reset(x * 16, y * 16);
    s.player.face(1);
  }, [x, y]);
  await g.wait(250);
}

const only = process.argv[2];
if (only !== 'encargos') {
  // ------------------------------------------------------- nadar y encender
  await bench('av_street', 40, 24, { minus: ['lit.street.1'], abilities: ['fins', 'drylight', 'spiral', 'cannon'] });
  const swim = await run(async (s) => {
    const { player } = s;
    const [x, y] = [player.x, player.y];
    await window.held(30, 'right', 'up');
    const up = { dx: Math.round(player.x - x), dy: Math.round(player.y - y), wet: player.swim.active };
    await window.frames(20);
    const from = player.x;
    player.face(-1);
    await window.held(10, 'left', 'dash');
    await window.frames(6);
    return { ...up, ram: Math.round(from - player.x) };
  });
  check('bajo el agua se mueve hacia cualquier lado', swim.wet && swim.dx > 30 && swim.dy < -30, swim);
  check('las aletas lo lanzan', swim.ram > 60, swim);
  await bench('av_street', 27, 24, { minus: ['lit.street.1'] });
  const lamp = await run(async (s, _, { state }) => {
    const { player, deep } = s;
    const wet = deep.wet(player.x, player.y - 20, true);
    player.face(1);
    await window.held(3, 'attack');
    await window.frames(70);
    return { wet, dry: !deep.wet(player.x, player.y - 20, true), lit: state.has('lit.street.1'), falls: player.grounded, swims: player.swim.active };
  });
  check('una farola encendida aparta el agua, y ahí hay suelo', lamp.wet && lamp.dry && lamp.lit && lamp.falls && !lamp.swims, lamp);

  // ------------------------------------------------------------- la boya
  await bench('av_bridge', 30, 11, { beyond: false });
  const boat = await run(async (s) => {
    const { player, deep } = s;
    await window.frames(60);
    const buoy = deep.globes[1];
    const from = buoy.x;
    for (let i = 0; i < 5; i++) {
      await window.held(3, 'attack');
      await window.frames(34);
    }
    return { moved: Math.round(buoy.x - from), aboard: Math.round(player.x - buoy.x), dry: !player.swim.active };
  });
  check('de pie en la boya, Rook rema contra la corriente', boat.moved > 160 && Math.abs(boat.aboard) < 24 && boat.dry, boat);

  // ---------------------------------------------------------- los tambores
  await bench('as_tags', 21, 11, { abilities: ['drylight'], minus: ['pad.lost'] });
  const cask = await run(async (s, _, { state }) => {
    const [barrel] = window.barrels();
    await window.frames(80);
    const floats = barrel.y;
    s.lamp.set(true);
    await window.frames(120, () => {
      const dy = barrel.y - (s.player.y - 40);
      window.ferralia.input.touch('down', dy > 20);
      window.ferralia.input.touch('up', dy < -20);
    });
    ['up', 'down'].forEach((key) => window.ferralia.input.touch(key, false));
    s.lamp.set(false);
    return { floats: Math.round(floats), now: Math.round(barrel.y), pad: state.has('pad.lost') };
  });
  check('un tambor flota, y sin agua cae sobre la placa', cask.floats < 80 && cask.pad, cask);
  await bench('av_shops', 27, 34, { minus: ['lit.shops', 'ground.shops'] });
  check('en las Galerías rompe la trampilla y abre el subterráneo', await run(async (s, _, { state }) => {
    const globe = s.deep.globes.find(({ def }) => def.id === 'lit.shops');
    await window.frames(40);
    globe.set(true);
    await window.frames(110);
    return state.has('ground.shops');
  }));

  // ---------------------------------------------------- redes y Salto espiral
  await bench('si_shaft', 28, 64, { minus: ['net.shaft.1'], abilities: ['spiral'] });
  const net = await run(async (s, _, { state }) => {
    await window.held(4, 'up', 'jump');
    window.ferralia.input.touch('jump', false);
    await window.frames(40);
    return { open: state.has('net.shaft.1'), y: Math.round(s.player.y / 16) };
  });
  check('el Salto espiral rompe la red de arriba', net.open && net.y < 62, net);

  // ------------------------------------------------------------- el Cañón
  await bench('u_climb', 18, 9, { plus: ['ch11.done'], abilities: ['cannon'], spawn: 'lantern' });
  const shot = await run(async (s, _, { state }) => {
    s.player.face(1);
    const before = state.loaded;
    await window.held(70, 'attack', 'shoot');
    await window.frames(30);
    const first = { before, open: state.has('vault.climb'), loaded: state.loaded, fired: state.has('maker.fired') };
    await window.held(70, 'attack', 'shoot');
    state.healFully();
    return { ...first, again: state.loaded };
  });
  check('el Cañón abre un mamparo Hacedor, gasta su única carga y un Faro se la devuelve', shot.before && shot.open && !shot.loaded && shot.fired && shot.again, shot);

  // ------------------------------------------- nadar en las aguas de arriba
  await bench('u_canal', 21, 19, { plus: ['ch11.done'], spawn: 'left' });
  const canal = await run(async (s) => {
    const [pool] = s.water?.basins ?? [];
    if (!pool) return { pool: false };
    s.player.body.reset((pool.def.x + pool.def.w / 2) * 16, pool.surface + 18);
    await window.frames(40);
    await window.held(50, 'down');
    return { pool: true, deep: Math.round(s.player.y - pool.surface), swims: s.player.swim.active };
  });
  check('con el traje se bucea en las aguas viejas', canal.pool && canal.swims && canal.deep > 30, canal);
}

if (only !== 'poderes') {
  // ------------------------------------------------------ las catorce noches
  const ANTENNAS = await g.page.evaluate(() => [...window.ferralia.rooms.values()].flatMap(({ id, antennas = [], spawns }) => antennas.map((item) => ({ ...item, room: id, spawn: Object.keys(spawns)[0] }))));
  check('hay doce antenas, de la noche dos a la trece', ANTENNAS.length === 12 && new Set(ANTENNAS.map(({ id }) => id)).size === 12, ANTENNAS.map(({ id }) => id));
  const seven = ANTENNAS.find(({ id }) => id === 'night.7');
  await bench(seven.room, seven.x, seven.y, { plus: ANTENNAS.map(({ id }) => id).filter((id) => id !== 'night.7') });
  await run((s) => window.held(3, 'interact'));
  await g.wait(1200);
  await g.skipTalk(90);
  check('la última antena cierra la carpeta', await run((s, _, { state }) => state.has('night.7') && state.has('nights.all') && state.has('C11-nights-all')));

  // --------------------------------------------------------------- la clase
  const tags = Array.from({ length: 30 }, (_, i) => `tag11.${i + 1}`);
  await bench('sc_class', 41, 19, { pickups: tags, plus: tags });
  await run(() => window.held(3, 'interact'));
  await g.wait(3500);
  await g.skipTalk(90);
  const desks = await run((s, _, { state }) => ({ done: state.has('C11-tags-end'), tags: s.children.list.filter((item) => item.frame?.name === 'item/classtag/0').length, free: !s.locked && !s.player.frozen }));
  check('con las treinta chapas se pasa lista', desks.done && desks.tags === 30 && desks.free, desks);

  // -------------------------------------------------------- una luz por cada uno
  await bench('av_lamps', 9, 20, { spawn: 'top' });
  await run(async (s) => {
    s.deep.globes.forEach((globe) => globe.set(true));
    await window.frames(10);
  });
  await g.wait(3500);
  await g.skipTalk(90);
  const street = await run(async (s, _, { state }) => {
    const flag = state.has('C11-lamps-2');
    s.player.body.reset(115 * 16, 26 * 16);
    await window.frames(30);
    return { flag, gear: state.data.pickups.includes('gear.eachlight') };
  });
  check('encender una calle vacía deja un engranaje', street.flag && street.gear, street);

  // ----------------------------------------------------- qué había arriba
  for (const [turns, flag] of [[0, 'mural.lamp'], [1, 'mural.sky'], [2, 'mural.door']]) {
    await bench('dump', 35, 19, { plus: ['ch11.done', 'C11-mural', 'P-01-mural'], spawn: 'start' });
    await run(() => window.held(3, 'interact'));
    await g.wait(600);
    for (let i = 0; i < 26; i++) {
      const asking = await g.page.evaluate(() => Boolean(window.ferralia.game.scene.getScene('ui').dialogue.choose));
      if (asking) for (let k = 0; k < turns; k++) await g.tap('ArrowDown', 40);
      const { talking, frozen } = await g.info();
      if (!talking && !frozen) break;
      await g.tap('Enter', 40);
      await g.wait(140);
    }
    await g.wait(3500);
    await g.skipTalk(40);
    const mural = await run((s, flag, { state }) => ({ flag: state.has(flag), drawn: s.children.list.filter((item) => item.frame?.name.startsWith('prop/topmural/')).map((item) => item.frame.name), done: state.has('C11-paint-1') }), flag);
    check(`el mural guarda lo que Rook decidió (${flag})`, mural.flag && mural.done && mural.drawn[0] === `prop/topmural/${turns}`, mural);
  }

  // ---------------------------------------------------------- idas y vueltas
  await bench('la_ruin', 60, 19, { spawn: 'start', beyond: false });
  await bench('lantern', 56, 19, { spawn: 'beacon', plus: ['ch11.done', 'C11-08'] });
  const home = await run((s) => ({ who: [...s.things.npcs.keys()].sort(), door: s.children.list.some((item) => item.frame?.name === 'prop/downdoor') }));
  check('en la Linterna quedan tres, y falta Miri', JSON.stringify(home.who) === JSON.stringify(['barnaby', 'ines', 'pip']) && home.door, home);
  check('después del capítulo, un túnel une el Archivo con la Encrucijada', await g.page.evaluate(() => {
    const { rooms } = window.ferralia;
    return rooms.get('av_metro').exits.some(({ to }) => to === 'u_junction') && rooms.get('u_junction').exits.some(({ to }) => to === 'av_metro');
  }));
}

if (g.errors.length) failures.push('errores de la página');
console.log(g.errors.slice(0, 4).join('\n'));
await g.browser.close();
console.log(failures.length ? `Fallas: ${failures.join(' · ')}` : 'El Archivo Hundido, en orden');
process.exit(failures.length ? 1 : 0);
