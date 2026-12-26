/**
 * Lo propio de El Saldo: lo que se quita y vuelve, la cadena, los bultos, las balanzas, el Canje, la tiza, el sello que prohíbe correr
 * y los encargos del capítulo 10. Uso: node tests/ledger.mjs [poderes | encargos]
 */
import { readFileSync } from 'node:fs';
import { openGame } from './browser.mjs';
import { kit, LEDGER_ORDER, OLD } from './ledger-kit.mjs';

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
  /** Sostiene acciones durante unos cuadros. */
  window.held = async (n, ...actions) => {
    const { input } = window.ferralia;
    await window.frames(n, () => actions.forEach((action) => input.touch(action, true)));
    actions.forEach((action) => input.touch(action, false));
  };
  window.parcels = () => scene().catches.filter((thing) => thing.moveTo);
  window.dummy = (kind, x, floor) => {
    const foe = scene().spawn(kind, x, floor);
    foe.hp = foe.maxHp = 200;
    foe.think = foe.act = () => undefined;
    return foe;
  };
});

/** Entra a una sala del capítulo, sin enemigos, y se para donde haga falta. */
async function bench(room, x, y, { beyond = true, minus = [], plus = [], spawn = 'left' } = {}) {
  const state = kit(room, beyond);
  await g.enter(room, spawn, { ...state, flags: [...state.flags.filter((flag) => !minus.includes(flag)), ...plus], hp: 9 });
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
  // ------------------------------------------- lo que se quita, y lo que vuelve
  const source = readFileSync(new URL('../src/data/seizures.ts', import.meta.url), 'utf8');
  const [taken, returned] = source.split('export const RETURNED').map((part) => [...part.matchAll(/'(\w+)'/g)].map(([, name]) => name).filter((name) => name !== 'core'));
  const sort = (list) => [...new Set(list)].sort();
  check('todo lo que quitan vuelve por algún lado', JSON.stringify(sort(taken)) === JSON.stringify(sort(returned)) && taken.length === returned.length, { sobra: taken.filter((x) => !returned.includes(x)), falta: returned.filter((x) => !taken.includes(x)) });
  check('la emboscada quita todos los poderes de antes', OLD.every((power) => taken.includes(power)), OLD.filter((power) => !taken.includes(power)));
  check('al final no falta nada', kit(LEDGER_ORDER.at(-1)).seized.length === 0, kit(LEDGER_ORDER.at(-1)).seized);

  await bench('bi_row', 8, 20, { beyond: false });
  const bare = await run(async (s, _, { state }) => {
    const [from, top] = [s.player.y, []];
    await window.frames(50, (i) => {
      window.ferralia.input.touch('jump', i < 20 || (i > 24 && i < 30));
      top.push(s.player.y);
    });
    window.ferralia.input.touch('jump', false);
    const jump = from - Math.min(...top);
    const x = s.player.x;
    await window.held(8, 'dash');
    await window.frames(12);
    const foe = window.dummy('marker', s.player.x / 16 + 1.8, 20);
    await window.frames(20);
    const hp = foe.hp;
    await window.held(2, 'attack');
    await window.frames(24);
    return { jump: Math.round(jump), dash: Math.round(s.player.x - x), eco: Boolean(s.eco), weapons: state.weapons, hurt: hp - foe.hp, pose: s.player.anims.currentAnim.key };
  });
  check('sin botas salta una vez, y sin Impulso no se lanza', bare.jump > 55 && bare.jump < 76 && bare.dash < 20, bare);
  check('sin Llave pega con la cadena, y Eco no está', bare.hurt > 0 && !bare.eco && !bare.weapons.includes('gauntlet'), bare);

  // --------------------------------------------------------- la cadena
  await bench('bi_cell', 13, 19, { minus: ['grate.cell'], spawn: 'start' });
  check('la cadena tira de una argolla a través de la reja', await run(async (s, _, { state }) => {
    window.ferralia.input.touch('up', true);
    await window.held(4, 'dash');
    window.ferralia.input.touch('up', false);
    await window.frames(20);
    return state.has('grate.cell');
  }));
  await bench('bi_row', 34, 20);
  const drag = await run(async (s) => {
    const [parcel] = window.parcels();
    const from = parcel.x;
    s.player.face(-1);
    window.ferralia.input.touch('up', true);
    await window.held(4, 'dash');
    window.ferralia.input.touch('up', false);
    await window.frames(90);
    return { moved: Math.round(parcel.x - from), gap: Math.round(s.player.x - parcel.x) };
  });
  check('y arrastra un bulto hasta quedar al lado', drag.moved > 90 && drag.gap > 20 && drag.gap < 40, drag);
  const unmask = await run(async (s) => {
    const foe = s.spawn('marker', s.player.x / 16 + 5, 20);
    await window.frames(3);
    s.player.face(1);
    window.ferralia.input.touch('up', true);
    await window.held(4, 'dash');
    window.ferralia.input.touch('up', false);
    await window.frames(90);
    return { active: foe.active, touch: foe.touchDamage, frame: foe.active ? foe.frame.name : '' };
  });
  check('sin máscara, un Marcador deja de pelear', !unmask.active || unmask.touch === 0, unmask);

  // ------------------------------------------------------------ Canje
  await bench('st_lift', 26, 22);
  const swap = await run(async (s) => {
    const [parcel] = window.parcels();
    const [a, b] = [s.player.x, parcel.x];
    window.ferralia.input.touch('up', true);
    await window.held(30, 'dash');
    window.ferralia.input.touch('up', false);
    await window.frames(20);
    return { rook: Math.round(s.player.x - b), parcel: Math.round(parcel.x - a) };
  });
  check('el Canje cambia a Rook de lugar con un bulto, reja de por medio', Math.abs(swap.rook) < 14 && Math.abs(swap.parcel) < 14, swap);

  // --------------------------------------------------------- balanzas
  const weigh = async (room, id, column, row, parcelAt) => {
    await bench(room, column - 6, row, { minus: [id] });
    return run(async (s, [id, column, parcelAt], { state }) => {
      const scale = s.room.def.scales.find((item) => item.id === id);
      const settle = async () => window.frames(130);
      const [px, py] = [column * 16, (scale.b[1] - 1.6) * 16];
      await settle();
      const empty = state.has(id);
      if (parcelAt !== null) {
        window.parcels()[parcelAt].moveTo(px - 12, py);
        await settle();
      }
      const half = state.has(id);
      s.player.body.reset(px + 12, py - 4);
      await settle();
      const flush = s.rafts.map((plate) => plate.y / 16);
      return { empty, half, full: state.has(id), flush };
    }, [id, column, parcelAt]);
  };
  const one = await weigh('st_gate', 'scale.gate', 48, 20, null);
  check('la balanza de una pesa cuadra con Rook, y vacía no', !one.empty && one.full, one);
  const two = await weigh('st_doors', 'scale.doors', 68, 23, 0);
  check('la de dos pide un bulto además de Rook', !two.empty && !two.half && two.full, two);

  // ------------------------------------------------------------- tiza
  await bench('st_weigh', 6, 24);
  const marked = await run(async (s, _, { state }) => {
    const power = s.embargo.mark();
    const off = !state.can(power) && state.knows(power);
    s.embargo.clear();
    const back = state.can(power);
    const foe = window.dummy('marker', s.player.x / 16 + 1.8, 24);
    const other = s.embargo.mark(foe);
    await window.frames(30);
    s.player.face(1);
    await window.held(2, 'attack');
    await window.frames(24);
    return { power, off, back, other, hit: state.can(other) };
  });
  check('una marca apaga un poder, y se recupera golpeando a quien la puso', marked.off && marked.back && marked.hit, marked);
  await bench('bk_vault', 83.4, 28, { minus: ['chalk.vault'] });
  const door = await run(async (s, _, { state }) => {
    await window.held(2, 'attack');
    await window.frames(24);
    const struck = state.has('chalk.vault');
    state.data.chip = 'wind';
    s.player.face(1);
    await window.held(3, 'spark');
    await window.frames(50);
    return { struck, blown: state.has('chalk.vault') };
  });
  check('una puerta de tiza no se rompe a golpes: la borra el viento', !door.struck && door.blown, door);
  await bench('st_beds', 10, 54, { minus: ['ban.beds'] });
  const ban = await run(async (s, _, { state }) => {
    const before = state.can('boots');
    s.player.body.reset(11 * 16, 15 * 16);
    await window.frames(10);
    const seal = s.combat.hittables.find(({ rect }) => rect.w === 36 && rect.h === 36);
    for (let i = 0; i < 3; i++) seal.onHit(false);
    await window.frames(5);
    return { before, after: state.can('boots') };
  });
  check('el sello prohíbe las botas hasta que se rompe', !ban.before && ban.after, ban);

  // -------------------------------------------------- Faros a bordo
  const travelTexts = async (room, extra) => {
    await bench(room, 24, room === 'fo_lock' ? 19 : 23, { spawn: 'beacon', ...extra });
    await run((s, _, { state }) => {
      state.data.visited.push('lantern', 's_square', 'bi_shelf', 'st_shelf');
      s.ui.openTravel();
    });
    await g.wait(300);
    return g.page.evaluate(() => {
      const ui = window.ferralia.game.scene.getScene('ui');
      return ui.children.list.flatMap((child) => (child.list ?? [child]).map((item) => item.text ?? '')).join(' ');
    });
  };
  const aboard = await travelTexts('en_hall');
  check('a bordo, los Faros solo llevan a otros Faros del barco', aboard.length > 0 && !/Linterna|Puerto Salvia/.test(aboard), aboard.slice(0, 200));
  const after = await travelTexts('fo_lock', { plus: ['ch10.done', 'C11-01', 'C11-eco'] });
  check('en la esclusa todavía no se puede volver: nadie sabe que Rook está con vida', !/Linterna|Puerto Salvia/.test(after), after.slice(0, 200));
  const back = await travelTexts('fo_lock', { plus: ['ch10.done', 'C11-01', 'C11-eco', 'ch11.done'] });
  check('después del capítulo 11, el Faro lleva a cualquier lugar', /Linterna|Puerto Salvia/.test(back), back.slice(0, 200));
}
if (only === 'poderes') {
  if (g.errors.length) console.error(g.errors.slice(0, 5));
  await g.browser.close();
  console.log(failures.length ? `Fallan ${failures.length}` : 'El Saldo en orden');
  process.exit(failures.length || g.errors.length ? 1 : 0);
}

