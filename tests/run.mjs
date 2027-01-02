/** Juega todo lo construido, de principio a fin, y falla si algo lo impide. Uso: npm test */
import { mkdirSync, writeFileSync } from 'node:fs';
import { aurelia, AURELIA_ORDER } from './aurelia-kit.mjs';
import { installBot } from './bot.mjs';
import { installAurelia } from './bot-aurelia.mjs';
import { installHull } from './bot-hull.mjs';
import { installLedger } from './bot-ledger.mjs';
import { installMill } from './bot-mill.mjs';
import { installQuarry } from './bot-quarry.mjs';
import { installRefinery } from './bot-refinery.mjs';
import { installStorm } from './bot-storm.mjs';
import { installSunken } from './bot-sunken.mjs';
import { installVerdin } from './bot-verdin.mjs';
import { openGame } from './browser.mjs';
import { kit, LEDGER_ORDER } from './ledger-kit.mjs';
import { installPops } from './pops.mjs';
import { ROUTES } from './routes.mjs';
import { sunken, SUNKEN_ORDER } from './sunken-kit.mjs';

const ORDER = ['dump', 'sink', 'plaza', 'roofs', 'alley', 'market', 'watch', 'dock', 'chamber', 'shaft', 'dockfire', 'abyss', 'study',
  'u_gate', 'u_canal', 'u_lock', 'u_camp', 'u_sump', 'u_junction', 'u_station', 'u_archive', 'u_webs', 'u_nest', 'u_pipes', 'u_shrine', 'u_works',
  'u_vault', 'u_throne', 'u_climb', 'lantern', 'g_door', 'g_flats', 'g_inn', 'g_dunes', 'g_tracks', 'g_wall', 'g_canyon', 'g_camp', 'g_pass', 'g_shrine',
  'g_rim', 'g_field', 'g_relay', 'g_tower', 'g_control', 'g_lens', 'g_focus', 'g_cellar', 'g_mouth', 'g_bunks', 'g_sap', 'g_signal', 'g_gallery', 'g_doors', 'g_command', 'g_sunken', 'g_well', 'g_gate',
  'f_gate', 'f_yard', 'f_dorm', 'f_first', 'f_valves', 'f_bellows', 'f_sluice', 'f_pit', 'f_embers', 'f_hooks', 'f_reverse', 'f_press', 'f_lift', 'f_bridge', 't_facade', 't_archive', 't_hall', 't_lobby', 't_office', 'f_escape',
  'r_lock', 'r_shoal', 'r_boats', 'r_nets', 'r_crosses', 'r_silt', 'r_dredge', 's_quay', 's_square', 's_stairs', 's_roofs', 's_tower',
  'w_intake', 'w_glass', 'w_levels', 'w_guard', 'w_ducts', 'w_stacks', 'w_drain', 'w_frost', 'd_gate', 'd_street', 'd_square', 'd_homes', 'd_wheel',
  'c_marks', 'c_wheels', 'c_locks', 'c_cold', 'c_basin', 'c_ducts', 'h_stair', 'h_walk', 'h_ledger', 'h_hall', 'h_wall',
  'l_landing', 'l_stumps', 'l_slope', 'l_rings', 'l_flume', 'l_camp', 'l_den', 'n_square', 'm_gate', 'm_belts', 'm_weights', 'm_rails', 'm_office', 'm_drop', 'm_deck',
  'b_edge', 'b_canopy', 'b_hollow', 'b_names', 'b_spores', 'b_cabin', 'b_inside', 'b_grave', 'b_roots', 'b_heart', 'k_gate', 'k_smoke', 'k_racks', 'k_fans', 'k_ash', 'k_roof',
  'v_hall', 'v_gallery', 'v_stairs', 'v_orangery', 'v_dome', 'm_run',
  'watch', 'dock', 'p_halt', 'p_shore', 'p_pumps', 'p_spill', 'p_fire', 'p_wreck', 'p_nod', 'e_pier', 'o_gate', 'o_rows', 'o_pipes', 'o_valves', 'o_soot', 'o_beacon',
  'a_door', 'a_lockers', 'a_lamps', 'a_showers', 'a_lit', 'a_mess', 'a_engine', 'a_back', 'a_leak', 'q_foot', 'q_stairs', 'q_burn', 'q_walk', 'q_vents', 'q_office',
  'z_mouth', 'z_offices', 'z_strata', 'z_rock', 'z_lift', 'z_exit', 'plaza', 'lantern',
  'u_camp', 'j_crack', 'j_rim', 'j_carts', 'j_terrace', 'j_crane', 'j_gate', 'y_square', 'x_mouth', 'x_props', 'x_ribs', 'x_drop', 'x_low', 'x_heap',
  'i_crack', 'i_choir', 'i_dark', 'i_echo', 'i_song', 'i_well', 'i_post', 'tu_door', 'tu_hall', 'tu_beds', 'tu_wall', 'tu_hunt', 'tu_core',
  'ba_lift', 'ba_belt', 'ba_veins', 'ba_hang', 'ba_office', 'ba_beam', 'ba_run', 'y_bell', 'u_camp', 's_square', 'lantern',
  's_quay', 'li_road', 'li_lake', 'li_field', 'li_gate', 'pr_square', 'pr_ward', 'pr_yard', 'in_door', 'in_vines', 'in_twins', 'in_canopy', 'in_tray', 'in_vat',
  'me_pipes', 'me_bubbles', 'me_valves', 'me_rain', 'me_lab', 'ca_hall', 'ca_desk', 'ca_queue', 'ca_mirror', 'ca_rows', 'de_base', 'de_first', 'de_second', 'de_third', 'de_top', 'de_control', 'lantern',
  'roofs', 'te_dock', 'te_lines', 'te_storm', 'te_climb', 'te_gate', 'mi_square', 'mi_ward', 'mi_boiler', 'mi_yard', 'su_hall', 'su_beat', 'su_fuses', 'su_shaft', 'su_board', 'su_breaker', 'bo_door', 'bo_rails', 'bo_pairs', 'bo_core', 'bo_volta',
  'ja_ring', 'ja_walk', 'ja_sockets', 'ja_dark', 'ja_thunder', 'co_lobby', 'co_hall', 'co_office', 'co_kade', 'lantern',
  's_quay', 'va_shore', 'va_ribs', 'va_wreck', 'va_hull', 'va_bunks', 'gr_stand', 'gr_mess', 'di_gate', 'di_crane', 'di_yard', 'di_tarp', 'so_door', 'so_fans', 'so_plates', 'so_tower', 'so_remache', 'ask_room',
  'di_tarp', 'di_slip', 'cu_quay', 'cu_1', 'cu_2', 'cu_3', 'cu_4', 'cu_deck', 'al_ramp', 'al_hold', 'al_tower', 'al_bridge', 'al_deck', 'al_sea', 'gr_stand', 'lantern', 'ask_hall', 'study', 'lantern',
  'po_first', 'po_slope', 'po_bridge', 'po_last', 'bi_cell', 'bi_row', 'bi_sump', 'bi_tanks', 'bi_shelf', 'bi_tank', 'en_door', 'en_hall', 'st_gate', 'st_doors', 'st_beds', 'st_shelf', 'st_silo', 'st_weigh', 'st_grano', 'lantern', 'st_grano', 'st_lift',
  'bk_desks', 'bk_stairs', 'bk_ink', 'bk_tinta', 'bk_vault', 'bk_aire', 'dk_hatch', 'dk_mast', 'dk_boats', 'dk_bow', 'fo_sink', 'fo_lock', 'ask_hall', 'study', ...SUNKEN_ORDER, ...AURELIA_ORDER];
