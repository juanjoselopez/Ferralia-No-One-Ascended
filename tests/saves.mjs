/**
 * Comprueba que nadie pierda su partida: un guardado hecho al final de un capítulo,
 * también con una versión anterior del juego, sigue donde corresponde.
 */
import { openGame } from './browser.mjs';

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

await resume(CHAPTER_2);
check('un guardado del capítulo 2 muestra la escena que faltaba', await until('C2-16'));
await g.wait(4500);
await g.skipTalk();
const back = await g.info();
check(`y vuelve a la Linterna con la vida y el control de siempre (${back.room})`, back.room === 'lantern' && !back.frozen && back.hp === 7);

const chapter3 = { ...CHAPTER_2, flags: [...CHAPTER_2.flags, 'C2-16', 'C3-01', 'C3-beacons'] };
await resume({ ...CHAPTER_2, checkpoint: { room: 'g_inn', spawn: 'beacon' }, flags: [...CHAPTER_2.flags, 'C2-16'] });
await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').player.body.reset(31 * 16, 22 * 16));
check('en el Parador empieza el capítulo 3', await until('C3-01'));

const ENDING = ['C3-lock', 'C3-siren', 'C3-quay', 'C3-ines-1', 'ines.dead', 'C3-05', 'gully.dead', 'corwen.dead', 'river.free', 'C3-11', 'C3-12', 'C3-13'];
await resume({ ...chapter3, checkpoint: { room: 's_square', spawn: 'beacon' }, flags: [...chapter3.flags, ...ENDING] });
check('quien cerró antes del final del capítulo 3 lo ve al volver', await until('ch3.done'));

const chapter4 = { ...chapter3, abilities: [...CHAPTER_2.abilities, 'rise', 'frost', 'sound', 'roll', 'mines'], flags: [...chapter3.flags, ...ENDING, 'C3-14', 'ch3.done'] };
await resume({ ...chapter4, checkpoint: { room: 'lantern', spawn: 'beacon' } });
check('en la Linterna empieza el capítulo 4', await until('C4-01'));

const FALL = ['C4-01', 'C4-02', 'C4-03', 'carcoma.dead', 'C4-nudo', 'hackett.dead', 'C4-mill', 'C4-edge', 'C4-cabin', 'C4-envelope', 'C4-grave', 'roots.dead', 'ines2.dead', 'cardo.dead', 'mill.fallen', 'C4-run-end'];
await resume({ ...chapter4, checkpoint: { room: 'n_square', spawn: 'beacon' }, abilities: [...chapter4.abilities, 'hook', 'wind', 'disc'], flags: [...chapter4.flags, ...FALL] });
check('quien cerró tras la última corta ve el final del capítulo 4', await until('ch4.done', 90));

const chapter5 = { ...chapter4, abilities: [...chapter4.abilities, 'hook', 'wind', 'disc'], flags: [...chapter4.flags, ...FALL, 'C4-after', 'C4-end', 'C4-pin', 'ch4.done'] };
await resume({ ...chapter5, checkpoint: { room: 'lantern', spawn: 'beacon' } });
check('en la Linterna empieza el capítulo 5', await until('C5-01'));

const NIGHT = ['C5-01', 'C5-02', 'C5-03', 'nodder.dead', 'C5-04', 'C5-05', 'C5-06', 'leak.dead', 'C5-leak-end', 'C5-09', 'mabel.dead', 'varga.dead', 'C5-exit-2'];
await resume({ ...chapter5, checkpoint: { room: 'e_pier', spawn: 'beacon' }, abilities: [...chapter5.abilities, 'lamp', 'drill', 'cell'], flags: [...chapter5.flags, ...NIGHT] });
check('quien cerró tras el Pozo ve el final del capítulo 5', await until('ch5.done', 120));

const chapter6 = { ...chapter5, abilities: [...chapter5.abilities, 'lamp', 'drill', 'cell'], flags: [...chapter5.flags, ...NIGHT, 'pit.closed', 'C5-10', 'C5-11', 'C5-12', 'C5-pin', 'ch5.done'] };
await resume({ ...chapter6, checkpoint: { room: 'lantern', spawn: 'beacon' } });
check('en la Linterna empieza el capítulo 6', await until('C6-01'));

const QUARRY = ['C6-01', 'C6-02', 'C6-03', 'C6-03-fall', 'C6-gate', 'C6-04', 'heap.dead', 'grit.dead', 'C6-grit-end', 'C6-08', 'awoken.dead', 'basalto.dead', 'C6-beam', 'C6-beam-end', 'vein.out'];
await resume({ ...chapter6, checkpoint: { room: 'u_camp', spawn: 'beacon' }, abilities: [...chapter6.abilities, 'chime', 'seismic', 'hammer'], flags: [...chapter6.flags, ...QUARRY, 'C6-bell', 'C6-bell-end'] });
check('quien cerró tras la campana ve el final del capítulo 6', await until('ch6.done', 150));

const chapter7 = { ...chapter6, abilities: [...chapter6.abilities, 'chime', 'seismic', 'hammer'], flags: [...chapter6.flags, ...QUARRY, 'C6-bell', 'C6-bell-end', 'C6-count', 'C6-count-2', 'C6-count-3', 'C6-12', 'C6-12-2', 'C6-13', 'C6-pin', 'ch6.done'] };
await resume({ ...chapter7, checkpoint: { room: 'lantern', spawn: 'beacon' } });
check('en la Linterna empieza el capítulo 7', await until('C7-01'));

const LABELS = ['C7-01', 'C7-02', 'C7-03', 'C7-04', 'C7-05', 'C7-06', 'culture.dead', 'fango.dead', 'nine.dead', 'C7-08', 'C7-09', 'lucanne.dead', 'C7-10'];
await resume({ ...chapter7, checkpoint: { room: 'pr_square', spawn: 'beacon' }, abilities: [...chapter7.abilities, 'seal', 'mirror'], flags: [...chapter7.flags, ...LABELS] });
check('quien cerró tras la palanca ve despertar a Promedio', await until('C7-11', 90));
await resume({ ...chapter7, checkpoint: { room: 'lantern', spawn: 'beacon' }, abilities: [...chapter7.abilities, 'seal', 'mirror'], flags: [...chapter7.flags, ...LABELS, 'C7-11'] });
check('y en la Linterna, el final del capítulo 7', await until('ch7.done', 150));

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
