/**
 * Secretos que piden el Garfio, el Viento, el Disco, el Foco, el Taladro, la Celda mayor, la Resonancia, las Cargas
 * o el Martillo, donde estén.
 * El jugador automático sigue una ruta corta hasta cada uno; sin el poder, la misma ruta no debe alcanzar.
 * Para repetir solo algunos: node tests/heights.mjs gear.nets,core.
 */
import { installMill } from './bot-mill.mjs';
import { installQuarry } from './bot-quarry.mjs';
import { installRefinery } from './bot-refinery.mjs';
import { installBot } from './bot.mjs';
import { openGame } from './browser.mjs';

const BASE = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'recall', 'counter', 'ember', 'boots', 'lance', 'ricochet', 'rise', 'frost', 'sound', 'roll', 'mines'];
const FLAGS = ['prologue.done', 'C1-06', 'miri.base', 'garm.dead', 'garm.fell', 'alley.done', 'roofs.gate', 'market.hacked', 'P-07', 'P-08', 'crisol.fallen', 'river.free', 'C2-01', 'C2-02', 'C2-heat', 'C2-inn', 'C2-14', 'C2-15', 'C2-16', 'C2-north-go', 'mirrors.done', 'gully.dead',
  'C3-01', 'C3-beacons', 'C3-nets', 'C3-05', 'ines.dead', 'C3-12', 'C3-13', 'C3-14', 'ch3.done', 'C4-01', 'C4-02', 'C4-03', 'C4-ribbon', 'C4-logs', 'C4-rings', 'C4-flume', 'C4-camp', 'carcoma.dead', 'C4-nudo', 'C4-mill', 'C4-belts', 'C4-weights', 'C4-ledger', 'hackett.dead',
  'C4-edge', 'C4-hook', 'C4-names', 'C4-spores', 'C4-cabin', 'C4-envelope', 'C4-grave', 'C4-roots', 'roots.dead', 'C4-kiln', 'C4-soot', 'C4-list', 'ines2.dead', 'C4-manor', 'C4-orangery', 'cardo.dead', 'mill.fallen', 'C4-run', 'C4-after', 'C4-end', 'C4-pin', 'ch4.done'];
const LIMIT_MS = 16_000;