/** Estado de quien ya terminó el prólogo, para probar solo el capítulo 1 con --desde=sala. */
const DONE = { abilities: ['dash', 'spark'], flags: ['prologue.done', 'garm.fell', 'garm.dead', 'alley.done', 'sink.gate', 'roofs.gate', 'market.hacked', 'P-07', 'P-08'] };
const STUCK_MS = Number(process.env.STUCK_MS ?? 60_000);
const BOSS_ROOMS = ['dock', 'dockfire', 'u_sump', 'u_nest', 'u_vault', 'u_throne', 'u_archive', 'g_pass', 'g_lens', 'g_command', 'g_well', 'g_relay', 'f_pit', 'f_press', 'f_bridge', 't_hall', 't_office', 'f_hooks', 'f_reverse', 'f_lift', 't_facade',
  'r_shoal', 'r_boats', 'r_nets', 'r_silt', 'r_dredge', 's_tower', 'w_drain', 'c_basin', 'h_hall', 'h_wall', 'l_camp', 'l_den', 'm_deck', 'b_heart', 'k_roof', 'v_dome', 'm_run', 'p_nod', 'o_valves', 'a_showers', 'a_leak', 'q_office', 'z_lift', 'z_exit', 'x_heap', 'i_post', 'tu_core', 'ba_office', 'ba_beam', 'ba_run', 'y_bell', 'i_choir', 'i_song',
  'in_vat', 'me_lab', 'ca_mirror', 'de_top', 'pr_square', 'de_control', 'su_breaker', 'bo_volta', 'ja_thunder', 'co_kade', 'mi_boiler', 'mi_square', 'lantern', 'va_shore', 'va_hull', 'gr_stand', 'gr_mess', 'di_tarp', 'so_remache', 'cu_deck', 'al_deck', 'al_sea', 'po_last', 'bi_cell', 'bi_tank', 'en_hall', 'st_grano', 'bk_tinta', 'bk_aire', 'dk_boats', 'dk_bow', 'rf_sentinel', 'pz_choir', 'as_diver', 're_cerberus', 'si_last', 'ar_sibyl', 'up_run'];

