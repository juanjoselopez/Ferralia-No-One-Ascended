/**
 * Lo propio del Astillero: grúas, contenedores que se hamacan, torretas, marejada, Lastre, la Carrera límite, el Riel temblor,
 * las diez técnicas y los encargos del capítulo 9. Uso: node tests/hull.mjs [poderes | encargos]
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` ${JSON.stringify(extra)}`}`);
  if (!ok) failures.push(name);
};
const ALL = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'recall', 'counter', 'ember', 'boots', 'lance', 'rise', 'frost', 'sound', 'roll', 'mines', 'ricochet', 'hook', 'wind', 'disc', 'lamp', 'drill', 'cell', 'chime', 'seismic', 'hammer', 'seal', 'mirror'];
const FLAGS = ['prologue.done', 'P-01', 'garm.dead', 'garm.fell', 'alley.done', 'C1-06', 'miri.base', 'crisol.fallen', 'C2-07', 'C2-16', 'ch2.done', 'C3-14', 'ch3.done', 'C4-01', 'C4-nudo', 'C4-camp', 'C4-edge', 'C4-end', 'C4-pin', 'mill.fallen', 'ch4.done', 'C5-01', 'C5-03', 'C5-04', 'C5-05', 'C5-06', 'C5-10', 'pit.closed', 'C5-pin', 'ch5.done', 'C6-13', 'C6-pin', 'ch6.done',
  'C7-01', 'C7-02', 'C7-03', 'C7-04', 'C7-10', 'C7-11', 'C7-12', 'C7-13', 'C7-pin', 'ch7.done', 'C8-01', 'C8-02', 'C8-storm', 'C8-03', 'C8-04', 'C8-05', 'C8-fence', 'C8-pulse', 'C8-overload', 'C8-stray', 'C8-toll', 'ail.cramp'];
const LATE = ['C2-13', 'C2-14', 'C2-15', 'C2-16', 'C3-01', 'C3-beacons', 'C3-05', 'C3-11', 'C3-12', 'C3-13', 'C3-14', 'river.free', 'C4-end', 'C4-pin', 'C5-10', 'C5-11', 'C5-12', 'C5-pin', 'C6-12', 'C6-13', 'C6-pin', 'C6-bell-end', 'C8-06', 'switcher.dead', 'volta.dead', 'C8-lend', 'C8-08', 'C8-09', 'thunder.dead', 'C8-wake', 'C8-lobby', 'C8-10', 'kade.dead', 'C8-12', 'C8-13', 'C8-14', 'C8-pin', 'ch8.done', 'C9-01', 'C9-02', 'C9-03',
  'hulk.dead', 'C9-memory', 'C9-06', 'C9-ines', 'C9-ines-out', 'C9-08'];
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
  /** Enemigos quietos: lo que se mide es el golpe, no la pelea. */
  window.dummies = (kind, floor, ...columns) => columns.map((x) => {
    const foe = scene().spawn(kind, x, floor);
    foe.hp = foe.maxHp = 200;
    foe.think = foe.act = () => undefined;
    return foe;
  });
});

/** Sala vacía donde probar, con la experiencia que haga falta. */
async function bench(room, spawn, x, y, extra = [], { xp = 0, flags = [] } = {}) {
  await g.enter(room, spawn, { abilities: [...ALL, 'phase', 'storm', 'arc', ...extra], flags: [...FLAGS, ...LATE, ...flags], hp: 30 });
  await g.wait(700);
  await g.skipTalk();
  await run((s, [x, y, xp], { state }) => {
    for (const weapon of Object.keys(state.data.xp)) state.data.xp[weapon] = xp;
    [...s.combat.enemies].forEach((enemy) => (s.combat.retire(enemy), enemy.destroy()));
    s.miri?.destroy();
    delete s.miri;
    s.player.body.reset(x * 16, y * 16);
  }, [x, y, xp]);
  await g.wait(250);
}

