/**
 * Dónde se cumple cada paso de una misión, para la brújula.
 * Solo van aquí los que ocurren en una escena: objetos, vecinos, enemigos y recuerdos
 * se ubican solos a partir de los datos de las salas (ver `systems/route.ts`).
 */
import { GIFTS } from './gifts';
import { RETURNS } from './returns';

export interface Place {
  room: string;
  /** Columna y fila del suelo, en baldosas. */
  x: number;
  y: number;
  /** Deja de contar cuando esto ocurre. */
  until?: string;
  /** Cuenta solo después de esto. */
  needs?: string;
  /** Depende de si Rook lleva un balde. */
  carrying?: boolean;
}

/** Las arenas de jefe miden una pantalla: basta con señalar su centro. */
const arena = (room: string, y = 19): Place[] => [{ room, x: 20, y }];
const at = (room: string, x: number, y = 19): Place[] => [{ room, x, y }];

/** Dónde quedó cada cañón, según lo elegido. */
const giftGoals = (): Record<string, Place[]> => Object.fromEntries(([1, 2, 3, 4] as const).map((n) => [`gift.${n}`, GIFTS.filter(({ cannon }) => cannon === n).map(({ room, x, y, flag, hang }): Place => ({ room, x, y: hang ? 28 : y, needs: flag }))]));

/** A dónde vuelve cada cosa con etiqueta. */
const returnGoals = (): Record<string, Place[]> => Object.fromEntries(RETURNS.map(({ n, room, x, y }) => [`C10-back-${n}`, [{ room, x, y }]]));

/** Dónde espera cada noche atrasada de Miri. */
const NIGHT_SPOTS = [
  [5, 'sc_play', 87, 19], [2, 'av_street', 50, 18], [7, 'av_bridge', 102, 32], [9, 'av_tower', 24, 28], [11, 'av_lamps', 120, 26], [3, 'rf_beacon', 40, 19],
  [4, 'pz_fountain', 98, 24], [8, 'as_seats', 106, 20], [6, 're_pipes', 12, 19], [12, 're_square', 20, 22], [10, 'si_shaft', 47, 15], [13, 'si_inventory', 90, 19],
] as const;