mkdirSync('/tmp/shots', { recursive: true });
const g = await openGame();
const from = process.argv.find((arg) => arg.startsWith('--desde='))?.slice(8);
if (from && ORDER.indexOf(from) > ORDER.indexOf('u_nest')) DONE.abilities.push('dive');
/** El agarre lo deja Rattigan: sin él, de la sala que sigue no se sale. */
if (from === 'u_climb') DONE.abilities.push('grip');
/** El capítulo 10 tiene su propio estado: lo que le quitaron y lo que recuperó en cada sala. */
const TENTH = LEDGER_ORDER.includes(from);
const NINTH = /^(va|gr|di|so|cu|al)_/.test(from ?? '');
const EIGHTH = NINTH || /^(te|mi|su|bo|ja|co)_/.test(from ?? '');
const SEVENTH = EIGHTH || /^(li|pr|in|me|ca|de)_/.test(from ?? '');
const SIXTH = SEVENTH || /^([jyxi]|tu|ba)_/.test(from ?? '');
const FIFTH = SIXTH || /^[peoaqz]_/.test(from ?? '');
const FOURTH = FIFTH || /^[lnmbkv]_/.test(from ?? '');
const THIRD = FOURTH || /^[rswdch]_/.test(from ?? '');
if (THIRD || /^[gft]_/.test(from ?? '')) {
  DONE.abilities.push('grip');
  DONE.flags.push('C1-06', 'miri.base');
}
/** Hechos y poderes extra, para empezar en medio del Yermo: --poderes=mantle,charge */
/** En Crisol se entra con todo lo del Yermo. */
if (THIRD || /^[ft]_/.test(from ?? '')) {
  DONE.abilities.push('mantle', 'charge', 'recall', 'counter', ...(THIRD || /^t_|escape/.test(from) ? ['ember', 'boots'] : []));
  DONE.flags.push('C2-01', 'C2-02', 'C2-inn', 'C2-wall', 'caravan.dead', 'mantle.got', 'C2-back', 'C2-north-go', 'mirrors.done', 'order.dead', 'breaker.dead', 'C2-well', 'C2-05', 'C2-06', 'charge.core', 'crisol.gate');
}
/** El capítulo 3 empieza con la fábrica fría; cada parte suma lo que dejó la anterior. */
if (THIRD) {
  const past = (room) => ORDER.indexOf(from) > ORDER.indexOf(room);
  DONE.abilities.push('lance', 'ricochet', ...(past('r_dredge') ? ['rise'] : []), ...(past('w_frost') ? ['frost'] : []), ...(past('d_square') ? ['sound'] : []), ...(past('c_basin') ? ['roll'] : []));
  DONE.flags.push('colada.dead', 'brakk.dead', 'ossia.dead', 'crisol.fallen', 'C2-13', 'C2-14', 'C2-15', 'C2-16', 'ch2.done', 'C3-01', 'C3-beacons', ...(past('s_tower') ? ['ines.dead', 'C3-05'] : []), ...(past('d_wheel') ? ['C3-recall-wheel'] : []));
}
/** El capítulo 4 sale de la Linterna con el paquete para Miri. */
if (FOURTH) {
  const past = (room) => ORDER.indexOf(from) > ORDER.indexOf(room);
  DONE.abilities.push(...(past('m_deck') ? ['hook'] : []), ...(past('b_heart') ? ['wind'] : []), ...(past('v_dome') ? ['disc'] : []));
  DONE.flags.push('corwen.dead', 'C3-12', 'C3-13', 'C3-14', 'ch3.done', 'C4-01', 'C4-02', ...(past('l_landing') ? ['C4-03'] : []), ...(past('l_den') ? ['carcoma.dead'] : []), ...(past('n_square') ? ['C4-nudo'] : []), ...(past('m_office') ? ['C4-ledger'] : []),
    ...(past('m_deck') ? ['hackett.dead', 'C4-mill'] : []), ...(past('b_grave') ? ['C4-cabin', 'C4-grave'] : []), ...(past('b_heart') ? ['roots.dead'] : []), ...(past('k_roof') ? ['ines2.dead'] : []), ...(past('v_dome') ? ['cardo.dead'] : []));
}
/** El capítulo 5 empieza en el tren, con todo lo anterior. */
if (FIFTH) {
  const past = (room) => ORDER.lastIndexOf(from) > ORDER.lastIndexOf(room);
  DONE.abilities.push(...(past('o_beacon') ? ['lamp'] : []), ...(past('q_office') ? ['drill'] : []));
  DONE.flags.push('mill.fallen', 'C4-run', 'C4-after', 'C4-end', 'C4-pin', 'ch4.done', 'C5-01', 'C5-02', ...(past('p_halt') ? ['C5-03'] : []), ...(past('p_nod') ? ['nodder.dead'] : []), ...(past('e_pier') ? ['C5-04'] : []), ...(past('o_beacon') ? ['C5-06'] : []),
    ...(past('a_showers') ? ['C5-showers-end'] : []), ...(past('a_leak') ? ['leak.dead', 'C5-leak-end', 'C5-09'] : []), ...(past('q_office') ? ['mabel.dead'] : []), ...(past('z_lift') ? ['varga.dead'] : []));
}
/** El capítulo 6 empieza en el campamento, con la pared abierta. */
if (SIXTH) {
  const past = (room) => ORDER.lastIndexOf(from) > ORDER.lastIndexOf(room);
  DONE.abilities.push(...(past('i_choir') ? ['chime'] : []), ...(past('i_post') ? ['seismic'] : []), ...(past('ba_office') ? ['hammer'] : []));
  DONE.flags.push('C5-10', 'pit.closed', 'C5-11', 'C5-12', 'C5-pin', 'ch5.done', 'C6-01', 'C6-02', ...(past('y_square') ? ['C6-gate', 'C6-04'] : []), ...(past('x_heap') ? ['heap.dead'] : []), ...(past('i_post') ? ['grit.dead', 'C6-grit-end'] : []),
    ...(past('tu_core') ? ['awoken.dead'] : []), ...(past('ba_office') ? ['basalto.dead'] : []), ...(past('ba_beam') ? ['C6-beam', 'C6-beam-end'] : []), ...(past('ba_run') ? ['vein.out'] : []));
}
/** El capítulo 7 empieza donde el carro de Verdín deja a Rook. */
if (SEVENTH) {
  const past = (room) => ORDER.lastIndexOf(from) > ORDER.lastIndexOf(room);
  DONE.abilities.push(...(past('me_lab') ? ['seal'] : []));
  DONE.flags.push('C6-pin', 'ch6.done', 'C7-01', ...(past('li_gate') ? ['C7-02', 'C7-03'] : []), ...(past('pr_ward') ? ['C7-04'] : []), ...(past('in_vat') ? ['C7-05', 'culture.dead', 'C7-radio-1'] : []), ...(past('me_lab') ? ['C7-06', 'fango.dead', 'C7-radio-2'] : []),
    ...(past('ca_mirror') ? ['nine.dead'] : []), ...(past('ca_rows') ? ['C7-08'] : []), ...(past('de_base') ? ['C7-09'] : []), ...(past('de_top') ? ['lucanne.dead'] : []));
}
/** El capítulo 8 empieza en la cabina de los Tejados. */
if (EIGHTH) {
  const past = (room) => ORDER.lastIndexOf(from) > ORDER.lastIndexOf(room);
  DONE.abilities.push('mirror', ...(past('bo_volta') ? ['phase'] : []), ...(past('ja_thunder') ? ['storm'] : []));
  DONE.flags.push('C7-10', 'C7-11', 'C7-12', 'C7-13', 'C7-pin', 'ch7.done', 'C8-01', ...(past('te_dock') ? ['C8-02'] : []), ...(past('te_gate') ? ['C8-03'] : []), ...(past('mi_square') ? ['C8-04'] : []), ...(past('mi_ward') ? ['C8-05'] : []),
    ...(past('su_breaker') ? ['switcher.dead'] : []), ...(past('bo_volta') ? ['volta.dead', 'C8-lend'] : []), ...(past('ja_thunder') ? ['C8-08', 'C8-09', 'thunder.dead', 'C8-wake'] : []), ...(past('co_office') ? ['C8-10'] : []));
}
/** El capítulo 9 empieza donde la Draga llega al mar. */
if (NINTH) {
  const past = (room) => ORDER.lastIndexOf(from) > ORDER.indexOf(room, ORDER.indexOf('va_shore'));
  DONE.abilities.push(...(past('so_remache') ? ['sprint'] : []));
  DONE.flags.push('kade.dead', 'C8-12', 'C8-13', 'C8-14', 'C8-pin', 'ch8.done', 'C9-01', 'C9-02', ...(past('va_shore') ? ['C9-03'] : []), ...(past('va_wreck') ? ['bulk.wreck'] : []), ...(past('va_hull') ? ['hulk.dead'] : []), ...(past('va_bunks') ? ['C9-memory'] : []),
    ...(past('gr_mess') ? ['C9-06', 'C9-ines', 'C9-ines-out'] : []), ...(past('di_yard') && /^so_|di_slip|cu_|al_/.test(from) ? ['C9-08'] : []), ...(past('so_remache') ? ['remache.dead', 'C9-remache-end', 'C9-ask', 'C9-part-2'] : []),
    ...[1, 2, 3, 4].flatMap((n) => (past(`cu_${n}`) ? [`hull.${n}`, `C9-rec-${n}`] : [])), ...(past('cu_deck') ? ['buyers.dead', 'C9-buyers-end'] : []), ...(past('al_ramp') ? ['C9-ramp'] : []));
}
if (TENTH) Object.assign(DONE, kit(from));
/** El capítulo 11 empieza en la esclusa, con todo de vuelta. */
if (SUNKEN_ORDER.includes(from) && from !== 'lantern') Object.assign(DONE, sunken(from));
/** El capítulo 12 empieza en la estación del funicular. */
if (AURELIA_ORDER.includes(from)) Object.assign(DONE, aurelia(from));
DONE.abilities.push(...(process.argv.find((arg) => arg.startsWith('--poderes='))?.slice(10).split(',') ?? []));
const spawn = process.argv.find((arg) => arg.startsWith('--entrada='))?.slice(10);
if (from) await g.enter(from, spawn ?? (from === 'u_gate' ? 'top' : AURELIA_ORDER.includes(from) ? await g.page.evaluate((id) => Object.keys(window.ferralia.rooms.get(id).spawns)[0], from) : 'right'), { ...DONE, flags: [...DONE.flags, ...(process.argv.find((arg) => arg.startsWith('--hechos='))?.slice(9).split(',') ?? [])] });
else await g.enter('dump', 'start');
await g.page.evaluate(installMill);
await g.page.evaluate(installRefinery);
await g.page.evaluate(installQuarry);
await g.page.evaluate(installVerdin);
await g.page.evaluate(installStorm);
await g.page.evaluate(installHull);
await g.page.evaluate(installLedger);
await g.page.evaluate(installSunken);
/** --final=rust elige el otro final. */
await g.page.evaluate(installAurelia, { choice: process.argv.find((arg) => arg.startsWith('--final='))?.slice(8) ?? 'dawn' });
/** Con --saltos=archivo se anota todo lo que aparece o desaparece de golpe. */
const pops = process.argv.find((arg) => arg.startsWith('--saltos='))?.slice(9);
if (pops) await g.page.evaluate(installPops);
const keepPops = async () => pops && writeFileSync(pops, JSON.stringify(await g.page.evaluate(() => window.pops)));
await g.page.evaluate(installBot, { immortal: !process.argv.includes('--mortal'), routes: ROUTES });

