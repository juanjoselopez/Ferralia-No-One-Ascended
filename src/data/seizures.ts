/** Lo que le quitan a Rook en el camino de los postes, y en qué estante de El Saldo queda cada cosa. */
import type { Seizable } from '../core/state';

/** Un grupo por farol, en el orden en que se apagan. */
export const TAKEN: readonly (readonly Seizable[])[] = [
  ['wrench', 'lance', 'hammer', 'disc', 'counter', 'rise', 'dive'],
  ['boots', 'dash', 'grip', 'mantle', 'roll', 'sprint', 'hook', 'phase'],
  ['spark', 'recall', 'lamp', 'chime', 'sound', 'ember', 'frost', 'wind', 'storm'],
  ['mines', 'drill', 'mirror', 'seal', 'arc', 'rail', 'seismic'],
  ['gauntlet', 'charge', 'ricochet', 'cell'],
];

export const RETURNED = {
  /** La tiza del guantelete se va con el agua. */
  wash: ['gauntlet', 'charge', 'ricochet', 'cell'],
  one: ['wrench', 'dash', 'grip', 'boots', 'dive', 'roll', 'mantle', 'counter', 'rise'],
  two: ['lance', 'hammer', 'disc', 'mines', 'hook', 'drill'],
  eco: ['spark', 'recall', 'lamp', 'chime', 'sound', 'ember', 'frost', 'wind', 'storm'],
  three: ['phase', 'sprint', 'rail', 'arc', 'mirror', 'seal', 'seismic'],
} as const satisfies Record<string, readonly Seizable[]>;
