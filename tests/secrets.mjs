/**
 * Comprueba que cada secreto se alcanza con su habilidad, y que sin ella no.
 * Cada caso es una lista de gestos: trepar un muro, saltar, rebotar en una boya o usar la Chispa.
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const BASE = ['dash', 'spark'];
const DIVE = [...BASE, 'dive'];
const ALL = [...DIVE, 'grip'];
const FLAGS = ['C1-shrine', 'prologue.done', 'garm.fell', 'garm.dead', 'alley.done', 'C1-01', 'C1-02', 'P-01', 'P-01-mural', 'P-02', 'P-05', 'C1-plaza',
  'miri.base', 'C1-06', 'C1-lock', 'C1-webs', 'C1-webs-bag', 'C1-vault', 'vault.clear', 'C1-archive', 'C1-memory-2', 'roofs.gate', 'sink.gate', 'chamber.gate', 'P-10', 'P-10-mural'];

/** Corre en la página: ejecuta los gestos y devuelve el secreto recogido, si hubo. */
function perform([start, moves]) {
  const { game, state, input } = window.ferralia;
  const scene = game.scene.getScene('game');
  [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
  const { player } = scene;
  player.body.reset(start[0] * 16, start[1] * 16);
  const held = {};
  const set = (wanted) => ['left', 'right', 'up', 'down', 'jump', 'dash', 'attack', 'spark', 'shoot'].forEach((action) => {
    if (held[action] === Boolean(wanted[action])) return;
    held[action] = Boolean(wanted[action]);
    input.touch(action, held[action]);
  });
  const towards = (dx, slack = 4) => ({ [dx > 0 ? 'right' : 'left']: Math.abs(dx) > slack });
  return new Promise((resolve) => {
    let index = 0;
    let frame = 0;
    let total = 0;
    const next = () => (index++, (frame = 0));
    const step = () => {
      frame++;
      state.data.hp = 5;
      if (!player.active) {
        // Salió de la sala sin encontrar nada.
        set({});
        game.events.off('poststep', step);
        return resolve(null);
      }
      const move = moves[index];
      if (state.data.pickups.length || ++total > 1100 || !move) {
        set({});
        game.events.off('poststep', step);
        return resolve(state.data.pickups[0] ?? null);
      }
      const [kind, a, b, extra] = move;
      const { velocity } = player.body;
      const dx = a * 16 - player.x;
      const leap = player.grounded ? frame % 6 > 0 : true;
      if (kind === 'wall') {
        set({ [a > 0 ? 'right' : 'left']: true, jump: player.grounded ? frame % 6 > 0 : player.aerial.grip ? frame % 8 < 4 : velocity.y < 0 });
        if (extra ? player.y < b * 16 : player.grounded && player.y < b * 16 + 2) next();
      } else if (kind === 'walk') {
        set({ ...towards(dx), jump: !player.grounded && velocity.y < 0, dash: b && !player.grounded && velocity.y > -60 && frame % 6 < 3 });
        if (Math.abs(dx) < 8 && player.grounded) next();
      } else if (kind === 'jump') {
        set({ ...towards(dx), jump: leap, dash: b && !player.grounded && velocity.y > -40 && frame % 6 < 3 });
        if (Math.abs(dx) < 10 && player.grounded && frame > 12) next();
      } else if (kind === 'dive') {
        const over = Math.abs(dx) < 12 && player.y < b * 16 - 14 && velocity.y > -40;
        set({ ...towards(dx, 5), jump: leap, down: over, attack: over && frame % 4 < 2 });
        if (player.aerial.bouncing && velocity.y < -300 && frame > 6) next();
      } else if (kind === 'steam') {
        // Se queda en el vapor hasta la altura pedida.
        set(towards(dx, 3));
        if (player.y < b * 16) next();
      } else if (kind === 'draft' || kind === 'glide') {
        // Con el Manto: subir por el aire caliente o cruzar hasta pisar.
        set({ ...towards(dx, 5), jump: player.grounded ? frame % 6 > 0 : true });
        if (kind === 'draft' ? player.y < b * 16 : player.grounded && frame > 12) next();
      } else if (kind === 'double') {
        // Dos saltos y, si hace falta, las manos en el borde. Con `extra`, primero hacia arriba.
        const airborne = !player.grounded || velocity.y < 0;
        set({ ...(extra && player.y > (b + 3.6) * 16 ? {} : towards(dx)), jump: !airborne ? frame % 6 > 0 : player.aerial.grip ? frame % 8 < 4 : velocity.y > -30 ? frame % 4 < 2 : true });
        if (player.grounded && player.y < b * 16 + 2 && frame > 12) next();
      } else if (kind === 'cool') {
        // Espera a que el metal baje de una fila y lo enfría con la válvula.
        const pool = scene.molten.pools[a];
        set({ attack: !pool.cold && pool.surface > b * 16 && frame % 20 < 6 });
        if (pool.cold) next();
      } else if (kind === 'recall') {
        set({ spark: frame % 60 < 45 });
        if (scene.recall.active) next();
      } else if (kind === 'pane') {
        set(frame < 6 ? { [a > 0 ? 'right' : 'left']: true } : { shoot: frame % 80 < 60 });
        if (state.has(b)) next();
      } else if (kind === 'rise') {
        // Alzada: golpe hacia arriba sosteniendo el botón, hasta abrir el techo.
        set({ up: true, attack: frame > 3 && frame % 70 < 60 });
        if (state.has(a)) next();
      } else if (kind === 'roll') {
        set({ [a > 0 ? 'right' : 'left']: true, down: true, dash: frame % 14 > 9 });
        if ((player.x - b * 16) * a > 0 && !player.roll.active) next();
      } else if (kind === 'mine') {
        // Deja la mina y se aparta.
        set(frame < 20 ? { down: true, shoot: frame > 6 && frame < 12 } : { [a > 0 ? 'right' : 'left']: frame < 60 });
        if (state.has(b)) next();
      } else if (kind === 'spark') {
        set({ spark: frame % 50 < 10 });
        // Una raíz tarda en consumirse; un nodo responde al instante.
        if (state.has(a) && (!a.endsWith('root') || frame > 80)) next();
      }
    };
    game.events.on('poststep', step);
  });
}

/** Para repetir solo algunos: node tests/secrets.mjs gear.canyon,core. */
const only = process.argv[2]?.split(',');

async function attempt(id, room, spawn, abilities, start, moves, expected = true) {
  if (only && !only.some((name) => id.startsWith(name))) return;
  let ok = false;
  // Los saltos de muro dependen del ritmo de la máquina: lo alcanzable se intenta hasta tres veces.
  for (let tries = expected ? 3 : 1; tries > 0 && !ok; tries--) {
    await g.enter(room, spawn, { abilities, flags: FLAGS });
    await g.wait(700);
    ok = ((await g.page.evaluate(perform, [start, moves])) === id) === expected;
  }
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${id}${expected ? '' : ' no se alcanza sin su habilidad'}`);
  if (!ok) failures.push(id);
}

await attempt('gear.gate', 'u_gate', 'top', ALL, [3, 20], [['wall', 1, 8], ['walk', 5.9]]);
await attempt('gear.gate', 'u_gate', 'top', DIVE, [3, 20], [['wall', 1, 8], ['walk', 5.9]], false);
await attempt('gear.canal', 'u_canal', 'right', ALL, [65, 19], [['wall', 1, 4.4, true], ['wall', -1, 4], ['walk', 60]]);
await attempt('gear.junction', 'u_junction', 'right', DIVE, [25.6, 20], [['dive', 20.4, 19], ['walk', 6, true]]);
await attempt('gear.junction', 'u_junction', 'right', BASE, [25.6, 20], [['jump', 12, true], ['walk', 6, true]], false);
await attempt('gear.works', 'u_works', 'right', BASE, [8, 20], [['walk', 3.6]]);
await attempt('gear.climb', 'u_climb', 'lantern', ALL, [10, 27], [['wall', 1, 18], ['walk', 13]]);
await attempt('gear.sink', 'sink', 'left', ALL, [33, 19], [['wall', -1, 9], ['walk', 26]]);
await attempt('gear.sink', 'sink', 'left', DIVE, [33, 19], [['wall', -1, 9], ['walk', 26]], false);
await attempt('gear.roofs', 'roofs', 'left', ALL, [10, 22], [['wall', 1, 8], ['walk', 12.5]]);
await attempt('gear.dump', 'dump', 'right', BASE, [57.6, 9], [['spark', 'dump.vault'], ['jump', 52, true], ['walk', 41]]);
await attempt('gear.dump', 'dump', 'right', ['dash'], [57.6, 9], [['jump', 50, true], ['walk', 41]], false);
await attempt('gear.chamber', 'chamber', 'beacon', ALL, [96.6, 19], [['wall', -1, 4.4, true], ['wall', 1, 4], ['walk', 102]]);
await attempt('relic.2', 'u_pipes', 'right', DIVE, [68.6, 21], [['dive', 64, 20.4], ['dive', 58.5, 20.4], ['dive', 56.8, 17], ['dive', 54, 14.2], ['walk', 47]]);
await attempt('relic.1', 'well', 'left', BASE, [27, 14], [['jump', 35]]);

await attempt('gear.lock', 'u_lock', 'right', BASE, [14.6, 19], [['jump', 4, true], ['walk', 3.4]]);
await attempt('letter.1', 'u_lock', 'right', BASE, [35, 40], [['walk', 39.6]]);
await attempt('gear.webs', 'u_webs', 'right', ALL, [25, 21], [['wall', -1, 10], ['walk', 16]]);
await attempt('gear.webs', 'u_webs', 'right', DIVE, [25, 21], [['wall', -1, 10], ['walk', 16]], false);
await attempt('letter.2', 'u_webs', 'left', BASE, [10, 21], [['walk', 5.5]]);
await attempt('item.filter', 'u_vault', 'right', BASE, [30.5, 25], [['steam', 28, 12], ['walk', 41]]);
await attempt('item.clock', 'u_vault', 'left', BASE, [20, 25], [['walk', 23.5]]);
await attempt('letter.3', 'market', 'left', BASE, [76, 19], [['jump', 81, false]]);
await attempt('relic.3', 'u_archive', 'left', BASE, [20, 23], [['walk', 40]]);

const WIND = [...ALL, 'mantle'];
const SEEN = ['C2-01', 'C2-02', 'C2-heat', 'C2-rumble', 'C2-inn', 'C2-dunes', 'C2-tracks', 'C2-wall', 'C2-wall-miri', 'C2-canyon', 'C2-camp', 'C2-memory-1', 'caravan.dead', 'mantle.got', 'C2-back'];
FLAGS.push(...SEEN);
await attempt('gear.cellar', 'g_cellar', 'top', BASE, [27, 15], [['spark', 'cellar.vault'], ['walk', 4.5]]);
await attempt('gear.dunes', 'g_dunes', 'right', WIND, [54, 24], [['draft', 51, 6.5], ['glide', 35], ['walk', 33]]);
await attempt('gear.dunes', 'g_dunes', 'right', ALL, [30, 20], [['jump', 36, true], ['jump', 33, true]], false);
await attempt('gear.canyon', 'g_canyon', 'left', ALL, [35, 23], [['wall', 1, 8, true], ['jump', 30], ['walk', 29]]);
await attempt('gear.canyon', 'g_canyon', 'left', DIVE, [35, 23], [['wall', 1, 8, true], ['jump', 30], ['walk', 29]], false);
await attempt('cloth.1', 'g_tracks', 'right', BASE, [69, 16], [['jump', 73.5]]);
await attempt('cloth.2', 'g_canyon', 'right', BASE, [14, 44], [['walk', 5]]);
await attempt('cloth.3', 'g_camp', 'right', BASE, [59, 16], [['jump', 54.5]]);
await attempt('badge.1', 'g_camp', 'left', BASE, [32.5, 19], [['jump', 37]]);
await attempt('relic.4', 'g_wall', 'left', BASE, [6, 19], [['walk', 11]]);

const FULL = [...WIND, 'charge', 'recall'];
FLAGS.push('C2-north-go', 'mirrors.done', 'C2-rim', 'C2-field', 'C2-relay', 'relay.open', 'C2-control', 'C2-memory-2', 'master.dead', 'C2-trench-1', 'C2-bunks', 'C2-sap', 'C2-memory-3', 'C2-doors', 'C2-doors-2', 'order.dead', 'C2-recall-2', 'C2-sunken', 'breaker.dead', 'C2-well', 'C2-05', 'C2-gate');
await attempt('gear.field', 'g_field', 'right', WIND, [88, 22], [['draft', 84, 7.5], ['glide', 95], ['walk', 96]]);
await attempt('gear.tower', 'g_tower', 'right', WIND, [5, 26], [['wall', -1, 11, true], ['jump', 8.5], ['walk', 9.5]]);
await attempt('item.mirror', 'g_tower', 'left', BASE, [30, 56], [['walk', 39]]);
await attempt('gear.bunks', 'g_bunks', 'left', FULL, [24, 19], [['recall'], ['jump', 22.5], ['jump', 15.5], ['jump', 11], ['walk', 6]]);
await attempt('gear.bunks', 'g_bunks', 'left', [...WIND, 'charge'], [24, 19], [['jump', 22.5], ['jump', 15.5], ['jump', 11], ['walk', 6]], false);
await attempt('badge.2', 'g_sap', 'right', BASE, [50, 16], [['jump', 47.5]]);
await attempt('gear.gallery', 'g_gallery', 'right', FULL, [18, 24], [['pane', -1, 'gallery.pane'], ['walk', 5]]);
await attempt('relic.6', 'g_doors', 'left', BASE, [30, 19], [['walk', 34.5]]);
await attempt('gear.sunken', 'g_sunken', 'right', WIND, [63, 9], [['glide', 77], ['walk', 78]]);
await attempt('relic.7', 'g_gate', 'left', BASE, [5, 19], [['walk', 10]]);
await attempt('relic.5', 'g_control', 'right', BASE, [58, 19], [['walk', 53]]);

// Crisol y lo que se abre al volver con sus poderes.
const BOOTS = [...FULL, 'ember', 'boots'];
FLAGS.push('crisol.gate', 'C2-07', 'C2-dorm', 'C2-first', 'C2-valves', 'colada.dead', 'C2-hooks', 'C2-lift', 'brakk.dead', 'C2-facade', 'C2-archive', 'C2-hall', 'C2-lobby', 'press.clear', 'hall.one', 'hall.two');
await attempt('gear.yard', 'f_yard', 'left', BOOTS, [57, 16], [['double', 63.5, 8], ['walk', 68]]);
await attempt('gear.yard', 'f_yard', 'left', FULL, [57, 16], [['double', 63.5, 8], ['walk', 68]], false);
await attempt('gear.valves', 'f_valves', 'right', FULL, [79, 19], [['cool', 2, 26], ['walk', 98]]);
await attempt('plate.1', 'f_bellows', 'right', BASE, [90, 16], [['jump', 95], ['walk', 98]]);
await attempt('gear.sluice', 'f_sluice', 'right', [...FULL, 'ember'], [12, 17], [['spark', 'sluice.root'], ['jump', 4.5], ['walk', 3]]);
await attempt('gear.sluice', 'f_sluice', 'right', FULL, [12, 17], [['walk', 8], ['walk', 3]], false);
await attempt('plate.2', 'f_press', 'left', BASE, [27, 19], [['walk', 33.5]]);
await attempt('gear.lift', 'f_lift', 'left', FULL, [19, 28], [['jump', 9], ['walk', 4]]);
await attempt('gear.facade', 't_facade', 'left', BOOTS, [20, 54], [['pane', 1, 'facade.pane'], ['walk', 28.5]]);
await attempt('plate.3', 't_facade', 'left', BOOTS, [15, 42], [['jump', 4.5, true], ['walk', 3]]);
await attempt('report.1', 't_archive', 'left', BASE, [23, 19], [['jump', 27], ['walk', 29.4]]);
await attempt('relic.8', 't_archive', 'right', BASE, [49, 15], [['jump', 57, true], ['walk', 60]]);
await attempt('report.2', 't_hall', 'right', BASE, [56, 19], [['walk', 53]]);
await attempt('report.3', 't_lobby', 'beacon', BASE, [28, 19], [['walk', 33]]);
await attempt('core.dump', 'dump', 'right', BOOTS, [67.5, 12], [['double', 71, 4, true], ['walk', 73]]);
await attempt('core.dump', 'dump', 'right', FULL, [67.5, 12], [['double', 71, 4, true], ['walk', 73]], false);
await attempt('core.market', 'market', 'left', BOOTS, [83, 14], [['double', 87, 6, true], ['walk', 89.5]]);
await attempt('core.junction', 'u_junction', 'beacon', BOOTS, [41.5, 22], [['spark', 'junction.root'], ['jump', 49], ['walk', 54]]);
await attempt('core.sap', 'g_sap', 'right', BOOTS, [79, 14], [['spark', 'sap.root'], ['jump', 84], ['walk', 92]]);

// Puertas Mansas: lo que abren la Alzada, el Rodillo y las minas, aquí y en lo ya conocido.
const TIDE = [...BOOTS, 'lance', 'rise', 'frost', 'sound', 'roll', 'mines'];
const less = (name) => TIDE.filter((ability) => ability !== name);
FLAGS.push('ossia.dead', 'crisol.fallen', 'C2-13', 'C2-14', 'C2-15', 'C2-16', 'C3-01', 'C3-beacons', 'C3-lock', 'C3-siren', 'C3-flood', 'C3-boats', 'C3-nets', 'dredge.dead', 'C3-quay', 'C3-ines-1', 'ines.dead', 'C3-05', 'C3-intake', 'C3-gully-1',
  'C3-town', 'C3-diver', 'C3-falls', 'C3-marks', 'gully.dead', 'river.free', 'C3-11', 'C3-12', 'C3-13');
await attempt('core.wreck', 'r_wreck', 'top', TIDE, [35.5, 14], [['rise', 'lid.wreck'], ['double', 38.5, 8, true], ['walk', 39.5]]);
await attempt('core.roofs', 's_roofs', 'left', TIDE, [67.5, 20], [['rise', 'lid.roofs'], ['double', 69.6, 14, true], ['walk', 70]]);
await attempt('gear.pump', 's_pump', 'door', TIDE, [42.5, 15], [['rise', 'lid.pump'], ['double', 40.6, 10, true], ['walk', 35]]);
await attempt('gear.hooks', 'f_hooks', 'left', TIDE, [53.5, 14], [['rise', 'lid.hooks'], ['double', 51, 9, true], ['walk', 50.6]]);
await attempt('core.shrine', 'u_shrine', 'left', TIDE, [47.5, 14], [['rise', 'lid.shrine'], ['double', 49.6, 9, true], ['walk', 50]]);
await attempt('core.school', 'd_school', 'door', TIDE, [44, 34], [['roll', 1, 60.5], ['double', 60, 32, true], ['walk', 58]]);
await attempt('core.school', 'd_school', 'door', less('roll'), [44, 34], [['walk', 60.5], ['double', 60, 32, true], ['walk', 58]], false);
await attempt('core.gully', 'c_ducts', 'left', TIDE, [50.6, 17], [['double', 53.5, 12], ['roll', 1, 62.5], ['walk', 63]]);
await attempt('gear.flats', 'g_flats', 'left', TIDE, [85, 19], [['roll', 1, 95]]);
await attempt('gear.signal', 'g_signal', 'left', TIDE, [47.3, 11], [['mine', 1, 'crack.signal'], ['walk', 43]]);
await attempt('gear.signal', 'g_signal', 'left', less('mines'), [47.3, 11], [['walk', 43]], false);

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