export const GOALS: Readonly<Record<string, readonly Place[]>> = {
  // Prólogo
  'sink.gate': at('sink', 50, 16),
  'P-03-speech': at('plaza', 70),
  'P-05-view': at('roofs', 86),
  'P-06': at('alley', 14),
  'market.hacked': at('market', 88),
  'P-08': at('watch', 20),
  'garm.fell': arena('dock'),
  'chamber.gate': [{ room: 'chamber', x: 38, y: 19, until: 'can.dash' }, { room: 'chamber', x: 73.4, y: 16, needs: 'can.dash' }],
  'P-10-memory-1': at('chamber', 93),
  'P-10-memory-2': at('shaft', 12, 60),
  'P-10-memory-3': at('shaft', 24, 42),
  'garm.dead': arena('dockfire'),
  'prologue.done': at('abyss', 75),
  // Capítulo 1
  'C1-camp': at('u_camp', 52, 17),
  'stagnant.dead': arena('u_sump'),
  'C1-03': at('u_nest', 8),
  'vault.clear': at('u_vault', 42, 25),
  'rattigan.dead': arena('u_throne'),
  'ch1.done': at('lantern', 60),
  'C1-06': at('lantern', 60),
  'C1-gauge-3': at('u_station', 14),
  'C1-memory-1': at('u_station', 52),
  'C1-memory-2': at('u_archive', 28, 23),
  'C1-memory-3': at('u_shrine', 33, 17),
  // Capítulo 2
  'C2-01': at('g_door', 50),
  'C2-inn': at('g_inn', 63.5, 22),
  'C2-wall': at('g_wall', 27),
  'caravan.dead': arena('g_pass'),
  'mantle.got': at('g_shrine', 48, 38),
  'C2-back': at('g_inn', 50, 22),
  'mirrors.done': at('g_focus', 38),
  'order.dead': arena('g_command'),
  'C2-trench': arena('g_command'),
  'breaker.dead': arena('g_well'),
  'crisol.gate': at('g_gate', 73),
  'C2-memory-1': at('g_camp', 49.5),
  'C2-other': [...at('g_gallery', 60, 24), ...at('g_gallery', 10, 12)],
  'C2-dorm': at('f_dorm', 9, 28),
  'colada.dead': arena('f_pit'),
  'brakk.dead': arena('f_bridge'),
  'C2-archive': at('t_archive', 8),
  'ossia.dead': arena('t_office'),
  'crisol.fallen': at('f_escape', 172),
  'saved.all': [40, 86, 126].map((x, i) => ({ room: 'f_escape', x, y: 19, until: `saved.${i + 1}` })),
  'C2-15': at('lantern', 47.5),
  // Capítulo 3
  'C3-01': at('g_inn', 30, 22),
  'C3-lock': at('r_lock', 8, 42),
  'C3-quay': at('s_quay', 9, 22),
  'ines.dead': arena('s_tower'),
  'C3-05': at('s_square', 32, 22),
  'C3-intake': at('w_intake', 8, 20),
  'drain.dead': arena('w_drain', 15),
  'gully.dead': arena('c_basin'),
  'corwen.dead': arena('h_hall'),
  'river.free': at('h_wall', 33, 12),
  'C3-11': at('u_canal', 21),
  'C3-marks': at('c_marks', 37),
  'C3-moss-2': at('u_canal', 23),
  // Capítulo 4
  'C4-01': at('lantern', 47.5),
  'C4-03': at('l_landing', 22),
  'carcoma.dead': arena('l_den'),
  'C4-nudo': at('n_square', 40, 22),
  'C4-ledger': at('m_office', 26),
  'hackett.dead': [{ room: 'm_deck', x: 37, y: 19 }],
  'C4-cabin': at('b_inside', 14),
  'C4-grave': at('b_grave', 26),
  'roots.dead': arena('b_heart'),
  'ines2.dead': arena('k_roof'),
  'cardo.dead': arena('v_dome'),
  'mill.fallen': at('m_run', 240),
  'C4-end': at('lantern', 47.5),
  // Capítulo 5
  'C5-01': at('lantern', 47.5),
  'C5-03': at('dock', 25),
  'nodder.dead': arena('p_nod'),
  'C5-04': at('e_pier', 16),
  'C5-05': at('o_gate', 31),
  'C5-06': at('o_beacon', 36),
  'C5-07': at('a_door', 10),
  'C5-08': at('a_lit', 22),
  'leak.dead': arena('a_leak'),
  'C5-09': at('o_gate', 36),
  'mabel.dead': arena('q_office'),
  'varga.dead': [{ room: 'z_lift', x: 20, y: 19 }],
  'C5-10': at('z_exit', 44, 12),
  'C5-12': at('lantern', 44),
  'item.night': at('a_back', 36),
  // Capítulo 6
  'C6-01': at('lantern', 47.5),
  'C6-02': at('u_camp', 41),
  'C6-04': at('y_square', 50),
  'heap.dead': arena('x_heap'),
  'grit.dead': arena('i_post'),
  'C6-08': at('tu_door', 6),
  'awoken.dead': arena('tu_core'),
  'basalto.dead': arena('ba_office'),
  'vein.out': at('ba_beam', 28),
  'C6-bell-end': at('y_bell', 20, 28),
  'C6-count-3': at('u_camp', 40),
  'C6-13': at('lantern', 44),
  // Capítulo 7
  'C7-01': at('lantern', 47.5),
  'C7-02': at('li_road', 20, 22),
  'C7-03': at('pr_square', 40),
  'C7-04': at('pr_ward', 13),
  'culture.dead': arena('in_vat'),
  'fango.dead': arena('me_lab'),
  'C7-07': at('ca_hall', 14),
  'nine.dead': arena('ca_mirror'),
  'C7-08': at('ca_rows', 46),
  'C7-09': at('de_base', 20),
  'lucanne.dead': [{ room: 'de_top', x: 20, y: 60 }],
  'C7-10': at('de_control', 27),
  'C7-11': at('pr_square', 44),
  'C7-13': at('lantern', 44),
  'C8-01': at('lantern', 47.5),
  'C8-02': at('te_dock', 8, 22),
  'C8-03': at('mi_square', 18),
  'C8-04': at('mi_ward', 11),
  'C8-05': at('mi_boiler', 13),
  'C8-memory-3': at('su_board', 54),
  'switcher.dead': arena('su_breaker'),
  'volta.dead': arena('bo_volta'),
  'C8-lend': at('mi_boiler', 22),
  'C8-08': at('ja_ring', 17, 24),
  'C8-wake': arena('ja_thunder'),
  'C8-10': at('co_office', 25),
  'kade.dead': arena('co_kade'),
  'C8-12': at('mi_square', 47),
  'C8-13': at('mi_boiler', 17),
  'C8-14': at('lantern', 44),
  // Capítulo 9
  'C9-01': at('lantern', 47.5),
  'C9-02': at('s_quay', 34, 22),
  'hulk.dead': arena('va_hull'),
  'C9-06': at('gr_stand', 27, 21),
  'C9-ines': at('gr_mess', 31),
  'C9-08': at('di_tarp', 20, 24),
  'C9-ask': arena('so_remache'),
  'C9-rec-1': at('cu_1', 67, 22),
  'C9-rec-2': at('cu_2', 67, 22),
  'C9-rec-3': at('cu_3', 67, 22),
  'C9-rec-4': at('cu_4', 67, 22),
  'C9-buyers-end': arena('cu_deck'),
  'harrow.1': arena('al_deck'),
  'harrow.dead': arena('al_deck'),
  'C9-15': at('gr_stand', 40, 21),
  'C9-18': at('lantern', 44),
  'C9-float': at('gr_pool', 34),
  // Capítulo 10
  'C10-01': at('lantern', 47.5),
  'C10-taken': [{ room: 'lantern', x: 62.6, y: 19, until: 'C10-go' }, { room: 'po_last', x: 20, y: 19 }],
  'C10-07-door': [{ room: 'bi_cell', x: 20, y: 19, until: 'grate.cell' }, { room: 'bi_cell', x: 34, y: 19 }],
  'C10-wash': at('bi_sump', 22, 24),
  'C10-shelf-1': at('bi_shelf', 24),
  'C10-water-end': at('bi_tank', 6, 12),
  'C10-count': [{ room: 'en_hall', x: 16, y: 23, until: 'C10-08' }, { room: 'en_hall', x: 72, y: 23 }],
  'C10-eco': at('st_shelf', 46),
  'C10-grain-end': arena('st_grano'),
  'C10-letters-end': at('bk_tinta', 36),
  'C10-air-end': arena('bk_aire'),
  'C10-aboard': at('dk_boats', 24),
  'auditor.dead': arena('dk_bow'),
  'C10-settled': at('dk_bow', 27),
  // Capítulo 11
  'C11-eco': at('sc_class', 41),
  'C11-suit': at('sc_exit', 24),
  'C11-queue': at('rf_queue', 8, 32),
  'C11-sentinel-end': arena('rf_sentinel'),
  'C11-choir-end': arena('pz_choir'),
  'C11-gate': at('as_gate', 8),
  'C11-diver-end': at('as_diver', 32, 22),
  'C11-cerberus-end': arena('re_cerberus'),
  'C11-shaft': at('si_shaft', 8, 78),
  'C11-argument-end': arena('si_last'),
  'C11-05': at('ar_sibyl', 22, 26),
  'C11-08': [{ room: 'ar_sibyl', x: 38, y: 26, until: 'C11-call' }, { room: 'up_run', x: 12, y: 22 }],
  'C11-tags-end': at('sc_class', 41),
  'C11-paint-1': at('dump', 36),
  'C11-lamps-2': Array.from({ length: 10 }, (_, i): Place => ({ room: 'av_lamps', x: 18 + i * 11, y: 26, until: `feralia.${i + 1}` })),
  // Capítulo 12
  'C12-eve-2': at('lantern', 41, 19),
  'C12-ride': at('fu_base', 24, 22),
  'C12-share': at('ve_hall', 22, 32),
  'hedge.dead': arena('hu_hedge'),
  'index.dead': arena('lb_index'),
  'china.dead': arena('ck_china'),
  'board.dead': arena('sn_board'),
  'varro.dead': arena('sv_office'),
  'meridian.dead': arena('nu_core'),
  'C12-04': at('os_hall', 149),
  'C12-05': arena('ds_office'),
  'C12-05-letter': arena('ds_office'),
  // Las respuestas suenan solas al entrar: basta con pasar por ahí.
  'spare.all': ([['hu_swans', 1, 12, 30], ['lb_quiet', 2, 12, 24], ['ck_ovens', 3, 10, 28], ['sn_carriage', 4, 14, 24], ['hu_dome', 5, 12, 30], ['lb_rafters', 6, 10, 54], ['ck_plates', 7, 10, 22], ['sn_ice', 8, 8, 14], ['sv_hall', 9, 12, 26]] as const)
    .map(([room, n, x, y]): Place => ({ room, x, y, until: `C12-ans-${n}` })),
  // La brújula lleva a la sala, no a Eusebio: hay que encontrarlo.
  'count.euse.4': ([['hu_dome', 36, 30], ['lb_stacks', 38, 30], ['ck_plates', 24, 22], ['sn_cloak', 30, 38]] as const).map(([room, x, y], i): Place => ({ room, x, y, until: `euse.${i + 1}` })),
  'last.all': ([['plaza', 62, 17.5], ['g_inn', 46, 22], ['s_square', 36, 22], ['n_square', 36, 22], ['e_pier', 51.6, 19], ['y_square', 49, 19], ['pr_square', 15, 19], ['mi_square', 21, 19], ['gr_stand', 17, 21]] as const)
    .map(([room, x, y], i): Place => ({ room, x, y, until: `C12-last-${i + 1}` })),
  'nights.all': NIGHT_SPOTS.map(([n, room, x, y]): Place => ({ room, x, y, until: `night.${n}` })),
  ...returnGoals(),
  ...giftGoals(),
  'buckets.all': [
    { room: 's_square', x: 42.4, y: 22, carrying: false },
    { room: 's_stairs', x: 12.9, y: 46, carrying: true, until: 'bucket.1' },
    { room: 's_stairs', x: 12.9, y: 30, carrying: true, until: 'bucket.2' },
    { room: 's_stairs', x: 11.9, y: 14, carrying: true, until: 'bucket.3' },
  ],
  'leaks.open': [
    { room: 'w_glass', x: 98, y: 14, until: 'leak.1' },
    { room: 'w_stacks', x: 43, y: 38, until: 'leak.2' },
    { room: 'd_school', x: 41, y: 11, until: 'leak.3' },
    { room: 'c_locks', x: 41, y: 14, until: 'leak.4' },
  ],
};

/** Entre un capítulo y otro no hay misión activa: hechos que la abren, en orden. */
export const THREADS: readonly { after: string; next: string }[] = [
  { after: 'P-05-view', next: 'P-06' },
  { after: 'ch1.done', next: 'C2-01' },
];
