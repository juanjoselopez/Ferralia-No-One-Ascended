/**
 * Lo propio de la Central: el pulso, las llaves de reparto, los tres poderes nuevos, las cinco técnicas y los seis encargos del capítulo 8.
 * Uso: node tests/volt.mjs [poderes | encargos]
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
const LATE = ['switcher.dead', 'volta.dead', 'C8-lend', 'C8-08', 'C8-09', 'thunder.dead', 'C8-wake', 'C8-lobby'];
const run = (code, arg) => g.page.evaluate(`(${code})(window.ferralia.game.scene.getScene('game'), ${JSON.stringify(arg ?? null)}, window.ferralia)`);

/** Sala vacía donde probar, con la experiencia que haga falta. */
async function bench(room, spawn, x, y, extra = [], { xp = 0, flags = LATE } = {}) {
  await g.enter(room, spawn, { abilities: [...ALL, ...extra], flags: [...FLAGS, ...flags], hp: 30 });
  await g.wait(700);
  await g.skipTalk();
  await run((s, [x, y, xp], { state }) => {
    for (const weapon of Object.keys(state.data.xp)) state.data.xp[weapon] = xp;
    [...s.combat.enemies].forEach((enemy) => (s.combat.retire(enemy), enemy.destroy()));
    s.miri?.destroy();
    delete s.miri;
    s.player.body.reset(x * 16, y * 16);
  }, [x, y, xp]);
  await g.wait(200);
}
const YARD = ['mi_yard', 'left', 60, 24];

const only = process.argv[2];
if (only !== 'encargos') {
  // ------------------------------------------------------------- el pulso
  await bench('su_hall', 'left', 6, 28);
  const beat = await run(async (s) => {
    const step = s.children.list.find((child) => child.frame?.name?.startsWith('prop/pulsestep') && child.body);
    const seen = { lit: new Set(), dark: new Set() };
    for (let i = 0; i < 260; i++) {
      await new Promise((resolve) => s.events.once('postupdate', resolve));
      seen[s.pulse.on ? 'lit' : 'dark'].add(step.body.enable);
    }
    return [[...seen.lit], [...seen.dark]];
  });
  check('el peldaño sostiene con corriente y se va sin ella', beat[0].includes(true) && beat[1].includes(false) && beat[0].length + beat[1].length <= 3, beat);

  // --------------------------------------------------------- las llaves
  await bench('su_fuses', 'left', 26, 26);
  const flips = await run(async (s) => {
    const lever = () => s.children.list.find((child) => child.frame?.name?.startsWith('prop/breaker')).frame.name;
    const rect = { x: 21 * 16, y: 24 * 16, w: 32, h: 32 };
    const strike = () => s.combat.hittables.filter((it) => it.rect.x < rect.x + rect.w && it.rect.x + it.rect.w > rect.x && it.rect.y < rect.y + rect.h && it.rect.y + it.rect.h > rect.y).forEach((it) => it.onHit(false, 'wrench'));
    const seen = [lever()];
    strike();
    strike();
    seen.push(lever());
    await new Promise((resolve) => setTimeout(resolve, 900));
    strike();
    seen.push(lever());
    return seen.map((name) => name.at(-1)).join('');
  });
  check('una serie de golpes mueve la llave una sola vez', flips === '010', flips);

  // ------------------------------------------------------------- la fase
  const crosses = async (extra) => {
    await bench('mi_yard', 'left', 45.4, 12, extra);
    return run(async (s, _, { input }) => {
      s.player.face(1);
      for (let i = 0; i < 150; i++) {
        input.touch('right', true);
        input.touch('dash', i % 40 < 6);
        await new Promise((resolve) => s.events.once('postupdate', resolve));
      }
      input.touch('right', false);
      input.touch('dash', false);
      return s.player.x > 48.5 * 16;
    });
  };
  check('la reja se cruza en fase', await crosses(['phase']));
  check('sin la fase, no', !(await crosses([])));

  /** Varios enemigos en fila: a cuántos alcanza algo. */
  const row = async (extra, act, options, ms = 900) => {
    await bench(...YARD, extra, options);
    return run(async (s, [act, ms]) => {
      let chains = 0;
      const { volts } = s;
      const chain = volts.chain.bind(volts);
      volts.chain = (...args) => (chains++, chain(...args));
      const foes = [63, 67, 71].map((x) => {
        const foe = s.spawn('collector', x, 24);
        foe.hp = foe.maxHp = 200;
        // Quietos: lo que se mide es el golpe, no la pelea.
        foe.think = foe.act = foe.tick = () => undefined;
        return foe;
      });
      s.player.face(1);
      // eslint-disable-next-line no-new-func
      const seen = await new Function('s', 'foes', 'input', 'state', `return (async () => { const frame = () => new Promise((resolve) => s.events.once('postupdate', resolve)); ${act} })()`)(s, foes, window.ferralia.input, window.ferralia.state);
      await new Promise((resolve) => setTimeout(resolve, ms));
      return { hp: foes.map((foe) => Math.round(foe.hp)), seen, chains };
    }, [act, ms]);
  };
  const hurt = ({ hp }) => hp.filter((points) => points < 200).length;

  const through = await row(['phase'], "foes[0].setPosition(s.player.x + 34, s.player.y); for (let i = 0; i < 60; i++) { input.touch('dash', i % 30 < 6); input.touch('right', true); await frame(); } input.touch('right', false); input.touch('dash', false);", {}, 100);
  check('quien cruza a un enemigo en fase lo hiere', hurt(through) >= 1, through);

  // ------------------------------------------------- Chip de Tormenta
  const STORM = "state.data.chip = 'storm'; s.eco.cooldown = 0; s.eco.spark();";
  const bolt = await row(['storm'], STORM);
  check('el rayo de Eco salta a los demás', hurt(bolt) >= 2, bolt);

  // --------------------------------------------------- Cadena de arco
  const CHARGED = "state.data.ranged = 'gauntlet'; const t0 = s.time.now; while (s.time.now < t0 + 1500) { s.player.body.reset(60 * 16, 24 * 16); input.touch('shoot', s.time.now < t0 + 1300); await frame(); } input.touch('shoot', false);";
  const [linked, alone] = [await row(['arc'], CHARGED), await row([], CHARGED)];
  check('el Disparo cargado salta de uno a otro', linked.chains > alone.chains && hurt(linked) > 1, [linked, alone]);

  // --------------------------------------------------------- técnicas
  const heavy = (arm) => `state.data.melee = '${arm}'; const near = foes[0]; near.setPosition(s.player.x + 30, s.player.y); near.face(1); for (let i = 0; i < 240; i++) { near.setPosition(s.player.x + 30, s.player.y); input.touch('attack', i % 22 < 8); await frame(); } input.touch('attack', false);`;
  const [earth, dry] = [await row([], heavy('wrench'), { xp: 5000 }), await row([], heavy('wrench'), { xp: 200 })];
  check('Toma a tierra: el remate descarga en otro', earth.chains > dry.chains, [earth, dry]);
  const fuse = async (xp) => {
    await bench(...YARD, [], { xp });
    return run(async (s, _, { state }) => {
      state.data.melee = 'lance';
      state.data.hp = 1;
      s.player.hurt(5, s.player.x + 20, false);
      await new Promise((resolve) => setTimeout(resolve, 200));
      return state.data.hp;
    });
  };
  const [saved, gone] = [await fuse(5000), await fuse(0)];
  check('Fusible: un golpe que mataba deja con vida', saved > 0 && gone <= 0, [saved, gone]);
}

