/** Conversaciones: las catorce noches y lo que se encuentra. */
import { say, type Step } from './types';

export const NIGHTS: Record<string, Step[]> = {
  'C11-night-1': [
    ...say('eco', 'C11-night-1.1'),
  ],
  'C11-night-2': [
    ...say('radio', 'C11-night-2.1'),
    ...say('radio', 'C11-night-2.2'),
    ...say('radio', 'C11-night-2.3'),
  ],
  'C11-night-3': [
    ...say('radio', 'C11-night-3.1'),
    ...say('radio', 'C11-night-3.2'),
    ...say('radio', 'C11-night-3.3'),
    ...say('rook', 'C11-night-3.4'),
    ...say('eco', 'C11-night-3.5'),
    ...say('rook', 'C11-night-3.6'),
  ],
  'C11-night-4': [
    ...say('radio', 'C11-night-4.1'),
    ...say('radio', 'C11-night-4.2'),
    ...say('radio', 'C11-night-4.3'),
    ...say('radio', 'C11-night-4.4'),
    ...say('radio', 'C11-night-4.5'),
  ],
  'C11-night-5': [
    ...say('radio', 'C11-night-5.1'),
    ...say('radio', 'C11-night-5.2'),
    ...say('radio', 'C11-night-5.3'),
  ],
  'C11-night-6': [
    ...say('radio', 'C11-night-6.1'),
    ...say('radio', 'C11-night-6.2'),
  ],
  'C11-night-7': [
    ...say('radio', 'C11-night-7.1'),
    ...say('radio', 'C11-night-7.2'),
    ...say('radio', 'C11-night-7.3'),
    ...say('radio', 'C11-night-7.4'),
  ],
  'C11-night-8': [
    ...say('radio', 'C11-night-8.1'),
    ...say('radio', 'C11-night-8.2'),
    ...say('radio', 'C11-night-8.3'),
  ],
  'C11-night-9': [
    ...say('radio', 'C11-night-9.1'),
    ...say('radio', 'C11-night-9.2'),
  ],
  'C11-night-10': [
    ...say('radio', 'C11-night-10.1'),
    ...say('radio', 'C11-night-10.2'),
    ...say('radio', 'C11-night-10.3'),
  ],
  'C11-night-11': [
    ...say('radio', 'C11-night-11.1'),
    ...say('radio', 'C11-night-11.2'),
  ],
  'C11-night-12': [
    ...say('radio', 'C11-night-12.1'),
    ...say('radio', 'C11-night-12.2'),
    ...say('radio', 'C11-night-12.3'),
    ...say('rook', 'C11-night-12.4'),
    ...say('rook', 'C11-night-12.5'),
    ...say('eco', 'C11-night-12.6'),
  ],
  'C11-night-13': [
    ...say('radio', 'C11-night-13.1'),
    ...say('radio', 'C11-night-13.2'),
    ...say('radio', 'C11-night-13.3'),
    ...say('radio', 'C11-night-13.4'),
    ...say('radio', 'C11-night-13.5'),
    ...say('radio', 'C11-night-13.6'),
    ...say('radio', 'C11-night-13.7'),
    ...say('radio', 'C11-night-13.8'),
    ...say('radio', 'C11-night-13.9'),
    ...say('radio', 'C11-night-13.10'),
    ...say('radio', 'C11-night-13.11'),
    ...say('radio', 'C11-night-13.12'),
    ...say('eco', 'C11-night-13.13'),
    ...say('rook', 'C11-night-13.14'),
    ...say('eco', 'C11-night-13.15'),
    ...say('rook', 'C11-night-13.16'),
    ...say('eco', 'C11-night-13.17'),
  ],
  'C11-nights-all': [
    ...say('eco', 'C11-nights-all.1'),
    ...say('rook', 'C11-nights-all.2'),
    ...say('eco', 'C11-nights-all.3'),
  ],
  'C11-tomas-1': [
    ...say('tomas', 'C11-tomas-1.1'),
    ...say('tomas', 'C11-tomas-1.2'),
    ...say('tomas', 'C11-tomas-1.3'),
  ],
  'C11-tomas-2': [
    ...say('tomas', 'C11-tomas-2.1'),
    ...say('tomas', 'C11-tomas-2.2'),
    ...say('tomas', 'C11-tomas-2.3'),
  ],
  'C11-tomas-3': [
    ...say('tomas', 'C11-tomas-3.1'),
    ...say('tomas', 'C11-tomas-3.2'),
    ...say('tomas', 'C11-tomas-3.3'),
  ],
  'C11-tomas-4': [
    ...say('tomas', 'C11-tomas-4.1'),
    ...say('tomas', 'C11-tomas-4.2'),
    ...say('tomas', 'C11-tomas-4.3'),
    ...say('rook', 'C11-tomas-4.4'),
    ...say('eco', 'C11-tomas-4.5'),
    ...say('eco', 'C11-tomas-4.6'),
    ...say('rook', 'C11-tomas-4.7'),
  ],
  'C11-tomas-5': [
    ...say('tomas', 'C11-tomas-5.1'),
    ...say('tomas', 'C11-tomas-5.2'),
    ...say('tomas', 'C11-tomas-5.3'),
    ...say('tomas', 'C11-tomas-5.4'),
    ...say('eco', 'C11-tomas-5.5'),
    ...say('rook', 'C11-tomas-5.6'),
    ...say('eco', 'C11-tomas-5.7'),
  ],
  'C11-relic': [
  ],
};
