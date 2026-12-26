/** Con qué llega Rook a cada sala del capítulo 10: qué pasó, qué le quitaron y qué recuperó. */
export const LEDGER_ORDER = ['po_first', 'po_slope', 'po_bridge', 'po_last', 'bi_cell', 'bi_row', 'bi_sump', 'bi_tanks', 'bi_shelf', 'bi_tank', 'en_door', 'en_hall', 'st_gate', 'st_doors', 'st_beds', 'st_shelf', 'st_silo', 'st_weigh', 'st_grano', 'st_lift',
  'bk_desks', 'bk_stairs', 'bk_ink', 'bk_tinta', 'bk_vault', 'bk_aire', 'dk_hatch', 'dk_mast', 'dk_boats', 'dk_bow', 'fo_sink', 'fo_lock'];

/** Los poderes de antes de este capítulo. */
export const OLD = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'recall', 'counter', 'ember', 'boots', 'lance', 'ricochet', 'rise', 'frost', 'sound', 'roll', 'mines', 'hook', 'wind', 'disc', 'lamp', 'drill', 'cell', 'chime', 'seismic', 'hammer', 'seal', 'mirror', 'phase', 'storm', 'arc', 'sprint', 'rail'];

/** Lo que ya ocurrió antes de la noche de los postes. */
/** El resto del hilo principal: sin esto, la brújula seguiría una misión vieja. */
const THREAD = [
  'sink.gate', 'P-03-speech', 'P-05-view', 'P-08', 'P-06', 'chamber.gate', 'P-10-memory-3', 'C1-camp', 'stagnant.dead', 'C1-03', 'vault.clear', 'rattigan.dead', 'C2-inn', 'C2-wall', 'caravan.dead', 'mantle.got', 'C2-back',
  'breaker.dead', 'crisol.gate', 'C2-01', 'C2-dorm', 'colada.dead', 'brakk.dead', 'C2-archive', 'ossia.dead', 'C3-lock', 'C3-quay', 'C3-intake', 'drain.dead', 'gully.dead', 'corwen.dead', 'carcoma.dead', 'C4-ledger',
  'hackett.dead', 'C4-cabin', 'C4-grave', 'roots.dead', 'ines2.dead', 'cardo.dead', 'nodder.dead', 'C5-07', 'C5-08', 'leak.dead', 'C5-09', 'mabel.dead', 'varga.dead', 'heap.dead', 'grit.dead', 'C6-08', 'awoken.dead',
  'basalto.dead', 'vein.out', 'C6-count-3', 'culture.dead', 'fango.dead', 'C7-07', 'C7-09', 'lucanne.dead', 'C8-memory-3',
];

export const BEFORE = [...THREAD, 'prologue.done', 'P-01', 'garm.dead', 'garm.fell', 'alley.done', 'market.hacked', 'C1-06', 'C1-06-miri', 'miri.base', 'ch1.done', 'crisol.fallen', 'C2-north-go', 'C2-dunes', 'mirrors.done', 'order.dead', 'C2-05', 'C2-07', 'C2-13', 'C2-14', 'C2-15', 'C2-16', 'ch2.done', 'C3-01', 'C3-beacons', 'C3-05', 'ines.dead', 'river.free', 'C3-11', 'C3-12', 'C3-13', 'C3-14', 'ch3.done',
  'C4-01', 'C4-02', 'C4-03', 'C4-nudo', 'C4-camp', 'C4-edge', 'C4-end', 'C4-after', 'C4-pin', 'mill.fallen', 'ch4.done', 'C5-01', 'C5-03', 'C5-04', 'C5-05', 'C5-06', 'C5-10', 'C5-11', 'C5-12', 'C5-pin', 'pit.closed', 'ch5.done', 'C6-01', 'C6-02', 'C6-04', 'C6-gate', 'C6-12', 'C6-13', 'C6-bell-end', 'C6-pin', 'ch6.done',
  'C7-01', 'C7-02', 'C7-03', 'C7-04', 'C7-08', 'C7-10', 'C7-11', 'C7-12', 'C7-13', 'C7-pin', 'ch7.done', 'C8-01', 'C8-02', 'C8-03', 'C8-04', 'C8-05', 'C8-06', 'switcher.dead', 'volta.dead', 'C8-lend', 'C8-08', 'C8-09', 'thunder.dead', 'C8-wake', 'C8-lobby', 'C8-10', 'kade.dead', 'nine.dead', 'C8-12', 'C8-13', 'C8-14', 'C8-pin', 'ch8.done',
  'C9-01', 'C9-02', 'C9-03', 'hulk.dead', 'C9-memory', 'C9-06', 'C9-ines', 'C9-ines-out', 'C9-08', 'remache.dead', 'C9-remache-end', 'C9-ask', 'C9-part-2', 'C9-rec-1', 'C9-rec-2', 'C9-rec-3', 'C9-rec-4', 'buyers.dead', 'C9-buyers', 'C9-buyers-end', 'C9-ramp', 'harrow.1', 'harrow.2', 'harrow.dead', 'C9-15', 'C9-16', 'C9-17', 'C9-18', 'C9-19', 'C9-pin', 'ch9.done'];

