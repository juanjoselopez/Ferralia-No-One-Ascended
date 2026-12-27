/** Con qué llega Rook a cada sala del capítulo 12: qué pasó, qué guardianes cayeron y qué lleva encima. */
import { sunken } from './sunken-kit.mjs';

export const AURELIA_ORDER = ['fu_base', 'fu_rise', 've_hall', 'hu_gate', 'hu_swans', 'hu_maze', 'hu_dome', 'hu_hedge', 'lb_stacks', 'lb_quiet', 'lb_table', 'lb_rafters', 'lb_index',
  'mr_room', 'mr_chute', 'mr_walls', 'mr_post', 'ck_service', 'ck_ovens', 'ck_pantry', 'ck_plates', 'ck_china', 'sn_carriage', 'sn_mirrors', 'sn_cloak', 'sn_ice', 'sn_board',
  'sv_hall', 'sv_maps', 'sv_office', 'nu_shaft', 'nu_core', 'os_hall', 'os_room', 'ds_office'];

/** Qué queda resuelto al salir de cada sala. */
const LEAVES = {
  fu_base: ['C12-title', 'C12-hipolito-1', 'C12-ride'], fu_rise: ['C12-stop'], ve_hall: ['C12-hall', 'C12-share'],
  hu_gate: ['C12-01'], hu_swans: ['lock.swans', 'C12-ans-1'], hu_maze: ['lock.maze'], hu_dome: ['C12-ans-5'], hu_hedge: ['C12-hedge', 'hedge.dead', 'C12-hedge-end'],
  lb_stacks: ['lock.stacks'], lb_quiet: ['hush.aurelia', 'C12-ans-2'], lb_table: ['C12-auditor', 'C12-sheets'], lb_rafters: ['lock.rafters', 'C12-ans-6'], lb_index: ['C12-index', 'index.dead', 'C12-index-end'],
  mr_room: ['wings.two', 'C12-mr-1'], mr_chute: ['C12-mr-2', 'C12-mr-3'], mr_walls: ['C12-mr-4'], mr_post: ['C12-mr-5', 'C12-mr-6'],
  ck_service: ['C12-counter', 'C12-eusebio-1', 'C12-lid'], ck_ovens: ['C12-ans-3'], ck_pantry: ['lock.pantry'], ck_plates: ['C12-ans-7'], ck_china: ['C12-china', 'china.dead', 'C12-china-end'],
  sn_carriage: ['C12-ans-4'], sn_mirrors: ['lock.mirrors'], sn_cloak: ['C12-cloak'], sn_ice: ['lock.ice', 'C12-ans-8'], sn_board: ['C12-board', 'board.dead', 'C12-board-end', 'C12-open'],
  sv_hall: ['C12-ans-9', 'spare.all'], sv_maps: ['C12-maps', 'lock.maps'], sv_office: ['C12-02', 'varro.counted', 'C12-02-two', 'varro.seized', 'C12-02-three', 'varro.dead', 'C12-02-end'],
  nu_core: ['C12-03', 'meridian.1', 'C12-03-two', 'meridian.2', 'C12-03-three', 'C12-03-eco', 'meridian.dead', 'C12-03-end'], os_hall: ['C12-dark', 'C12-dark-end'], os_room: ['C12-04', 'C12-home'], ds_office: ['C12-05'],
};
const LEARNS = { ve_hall: 'share', sn_cloak: 'pack' };

/** Estado al entrar a `room` por primera vez. `beyond` cuenta también lo que se resuelve adentro. */
export function aurelia(room, beyond = false) {
  const before = sunken('lantern', true);
  const at = AURELIA_ORDER.indexOf(room);
  const past = AURELIA_ORDER.slice(0, (at < 0 ? AURELIA_ORDER.length : at) + (beyond ? 1 : 0));
  return { hp: 9, flags: [...before.flags, 'ch11.done', 'C12-eve-1', 'C12-eve-2', ...past.flatMap((id) => LEAVES[id] ?? [])], abilities: [...before.abilities, ...past.flatMap((id) => LEARNS[id] ?? [])] };
}
