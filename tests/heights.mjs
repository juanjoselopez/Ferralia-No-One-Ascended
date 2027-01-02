/**
 * Secretos que piden el Garfio, el Viento, el Disco, el Foco, el Taladro, la Celda mayor, la Resonancia, las Cargas
 * o el Martillo, donde estén.
 * El jugador automático sigue una ruta corta hasta cada uno; sin el poder, la misma ruta no debe alcanzar.
 * Para repetir solo algunos: node tests/heights.mjs gear.nets,core.
 */
import { installHull } from './bot-hull.mjs';
import { installLedger } from './bot-ledger.mjs';
import { installMill } from './bot-mill.mjs';
import { installQuarry } from './bot-quarry.mjs';
import { installRefinery } from './bot-refinery.mjs';
import { installStorm } from './bot-storm.mjs';
import { installVerdin } from './bot-verdin.mjs';
import { installBot } from './bot.mjs';
import { openGame } from './browser.mjs';

const BASE = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'recall', 'counter', 'ember', 'boots', 'lance', 'ricochet', 'rise', 'frost', 'sound', 'roll', 'mines'];
const FLAGS = ['prologue.done', 'C1-06', 'miri.base', 'garm.dead', 'garm.fell', 'alley.done', 'roofs.gate', 'market.hacked', 'P-07', 'P-08', 'crisol.fallen', 'river.free', 'C2-01', 'C2-02', 'C2-heat', 'C2-inn', 'C2-14', 'C2-15', 'C2-16', 'C2-north-go', 'mirrors.done', 'gully.dead',
  'C3-01', 'C3-beacons', 'C3-nets', 'C3-05', 'ines.dead', 'C3-12', 'C3-13', 'C3-14', 'ch3.done', 'C4-01', 'C4-02', 'C4-03', 'C4-ribbon', 'C4-logs', 'C4-rings', 'C4-flume', 'C4-camp', 'carcoma.dead', 'C4-nudo', 'C4-mill', 'C4-belts', 'C4-weights', 'C4-ledger', 'hackett.dead',
  'C4-edge', 'C4-hook', 'C4-names', 'C4-spores', 'C4-cabin', 'C4-envelope', 'C4-grave', 'C4-roots', 'roots.dead', 'C4-kiln', 'C4-soot', 'C4-list', 'ines2.dead', 'C4-manor', 'C4-orangery', 'cardo.dead', 'mill.fallen', 'C4-run', 'C4-after', 'C4-end', 'C4-pin', 'ch4.done'];