/** Qué queda resuelto al salir de cada sala. */
const LEAVES = {
  po_first: ['C10-02', 'C10-02-star', 'C10-02-mark'], po_slope: ['C10-02-dark'], po_bridge: ['C10-03'], po_last: ['C10-04', 'C10-taken'],
  bi_cell: ['C10-05', 'C10-06', 'C10-07', 'C10-07-door', 'grate.cell'], bi_row: ['C10-row', 'grate.row'], bi_sump: ['C10-wash'], bi_tanks: ['grate.tanks'], bi_shelf: ['C10-shelf-1'], bi_tank: ['C10-tank', 'C10-tank-half', 'water.dead', 'C10-water-end'],
  en_hall: ['C10-08', 'C10-count', 'C10-count-after'], st_gate: ['scale.gate'], st_doors: ['scale.doors'], st_beds: ['ban.beds'], st_shelf: ['C10-shelf-2', 'C10-eco'], st_weigh: ['scale.weigh'], st_grano: ['C10-grain', 'C10-grain-half', 'grain.dead', 'C10-grain-end', 'C10-night'],
  bk_desks: ['C10-desks'], bk_tinta: ['C10-letters-end', 'C10-shelf-3'], bk_vault: ['scale.vault', 'chalk.vault'], bk_aire: ['C10-air', 'C10-air-down', 'C10-air-half', 'air.dead', 'C10-air-end'],
  dk_hatch: ['hold.open', 'C10-deck'], dk_mast: ['bulk.mast'], dk_boats: ['C10-aboard'], dk_bow: ['C10-audit', 'C10-audit-two', 'C10-audit-three', 'auditor.dead', 'C10-settled'], fo_sink: ['C10-22'], fo_lock: ['C10-lock', 'C10-hall', 'C10-pin', 'ch10.done'],
};
/** Dónde vuelve cada cosa. */
const RETURNED = {
  bi_sump: ['gauntlet', 'charge', 'ricochet', 'cell'], bi_shelf: ['wrench', 'dash', 'grip', 'boots', 'dive', 'roll', 'mantle', 'counter', 'rise'],
  st_shelf: ['lance', 'hammer', 'disc', 'mines', 'hook', 'drill', 'spark', 'recall', 'lamp', 'chime', 'sound', 'ember', 'frost', 'wind', 'storm'], bk_tinta: ['phase', 'sprint', 'rail', 'arc', 'mirror', 'seal', 'seismic'],
};

/** Estado al entrar a `room` por primera vez. `beyond` cuenta también lo que se resuelve adentro. */
export function kit(room, beyond = false) {
  const side = { en_galley: 'st_gate', dk_cabin: 'dk_mast', lantern: 'po_first' };
  const at = LEDGER_ORDER.indexOf(side[room] ?? room) + (beyond ? 1 : 0);
  const past = LEDGER_ORDER.slice(0, at);
  const flags = [...BEFORE, 'C10-01', 'C10-go', ...past.flatMap((id) => LEAVES[id] ?? [])];
  const taken = past.includes('po_last');
  const back = past.flatMap((id) => RETURNED[id] ?? []);
  return {
    flags, hp: 9,
    abilities: [...OLD, ...(past.includes('bi_cell') ? ['shackle'] : []), ...(past.includes('st_grano') ? ['swap'] : [])],
    seized: taken ? Object.values(RETURNED).flat().filter((thing) => !back.includes(thing)) : [],
  };
}
