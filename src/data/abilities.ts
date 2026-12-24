/** Todo lo que Rook puede hacer. La barra de herramientas y las tarjetas se generan desde aquí. */
import type { Ability } from '../core/types';
import type { TextKey } from '../i18n';
import type { Device } from '../systems/input';

export interface ToolDef {
  /** Falta en lo que Rook lleva desde el inicio. */
  ability?: Ability;
  frame: string;
  /** Botón que se muestra en cada tipo de control; sin él, solo aparece en el cuaderno. */
  keys?: Record<Device, string>;
}

const same = (key: string): Record<Device, string> => ({ keyboard: key, gamepad: key, touch: key });

export const TOOLS: readonly ToolDef[] = [
  { frame: 'item/wrench/0', keys: same('X') },
  { frame: 'item/gauntlet/0', keys: { keyboard: 'C', gamepad: 'B', touch: 'C' } },
  { ability: 'dash', frame: 'item/dash/0', keys: { keyboard: 'Shift', gamepad: 'RB', touch: '»' } },
  { ability: 'spark', frame: 'item/spark/0', keys: { keyboard: 'V', gamepad: 'LB', touch: 'V' } },
  { ability: 'dive', frame: 'item/dive/0', keys: same('▾X') },
  { ability: 'grip', frame: 'item/grip/0', keys: { keyboard: 'Z', gamepad: 'A', touch: 'Z' } },
  { ability: 'mantle', frame: 'item/mantle/0', keys: { keyboard: 'Z…', gamepad: 'A…', touch: 'Z…' } },
  { ability: 'charge', frame: 'item/charge/0', keys: { keyboard: 'C…', gamepad: 'B…', touch: 'C…' } },
  { ability: 'recall', frame: 'item/recall/0', keys: { keyboard: 'V…', gamepad: 'LB…', touch: 'V…' } },
  { ability: 'boots', frame: 'item/boots/0', keys: { keyboard: 'Z Z', gamepad: 'A A', touch: 'Z Z' } },
  { ability: 'lance', frame: 'item/lance/0', keys: { keyboard: 'X…', gamepad: 'X…', touch: 'X…' } },
  { ability: 'roll', frame: 'item/roll/0', keys: { keyboard: '▾Shift', gamepad: '▾RB', touch: '▾»' } },
  { ability: 'mines', frame: 'item/mines/0', keys: { keyboard: '▾C', gamepad: '▾B', touch: '▾C' } },
  { ability: 'rise', frame: 'item/rise/0', keys: same('▴X…') },
  { ability: 'hook', frame: 'item/hook/0', keys: { keyboard: '▴Shift', gamepad: '▴RB', touch: '▴»' } },
  { ability: 'disc', frame: 'item/disc/0', keys: { keyboard: 'Shift C', gamepad: 'RB B', touch: '» C' } },
  { ability: 'ember', frame: 'item/ember/0' },
  { ability: 'frost', frame: 'item/frost/0' },
  { ability: 'wind', frame: 'item/wind/0' },
  { ability: 'sound', frame: 'item/sound/0' },
  { ability: 'counter', frame: 'item/counter/0' },
  { ability: 'ricochet', frame: 'item/ricochet/0' },
];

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
  mines: { name: 'ability.mines', text: 'ability.mines.text', heading: 'ui.ability' },
};