/** En Verdín, además, las escenas de paso ya ocurrieron. */
const VERDIN = ['C5-03', 'ch5.done', 'C6-pin', 'ch6.done', 'C7-01', 'C7-02', 'C7-wash', 'C7-stump', 'C7-03', 'C7-04', 'C7-05', 'C7-06', 'C7-07', 'C7-radio-1', 'C7-radio-2', 'C7-aseptic', 'C7-doubt', 'C7-memory-1', 'C7-memory-2', 'C7-memory-3', 'C7-08', 'C7-09', 'C7-climb-1', 'C7-climb-2', 'C7-climb-3'];
/** Y en la Central, todo menos el final: Eco ya despertó. */
const CENTRAL = ['C7-10', 'C7-11', 'C7-12', 'C7-13', 'ch7.done', 'C8-01', 'C8-02', 'C8-storm', 'C8-03', 'C8-04', 'C8-05', 'C8-fence', 'C8-pulse', 'C8-06', 'C8-overload', 'C8-switcher', 'switcher.dead', 'C8-post', 'C8-volta', 'volta.dead', 'C8-lend', 'C8-08', 'C8-09', 'C8-thunder', 'thunder.dead', 'C8-wake', 'C8-lobby', 'C8-stray', 'C8-toll'];
/** El Astillero, con sus escenas ya vistas. */
const HARBOR = ['C8-12', 'C8-13', 'C8-14', 'ch8.done', 'C9-01', 'C9-02', 'C9-03', 'hulk.dead', 'C9-memory', 'C9-06', 'C9-ines', 'C9-ines-out', 'C9-08', 'remache.dead', 'C9-remache-end', 'C9-ask', 'C9-part-2', 'C9-rec-1', 'C9-rec-2', 'C9-rec-3', 'C9-rec-4', 'buyers.dead', 'C9-buyers-end', 'C9-15'];
const HULL = /^(va|gr|di|so|cu|al)_/;
const STORM = /^(te|mi|su|bo|ja|co|va|gr|di|so|cu|al)_/;
const LATE = /^(li|pr|in|me|ca|de|te|mi|su|bo|ja|co|va|gr|di|so|cu|al)_/;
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
  ['gear.sump', 'u_junction', 'right', [44, 36], [[44, 36], [53, 36]], 'seal'],
  ['gear.webs.deep', 'u_webs', 'left', [40, 25], [[40, 25], [53, 25]], 'seal'],
  ['gear.pipes.deep', 'u_pipes', 'right', [20, 25], [[20, 25], [4.5, 25]], 'seal'],
  ['core.relay', 'g_relay', 'right', [72, 19], [[72, 19], [74, 19, 'refleja', 'mirror.relay', 1], [73, 15, 'sube'], [78, 11, 'sube'], [83, 11]], 'mirror'],
  ['core.control', 'g_control', 'left', [24, 19], [[24, 19], [26, 19, 'refleja', 'mirror.control', 1], [17.6, 14, 'sube'], [11, 9, 'sube'], [4, 9]], 'mirror'],
  ['gear.lake', 'li_lake', 'left', [55.5, 21], [[55.5, 21], [63.5, 20, 'sube'], [60.5, 14, 'sube']]],
  ['core.lake', 'li_lake', 'right', [76, 33], [[76, 33], [70, 28, 'sube']], 'seal'],
  ['core.fence', 'li_gate', 'left', [26, 22], [[26, 22], [27, 17, 'sube'], [30, 12, 'sube'], [35.5, 6, 'sube']]],
  ['relic.22', 'li_hut', 'door', [18, 19], [[18, 19], [22, 15, 'sube'], [28, 12, 'sube'], [37, 12]]],
  ['sleeve.1', 'li_field', 'right', [73, 18], [[73, 18], [78, 14, 'sube'], [86, 11, 'sube'], [88, 11]]],
  ['sleeve.2', 'pr_yard', 'left', [50, 22], [[50, 22], [54, 16, 'sube'], [60, 12, 'sube'], [65, 9, 'sube'], [73, 9]]],
  ['core.house', 'in_door', 'right', [47, 19], [[47, 19], [51, 15, 'sube'], [56, 11, 'sube'], [64, 11]]],
  ['sleeve.3', 'in_vines', 'top', [28, 27], [[28, 27], [35, 23, 'sube'], [46.5, 23]]],
  ['gear.twins', 'in_twins', 'right', [80, 15], [[80, 15], [85, 12, 'sube'], [94, 7, 'sube'], [99, 7]]],
  ['gear.canopy.glass', 'in_canopy', 'right', [76, 18], [[76, 18], [62, 8, 'gancho', [1]]], 'hook'],
  ['sleeve.4', 'in_tray', 'right', [72, 22], [[72, 22], [68.5, 17, 'sube'], [72, 12, 'sube'], [86, 12]]],
  ['gear.bubbles', 'me_bubbles', 'top', [5, 26], [[5, 26], [8, 22, 'sube'], [10.5, 18, 'sube'], [14, 15, 'sube'], [8, 12, 'sube'], [4, 12]]],
  ['core.valves', 'me_valves', 'left', [54, 30], [[52, 30], [54, 30, 'llave'], [76, 30, 'aguarda', 'rust.valves'], [84, 30]]],
  ['item.order', 'me_store', 'door', [32, 19], [[32, 19], [36, 15, 'sube'], [42, 12, 'sube'], [53, 12]]],
  ['gear.rain', 'me_rain', 'right', [51, 18], [[51, 18], [54, 14, 'sube'], [60, 10, 'sube'], [65, 10]]],
  ['sleeve.6', 'ca_desk', 'left', [46, 22], [[46, 22], [50, 17, 'sube'], [56, 12, 'sube'], [65, 12]]],
  ['core.queue', 'ca_queue', 'right', [80, 16], [[80, 16], [88, 15, 'sube'], [94, 11, 'sube'], [95, 11]]],
  ['core.second', 'de_second', 'top', [22, 28], [[22, 28], [15, 24, 'sube'], [8, 24]]],
  ['relic.24', 'de_second', 'bottom', [28, 50], [[28, 50], [56, 50]]],
  ['gear.shrine', 'u_shrine', 'beacon', [30, 17], [[30, 17], [30, 17, 'canta', 'choir.shrine', [[1, 34, 1], [0, 26, -1]]], [18.6, 14, 'sube'], [13, 10, 'sube'], [4, 10]], 'chime'],
  // Capítulo 8, y lo que abren sus poderes en zonas anteriores.
  ['gear.awning', 'market', 'left', [16.6, 10], [[16.6, 10], [22.7, 6, 'sube'], [28, 6, 'fase', 24], [30, 6]], 'phase'],
  ['core.fall', 'chamber', 'fall', [3, 19], [[3, 19], [1, 1.6, 'muro-'], [11, 5, 'planea'], [16, 5, 'fase', 13], [18, 5]], 'phase'],
  ['core.loft', 'u_station', 'left', [66, 19], [[66, 19], [65.4, 19, 'arco', 'station.bridge', -1], [63.4, 15, 'sube'], [59.6, 4, 'muro-'], [62.6, 5, 'planea'], [69, 5]], 'arc'],
  ['core.siren', 't_hall', 'right', [62, 19], [[62, 19], [61, 19, 'nodo', 'siren.circuit'], [60, 5, 'muro-'], [64, 5, 'planea'], [72, 5]], 'storm'],
  ['gear.line', 'te_lines', 'left', [47, 20], [[47, 20], [58, 31, 'cae']]],
  ['stray.1', 'te_lines', 'left', [45, 20], [[45, 20], [44, 14, 'sube']]],
  ['core.storm', 'te_storm', 'right', [76, 22], [[76, 22], [80, 17, 'sube'], [88, 12, 'sube']]],
  ['gear.pylon', 'te_climb', 'bottom', [22, 17], [[22, 17], [45, 24, 'cable', 24, true], [48, 24]]],
  ['relic.25', 'te_climb', 'bottom', [13, 21], [[13, 21], [8.5, 17, 'sube'], [4, 13, 'sube']]],
  ['core.yard', 'mi_yard', 'left', [44.6, 12], [[44.6, 12], [50, 12, 'fase', 47], [61.5, 12]], 'phase'],
  ['stray.3', 'mi_yard', 'left', [23, 20], [[23, 20], [16, 15, 'sube']]],
  ['gear.beat', 'su_beat', 'left', [71, 13], [[68.5, 22, 'late', 'lit'], [74, 13, 'sube']]],
  ['stray.4', 'su_beat', 'right', [100, 26], [[100, 26], [106.5, 22, 'sube']]],
  ['core.fuses', 'su_fuses', 'left', [20, 26], [[20, 26], [22, 26, 'reparto', true], [33, 26], [44, 26, 'reparto', true], [58, 26], [60, 26, 'reparto', false], [62.4, 26, 'reparto', true], [60, 26, 'reparto', true], [50, 26], [18, 26], [15.6, 21, 'sube'], [13.4, 17, 'sube'], [8.6, 16, 'sube'], [4, 16]]],
  ['relic.26', 'su_shaft', 'top', [38, 20], [[38, 20], [41, 36, 'cae']]],
  ['hand.1', 'su_shaft', 'top', [21.5, 27], [[21.5, 27], [10.5, 26, 'late', 'shade'], [4, 20, 'sube']]],
  ['blind.3', 'bo_door', 'right', [82, 23], [[82, 23], [76, 18, 'sube']]],
  ['gear.coil', 'bo_rails', 'left', [76.5, 21], [[76.5, 21, 'poste', 'plus'], [98, 26, 'techo', 77.6]]],
  ['stray.5', 'bo_rails', 'left', [52, 21], [[52, 21], [56.5, 16, 'sube']]],
  ['core.pairs', 'bo_pairs', 'left', [55, 24], [[55, 24], [58, 24, 'poste', 'minus'], [63.6, 11, 'iman', 69], [60, 11]]],
  ['gear.windings', 'bo_core', 'bottom', [20, 60], [[20, 60], [40, 60]]],
  ['hand.2', 'bo_core', 'bottom', [10.5, 35], [[10.5, 35], [4, 30, 'sube']]],
  ['gear.cage', 'ja_walk', 'left', [47.4, 19], [[47.4, 19], [53.5, 14, 'sube']]],
  ['core.sockets', 'ja_sockets', 'left', [35, 17], [[35, 17], [43, 12, 'sube']]],
  ['stray.6', 'ja_dark', 'left', [48, 21], [[48, 21], [42.5, 16, 'sube']]],
  ['gear.crown', 'co_hall', 'left', [50, 19], [[50, 19], [44.4, 18, 'sube'], [47, 14, 'sube'], [48.5, 14]]],
  ['relic.27', 'co_attic', 'door', [28, 18], [[28, 18], [35, 15, 'sube'], [42, 14, 'sube'], [54, 14]]],
  ['core.attic', 'co_attic', 'door', [28, 22], [[28, 22], [55, 22]]],
  // Astillero Coraza.
  ['bottle.1', 'va_shore', 'beacon', [48, 21], [[48, 21], [52, 17, 'sube'], [58, 15, 'sube'], [65, 15]]],
  ['drawing.1', 'va_ribs', 'right', [81, 26], [[81, 26], [86.4, 20, 'sube']]],
  ['bottle.2', 'va_ribs', 'right', [88, 20], [[88, 20], [93.4, 15, 'sube']]],
  ['gear.ribs', 'va_ribs', 'left', [38, 13], [[38, 13], [63, 13, 'corre']], 'sprint'],
  ['drawing.2', 'va_wreck', 'left', [17, 34], [[17, 34], [7, 30, 'sube'], [3.4, 30]]],
  ['core.lyingship', 'va_wreck', 'left', [36, 24], [[36, 24], [44, 21, 'sube'], [52.4, 16, 'sube']]],
  ['relic.28', 'va_wreck', 'left', [51, 16], [[51, 16], [42, 11, 'sube'], [30, 11, 'sube'], [28.6, 11]]],
  ['drawing.8', 'gr_stand', 'right', [89, 21], [[89, 21], [95, 17, 'sube'], [95, 12, 'sube']]],
  ['core.drydock', 'di_gate', 'left', [21, 24], [[21, 24], [18, 13, 'monta', 'crane.gate', 22], [17, 13]]],
  ['drawing.3', 'di_crane', 'left', [24, 30], [[24, 30], [39.5, 14, 'monta', 'crane.a', 24], [40, 14]]],
  ['gear.twocranes', 'di_crane', 'left', [54, 30], [[54, 30], [67, 14, 'monta', 'crane.b', 55], [78.4, 11, 'sube']]],
  ['core.containers', 'di_yard', 'left', [64, 27], [[64, 27], [61, 17, 'hamaca', 2, 64.6]]],
  ['gear.swing', 'di_yard', 'right', [100, 20], [[100, 20], [111, 17, 'sube']]],
  ['drawing.4', 'di_tarp', 'left', [42, 24], [[42, 24], [46.4, 18, 'sube'], [54, 12, 'sube'], [60, 12]]],
  ['stroke.1', 'di_stack', 'door', [16, 31], [[16, 31], [8, 40, 'cae'], [5, 40]]],
  ['relic.29', 'di_stack', 'door', [21, 56], [[21, 56], [7, 21, 'monta', 'crane.stack', 23], [4, 21]]],
  ['core.slip', 'di_slip', 'left', [40, 20], [[40, 20], [55, 12, 'gancho', [0]]], 'hook'],
  ['stroke.2', 'so_door', 'lift', [26, 22], [[26, 22], [31.5, 17, 'sube'], [38, 12, 'sube'], [43, 12]]],
  ['gear.extractors', 'so_fans', 'left', [34, 13], [[34, 13], [53, 13]]],
  ['drawing.5', 'so_fans', 'left', [54, 13], [[54, 13], [62, 17, 'sube'], [74, 12, 'sube'], [76, 12]]],
  ['core.plates', 'so_plates', 'right', [76, 24], [[76, 24], [78, 24, 'losa', 'strut.step'], [86.6, 24], [82.4, 18, 'sube'], [89, 12, 'sube']]],
  ['gear.scaffold', 'so_tower', 'left', [12, 23], [[12, 23], [5, 18, 'sube']]],
  ['bottle.6', 'cu_quay', 'beacon', [54, 24], [[54, 24], [57, 18, 'sube'], [64, 14, 'sube'], [67, 14]]],
  ['drawing.6', 'cu_quay', 'beacon', [87, 24], [[87, 24], [91, 18, 'sube'], [99, 13, 'sube']]],
  ['relic.30', 'cu_2', 'door', [14, 22], [[14, 22], [25, 13, 'gancho', [0]]]],
  // Donde ya se había estado: la Carrera límite rompe mamparos; el Riel, puertas blindadas.
  ['gear.buried', 'dump', 'start', [19, 19], [[19, 19], [2.4, 19, 'corre']], 'sprint'],
  ['gear.freight', 'f_yard', 'left', [63.5, 8], [[63.5, 8], [83, 8, 'corre']], 'sprint'],
  ['gear.mezzanine', 'tu_hall', 'left', [53, 12], [[53, 12], [71.6, 12, 'corre']], 'sprint'],
  ['core.deaf', 'tu_hunt', 'left', [80, 12], [[80, 12], [80, 12, 'riel', 'blast.hunt', 1], [89, 12]], 'rail'],
  ['core.sapper', 'g_sap', 'right', [88, 11], [[88, 11], [88, 11, 'riel', 'blast.sap', 1], [96, 11]], 'rail'],
  ['core.rampart', 'h_walk', 'right', [102, 18], [[102, 18], [106, 13, 'sube'], [110, 8, 'sube'], [110, 8, 'riel', 'blast.walk', 1], [118, 8]], 'rail'],
  ['gear.turnstile', 'u_station', 'left', [92.4, 19], [[92.4, 16, 'sube'], [96.6, 12, 'sube'], [96.6, 12, 'tira', 'grate.turnstile', 1], [105.6, 12]], 'shackle'],
  ['core.cabinet', 't_archive', 'left', [5.4, 19], [[5.4, 16, 'sube'], [9.6, 12, 'sube'], [9.6, 12, 'tira', 'grate.cabinet', 1], [18.6, 12]], 'shackle'],
  ['core.pumproom', 's_pump', 'door', [8.4, 19], [[8.4, 16, 'sube'], [12.6, 12, 'sube'], [12.6, 12, 'tira', 'grate.pumproom', 1], [21.6, 12]], 'shackle'],
  ['gear.margin', 'h_ledger', 'left', [24.4, 19], [[24.4, 16, 'sube'], [28.6, 12, 'sube'], [28.6, 12, 'canje', 0, 1], [37.6, 12]], 'swap'],
  ['core.bunk', 'f_dorm', 'left', [67.5, 21], [[62.4, 18, 'sube'], [66.6, 14, 'sube'], [66.6, 14, 'canje', 0, 1], [75.6, 14]], 'swap'],
  ['core.stock', 'me_store', 'left', [3, 19], [[2, 16, 'sube'], [4.6, 12, 'sube'], [4.6, 12, 'canje', 0, 1], [13.6, 12]], 'swap'],
];