if (only === 'poderes') {
  await g.browser.close();
  process.exit(failures.length || g.errors.length ? 1 : 0);
}

// ------------------------------------------------------------- encargos
let progress = { flags: [...FLAGS], pickups: [], kills: {}, xp: { wrench: 0, gauntlet: 0, lance: 0, saw: 0, maul: 0 } };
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
/** Habla con alguien por su nombre. */
async function speak(room, spawn, who) {
  await visit(room, spawn);
  const there = await run((s, who) => {
    const person = s.things.npcs.get(who);
    if (!person) return false;
    const { x } = person;
    void [...s.things.list].sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0].run();
    return true;
  }, who);
  if (!there) console.log(`   ${who} todavía no está en ${room}`);
  await g.wait(150);
  await g.skipTalk();
  await keep();
}
const quest = (id) => check(`encargo ${id}`, progress.flags.includes(`quest.${id}`), progress.flags.filter((flag) => flag.startsWith('C8-')).slice(-6));
const gain = (...items) => progress.pickups.push(...items);

for (const [who, room, spawn, act, id] of [
  ['pip', 'mi_boiler', 'door', () => gain('stray.1', 'stray.2', 'stray.3', 'stray.4', 'stray.5', 'stray.6'), 'stray'],
  ['casimiro', 'mi_square', 'beacon', () => gain('blind.1', 'blind.2', 'blind.3'), 'nap'],
  ['dominga', 'mi_square', 'beacon', () => (progress.kills.toll = 8), 'toll'],
  ['abel', 'mi_square', 'beacon', () => progress.flags.push('C8-perch'), 'perch'],
  ['salas', 'mi_ward', 'door', () => gain('hand.1', 'hand.2'), 'hands'],
]) {
  await speak(room, spawn, who);
  act();
  await speak(room, spawn, who);
  quest(id);
}
progress.flags.push(...LATE, 'C8-10', 'C8-kade', 'kade.beaten', 'kade.dead', 'C8-12', 'C8-13', 'C8-14', 'C8-pin', 'ch8.done');
await speak('mi_boiler', 'door', 'nela');
for (const [who, room, spawn] of [['barnaby', 'lantern', 'beacon'], ['rufina', 'n_square', 'left'], ['bruno', 'g_inn', 'beacon'], ['candida', 'e_pier', 'left'], ['remedios', 'pr_square', 'beacon']]) {
  // Quien tenía otra cosa que contar la cuenta primero.
  for (let i = 0; i < 14 && !progress.flags.includes(`C8-turn-${who}`); i++) await speak(room, spawn, who);
  check(`${who} acepta un turno`, progress.flags.includes(`C8-turn-${who}`), progress.flags.filter((flag) => flag.includes(who)));
}
await speak('mi_boiler', 'door', 'nela');
quest('shifts');

if (g.errors.length) console.error(g.errors.slice(0, 5));
await g.browser.close();
console.log(failures.length ? `Fallan ${failures.length}` : 'La Central en orden');
process.exit(failures.length || g.errors.length ? 1 : 0);
