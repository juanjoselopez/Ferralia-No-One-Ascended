/** Conversaciones: Candil y las secundarias del capítulo 5. */
import { say, type Step } from './types';

export const CANDLE: Record<string, Step[]> = {
  'C5-candida-1': [
    ...say('candida', 'C5-candida-1.1'),
    ...say('rook', 'C5-candida-1.2'),
    ...say('candida', 'C5-candida-1.3', 'C5-candida-1.4'),
  ],
  'C5-candida-2': [
    ...say('candida', 'C5-candida-2.1'),
  ],
  'C5-candida-3': [
    ...say('rook', 'C5-candida-3.1'),
    ...say('candida', 'C5-candida-3.2', 'C5-candida-3.3', 'C5-candida-3.4'),
    ...say('rook', 'C5-candida-3.5'),
    ...say('candida', 'C5-candida-3.6', 'C5-candida-3.7'),
  ],
  'C5-candida-4': [
    ...say('candida', 'C5-candida-4.1', 'C5-candida-4.2'),
  ],
  'C5-tita-1': [
    ...say('tita', 'C5-tita-1.1'),
    ...say('rook', 'C5-tita-1.2'),
    ...say('tita', 'C5-tita-1.3'),
    ...say('rook', 'C5-tita-1.4'),
    ...say('tita', 'C5-tita-1.5'),
    ...say('rook', 'C5-tita-1.6'),
    ...say('tita', 'C5-tita-1.7'),
  ],
  'C5-tita-2': [
    ...say('tita', 'C5-tita-2.1'),
  ],
  'C5-tita-3': [
    ...say('rook', 'C5-tita-3.1'),
    ...say('tita', 'C5-tita-3.2', 'C5-tita-3.3'),
    ...say('rook', 'C5-tita-3.4'),
    ...say('tita', 'C5-tita-3.5', 'C5-tita-3.6'),
  ],
  'C5-tita-4': [
    ...say('tita', 'C5-tita-4.1', 'C5-tita-4.2'),
  ],
  'C5-tita-5': [
    ...say('tita', 'C5-tita-5.1', 'C5-tita-5.2'),
  ],
  'C5-gaspar-1': [
    ...say('gaspar', 'C5-gaspar-1.1', 'C5-gaspar-1.2'),
    ...say('rook', 'C5-gaspar-1.3'),
    ...say('gaspar', 'C5-gaspar-1.4', 'C5-gaspar-1.5'),
  ],
  'C5-gaspar-2': [
    ...say('gaspar', 'C5-gaspar-2.1'),
  ],
  'C5-table': [
    ...say('rook', 'C5-table.1'),
    ...say('eco', 'C5-table.2'),
  ],
  'C5-gaspar-3': [
    ...say('rook', 'C5-gaspar-3.1'),
    ...say('gaspar', 'C5-gaspar-3.2'),
    ...say('eco', 'C5-gaspar-3.3'),
    ...say('gaspar', 'C5-gaspar-3.4', 'C5-gaspar-3.5', 'C5-gaspar-3.6'),
    ...say('rook', 'C5-gaspar-3.7'),
  ],
  'C5-gaspar-4': [
    ...say('gaspar', 'C5-gaspar-4.1', 'C5-gaspar-4.2'),
  ],
  'C5-nela': [
    ...say('rook', 'C5-nela.1'),
    ...say('eco', 'C5-nela.2'),
    ...say('rook', 'C5-nela.3'),
    ...say('eco', 'C5-nela.4'),
    ...say('rook', 'C5-nela.5'),
  ],
  'C5-pip-1': [
    ...say('rook', 'C5-pip-1.1'),
    ...say('pip', 'C5-pip-1.2'),
    ...say('rook', 'C5-pip-1.3'),
    ...say('pip', 'C5-pip-1.4', 'C5-pip-1.5', 'C5-pip-1.6'),
  ],
  'C5-barnaby-1': [
    ...say('barnaby', 'C5-barnaby-1.1'),
    ...say('rook', 'C5-barnaby-1.2'),
    ...say('barnaby', 'C5-barnaby-1.3'),
  ],
  'C5-barnaby-2': [
    ...say('barnaby', 'C5-barnaby-2.1'),
  ],
  'C5-barnaby-3': [
    ...say('barnaby', 'C5-barnaby-3.1', 'C5-barnaby-3.2'),
  ],
  'C5-nadia-1': [
    ...say('nadia', 'C5-nadia-1.1'),
    ...say('rook', 'C5-nadia-1.2'),
    ...say('nadia', 'C5-nadia-1.3', 'C5-nadia-1.4', 'C5-nadia-1.5'),
  ],
  'C5-nadia-2': [
    ...say('nadia', 'C5-nadia-2.1', 'C5-nadia-2.2'),
  ],
};