const g = await openGame();
const failures = [];
const only = process.argv[2]?.split(',');

async function reaches([id, room, spawn, start, route], abilities) {
  await g.page.evaluate(() => window.bot?.stop());
  await g.enter(room, spawn, { abilities, flags: [...FLAGS, ...(LATE.test(room) ? VERDIN : []), ...(STORM.test(room) ? CENTRAL : []), ...(HULL.test(room) ? HARBOR : [])] });
  await g.wait(500);
  await g.page.evaluate(([x, y]) => {
    const scene = window.ferralia.game.scene.getScene('game');
    [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
    scene.miri?.destroy();
    delete scene.miri;
    scene.player.body.reset(x * 16, y * 16);
  }, start);
  await g.page.evaluate(installMill);
  await g.page.evaluate(installRefinery);
  await g.page.evaluate(installQuarry);
  await g.page.evaluate(installVerdin);
  await g.page.evaluate(installStorm);
  await g.page.evaluate(installHull);
  await g.page.evaluate(installLedger);
  await g.page.evaluate(() => (window.botErrand = undefined));
  await g.page.evaluate(installBot, { immortal: true, routes: { [room]: route } });
  const found = g.page.waitForFunction((id) => window.ferralia.state.data.pickups.includes(id), id, { timeout: LIMIT_MS });
  return found.then(() => true, () => false);
}

for (const item of CASES) {
  const [id, , , , , power] = item;
  if (only && !only.some((name) => id.startsWith(name))) continue;
  const powers = [...BASE, 'hook', 'wind', 'disc', 'lamp', 'drill', 'cell', 'chime', 'seismic', 'hammer', 'seal', 'mirror', 'phase', 'storm', 'arc', 'sprint', 'rail', 'shackle', 'swap'];
  const ok = (await reaches(item, powers)) || (await reaches(item, powers));
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${id}`);
  if (!ok) {
    failures.push(id);
    await g.shot(`alto-${id}`);
  }
  if (!power) continue;
  // El Grillete y el Canje llegan mucho después y se cuelgan de las mismas argollas: sin Garfio, tampoco cuentan.
  const stands = power === 'hook' ? ['hook', 'shackle', 'swap'] : [power];
  const early = await reaches(item, powers.filter((ability) => !stands.includes(ability)));
  console.log(`${early ? 'FALLA' : 'bien '} · ${id} no se alcanza sin su poder`);
  if (early) failures.push(`${id} sin ${power}`);
}
await g.browser.close();
if (g.errors.length) console.error(g.errors.slice(0, 5));
console.log(failures.length ? `${failures.length} fallas: ${failures.join(', ')}` : 'Todos los secretos altos se alcanzan');
process.exit(failures.length || g.errors.length ? 1 : 0);