/** [premio, sala, entrada, dónde empieza, ruta, poder sin el que no se llega] */
const CASES = [
  ['gear.stumps', 'l_stumps', 'left', [30, 19], [[30, 19], [22, 9, 'gancho', [0]]], 'hook'],
  ['plank.1', 'l_slope', 'bottom', [20, 20], [[20, 20], [10, 16], [7, 16], [4, 9]]],
  ['card.2', 'l_flume', 'left', [52, 14], [[52, 14], [58, 8], [61, 8]]],
  ['seed.2', 'l_camp', 'left', [40, 19], [[40, 19], [43, 11], [46, 11]]],
  ['seed.3', 'n_homes', 'bottom', [22, 34], [[22, 34], [12, 30]]],
  ['gear.lofts', 'n_homes', 'bottom', [12, 30], [[12, 30], [19, 21, 'gancho', [0]]], 'hook'],
  ['helmet.1', 'm_belts', 'left', [34, 20], [[25, 20], [30.5, 12]]],
  ['gear.weights', 'm_weights', 'top', [23, 16], [[23, 16], [4, 18, 'vuela']]],
  ['plank.2', 'm_rails', 'left', [78, 19], [[78, 19], [81, 12], [88, 12]]],
  ['gear.canopy', 'b_canopy', 'left', [11, 20], [[11, 20], [30.5, 7, 'gancho', [0, 1]]], 'hook'],
  ['relic.13', 'b_canopy', 'right', [62, 23], [[62, 23], [82, 6, 'gancho', [4, 5]]], 'hook'],
  ['seed.4', 'b_hollow', 'top', [28, 12], [[28, 12], [4, 16, 'vuela']]],
  ['card.3', 'b_spores', 'left', [54, 24], [[54, 24], [61, 10, 'hongo', 1]]],
  ['gear.roots', 'b_roots', 'top', [28, 25], [[28, 25], [15, 25], [6, 38]]],
  ['relic.14', 'b_roots', 'right', [95, 38], [[95, 38], [88.6, 24, 'muro-'], [84, 24]]],
  ['gear.racks', 'k_racks', 'left', [59, 19], [[59, 19], [60, 8, 'aire'], [56, 9, 'planea'], [55, 9]]],
  ['gear.fans', 'k_fans', 'top', [31, 12], [[31, 12], [3, 17, 'vuela']]],
  ['card.4', 'v_hall', 'left', [18, 19], [[18, 19], [42, 11, 'gancho', [0, 1]], [63, 11]], 'hook'],
  ['item.tone', 'v_gallery', 'left', [24, 19], [[24, 19], [51.5, 9, 'gancho', [0, 1]]], 'hook'],
  ['gear.panels', 'v_gallery', 'right', [90.6, 19], [[90.6, 19], [98, 9, 'gancho', [5]], [98, 9, 'disco', 'gallery.rope'], [109, 9]], 'disc'],
  ['gear.stairs', 'v_stairs', 'top', [31, 21], [[31, 21], [4, 13, 'gancho', [4]]], 'hook'],
  ['core.cables', 'roofs', 'right', [75, 16], [[75, 16], [59, 4, 'gancho', [0, 1]]], 'hook'],
  ['gear.gutter', 's_roofs', 'left', [82, 17], [[82, 17], [88, 3, 'gancho', [0]]], 'hook'],
  ['core.walk', 'h_walk', 'left', [78, 15], [[78, 15], [91.5, 6, 'gancho', [0]]], 'hook'],
  ['core.flats', 'g_flats', 'left', [49, 19], [[51, 19], [51, 8, 'aire'], [55, 9, 'planea'], [55, 9, 'sopla', 'flats.fan'], [60.6, 9]], 'wind'],
  ['gear.bellows', 'f_bellows', 'left', [28.5, 14], [[28.5, 14], [32.6, 9], [32.6, 9, 'sopla', 'bellows.fan'], [38.6, 9]], 'wind'],
  ['core.fair', 'market', 'right', [97, 13], [[97, 13], [98.6, 6], [98.6, 6, 'disco', 'market.rope'], [106, 6]], 'disc'],
  ['gear.nets', 'r_nets', 'right', [80, 14], [[80, 14], [84, 10], [84, 10, 'disco', 'nets.rope'], [91.5, 10]], 'disc'],
  ['gear.hollow', 'sink', 'left', [13, 19], [[13, 19], [9, 22, 'taladro']], 'drill'],
  ['core.plaza', 'plaza', 'beacon', [72, 19], [[72, 19], [79, 22, 'taladro']], 'drill'],
  ['core.camp', 'g_camp', 'right', [95, 19], [[95, 19], [91.4, 22, 'taladro']], 'drill'],
  ['core.truth', 'chamber', 'beacon', [24, 19], [[24, 19], [29.5, 15, 'vidrio'], [34.5, 11, 'vidrio'], [37.5, 8, 'vidrio'], [44, 5]], 'lamp'],
  ['gear.glass', 'g_control', 'beacon', [38, 19], [[38, 19], [45.5, 15, 'vidrio'], [50.5, 11, 'vidrio'], [57, 8], [59.5, 8]], 'lamp'],
  ['core.gate', 'g_gate', 'beacon', [58, 19], [[58, 19], [64, 15], [70, 11], [70.4, 11, 'chispa', 'gate.vault'], [84, 11]], 'cell'],
  ['core.climb', 'u_climb', 'top', [18, 9], [[18, 9], [14, 9], [13, 18], [9.6, 24], [9.4, 24, 'sismo', 'mark.climb', -1], [3, 24]], 'seismic'],
  ['core.mouth', 'g_mouth', 'top', [33, 30], [[33, 30], [33, 30, 'sismo', 'mark.mouth'], [40, 30]], 'seismic'],
  ['core.shaft', 'shaft', 'left', [16, 45], [[16, 45], [10.5, 42], [10, 42, 'sismo', 'mark.shaft', -1], [4, 42]], 'seismic'],
  ['core.branch', 'u_junction', 'right', [28, 20], [[28, 20], [14.6, 21], [13.2, 21, 'martillo', 'hard.junction', -1], [4.5, 21]], 'hammer'],
  ['gear.shrine', 'u_shrine', 'beacon', [30, 17], [[30, 17], [30, 17, 'canta', 'choir.shrine', [[1, 34, 1], [0, 26, -1]]], [18.6, 14, 'sube'], [13, 10, 'sube'], [4, 10]], 'chime'],
];

const g = await openGame();
const failures = [];
const only = process.argv[2]?.split(',');

async function reaches([id, room, spawn, start, route], abilities) {
  await g.page.evaluate(() => window.bot?.stop());
  await g.enter(room, spawn, { abilities, flags: FLAGS });
  await g.wait(500);
  await g.page.evaluate(([x, y]) => {
    const scene = window.ferralia.game.scene.getScene('game');
    [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
    scene.miri?.destroy();
    scene.player.body.reset(x * 16, y * 16);
  }, start);
  await g.page.evaluate(installMill);
  await g.page.evaluate(installRefinery);
  await g.page.evaluate(installQuarry);
  await g.page.evaluate(() => (window.botErrand = undefined));
  await g.page.evaluate(installBot, { immortal: true, routes: { [room]: route } });
  const found = g.page.waitForFunction((id) => window.ferralia.state.data.pickups.includes(id), id, { timeout: LIMIT_MS });
  return found.then(() => true, () => false);
}

for (const item of CASES) {
  const [id, , , , , power] = item;
  if (only && !only.some((name) => id.startsWith(name))) continue;
  const powers = [...BASE, 'hook', 'wind', 'disc', 'lamp', 'drill', 'cell', 'chime', 'seismic', 'hammer'];
  const ok = (await reaches(item, powers)) || (await reaches(item, powers));
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${id}`);
  if (!ok) {
    failures.push(id);
    await g.shot(`alto-${id}`);
  }
  if (!power) continue;
  const early = await reaches(item, powers.filter((ability) => ability !== power));
  console.log(`${early ? 'FALLA' : 'bien '} · ${id} no se alcanza sin su poder`);
  if (early) failures.push(`${id} sin ${power}`);
}
await g.browser.close();
if (g.errors.length) console.error(g.errors.slice(0, 5));
console.log(failures.length ? `${failures.length} fallas: ${failures.join(', ')}` : 'Todos los secretos altos se alcanzan');
process.exit(failures.length || g.errors.length ? 1 : 0);
