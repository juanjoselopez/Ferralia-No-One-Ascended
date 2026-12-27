/** Todo lo que Rook puede hacer. La página de habilidades y las tarjetas se generan desde aquí. */
import type { Ability } from '../core/types';
import type { TextKey } from '../i18n';
import type { Device } from '../systems/input';

/** En qué parte de la página de habilidades aparece. */
export type ToolGroup = 'move' | 'fight' | 'eco';

export interface ToolDef {
  ability: Ability;
  group: ToolGroup;
  frame: string;
  /** Botón que se muestra en cada tipo de control. No lo tienen los chips ni lo que está siempre activo. */
  keys?: Record<Device, string>;
}

const same = (key: string): Record<Device, string> => ({ keyboard: key, gamepad: key, touch: key });

export const TOOLS: readonly ToolDef[] = [
  { ability: 'dash', group: 'move', frame: 'item/dash/0', keys: { keyboard: 'Shift', gamepad: 'RB', touch: '»' } },
  { ability: 'grip', group: 'move', frame: 'item/grip/0', keys: { keyboard: 'Z', gamepad: 'A', touch: 'Z' } },
  { ability: 'mantle', group: 'move', frame: 'item/mantle/0', keys: { keyboard: 'Z…', gamepad: 'A…', touch: 'Z…' } },
  { ability: 'boots', group: 'move', frame: 'item/boots/0', keys: { keyboard: 'Z Z', gamepad: 'A A', touch: 'Z Z' } },
  { ability: 'roll', group: 'move', frame: 'item/roll/0', keys: { keyboard: '▾Shift', gamepad: '▾RB', touch: '▾»' } },
  { ability: 'hook', group: 'move', frame: 'item/hook/0', keys: { keyboard: '▴Shift', gamepad: '▴RB', touch: '▴»' } },
  { ability: 'shackle', group: 'move', frame: 'item/shackle/0', keys: { keyboard: '▴Shift', gamepad: '▴RB', touch: '▴»' } },
  { ability: 'swap', group: 'move', frame: 'item/swap/0', keys: { keyboard: '▴Shift…', gamepad: '▴RB…', touch: '▴»…' } },
  { ability: 'phase', group: 'move', frame: 'item/phase/0', keys: { keyboard: 'Shift', gamepad: 'RB', touch: '»' } },
  { ability: 'sprint', group: 'move', frame: 'item/sprint/0', keys: { keyboard: 'Shift…', gamepad: 'RB…', touch: '»…' } },
  { ability: 'suit', group: 'move', frame: 'item/suit/0', keys: { keyboard: '◂▴▾▸', gamepad: '◂▴▾▸', touch: '◂▴▾▸' } },
  { ability: 'fins', group: 'move', frame: 'item/fins/0', keys: { keyboard: 'Shift', gamepad: 'RB', touch: '»' } },
  { ability: 'spiral', group: 'move', frame: 'item/spiral/0', keys: { keyboard: '▴Z', gamepad: '▴A', touch: '▴Z' } },
  { ability: 'pack', group: 'move', frame: 'item/pack/0', keys: { keyboard: 'Z…', gamepad: 'A…', touch: 'Z…' } },
  { ability: 'dive', group: 'fight', frame: 'item/dive/0', keys: same('▾X') },
  { ability: 'drill', group: 'fight', frame: 'item/drill/0', keys: same('▾X') },
  { ability: 'charge', group: 'fight', frame: 'item/charge/0', keys: { keyboard: 'C…', gamepad: 'B…', touch: 'C…' } },
  { ability: 'cell', group: 'fight', frame: 'item/cell/0', keys: { keyboard: 'C……', gamepad: 'B……', touch: 'C……' } },
  { ability: 'lance', group: 'fight', frame: 'item/lance/0', keys: { keyboard: 'X…', gamepad: 'X…', touch: 'X…' } },
  { ability: 'mines', group: 'fight', frame: 'item/mines/0', keys: { keyboard: '▾C', gamepad: '▾B', touch: '▾C' } },
  { ability: 'seismic', group: 'fight', frame: 'item/seismic/0', keys: { keyboard: '▾C…', gamepad: '▾B…', touch: '▾C…' } },
  { ability: 'hammer', group: 'fight', frame: 'item/hammer/0', keys: same('▾X') },
  { ability: 'rise', group: 'fight', frame: 'item/rise/0', keys: same('▴X…') },
  { ability: 'disc', group: 'fight', frame: 'item/disc/0', keys: { keyboard: 'Shift C', gamepad: 'RB B', touch: '» C' } },
  { ability: 'rail', group: 'fight', frame: 'item/rail/0', keys: { keyboard: 'C', gamepad: 'B', touch: 'C' } },
  { ability: 'cannon', group: 'fight', frame: 'item/cannon/0', keys: { keyboard: 'X C', gamepad: 'X B', touch: 'X C' } },
  { ability: 'counter', group: 'fight', frame: 'item/counter/0' },
  { ability: 'ricochet', group: 'fight', frame: 'item/ricochet/0' },
  { ability: 'mirror', group: 'fight', frame: 'item/guard/0' },
  { ability: 'arc', group: 'fight', frame: 'item/arc/0' },
  { ability: 'seal', group: 'move', frame: 'item/seal/0' },
  { ability: 'spark', group: 'eco', frame: 'item/spark/0', keys: { keyboard: 'V', gamepad: 'LB', touch: 'V' } },
  { ability: 'recall', group: 'eco', frame: 'item/recall/0', keys: { keyboard: 'V…', gamepad: 'LB…', touch: 'V…' } },
  { ability: 'lamp', group: 'eco', frame: 'item/focus/0', keys: { keyboard: '▴V', gamepad: '▴LB', touch: '▴V' } },
  { ability: 'drylight', group: 'eco', frame: 'item/drylight/0', keys: { keyboard: '▴V', gamepad: '▴LB', touch: '▴V' } },
  { ability: 'share', group: 'eco', frame: 'item/share/0', keys: { keyboard: '▾V', gamepad: '▾LB', touch: '▾V' } },
  { ability: 'chime', group: 'eco', frame: 'item/chime/0' },
  { ability: 'sound', group: 'eco', frame: 'item/sound/0' },
  { ability: 'ember', group: 'eco', frame: 'item/ember/0' },
  { ability: 'frost', group: 'eco', frame: 'item/frost/0' },
  { ability: 'wind', group: 'eco', frame: 'item/wind/0' },
  { ability: 'storm', group: 'eco', frame: 'item/storm/0' },
];