/** Con --pelicula=carpeta se guardan cuadros mientras hay una escena, para revisar a ojo cómo entra y sale cada cosa. */
const film = process.argv.find((arg) => arg.startsWith('--pelicula='))?.slice(11);
const FRAME_MS = 220;
let filming = Boolean(film);
if (film) {
  mkdirSync(film, { recursive: true });
  void (async () => {
    for (let n = 0; filming; ) {
      const [busy, room] = await g.page.evaluate(() => {
        const scene = window.ferralia.game.scene.getScene('game');
        return [scene.locked || scene.player?.frozen, scene.room?.def.id];
      }).catch(() => [false]);
      if (busy) await g.page.screenshot({ type: 'jpeg', quality: 70, path: `${film}/${String(n++).padStart(5, '0')}-${room}.jpg` }).catch(() => undefined);
      await g.wait(FRAME_MS).catch(() => undefined);
    }
  })();
}

/** Pisar tantas veces la misma sala es dar vueltas; el Parador, la más transitada, se pisa seis. */
const MAX_VISITS = 12;

/** Detiene la prueba al llegar a una sala: --hasta=sala */
const until = process.argv.find((arg) => arg.startsWith('--hasta='))?.slice(8);
const seen = [];
let since = Date.now();
let failure = '';
const begun = Date.now();
/** Con --brujula se compara la sala que ella propone con la que de verdad sigue. */
const guided = process.argv.includes('--brujula');
if (guided) await g.page.evaluate(() => (window.ferralia.settings.compass = true));
let advice;
let advised = 0;
const astray = [];
while (!failure) {
  await g.wait(400);
  const info = await g.info();
  if (info.flags.includes('ch12.done') && info.room === 've_hall') {
    seen.push(info.room);
    break;
  }
  if (until && info.room === until) break;
  if (guided && seen.at(-1) !== info.room && advice?.next) {
    if (advice.next === info.room) advised++;
    else {
      astray.push(`${seen.at(-1)}: propuso ${advice.next}, siguió ${info.room}`);
      console.log(`  brújula · ${astray.at(-1)}`);
    }
  }
  if (guided) advice = await g.page.evaluate(() => ({ ...window.ferralia.game.scene.getScene('game').compass?.guide }));
  if (seen.at(-1) !== info.room) {
    seen.push(info.room);
    await keepPops();
    since = Date.now();
    console.log(`${Math.round((Date.now() - begun) / 1000)} s · ${info.room} · daño acumulado ${await g.page.evaluate(() => window.bot.log.hurts)}`);
  }
  if (seen.filter((room) => room === info.room).length > MAX_VISITS) failure = `Da vueltas entre salas: ${seen.slice(-4).join(', ')}`;
  if (Date.now() - since > (BOSS_ROOMS.includes(info.room) || AURELIA_ORDER.includes(info.room) || /^f[abz]_/.test(info.room) ? STUCK_MS * 3 : STUCK_MS)) failure = `Atascado: ${JSON.stringify({ ...info, flags: info.flags.slice(-6) })}`;
}
if (failure) {
  await g.shot(`atasco-${from ?? 'todo'}`);
  console.log('Paso:', JSON.stringify(await g.page.evaluate(() => {
    const { player, molten, combat } = window.ferralia.game.scene.getScene('game');
    return { step: window.__s?.(), facing: player.facing, speed: [Math.round(player.body.velocity.x), Math.round(player.body.velocity.y)], grounded: player.grounded, pools: molten?.pools.map(({ surface }) => Math.round(surface / 16)), foes: combat.enemies.map(({ kind, x, y }) => [kind, Math.round(x / 16), Math.round(y / 16)]) };
  })));
}
filming = false;
await keepPops();
if (!failure) await g.shot('credits');
console.log('Armas:', JSON.stringify(await g.page.evaluate(() => window.ferralia.state.data.xp)), 'misiones cumplidas:', await g.page.evaluate(() => window.ferralia.state.data.flags.filter((flag) => /^quest\.\w+$/.test(flag)).join(', ')));
const missing = ORDER.slice(from ? ([...SUNKEN_ORDER, ...AURELIA_ORDER].includes(from) ? ORDER.lastIndexOf(from) : ORDER.indexOf(from)) : 0, until ? ORDER.indexOf(until) : undefined).filter((room) => !seen.includes(room));
await g.browser.close();
if (guided) console.log(`Brújula: ${advised} aciertos, ${astray.length} diferencias`);
if (failure) console.error(failure);
if (missing.length) console.error('Salas sin visitar:', missing.join(', '));
if (g.errors.length) console.error('Errores:', g.errors.slice(0, 5));
const ok = !failure && !missing.length && !g.errors.length;
console.log(ok ? 'Partida completa sin errores' : 'La prueba falló');
process.exit(ok ? 0 : 1);
