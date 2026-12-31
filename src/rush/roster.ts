/**
 * Los rivales del boss rush. Cada uno pelea en su propia sala, con el mismo código que en la historia:
 * aquí solo se anota dónde está, qué suceso cierra su pelea y qué poder se echa de menos.
 */
import type { Ability } from '../core/types';
import type { TextKey } from '../i18n';

export interface Rival {
  id: string;
  title: TextKey;
  room: string;
  spawn?: string;
  /** Suceso que deja la última fase: ahí termina el combate. */
  last: string;
  /** Retrato de diálogo o, si no tiene, un cuadro de su dibujo. */
  face: string;
  /** Cierra un capítulo: vuelve dos veces más, en nivel 2 y en nivel 3. */
  final?: true;
  /** Sin estos poderes se puede vencer, pero cuesta más. La tarjeta lo advierte. */
  helps?: readonly Ability[];
  /** Lo que el lugar exige para moverse: se presta durante el combate. */
  lends?: readonly Ability[];
  /** Cuánto más daño recibe. Es para quienes tienen varias vidas seguidas o casi nunca se abren. */
  frail?: number;
  /** No se le gana a golpes: las bombas de Miri tampoco servirían. */
  gentle?: true;
}

const WET = ['suit'] as const;

export const RIVALS: readonly Rival[] = [
  // Los que cierran capítulo.
  { id: 'garm', title: 'boss.garm', room: 'dock', last: 'garm.dead', face: 'portrait/garm', final: true, helps: ['dash'] },
  { id: 'rattigan', title: 'boss.rattigan', room: 'u_throne', spawn: 'right', last: 'rattigan.beaten', face: 'portrait/rattigan', final: true, helps: ['spark'] },
  { id: 'ossia', title: 'boss.ossia', room: 't_office', last: 'ossia.beaten', face: 'portrait/ossia', final: true, helps: ['boots'], frail: 1.2 },
  { id: 'corwen', title: 'boss.corwen', room: 'h_hall', last: 'wheels.open', face: 'portrait/corwen', final: true, helps: ['frost'], frail: 1.7 },
  { id: 'cardo', title: 'boss.cardo', room: 'v_dome', last: 'cardo.dead', face: 'portrait/cardo', final: true, helps: ['wind'] },
  { id: 'varga', title: 'boss.varga', room: 'z_lift', last: 'varga.beaten', face: 'portrait/varga', final: true, helps: ['drill', 'lamp'] },
  { id: 'basalto', title: 'boss.basalto', room: 'ba_office', last: 'basalto.beaten', face: 'portrait/basalto', final: true, helps: ['hammer'] },
  { id: 'lucanne', title: 'boss.lucanne', room: 'de_top', last: 'lucanne.beaten', face: 'portrait/lucanne', final: true, frail: 1.4 },
  { id: 'kade', title: 'boss.kade', room: 'co_kade', last: 'kade.beaten', face: 'portrait/kade', final: true, helps: ['phase'], frail: 1.3 },
  { id: 'harrow', title: 'boss.harrow', room: 'al_deck', last: 'harrow.dead', face: 'portrait/harrow', final: true, helps: ['sprint'], frail: 2.3 },
  { id: 'auditor', title: 'boss.auditor', room: 'dk_bow', last: 'auditor.dead', face: 'portrait/auditor', final: true },
  { id: 'argument', title: 'boss.argument', room: 'si_last', last: 'argument.dead', face: 'portrait/argument', final: true, lends: ['suit', 'spark'], helps: ['fins'], frail: 2 },
  { id: 'meridian', title: 'boss.meridian', room: 'nu_core', last: 'meridian.dead', face: 'portrait/meridian', final: true, helps: ['share'], frail: 2.8 },
  // Los demás: aparecen una sola vez.
  { id: 'stagnant', title: 'boss.stagnant', room: 'u_sump', spawn: 'right', last: 'stagnant.dead', face: 'stagnant/idle/0' },
  { id: 'weaver', title: 'boss.weaver', room: 'u_nest', spawn: 'right', last: 'weaver.dead', face: 'weaver/idle/0' },
  { id: 'caravan', title: 'boss.caravan', room: 'g_pass', last: 'caravan.dead', face: 'caravan/idle/0' },
  { id: 'master', title: 'boss.master', room: 'g_lens', last: 'master.dead', face: 'master/idle/0' },
  { id: 'order', title: 'boss.order', room: 'g_command', spawn: 'right', last: 'order.dead', face: 'order/idle/0', helps: ['charge'] },
  { id: 'breaker', title: 'boss.breaker', room: 'g_well', last: 'breaker.dead', face: 'breaker/idle/0', helps: ['charge', 'recall'] },
  { id: 'colada', title: 'boss.colada', room: 'f_pit', last: 'colada.dead', face: 'colada/hot/0' },
  { id: 'brakk', title: 'boss.brakk', room: 'f_bridge', last: 'brakk.beaten', face: 'portrait/brakk' },
  { id: 'dredge', title: 'boss.dredge', room: 'r_dredge', last: 'dredge.dead', face: 'dredge/idle/0' },
  { id: 'drain', title: 'boss.drain', room: 'w_drain', last: 'drain.dead', face: 'drain/shut/0' },
  { id: 'gully', title: 'boss.gully', room: 'c_basin', last: 'gully.beaten', face: 'portrait/gully', helps: ['frost'] },
  { id: 'ines', title: 'boss.ines', room: 's_tower', last: 'ines.dead', face: 'portrait/ines' },
  { id: 'ines2', title: 'boss.ines2', room: 'k_roof', last: 'ines2.dead', face: 'portrait/ines', helps: ['wind'] },
  { id: 'hackett', title: 'boss.hackett', room: 'm_deck', last: 'hackett.dead', face: 'portrait/hackett' },
  { id: 'carcoma', title: 'boss.carcoma', room: 'l_den', last: 'carcoma.dead', face: 'carcoma/run/0' },
  { id: 'mother', title: 'boss.mother', room: 'b_heart', last: 'roots.dead', face: 'portrait/rootmother', helps: ['hook'] },
  { id: 'nodder', title: 'boss.nodder', room: 'p_nod', last: 'nodder.dead', face: 'nodder/idle/0' },
  { id: 'leak', title: 'boss.leak', room: 'a_leak', last: 'leak.dead', face: 'leak/idle/0', helps: ['lamp'] },
  { id: 'mabel', title: 'boss.mabel', room: 'q_office', last: 'mabel.beaten', face: 'portrait/mabel' },
  { id: 'heap', title: 'boss.heap', room: 'x_heap', last: 'heap.beaten', face: 'heap/idle/0' },
  { id: 'grit', title: 'boss.grit', room: 'i_post', last: 'grit.beaten', face: 'portrait/grit', helps: ['chime'] },
  { id: 'awoken', title: 'boss.awoken', room: 'tu_core', last: 'awoken.beaten', face: 'awoken/run/0' },
  { id: 'culture', title: 'boss.culture', room: 'in_vat', last: 'culture.dead', face: 'culture/idle/0', frail: 1.7 },
  { id: 'fango', title: 'boss.fango', room: 'me_lab', last: 'fango.beaten', face: 'portrait/fango' },
  { id: 'nine', title: 'boss.nine', room: 'ca_mirror', last: 'nine.beaten', face: 'portrait/nine' },
  { id: 'switcher', title: 'boss.switcher', room: 'su_breaker', last: 'switcher.beaten', face: 'portrait/switcher', helps: ['charge'] },
  { id: 'volta', title: 'boss.volta', room: 'bo_volta', last: 'volta.beaten', face: 'portrait/volta' },
  { id: 'thunder', title: 'boss.thunder', room: 'ja_thunder', last: 'thunder.dead', face: 'thunder/bound/0', gentle: true },
  { id: 'hulk', title: 'boss.hulk', room: 'va_hull', last: 'hulk.dead', face: 'hulk/shut/0', frail: 2 },
  { id: 'remache', title: 'boss.remache', room: 'so_remache', last: 'remache.dead', face: 'portrait/remache' },
  { id: 'buyers', title: 'boss.buyers', room: 'cu_deck', last: 'buyers.dead', face: 'portrait/toucan', frail: 2 },
  { id: 'agua', title: 'boss.water', room: 'bi_tank', last: 'water.dead', face: 'portrait/agua' },
  { id: 'grano', title: 'boss.grain', room: 'st_grano', last: 'grain.dead', face: 'portrait/grano' },
  { id: 'aire', title: 'boss.air', room: 'bk_aire', last: 'air.dead', face: 'portrait/aire', helps: ['swap'] },
  { id: 'sentinel', title: 'boss.sentinel', room: 'rf_sentinel', last: 'sentinel.dead', face: 'portrait/sentinel', lends: WET, helps: ['fins'] },
  { id: 'choir', title: 'boss.choir', room: 'pz_choir', last: 'choir.dead', face: 'choir2/idle/0', lends: WET, helps: ['fins'] },
  { id: 'tomas', title: 'boss.diver', room: 'as_diver', last: 'diver.done', face: 'portrait/tomas', lends: WET, helps: ['fins'], gentle: true },
  { id: 'cerberus', title: 'boss.cerberus', room: 're_cerberus', last: 'cerberus.dead', face: 'portrait/cerberus', lends: WET, helps: ['fins'], frail: 2.6 },
  { id: 'hedge', title: 'boss.hedge', room: 'hu_hedge', last: 'hedge.dead', face: 'hedge/idle/0', helps: ['share'] },
  { id: 'index', title: 'boss.index', room: 'lb_index', last: 'index.dead', face: 'index/shut/0' },
  { id: 'china', title: 'boss.china', room: 'ck_china', last: 'china.dead', face: 'china/carriage/0', helps: ['share'] },
  { id: 'board', title: 'boss.board', room: 'sn_board', last: 'board.dead', face: 'prop/spent/board', helps: ['share'] },
  { id: 'varro', title: 'boss.varro', room: 'sv_office', last: 'varro.dead', face: 'portrait/varro', frail: 1.7 },
];

export const FINALS = RIVALS.filter(({ final }) => final);
export const EXTRAS = RIVALS.filter(({ final }) => !final);

export function rivalOf(id: string): Rival {
  const rival = RIVALS.find((one) => one.id === id);
  if (!rival) throw new Error(`No existe el rival «${id}»`);
  return rival;
}