/** Avisos que solo sirven con cierto poder. Sin él, se dice cuál falta: así nadie cree que lo está haciendo mal. */
export const HINT_NEEDS: Partial<Record<TextKey, Ability>> = {
  'hint.roll': 'roll', 'hint.rise': 'rise', 'hint.frost': 'frost', 'hint.fall': 'frost', 'hint.hook': 'hook', 'hint.hook2': 'hook', 'hint.smoke': 'wind', 'hint.fan': 'wind', 'hint.hanger': 'wind',
  'hint.recall': 'recall', 'hint.grip': 'grip', 'hint.draft': 'mantle', 'hint.charge': 'charge', 'hint.dashjump': 'dash', 'hint.buoy': 'dive', 'hint.spark': 'spark',
  'hint.focus': 'lamp', 'hint.glint': 'lamp', 'hint.burst': 'lamp', 'hint.drill': 'drill',
  'hint.seal': 'seal', 'hint.relay': 'mirror',
  'hint.fence': 'phase', 'hint.circuit': 'storm', 'hint.bridge': 'arc',
  'hint.sprint': 'sprint', 'hint.bulkhead': 'sprint', 'hint.skim': 'sprint', 'hint.blastdoor': 'rail', 'hint.tug': 'shackle', 'hint.parcel': 'shackle', 'hint.swap': 'swap',
  'hint.chime': 'chime', 'hint.seismic': 'seismic', 'hint.hammer': 'hammer',
};

