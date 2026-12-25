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
progress.flags.push('C2-archive', 'colada.dead', 'brakk.dead', 'ossia.dead', 'C2-13', 'saved.1', 'saved.2', 'saved.3', 'saved.all', 'crisol.fallen', 'C2-14', 'C2-15', 'C2-16');
gain('report.1', 'report.2', 'report.3');
await speak('lantern', 'beacon', 47.5);
check('numbers');
check('nobody');
check('furnace');

// Capítulo 3: el río, la carta en la pared y los encargos de Puerto Salvia.
const PIP = ['lantern', 'beacon', 21];
const RAMONA = ['s_square', 'beacon', 62];
const MATEO = ['s_pump', 'door', 22.5];
const TOBIAS = ['r_crosses', 'left', 57.5];
const CELIA = ['s_square', 'beacon', 44];
const MIRI = ['s_square', 'beacon', 67];
progress.flags.push('C3-01', 'C3-beacons', 'C3-lock', 'C3-siren', 'C3-quay', 'C3-ines-1', 'ines.dead', 'C3-05');
await speak(...PIP);
check('river');
await speak(...RAMONA);
await speak(...RAMONA);
await speak(...PIP);
check('nela');
progress.kills.eel = 8;
await speak(...RAMONA);
check('eels');
await speak(...MATEO);
gain('part.1', 'part.2', 'part.3');
await speak(...MATEO);
check('guild');
await speak(...TOBIAS);
gain('name.1', 'name.2');
progress.flags.push('C3-recall-nico');
await speak(...TOBIAS);
check('names');
await speak(...CELIA);
progress.flags.push('bucket.1', 'bucket.2', 'bucket.3', 'buckets.all');
await speak(...CELIA);
check('buckets');
progress.flags.push('C3-leak', 'leak.1', 'leak.2', 'leak.3', 'leak.4', 'leaks.open');
await speak(...CELIA);
check('leaks');
progress.flags.push('item.ledger');
gain('item.ledger');
await speak(...MIRI);
check('account');
progress.flags.push('C3-marks');
gain('mark.1', 'mark.2', 'mark.3', 'mark.4', 'mark.5', 'mark.6');
await speak(...MIRI);
check('letter');
progress.flags.push('C3-intake', 'drain.dead', 'gully.dead', 'corwen.dead', 'river.free', 'C3-11', 'C3-12', 'C3-13', 'C3-14', 'ch3.done');
await speak(...MOSS);
check('slow');
await speak('u_canal', 'left', 23);
check('bath');

// Capítulo 4: los encargos de Nudo, las casas de Celia, las cartas de Elia y el árbol de la fila tres.
const NUDO = (column) => ['n_square', 'beacon', column];
const [TILO, RUFINA, YEMA, PICO] = [41, 58, 70, 85].map(NUDO);
progress.flags.push('C4-01', 'C4-02', 'C4-03', 'C4-ribbon', 'carcoma.dead', 'C4-nudo');
await speak(...YEMA);
gain('seed.1', 'seed.2', 'seed.3', 'seed.4');
await speak(...YEMA);
check('seeds');
await speak(...TILO);
gain('helmet.1', 'helmet.2', 'helmet.3');
await speak(...TILO);
check('helmets');
await speak(...PICO);
gain('item.tone');
await speak(...PICO);
check('tone');
await speak(...RUFINA);
progress.kills.saw = 8;
await speak(...RUFINA);
check('saws');
await speak(...CELIA);
gain('plank.1', 'plank.2', 'plank.3');
await speak(...CELIA);
check('planks');
progress.flags.push('C4-ledger', 'hackett.dead', 'C4-mill', 'C4-edge', 'C4-hook', 'C4-names', 'C4-spores', 'C4-cabin', 'C4-envelope', 'C4-grave', 'roots.dead', 'C4-eco-1');
await speak('b_names', 'left', 92);
check('row');
gain('card.1', 'card.2', 'card.3', 'card.4', 'card.5');
await speak('b_inside', 'door', 25.4);
check('ribbons');
progress.flags.push('ines2.dead', 'cardo.dead', 'mill.fallen', 'C4-run-end', 'C4-after', 'C4-end', 'C4-pin', 'ch4.done');
await visit('lantern', 'beacon');
await keep();
check('source');
check('last');

