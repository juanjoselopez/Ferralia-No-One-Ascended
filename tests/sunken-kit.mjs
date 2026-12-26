/** Con qué llega Rook a cada sala del capítulo 11: qué pasó, qué quedó encendido y qué aprendió. */
import { BEFORE, OLD } from './ledger-kit.mjs';

export const SUNKEN_ORDER = ['fo_lock', 'sc_hall', 'sc_class', 'sc_play', 'sc_exit', 'av_street', 'av_shops', 'av_bridge', 'rf_queue', 'rf_beacon', 'rf_bunks', 'rf_mural', 'rf_sentinel', 'pz_steps', 'pz_fountain', 'pz_choir',
  'as_gate', 'as_seats', 'as_clock', 'as_diver', 're_pipes', 're_press', 're_square', 're_cerberus', 'si_shaft', 'si_inventory', 'si_last', 'ar_hall', 'ar_sibyl', 'up_run', 'la_ruin', 'lantern'];

/** Salas que se visitan por gusto, y desde cuál conviene mirarlas. */
export const SIDE = { av_metro: 'rf_beacon', av_tower: 'rf_beacon', av_lamps: 'rf_beacon', as_tags: 're_pipes' };

const TENTH = ['C10-01', 'C10-go', 'C10-02', 'C10-02-star', 'C10-02-mark', 'C10-02-dark', 'C10-03', 'C10-04', 'C10-taken', 'C10-05', 'C10-06', 'C10-07', 'C10-07-door', 'grate.cell', 'C10-row', 'grate.row', 'C10-wash', 'grate.tanks', 'C10-shelf-1', 'C10-tank', 'C10-tank-half', 'water.dead', 'C10-water-end',
  'C10-08', 'C10-count', 'C10-count-after', 'scale.gate', 'scale.doors', 'ban.beds', 'C10-shelf-2', 'C10-eco', 'scale.weigh', 'C10-grain', 'C10-grain-half', 'grain.dead', 'C10-grain-end', 'C10-night', 'C10-desks', 'C10-letters-end', 'C10-shelf-3', 'scale.vault', 'chalk.vault', 'C10-air', 'C10-air-down', 'C10-air-half', 'air.dead', 'C10-air-end',
  'hold.open', 'C10-deck', 'bulk.mast', 'C10-aboard', 'C10-audit', 'C10-audit-two', 'C10-audit-three', 'auditor.dead', 'C10-settled', 'C10-22', 'C10-lock', 'C10-hall', 'C10-pin', 'ch10.done'];

/** Qué queda resuelto al salir de cada sala. */
const LEAVES = {
  fo_lock: ['C11-01'], sc_class: ['C11-cradles', 'C11-cradle', 'C11-eco'], sc_exit: ['C11-suit'], av_street: ['C11-street', 'lit.street.1', 'lit.street.2', 'lit.street.3', 'iris.street'], av_shops: ['lit.shops'], av_bridge: ['lit.bridge', 'iris.bridge'],
  rf_queue: ['C11-queue', 'lit.queue', 'iris.queue'], rf_beacon: ['C11-beacon'], rf_bunks: ['lit.bunks.1', 'lit.bunks.2', 'iris.bunks'], rf_mural: ['C11-mural'], rf_sentinel: ['C11-sentinel', 'sentinel.dead', 'C11-sentinel-end'],
  pz_steps: ['C11-steps', 'lit.steps', 'iris.steps'], pz_fountain: ['lit.fountain', 'iris.fountain'], pz_choir: ['C11-choir', 'choir.dead', 'C11-choir-list', 'C11-choir-end'],
  as_gate: ['C11-gate', 'lit.gate', 'iris.gate', 'pad.gate'], as_seats: ['C11-seats', 'lit.seats.1', 'lit.seats.2', 'lit.seats.3', 'iris.seats'], as_clock: ['C11-clock', 'lit.clock', 'iris.clock'], as_diver: ['C11-diver', 'diver.done', 'C11-diver-end'],
  re_pipes: ['lit.pipes', 'pad.pipes'], re_press: ['lit.press', 'iris.press'], re_square: ['C11-square'], re_cerberus: ['C11-cerberus', 'cerberus.dry', 'cerberus.dead', 'C11-cerberus-end'],
  si_shaft: ['C11-shaft', 'lit.shaft', 'iris.shaft', 'net.shaft.1', 'net.shaft.2', 'net.shaft.3'], si_inventory: ['pad.inventory', 'net.inventory', 'lit.inventory', 'iris.inventory'], si_last: ['C11-argument', 'argument.counted', 'C11-argument-two', 'argument.won', 'C11-argument-three', 'argument.dead', 'C11-argument-end'],
  ar_hall: ['C11-hall'], ar_sibyl: ['C11-05', 'C11-call', 'C11-07'], up_run: ['C11-run', 'C11-run-end'], la_ruin: ['C11-08', 'C11-end', 'ch11.done'],
};
const LEARNS = { sc_exit: 'suit', rf_sentinel: 'fins', pz_choir: 'drylight', re_cerberus: 'spiral', si_last: 'cannon' };

/** Estado al entrar a `room` por primera vez. `beyond` cuenta también lo que se resuelve adentro. */
export function sunken(room, beyond = false) {
  const past = SUNKEN_ORDER.slice(0, SUNKEN_ORDER.indexOf(SIDE[room] ?? room) + (beyond ? 1 : 0));
  return { hp: 9, flags: [...BEFORE, ...TENTH, ...past.flatMap((id) => LEAVES[id] ?? [])], abilities: [...OLD, 'shackle', 'swap', ...past.flatMap((id) => LEARNS[id] ?? [])] };
}
