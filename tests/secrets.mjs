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
const FLAGS = ['prologue.done', 'garm.fell', 'garm.dead', 'alley.done', 'C1-01', 'C1-02', 'P-01', 'P-01-mural', 'P-02', 'P-05', 'C1-plaza',
  'miri.base', 'C1-06', 'C1-lock', 'C1-webs', 'C1-webs-bag', 'C1-vault', 'vault.clear', 'C1-archive', 'C1-memory-2', 'roofs.gate', 'sink.gate', 'chamber.gate', 'P-10', 'P-10-mural'];

/** Corre en la página: ejecuta los gestos y devuelve el secreto recogido, si hubo. */
function perform([start, moves]) {
  const { game, state, input } = window.ferralia;
  const scene = game.scene.getScene('game');
  [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
  const { player } = scene;
  player.body.reset(start[0] * 16, start[1] * 16);
  const held = {};
  const set = (wanted) => ['left', 'right', 'down', 'jump', 'dash', 'attack', 'spark'].forEach((action) => {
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
      if (state.data.pickups.length || ++total > 700 || !move) {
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
      } else if (kind === 'spark') {
        set({ spark: frame % 50 < 10 });
        if (state.has(a)) next();
      }
    };
    game.events.on('poststep', step);
  });
}

async function attempt(id, room, spawn, abilities, start, moves, expected = true) {
  await g.enter(room, spawn, { abilities, flags: FLAGS });
  await g.wait(700);
  const found = await g.page.evaluate(perform, [start, moves]);
  const ok = (found === id) === expected;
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

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