const only = process.argv[2];
if (only !== 'encargos') {
  // --------------------------------------------------------- las grúas
  await bench('di_crane', 'left', 22, 30);
  const crane = await run(async (s, _, { state }) => {
    const piece = () => s.children.list.find((child) => child.body && child.frame?.name === 'prop/container/6x2');
    const gate = () => s.barriers.filter((item) => item.frame?.name === 'prop/gate').map((item) => item.body.enable);
    const lever = s.combat.hittables.find(({ rect }) => Math.abs(rect.x + 13 - 24 * 16) < 2);
    const seen = [piece().x, gate().join()];
    lever.onHit();
    await window.frames(20);
    seen.push(piece().x, piece().y < 28 * 16);
    await window.frames(420);
    return [...seen, piece().x, piece().y, gate().join(), state.data.dials['crane.a']];
  });
  check('la grúa avisa antes de arrancar', crane[2] === 192 && crane[3] === false, crane);
  check('la palanca lleva la carga a la placa y se abre la compuerta', crane[4] === 544 && crane[5] === 448 && crane[1] !== crane[6] && crane[7] === 1, crane);

  // --------------------------------------------- los contenedores
  await bench('di_yard', 'left', 10, 26);
  const swing = await run(async (s) => {
    const deck = s.rafts[0];
    const { player } = s;
    player.body.reset(deck.x, deck.y - 4);
    await window.frames(30);
    let far = 0;
    await window.frames(150, () => (far = Math.max(far, Math.abs(player.x - deck.x))));
    // Salta cuando el contenedor va a toda velocidad.
    await window.frames(400, () => undefined || (deck.body.velocity.x > 190 ? (window.now = true) : 0));
    for (let i = 0; i < 400 && deck.body.velocity.x < 190; i++) await window.frame();
    window.ferralia.input.touch('jump', true);
    await window.frames(4);
    const speed = player.body.velocity.x;
    window.ferralia.input.touch('jump', false);
    return { far: Math.round(far), speed: Math.round(speed) };
  });
  check('quien está quieto viaja con el contenedor', swing.far < 24, swing);
  check('el salto se lleva el envión', swing.speed > 160, swing);

  // -------------------------------------------------- las torretas
  await bench('va_wreck', 'left', 26, 46);
  const shell = await run(async (s, _, { state }) => {
    const base = s.combat.hittables.find(({ rect }) => Math.abs(rect.x + 17 - 33 * 16) < 2);
    base.onHit();
    await window.frames(330);
    return state.has('bulk.wreck');
  });
  check('una torreta dada vuelta rompe el mamparo', shell);

  // ------------------------------------------------- la marejada
  await bench('va_ribs', 'left', 48, 26);
  const surge = await run(async (s) => {
    const x = s.player.x;
    let [most, least] = [x, x];
    await window.frames(520, () => ([most, least] = [Math.max(most, s.player.x), Math.min(least, s.player.x)]));
    return { in: Math.round(most - x), out: Math.round(x - least) };
  });
  check('la marejada empuja', surge.in > 25 || surge.out > 25, surge);

  // ------------------------------------------------------- Lastre
  const lift = async (loaded) => {
    await bench('di_yard', 'left', 10, 26);
    return run(async (s, loaded) => {
      // Tres remaches, con el tiempo que pide cada uno.
      if (loaded) for (let i = 0; i < 3; i++) {
        s.ailments.add('ballast');
        await window.frames(24);
      }
      await window.frame();
      let top = s.player.y;
      await window.frames(40, () => {
        window.ferralia.input.touch('jump', true);
        top = Math.min(top, s.player.y);
      });
      window.ferralia.input.touch('jump', false);
      return Math.round(26 * 16 - top);
    }, loaded);
  };
  const [light, laden] = [await lift(false), await lift(true)];
  check('con Lastre se salta menos', laden < light * 0.75 && laden > 20, [light, laden]);

  // ----------------------------------------------- Carrera límite
  const dashes = async (extra, frames = 330) => {
    await bench('di_slip', 'left', 4, 20, extra);
    return run(async (s, frames) => {
      let [deep, best] = [0, 0];
      const { input } = window.ferralia;
      await window.frames(frames, () => {
        input.touch('right', true);
        input.touch('dash', true);
        deep = Math.max(deep, s.player.y);
        best = Math.max(best, s.player.x);
      });
      input.touch('right', false);
      input.touch('dash', false);
      return { deep: +(deep / 16).toFixed(1), best: +(best / 16).toFixed(1), broken: window.ferralia.state.has('bulk.slip2') };
    }, frames);
  };
  const [fast, slow] = [await dashes(['sprint']), await dashes([])];
  check('a toda carrera cruza tablas podridas y agua, y rompe el mamparo', fast.best > 82 && fast.deep < 21.2 && fast.broken, fast);
  check('sin la Carrera, las tablas ceden', slow.best < 47 && slow.deep > 21.5 && !slow.broken, slow);
  await bench('di_tarp', 'beacon', 34, 24, ['sprint']);
  const ram = await run(async (s) => {
    const [foe] = window.dummies('collector', 24, 54);
    await window.held(150, 'right', 'dash');
    return Math.round(200 - foe.hp);
  });
  check('la embestida hiere', ram >= 4, ram);

  // --------------------------------------------------- Riel temblor
  const rail = async (xp = 0) => {
    await bench('di_tarp', 'beacon', 40, 24, ['rail'], { xp });
    return run(async (s, _, { state, input }) => {
      state.data.ranged = 'rail';
      const foes = window.dummies('collector', 24, 46, 54, 62);
      // Con «Dos tiros» hay que darle tiempo de juntar los dos.
      await window.frames(100);
      s.player.face(1);
      input.touch('shoot', true);
      await window.frames(4);
      input.touch('shoot', false);
      const first = foes.map((foe) => Math.round(200 - foe.hp));
      const stunned = foes.filter((foe) => foe.stunned > 700).length;
      await window.frames(28);
      input.touch('shoot', true);
      await window.frames(3);
      input.touch('shoot', false);
      const second = foes.map((foe) => Math.round(200 - foe.hp));
      await window.frames(60);
      input.touch('shoot', true);
      await window.frames(3);
      input.touch('shoot', false);
      return { first, second, third: foes.map((foe) => Math.round(200 - foe.hp)), stunned };
    });
  };
  const [raw, skilled] = [await rail(0), await rail(2000)];
  check('el Riel atraviesa a todos', raw.first.every((hurt) => hurt >= 10), raw);
  check('y tarda en recargar', raw.second.join() === raw.first.join(), raw);
  check('Temblor aturde a quien pisa debajo', skilled.stunned === 3 && raw.stunned === 0, [raw, skilled]);
  check('Ida y vuelta, y Dos tiros', skilled.second[0] >= skilled.first[0] + 14, skilled);
  check('Carga rápida: el tercero ya está listo', skilled.third[0] > skilled.second[0], skilled);
  const kick = async (extra, gun, xp = 0) => {
    await bench('di_yard', 'left', 14, 26, extra, { xp });
    return run(async (s, gun, { state, input }) => {
      state.data.ranged = gun;
      s.player.face(1);
      if (gun === 'gauntlet') await window.held(75, 'shoot');
      s.player.body.reset(14 * 16, 18 * 16);
      if (gun === 'gauntlet') return window.frames(2).then(() => Math.round(s.player.body.velocity.x));
      input.touch('shoot', true);
      await window.frames(3);
      input.touch('shoot', false);
      return Math.round(s.player.body.velocity.x);
    }, gun);
  };
  const [push, more] = [await kick(['rail'], 'rail'), await kick(['rail'], 'rail', 2000)];
  check('en el aire, el retroceso empuja hacia atrás', push < -200 && more < push - 40, [push, more]);

  // ------------------------------------------------------ técnicas
  await bench('di_tarp', 'beacon', 40, 24, [], { xp: 5000 });
  const dive = async (xp) => {
    await bench('di_yard', 'left', 14, 26, [], { xp });
    return run(async (s, _, { state, input }) => {
      state.data.melee = 'maul';
      s.player.body.reset(14 * 16, 12 * 16);
      await window.frame();
      let speed = 0;
      await window.frames(18, (i) => {
        input.touch('down', true);
        input.touch('attack', i > 1 && i < 8);
        speed = Math.max(speed, s.player.body.velocity.y);
      });
      ['down', 'attack'].forEach((action) => input.touch(action, false));
      return Math.round(speed);
    });
  };
  const [plain, anchored] = [await dive(0), await dive(5000)];
  check('Ancla: la picada del Martillo cae más rápido', anchored > plain * 1.4, [plain, anchored]);
}