// Capítulo 5: los nombres de Cándida, la noche de Tita, la cena de Gaspar y los hilos de la Linterna.
const CANDIL = (column) => ['e_pier', 'beacon', column];
const [CANDIDA, TITA, GASPAR] = [24, 41, 66].map(CANDIL);
progress.flags.push('C5-01', 'C5-02', 'C5-03', 'nodder.dead', 'C5-04', 'C5-05', 'C5-06');
await speak(...CANDIDA);
await speak(...TITA);
await speak(...GASPAR);
// Pip y Barnaby cuentan primero lo que les quedó pendiente del capítulo anterior.
await speak(...PIP);
await speak('lantern', 'beacon', 38);
await speak('lantern', 'beacon', 38);
await speak('o_pipes', 'bottom', 27);
await speak(...PIP);
check('nela5');
gain('crumb.1', 'crumb.2', 'crumb.3');
await speak(...GASPAR);
check('dinner');
await speak('lantern', 'beacon', 38);
progress.kills.lamper = 6;
await speak('lantern', 'beacon', 38);
check('lampers');
gain('item.night', 'tag.1', 'tag.2', 'tag.3', 'tag.4', 'tag.5', 'tag.6', 'tag.7', 'tag.8');
await speak(...TITA);
check('jar');
progress.flags.push('C5-07', 'C5-08', 'leak.dead', 'C5-leak-end', 'C5-09');
await speak(...CANDIDA);
check('lamps');
await speak('g_inn', 'beacon', 36);
check('nextboard');
progress.flags.push('mabel.dead', 'varga.dead', 'pit.closed', 'C5-10', 'C5-11', 'C5-12', 'C5-pin', 'ch5.done');
await visit('g_inn', 'beacon');
await keep();
check('night');
check('absent');
// Capítulo 6: las señas, los testigos, la piedra que canta, los murciélagos, el fieltro y las puertas de Celia.
const SUSURRO = (column) => ['y_square', 'beacon', column];
const [TIMO, VERA] = [53, 58].map(SUSURRO);
const ROCCO = ['j_gate', 'left', 40];
const GRIT = ['i_post', 'left', 12];
progress.flags.push('C6-01', 'C6-02', 'C6-03', 'C6-03-fall', 'C6-rim', 'C6-mole', 'C6-gate', 'C6-04');
await speak(...ROCCO);
progress.kills.echobat = 8;
await speak(...ROCCO);
check('bats');
await speak(...TIMO);
gain('sign.1', 'sign.2', 'sign.3', 'sign.4');
await speak(...TIMO);
check('signs');
await speak('j_carts', 'left', 9);
await speak(...VERA);
await speak(...PIP);
check('felt');
await speak(...PICO);
gain('item.shard');
await speak(...PICO);
check('stone');
await speak(...CELIA);
gain('hinge.1', 'hinge.2', 'hinge.3');
await speak(...CELIA);
check('doors');
progress.flags.push('C6-05', 'C6-props', 'heap.dead', 'C6-heap-end', 'C6-06', 'C6-07', 'C6-dark', 'C6-song', 'grit.dead', 'C6-grit-end');
await speak(...GRIT);
gain('telltale.1', 'telltale.2', 'telltale.3', 'telltale.4', 'telltale.5');
await speak(...GRIT);
check('telltales');
progress.flags.push('C6-08', 'C6-hush', 'awoken.dead', 'C6-10', 'C6-11', 'basalto.dead', 'C6-basalto-end', 'C6-beam', 'C6-beam-end', 'vein.out', 'C6-bell', 'C6-bell-end', 'C6-count', 'C6-count-2', 'C6-count-3', 'C6-12', 'C6-12-2', 'C6-13', 'C6-pin', 'ch6.done');
await visit('lantern', 'beacon');
await keep();
check('hush');
check('listen');
// Capítulo 7: los nombres bajo la manga, la tabla de Nico, los recibos de Lucanne, los frascos, el nombre de Muestra Nueve y el pedido.
const REMEDIOS = ['pr_ward', 'door', 15];
const [NICO, SLOTH, NINE] = [29, 68, 80].map((column) => ['pr_square', 'beacon', column]);
const LUCANNE = ['de_control', 'left', 13];
progress.flags.push('C7-01', 'C7-02', 'C7-wash', 'C7-stump', 'C7-03', 'C7-04');
await speak(...REMEDIOS);
gain('sleeve.1', 'sleeve.2', 'sleeve.3', 'sleeve.4', 'sleeve.5', 'sleeve.6');
await speak(...REMEDIOS);
check('sleeve');
await speak(...NICO);
await speak('me_store', 'door', 22);
await speak(...NICO);
check('platypus');
await speak(...SLOTH);
progress.kills.vial = 10;
await speak(...SLOTH);
check('vials');
await speak(...PIP);
gain('item.order');
await speak(...PIP);
check('line2');
progress.flags.push('C7-05', 'C7-06', 'culture.dead', 'fango.dead', 'nine.dead', 'C7-08', 'C7-09', 'lucanne.dead', 'C7-10', 'C7-11', 'C7-12', 'C7-13', 'C7-pin', 'ch7.done');
await speak(...NINE);
check('naming');
await speak(...LUCANNE);
gain('receipt.1', 'receipt.2', 'receipt.3', 'receipt.4');
await speak(...LUCANNE);
check('reports');
await visit('lantern', 'beacon');
await keep();
check('unlabeled');
console.log('experiencia final:', JSON.stringify(progress.xp));

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
