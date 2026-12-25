/** Conversaciones: Voces de Promedio y las secundarias del capítulo 7. */
import { say, type Step } from './types';

export const UNLABELED: Record<string, Step[]> = {
  'C7-lia-1': [
    ...say('lia', 'C7-lia-1.1'),
    ...say('rook', 'C7-lia-1.2'),
    ...say('lia', 'C7-lia-1.3'),
  ],
  'C7-lia-2': [
    ...say('lia', 'C7-lia-2.1'),
    ...say('rook', 'C7-lia-2.2'),
  ],
  'C7-barnaby-1': [...say('barnaby', 'C7-barnaby-1.1', 'C7-barnaby-1.2')],
  'C7-barnaby-2': [...say('barnaby', 'C7-barnaby-2.1', 'C7-barnaby-2.2')],
  'C7-remedios-1': [...say('remedios', 'C7-remedios-1.1', 'C7-remedios-1.2')],
  'C7-remedios-2': [...say('remedios', 'C7-remedios-2.1')],
  'C7-remedios-3': [
    ...say('remedios', 'C7-remedios-3.1'),
    ...say('volunteer', 'C7-remedios-3.2'),
    ...say('remedios', 'C7-remedios-3.3'),
    ...say('volunteer', 'C7-remedios-3.4'),
    ...say('remedios', 'C7-remedios-3.5'),
  ],
  'C7-remedios-4': [...say('remedios', 'C7-remedios-4.1')],
  'C7-nico-1': [
    ...say('nico', 'C7-nico-1.1'),
    ...say('rook', 'C7-nico-1.2'),
    ...say('nico', 'C7-nico-1.3', 'C7-nico-1.4'),
  ],
  'C7-nico-2': [...say('nico', 'C7-nico-2.1')],
  'C7-table': [
    ...say('rook', 'C7-table.1'),
    ...say('eco', 'C7-table.2'),
    ...say('rook', 'C7-table.3'),
  ],
  'C7-nico-3': [
    ...say('nico', 'C7-nico-3.1'),
    ...say('rook', 'C7-nico-3.2'),
    ...say('nico', 'C7-nico-3.3'),
    ...say('rook', 'C7-nico-3.4'),
    ...say('nico', 'C7-nico-3.5'),
  ],
  'C7-nico-4': [...say('nico', 'C7-nico-4.1')],
  'C7-sloth-1': [
    ...say('sloth', 'C7-sloth-1.1'),
    ...say('rook', 'C7-sloth-1.2'),
    ...say('sloth', 'C7-sloth-1.3', 'C7-sloth-1.4'),
  ],
  'C7-sloth-2': [
    ...say('sloth', 'C7-sloth-2.1'),
    ...say('rook', 'C7-sloth-2.2'),
    ...say('sloth', 'C7-sloth-2.3'),
  ],
  'C7-sloth-3': [
    ...say('sloth', 'C7-sloth-3.1'),
    ...say('rook', 'C7-sloth-3.2'),
    ...say('sloth', 'C7-sloth-3.3'),
  ],
  'C7-volunteer-1': [
    ...say('volunteer', 'C7-volunteer-1.1'),
    ...say('rook', 'C7-volunteer-1.2'),
    ...say('volunteer', 'C7-volunteer-1.3'),
  ],
  'C7-volunteer-2': [...say('volunteer', 'C7-volunteer-2.1')],
  'C7-fango-1': [
    ...say('fango', 'C7-fango-1.1'),
    ...say('rook', 'C7-fango-1.2'),
    ...say('fango', 'C7-fango-1.3'),
  ],
  'C7-fango-2': [...say('fango', 'C7-fango-2.1')],
  'C7-lucanne-1': [
    ...say('lucanne', 'C7-lucanne-1.1', 'C7-lucanne-1.2'),
    ...say('rook', 'C7-lucanne-1.3'),
    ...say('lucanne', 'C7-lucanne-1.4'),
  ],
  'C7-lucanne-2': [...say('lucanne', 'C7-lucanne-2.1')],
  'C7-lucanne-3': [
    ...say('lucanne', 'C7-lucanne-3.1'),
    ...say('rook', 'C7-lucanne-3.2'),
    ...say('lucanne', 'C7-lucanne-3.3'),
    ...say('rook', 'C7-lucanne-3.4'),
    ...say('lucanne', 'C7-lucanne-3.5'),
  ],
  'C7-nine-1': [
    ...say('nine', 'C7-nine-1.1', 'C7-nine-1.2'),
    { choices: [{ text: 'C7-nine-1.3', flag: 'nine.depende', reply: say('nine', 'C7-nine-1.4') }, { text: 'C7-nine-1.5', flag: 'nine.quizas', reply: say('nine', 'C7-nine-1.6') }, { text: 'C7-nine-1.7', flag: 'nine.nueve', reply: say('nine', 'C7-nine-1.8') }] },
    ...say('nine', 'C7-nine-1.9'),
  ],
  'C7-nine-2': [...say('nine', 'C7-nine-2.1', 'C7-nine-2.2')],
  'C7-pip-1': [
    ...say('pip', 'C7-pip-1.1'),
    ...say('rook', 'C7-pip-1.2'),
    ...say('pip', 'C7-pip-1.3', 'C7-pip-1.4'),
  ],
  'C7-order': [
    ...say('rook', 'C7-order.1'),
    ...say('eco', 'C7-order.2'),
  ],
  'C7-pip-2': [
    ...say('pip', 'C7-pip-2.1'),
    ...say('rook', 'C7-pip-2.2'),
    ...say('pip', 'C7-pip-2.3'),
  ],
  'C7-timo': [
    ...say('rook', 'C7-timo.1'),
    ...say('timo', 'C7-timo.2'),
    ...say('rook', 'C7-timo.3'),
    ...say('timo', 'C7-timo.4'),
    ...say('rook', 'C7-timo.5'),
    ...say('timo', 'C7-timo.6', 'C7-timo.7'),
  ],
  'C7-miri-1': [
    ...say('miri', 'C7-miri-1.1'),
    ...say('rook', 'C7-miri-1.2'),
    ...say('miri', 'C7-miri-1.3'),
  ],
  'C7-gown': [
    ...say('rook', 'C7-gown.1'),
    ...say('eco', 'C7-gown.2'),
  ],
  'C7-sign-lake': [
    ...say('rook', 'C7-sign-lake.1'),
    ...say('eco', 'C7-sign-lake.2'),
  ],
  'C7-chairs': [
    ...say('eco', 'C7-chairs.1'),
    ...say('rook', 'C7-chairs.2'),
    ...say('eco', 'C7-chairs.3'),
  ],
};