if (only === 'poderes') {
  await g.browser.close();
  console.log(failures.length ? `Fallan ${failures.length}` : 'Los poderes del Astillero, en orden');
  process.exit(failures.length || g.errors.length ? 1 : 0);
}

// ------------------------------------------------------------- encargos
let progress = { flags: [...FLAGS, ...LATE], pickups: [], kills: {}, xp: { wrench: 0, gauntlet: 0, lance: 0, saw: 0, maul: 0, rail: 0 } };
async function visit(room, spawn) {
  await g.enter(room, spawn, { abilities: ALL, flags: progress.flags, hp: 9 });
  await g.page.evaluate(({ pickups, kills, xp }) => Object.assign(window.ferralia.state.data, { pickups, kills, xp }), progress);
  await g.wait(900);
  await g.skipTalk();
}
async function keep() {
  await g.wait(500);
  await g.skipTalk();
  progress = await g.page.evaluate(() => {
    const { flags, pickups, kills, xp } = window.ferralia.state.data;
    return { flags, pickups, kills, xp };
  });
}
/** Se acerca a una columna y usa lo que haya ahí. */
async function use(room, spawn, column) {
  await visit(room, spawn);
  await run((s, column) => void [...s.things.list].sort((a, b) => Math.abs(a.x - column * 16) - Math.abs(b.x - column * 16)).find((item) => item.ready?.() ?? true).run(), column);
  await g.wait(150);
  await g.skipTalk();
  await keep();
}
const quest = (id) => check(`encargo ${id}`, progress.flags.includes(`quest.${id}`), progress.flags.filter((flag) => /^(C9|gift|cannon|flag)/.test(flag)).slice(-8));
const gain = (...items) => progress.pickups.push(...items);

