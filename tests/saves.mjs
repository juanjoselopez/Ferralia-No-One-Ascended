/**
 * Comprueba que nadie pierda su partida: un guardado hecho al final de un capítulo,
 * también con una versión anterior del juego, sigue donde corresponde.
 * Con un número prueba solo desde ese capítulo: `node tests/saves.mjs 8`.
 */
import { openGame } from './browser.mjs';
import { kit } from './ledger-kit.mjs';
import { sunken } from './sunken-kit.mjs';

const FROM = Number(process.argv[2] ?? 2);
const g = await openGame();
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}`);
  if (!ok) failures.push(name);
};

/** Guardado tal como lo dejaba la versión del capítulo 2: sin chip ni nada del capítulo 3. */
const CHAPTER_2 = {
  version: 1,
  checkpoint: { room: 'lantern', spawn: 'beacon' },
  hp: 7,
  maxHp: 7,
  abilities: ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'recall', 'ricochet', 'ember', 'boots', 'lance'],
  flags: ['prologue.done', 'garm.dead', 'alley.done', 'C1-06', 'C1-shrine', 'miri.base', 'ch1.done', 'C2-inn', 'C2-back', 'crisol.fallen', 'C2-13', 'C2-14', 'C2-15', 'ch2.done'],
  visited: ['dump', 'plaza', 'u_gate', 'u_camp', 'lantern', 'g_inn', 'g_flats', 'f_dorm'],
  pickups: ['gear.canyon', 'gear.chamber'],
  xp: { wrench: 260, gauntlet: 190 },
  kills: {},
  bond: 48,
  log: { rooms: {}, shots: 0, swings: 0 },
};

/** Escribe un guardado y elige «Continuar» en la portada. */
async function resume(save) {
  await g.page.evaluate((save) => localStorage.setItem('ferralia.save', JSON.stringify(save)), save);
  await g.page.reload();
  await g.page.waitForFunction(() => window.ferralia?.game.scene.isActive('title'), null, { timeout: 20_000 });
  await g.wait(500);
  await g.tap('Enter');
  await g.wait(700);
  await g.tap('Enter');
  await g.wait(1500);
}

/** Avanza escenas hasta que se cumpla un hecho. */
async function until(flag, seconds = 60) {
  for (let i = 0; i < seconds * 4; i++) {
    if ((await g.info()).flags.includes(flag)) return true;
    await g.tap('Enter', 40);
    await g.wait(150);
  }
  return false;
}

/** Continúa una partida y espera el hecho que le toca. */
async function continues(chapter, name, save, flag, seconds) {
  if (chapter < FROM) return;
  await resume(save);
  check(name, await until(flag, seconds));
}

await continues(2, 'un guardado del capítulo 2 muestra la escena que faltaba', CHAPTER_2, 'C2-16');
if (FROM <= 2) {
  await g.wait(4500);
  await g.skipTalk();
  const back = await g.info();
  check(`y vuelve a la Linterna con la vida y el control de siempre (${back.room})`, back.room === 'lantern' && !back.frozen && back.hp === 7);
}

const chapter3 = { ...CHAPTER_2, flags: [...CHAPTER_2.flags, 'C2-16', 'C3-01', 'C3-beacons'] };
if (FROM <= 3) {
  await resume({ ...CHAPTER_2, checkpoint: { room: 'g_inn', spawn: 'beacon' }, flags: [...CHAPTER_2.flags, 'C2-16'] });
  await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').player.body.reset(31 * 16, 22 * 16));
  check('en el Parador empieza el capítulo 3', await until('C3-01'));
}

const ENDING = ['C3-lock', 'C3-siren', 'C3-quay', 'C3-ines-1', 'ines.dead', 'C3-05', 'gully.dead', 'corwen.dead', 'river.free', 'C3-11', 'C3-12', 'C3-13'];
await continues(3, 'quien cerró antes del final del capítulo 3 lo ve al volver', { ...chapter3, checkpoint: { room: 's_square', spawn: 'beacon' }, flags: [...chapter3.flags, ...ENDING] }, 'ch3.done');

const chapter4 = { ...chapter3, abilities: [...CHAPTER_2.abilities, 'rise', 'frost', 'sound', 'roll', 'mines'], flags: [...chapter3.flags, ...ENDING, 'C3-14', 'ch3.done'] };
await continues(4, 'en la Linterna empieza el capítulo 4', { ...chapter4, checkpoint: { room: 'lantern', spawn: 'beacon' } }, 'C4-01');

const FALL = ['C4-01', 'C4-02', 'C4-03', 'carcoma.dead', 'C4-nudo', 'hackett.dead', 'C4-mill', 'C4-edge', 'C4-cabin', 'C4-envelope', 'C4-grave', 'roots.dead', 'ines2.dead', 'cardo.dead', 'mill.fallen', 'C4-run-end'];
await continues(4, 'quien cerró tras la última corta ve el final del capítulo 4', { ...chapter4, checkpoint: { room: 'n_square', spawn: 'beacon' }, abilities: [...chapter4.abilities, 'hook', 'wind', 'disc'], flags: [...chapter4.flags, ...FALL] }, 'ch4.done', 90);

const chapter5 = { ...chapter4, abilities: [...chapter4.abilities, 'hook', 'wind', 'disc'], flags: [...chapter4.flags, ...FALL, 'C4-after', 'C4-end', 'C4-pin', 'ch4.done'] };
await continues(5, 'en la Linterna empieza el capítulo 5', { ...chapter5, checkpoint: { room: 'lantern', spawn: 'beacon' } }, 'C5-01');

const NIGHT = ['C5-01', 'C5-02', 'C5-03', 'nodder.dead', 'C5-04', 'C5-05', 'C5-06', 'leak.dead', 'C5-leak-end', 'C5-09', 'mabel.dead', 'varga.dead', 'C5-exit-2'];
await continues(5, 'quien cerró tras el Pozo ve el final del capítulo 5', { ...chapter5, checkpoint: { room: 'e_pier', spawn: 'beacon' }, abilities: [...chapter5.abilities, 'lamp', 'drill', 'cell'], flags: [...chapter5.flags, ...NIGHT] }, 'ch5.done', 120);

const chapter6 = { ...chapter5, abilities: [...chapter5.abilities, 'lamp', 'drill', 'cell'], flags: [...chapter5.flags, ...NIGHT, 'pit.closed', 'C5-10', 'C5-11', 'C5-12', 'C5-pin', 'ch5.done'] };
await continues(6, 'en la Linterna empieza el capítulo 6', { ...chapter6, checkpoint: { room: 'lantern', spawn: 'beacon' } }, 'C6-01');

const QUARRY = ['C6-01', 'C6-02', 'C6-03', 'C6-03-fall', 'C6-gate', 'C6-04', 'heap.dead', 'grit.dead', 'C6-grit-end', 'C6-08', 'awoken.dead', 'basalto.dead', 'C6-beam', 'C6-beam-end', 'vein.out'];
await continues(6, 'quien cerró tras la campana ve el final del capítulo 6', { ...chapter6, checkpoint: { room: 'u_camp', spawn: 'beacon' }, abilities: [...chapter6.abilities, 'chime', 'seismic', 'hammer'], flags: [...chapter6.flags, ...QUARRY, 'C6-bell', 'C6-bell-end'] }, 'ch6.done', 150);

const chapter7 = { ...chapter6, abilities: [...chapter6.abilities, 'chime', 'seismic', 'hammer'], flags: [...chapter6.flags, ...QUARRY, 'C6-bell', 'C6-bell-end', 'C6-count', 'C6-count-2', 'C6-count-3', 'C6-12', 'C6-12-2', 'C6-13', 'C6-pin', 'ch6.done'] };
await continues(7, 'en la Linterna empieza el capítulo 7', { ...chapter7, checkpoint: { room: 'lantern', spawn: 'beacon' } }, 'C7-01');

const LABELS = ['C7-01', 'C7-02', 'C7-03', 'C7-04', 'C7-05', 'C7-06', 'culture.dead', 'fango.dead', 'nine.dead', 'C7-08', 'C7-09', 'lucanne.dead', 'C7-10'];
await continues(7, 'quien cerró tras la palanca ve despertar a Promedio', { ...chapter7, checkpoint: { room: 'pr_square', spawn: 'beacon' }, abilities: [...chapter7.abilities, 'seal', 'mirror'], flags: [...chapter7.flags, ...LABELS] }, 'C7-11', 90);
await continues(7, 'y en la Linterna, el final del capítulo 7', { ...chapter7, checkpoint: { room: 'lantern', spawn: 'beacon' }, abilities: [...chapter7.abilities, 'seal', 'mirror'], flags: [...chapter7.flags, ...LABELS, 'C7-11'] }, 'ch7.done', 150);

const chapter8 = { ...chapter7, abilities: [...chapter7.abilities, 'seal', 'mirror'], flags: [...chapter7.flags, ...LABELS, 'C7-11', 'C7-12', 'C7-13', 'C7-pin', 'ch7.done'] };
await continues(8, 'en la Linterna empieza el capítulo 8', { ...chapter8, checkpoint: { room: 'lantern', spawn: 'beacon' } }, 'C8-01');

const GRID = ['C8-01', 'C8-02', 'C8-03', 'C8-04', 'C8-05', 'switcher.dead', 'volta.dead', 'C8-lend', 'C8-08', 'C8-09', 'thunder.dead', 'C8-wake', 'C8-10', 'kade.dead'];
const volts = [...chapter8.abilities, 'phase', 'storm', 'arc'];
await continues(8, 'quien cerró tras el apagón ve el final del capítulo 8', { ...chapter8, checkpoint: { room: 'mi_square', spawn: 'beacon' }, abilities: volts, flags: [...chapter8.flags, ...GRID] }, 'ch8.done', 150);

const chapter9 = { ...chapter8, abilities: volts, flags: [...chapter8.flags, ...GRID, 'C8-12', 'C8-13', 'C8-14', 'C8-pin', 'ch8.done'] };
await continues(9, 'en la Linterna empieza el capítulo 9', { ...chapter9, checkpoint: { room: 'lantern', spawn: 'beacon' } }, 'C9-01');

const YARD = ['C9-01', 'C9-02', 'C9-03', 'bulk.wreck', 'hulk.dead', 'C9-memory', 'C9-06', 'C9-ines', 'C9-ines-out', 'C9-08', 'remache.dead', 'C9-remache-end', 'C9-ask', 'C9-part-2',
  'hull.1', 'C9-rec-1', 'hull.2', 'C9-rec-2', 'hull.3', 'C9-rec-3', 'hull.4', 'C9-rec-4', 'buyers.dead', 'C9-buyers-end', 'C9-ramp', 'harrow.1', 'harrow.2', 'harrow.dead'];
const speed = [...chapter9.abilities, 'sprint'];
await continues(9, 'quien cerró con Harrow vencido llega a la Grada', { ...chapter9, checkpoint: { room: 'al_sea', spawn: 'left' }, abilities: speed, flags: [...chapter9.flags, ...YARD] }, 'C9-15', 150);
await continues(9, 'quien cerró en la Grada ve el final del capítulo 9', { ...chapter9, checkpoint: { room: 'lantern', spawn: 'beacon' }, abilities: [...speed, 'rail'], flags: [...chapter9.flags, ...YARD, 'C9-15'] }, 'ch9.done', 240);

/** El 10 quita y devuelve poderes: el guardado tiene que recordar qué falta. */
const saved = (room, spawn, extra = [], abilities = []) => {
  const { flags, abilities: known, seized } = kit(room);
  return { ...CHAPTER_2, checkpoint: { room, spawn }, flags: [...flags, ...extra], abilities: [...known, ...abilities], seized };
};
const { seized: none, ...older } = saved('po_first', 'left');
void none;
const eve = { ...older, checkpoint: { room: 'lantern', spawn: 'beacon' }, flags: older.flags.filter((flag) => !flag.startsWith('C10')) };
await continues(10, 'en la Linterna empieza el capítulo 10, con un guardado que no sabe de embargos', eve, 'C10-01', 90);
await continues(10, 'quien cerró después de la emboscada despierta en la celda', saved('bi_cell', 'start'), 'C10-07', 200);
if (FROM <= 10) check('y sigue sin sus poderes', await g.page.evaluate(() => !window.ferralia.state.can('dash') && !window.ferralia.state.can('spark') && window.ferralia.state.can('shackle')));
await continues(10, 'quien cerró con Grano en el suelo ve la noche uno', saved('st_grano', 'right', ['grain.dead']), 'C10-night', 200);
await continues(10, 'quien cerró durante la caída ve el final del capítulo 10', saved('fo_sink', 'start'), 'ch10.done', 260);
if (FROM <= 10) check('y vuelve con todo lo suyo', await g.page.evaluate(() => window.ferralia.state.data.seized.length === 0));

/** El 11 empieza donde terminó el 10. */
const below = (room, spawn, extra = []) => {
  const { flags, abilities } = sunken(room);
  return { ...CHAPTER_2, checkpoint: { room, spawn }, flags: [...flags, ...extra], abilities, seized: [] };
};
await continues(11, 'en la esclusa empieza el capítulo 11', below('fo_lock', 'beacon'), 'C11-01', 90);
await continues(11, 'quien cerró durante la charla con SIBYL la vuelve a tener', below('ar_sibyl', 'left'), 'C11-call', 260);
await continues(11, 'quien cerró al llegar arriba ve el final del capítulo 11', below('la_ruin', 'start'), 'ch11.done', 200);

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