// ------------------------------------------------------------- encargos
const ABILITIES = [...OLD, 'shackle', 'swap'];
let progress = { flags: [...kit('st_lift').flags], pickups: [], kills: {}, xp: { wrench: 0, gauntlet: 0, lance: 0, saw: 0, maul: 0, rail: 0 } };
async function visit(room, spawn) {
  await g.enter(room, spawn, { abilities: ABILITIES, flags: progress.flags, pickups: progress.pickups, hp: 9 });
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
async function use(room, spawn, column, row = 0) {
  await visit(room, spawn);
  await run((s, [column, row]) => void [...s.things.list].map((item) => ({ item, off: Math.abs(item.x - column * 16) + (row ? Math.abs(item.y - row * 16) : 0) })).sort((a, b) => a.off - b.off).find(({ item }) => item.ready?.() ?? true).item.run(), [column, row]);
  await g.wait(150);
  await g.skipTalk();
  await keep();
}
const quest = (id) => check(`encargo ${id}`, progress.flags.includes(`quest.${id}`), progress.flags.filter((flag) => /^C10|^girl/.test(flag)).slice(-9));
const gain = (...items) => progress.pickups.push(...items);

for (let i = 0; i < 2; i++) await use('en_hall', 'beacon', 57);
gain('wonder.1');
await use('en_hall', 'beacon', 57);
gain('wonder.2');
await use('en_hall', 'beacon', 57);
gain('wonder.3');
for (let i = 0; i < 4 && !progress.flags.includes('C10-girl-5'); i++) await use('en_hall', 'beacon', 57);
quest('aboard');
check('la niña tiene nombre', progress.flags.some((flag) => /^girl\./.test(flag)), progress.flags.slice(-5));
await use('en_hall', 'beacon', 50);
check('Ofelia hace un nudo para Rook', progress.flags.some((flag) => /^knot\./.test(flag)), progress.flags.slice(-5));

await use('en_galley', 'left', 39);
gain('pick.1', 'pick.2', 'pick.3');
await use('en_galley', 'left', 39);
quest('picks');
await use('en_galley', 'left', 14);
gain('item.oldhat');
await use('en_galley', 'left', 14);
quest('hat');

gain('token.pail', 'token.spoon');
await use('bi_tank', 'right', 34.8);
await use('st_grano', 'right', 23);
gain('token.kite');
progress.flags.push(...kit('dk_hatch').flags.filter((flag) => !progress.flags.includes(flag)));
await use('bk_aire', 'right', 24);
quest('masks');

progress.flags.push(...kit('fo_lock', true).flags.filter((flag) => !progress.flags.includes(flag)));
gain('late.1', 'late.2', 'late.3', 'late.4', 'late.5', 'late.6');
for (let i = 0; i < 16 && !progress.flags.includes('C10-pip-mail'); i++) await use('lantern', 'beacon', 21);
quest('latemail');
gain('back.1', 'back.2', 'back.3', 'back.4', 'back.5', 'back.6');
for (const place of [['plaza', 'beacon', 36.6, 19], ['s_stairs', 'left', 11.9, 14], ['g_inn', 'beacon', 43.4, 22], ['n_square', 'beacon', 38.4, 22], ['e_pier', 'beacon', 26.4, 19], ['s_square', 'beacon', 50.6, 22]]) await use(...place);
quest('owners');
check('las seis cosas quedaron en su lugar', progress.flags.includes('C10-backs-end'), progress.flags.slice(-8));
await visit('lantern', 'beacon');
await keep();
quest('whatsleft');
quest('settled');
await visit('en_hall', 'beacon');
check('después del cierre, el Entrepuente vuelve a tener gente', await run((s) => s.things.npcs.has('ofelia') && s.things.npcs.has('girl')));

if (g.errors.length) console.error(g.errors.slice(0, 5));
await g.browser.close();
console.log(failures.length ? `Fallan ${failures.length}` : 'El Saldo en orden');
process.exit(failures.length || g.errors.length ? 1 : 0);