await use('gr_stand', 'beacon', 33.4);
gain('drawing.1', 'drawing.2', 'drawing.3', 'drawing.4', 'drawing.5', 'drawing.6', 'drawing.7', 'drawing.8');
await use('gr_stand', 'beacon', 33.4);
quest('onflag');
check('los niños eligieron una bandera', progress.flags.some((flag) => /^flag\./.test(flag)), progress.flags.slice(-6));
await use('gr_loft', 'door', 17);
progress.kills.captain = 8;
await use('gr_loft', 'door', 17);
quest('captains');
await use('gr_pool', 'door', 15);
await visit('gr_pool', 'door');
await run((s) => void s.player.body.reset(34 * 16, 20 * 16));
await g.wait(6500);
await g.skipTalk();
await keep();
check('flotar quieto cuatro segundos cuenta', progress.flags.includes('C9-float'), progress.flags.slice(-4));
await use('gr_pool', 'door', 15);
quest('tester');
for (let i = 0; i < 14 && !progress.flags.includes('C9-barnaby-1'); i++) await use('lantern', 'beacon', 38);
gain('stroke.1', 'stroke.2', 'stroke.3');
for (let i = 0; i < 6 && !progress.flags.includes('C9-barnaby-3'); i++) await use('lantern', 'beacon', 38);
quest('loose');
gain('bottle.1', 'bottle.2', 'bottle.3', 'bottle.4', 'bottle.6');
await visit('cu_4', 'door');
await run((s) => void s.player.body.reset(52 * 16, 22 * 16));
await g.wait(900);
await g.skipTalk();
await keep();
quest('bottles');

progress.flags.push('remache.dead', 'C9-remache-end', 'C9-ask', 'C9-part-2', 'C9-rec-1', 'C9-rec-2', 'C9-rec-3', 'C9-rec-4', 'buyers.dead', 'C9-buyers-end', 'C9-ramp', 'harrow.1', 'harrow.2', 'harrow.dead', 'C9-15', 'C9-16', 'C9-17', 'C9-18', 'C9-19', 'C9-pin', 'ch9.done');
for (let i = 0; i < 5; i++) await use('gr_stand', 'beacon', 46);
check('Brakk pregunta por los cuatro cañones', progress.flags.includes('C9-cannon-5') && progress.flags.filter((flag) => /^cannon\.(bell|pot|rod|stove|pump|flue|swing|rail)$/.test(flag)).length === 4, progress.flags.slice(-10));
const PLACES = { 'cannon.bell': ['y_bell', 'door', 23], 'cannon.pot': ['s_square', 'beacon', 67], 'cannon.rod': ['mi_square', 'beacon', 41.6], 'cannon.stove': ['mi_ward', 'door', 46.4], 'cannon.pump': ['g_inn', 'beacon', 59.4], 'cannon.flue': ['n_square', 'beacon', 37.6], 'cannon.swing': ['plaza', 'beacon', 72], 'cannon.rail': ['e_pier', 'beacon', 69.6] };
for (const [flag, place] of Object.entries(PLACES)) if (progress.flags.includes(flag)) await use(...place);
check('los cuatro están donde se decidió', progress.flags.includes('cannon.all'), progress.flags.filter((flag) => flag.startsWith('gift')));
await use('gr_stand', 'beacon', 46);
quest('cannons');
await visit('lantern', 'beacon');
await keep();
quest('onepiece');
quest('eight');

if (g.errors.length) console.error(g.errors.slice(0, 5));
await g.browser.close();
console.log(failures.length ? `Fallan ${failures.length}` : 'El Astillero en orden');
process.exit(failures.length || g.errors.length ? 1 : 0);
