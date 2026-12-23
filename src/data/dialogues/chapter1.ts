/** Conversaciones del capítulo 1, «Lo que corre abajo». */
import { say, type Step } from './types';

export const CHAPTER_1: Record<string, Step[]> = {
  'C1-01': [...say('miri', 'C1-01.1'), ...say('rook', 'C1-01.2'), ...say('miri', 'C1-01.3')],
  'C1-01-water': [...say('rook', 'C1-01.4'), ...say('eco', 'C1-01.5')],
  'C1-02': [
    ...say('miri', 'C1-02.1'), ...say('rook', 'C1-02.2'), ...say('miri', 'C1-02.3'), ...say('eco', 'C1-02.4'), ...say('rook', 'C1-02.5'),
  ],
  'C1-02-sump': [...say('miri', 'C1-02.6'), ...say('rook', 'C1-02.7'), ...say('miri', 'C1-02.8')],
  'C1-02-sump-end': [...say('eco', 'C1-02.9'), ...say('miri', 'C1-02.10'), ...say('rook', 'C1-02.11')],
  'C1-02-flood': [...say('eco', 'C1-02.12'), ...say('rook', 'C1-02.13')],
  'C1-03-nest': [...say('pip', 'C1-03.1'), ...say('rook', 'C1-03.2'), ...say('pip', 'C1-03.3')],
  'C1-03': [
    ...say('pip', 'C1-03.4', 'C1-03.5'), ...say('miri', 'C1-03.6'), ...say('pip', 'C1-03.7'),
    {
      choices: [
        { text: 'C1-03.7a', bond: 3, flag: 'nela.promise', reply: say('pip', 'C1-03.8a') },
        { text: 'C1-03.7b', flag: 'nela.honest', reply: say('pip', 'C1-03.8b') },
      ],
    },
    ...say('pip', 'C1-03.9', 'C1-03.11'),
  ],
  'C1-03-again': say('pip', 'C1-03.10'),
  'C1-04-valves': [...say('miri', 'C1-04.1'), ...say('rook', 'C1-04.2')],
  'C1-04': [
    ...say('rattigan', 'C1-04.3'), ...say('rook', 'C1-04.4'), ...say('rattigan', 'C1-04.5'), ...say('miri', 'C1-04.6'),
    ...say('rattigan', 'C1-04.7', 'C1-04.8'), ...say('rook', 'C1-04.9'),
  ],
  'C1-04-half': [...say('rattigan', 'C1-04.10'), ...say('miri', 'C1-04.11')],
  'C1-04-end': [
    ...say('rattigan', 'C1-04.12'), ...say('miri', 'C1-04.13'), ...say('rattigan', 'C1-04.14', 'C1-04.15'),
    ...say('rook', 'C1-04.19'), ...say('rattigan', 'C1-04.20', 'C1-04.21'), ...say('rook', 'C1-04.16'), ...say('rattigan', 'C1-04.17'),
  ],
  'C1-04-after': say('rattigan', 'C1-04.18'),
  'C1-07-well': say('rook', 'C1-07.1'),
  'C1-05': [
    ...say('barnaby', 'C1-05.1'), ...say('miri', 'C1-05.2'), ...say('barnaby', 'C1-05.3'), ...say('eco', 'C1-05.4'),
    ...say('barnaby', 'C1-05.5'), ...say('miri', 'C1-05.6'), ...say('rook', 'C1-05.7'), ...say('miri', 'C1-05.8'),
  ],
  'C1-06': [
    ...say('miri', 'C1-06.1', 'C1-06.2'),
    {
      choices: [
        { text: 'C1-06.2a', bond: 3, reply: say('miri', 'C1-06.3a') },
        { text: 'C1-06.2b', reply: say('miri', 'C1-06.3b') },
      ],
    },
    ...say('miri', 'C1-06.4'), ...say('rook', 'C1-06.5'), ...say('miri', 'C1-06.6'), ...say('rook', 'C1-06.7'), ...say('miri', 'C1-06.8'),
  ],
  'C1-05-barnaby': say('barnaby', 'C1-05.9'),
  'C1-05-barnaby2': say('barnaby', 'C1-05.10'),
  'C1-05-pip': say('pip', 'C1-05.11'),
  'C1-05-telescope': say('rook', 'C1-05.12'),
  'C1-05-board': say('rook', 'C1-05.13', 'C1-05.14'),
  'C1-05-door': say('rook', 'C1-05.15'),
  'C1-06-miri': [...say('miri', 'C1-06.9'), ...say('rook', 'C1-06.10'), ...say('miri', 'C1-06.11')],
  'C1-06-miri2': say('miri', 'C1-06.12'),
  'C1-plaza': say('rook', 'C1-plaza.1'),
  'C1-plaza-queue': [...say('neighbor', 'C1-plaza.2'), ...say('worker', 'C1-plaza.3')],
  'C1-plaza-traveler': say('traveler', 'C1-plaza.4'),
  'C1-plaza-olmo': say('olmo', 'C1-plaza.5'),
  'C1-plaza-lia': [...say('lia', 'C1-plaza.6'), ...say('rook', 'C1-plaza.7')],
};