export const ABILITY_TEXT: Record<Ability, { name: TextKey; text: TextKey; heading: TextKey }> = {
  dash: { name: 'ability.dash', text: 'ability.dash.text', heading: 'ui.ability' },
  spark: { name: 'ability.spark', text: 'ability.spark.text', heading: 'ui.element' },
  dive: { name: 'ability.dive', text: 'ability.dive.text', heading: 'ui.ability' },
  grip: { name: 'ability.grip', text: 'ability.grip.text', heading: 'ui.ability' },
  mantle: { name: 'ability.mantle', text: 'ability.mantle.text', heading: 'ui.ability' },
  charge: { name: 'ability.charge', text: 'ability.charge.text', heading: 'ui.ability' },
  recall: { name: 'ability.recall', text: 'ability.recall.text', heading: 'ui.eco' },
  counter: { name: 'ability.counter', text: 'ability.counter.text', heading: 'ui.technique' },
  ricochet: { name: 'ability.ricochet', text: 'ability.ricochet.text', heading: 'ui.technique' },
  ember: { name: 'ability.ember', text: 'ability.ember.text', heading: 'ui.element' },
  boots: { name: 'ability.boots', text: 'ability.boots.text', heading: 'ui.ability' },
  lance: { name: 'ability.lance', text: 'ability.lance.text', heading: 'ui.ability' },
  rise: { name: 'ability.rise', text: 'ability.rise.text', heading: 'ui.technique' },
  frost: { name: 'ability.frost', text: 'ability.frost.text', heading: 'ui.element' },
  sound: { name: 'ability.sound', text: 'ability.sound.text', heading: 'ui.eco' },
  roll: { name: 'ability.roll', text: 'ability.roll.text', heading: 'ui.ability' },
  hook: { name: 'ability.hook', text: 'ability.hook.text', heading: 'ui.ability' },
  wind: { name: 'ability.wind', text: 'ability.wind.text', heading: 'ui.element' },
  disc: { name: 'ability.disc', text: 'ability.disc.text', heading: 'ui.ability' },
  lamp: { name: 'ability.lamp', text: 'ability.lamp.text', heading: 'ui.eco' },
  drill: { name: 'ability.drill', text: 'ability.drill.text', heading: 'ui.ability' },
  cell: { name: 'ability.cell', text: 'ability.cell.text', heading: 'ui.ability' },
  mines: { name: 'ability.mines', text: 'ability.mines.text', heading: 'ui.ability' },
  chime: { name: 'ability.chime', text: 'ability.chime.text', heading: 'ui.eco' },
  seismic: { name: 'ability.seismic', text: 'ability.seismic.text', heading: 'ui.ability' },
  hammer: { name: 'ability.hammer', text: 'ability.hammer.text', heading: 'ui.ability' },
  seal: { name: 'ability.seal', text: 'ability.seal.text', heading: 'ui.ability' },
  mirror: { name: 'ability.mirror', text: 'ability.mirror.text', heading: 'ui.technique' },
  phase: { name: 'ability.phase', text: 'ability.phase.text', heading: 'ui.ability' },
  storm: { name: 'ability.storm', text: 'ability.storm.text', heading: 'ui.element' },
  arc: { name: 'ability.arc', text: 'ability.arc.text', heading: 'ui.ability' },
  sprint: { name: 'ability.sprint', text: 'ability.sprint.text', heading: 'ui.ability' },
  rail: { name: 'ability.rail', text: 'ability.rail.text', heading: 'ui.ability' },
  shackle: { name: 'ability.shackle', text: 'ability.shackle.text', heading: 'ui.ability' },
  swap: { name: 'ability.swap', text: 'ability.swap.text', heading: 'ui.ability' },
  suit: { name: 'ability.suit', text: 'ability.suit.text', heading: 'ui.ability' },
  fins: { name: 'ability.fins', text: 'ability.fins.text', heading: 'ui.ability' },
  drylight: { name: 'ability.drylight', text: 'ability.drylight.text', heading: 'ui.eco' },
  spiral: { name: 'ability.spiral', text: 'ability.spiral.text', heading: 'ui.ability' },
  cannon: { name: 'ability.cannon', text: 'ability.cannon.text', heading: 'ui.ability' },
  share: { name: 'ability.share', text: 'ability.share.text', heading: 'ui.eco' },
  pack: { name: 'ability.pack', text: 'ability.pack.text', heading: 'ui.ability' },
};
