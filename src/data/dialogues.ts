/** Conversaciones del prólogo. Cada escena lleva el código de docs/GUION.md. */
import type { TextKey } from '../i18n';

export type Speaker =
  | 'rook' | 'miri' | 'unknown' | 'barnaby' | 'olmo' | 'lia' | 'neighbor' | 'worker'
  | 'traveler' | 'aldric' | 'varro' | 'tallyman' | 'drone' | 'garm' | 'voice' | 'eco'
  /** Voz grabada de un Hacedor; se distingue de quienes hablan en el presente. */
  | 'record';

export interface Line {
  who: Speaker;
  text: TextKey;
}

export interface Choice {
  text: TextKey;
  /** Cambio en el vínculo con Miri. */
  bond?: number;
  flag?: string;
  reply: Line[];
}

export type Step = Line | { choices: Choice[] };

const say = (who: Speaker, ...texts: TextKey[]): Line[] => texts.map((text) => ({ who, text }));

export const DIALOGUES: Record<string, Step[]> = {
  'P-01': say('rook', 'P-01.1'),
  'P-01-mural': say('rook', 'P-01.2', 'P-01.3', 'P-01.4', 'P-01.5'),
  'P-02': say('rook', 'P-02.1'),
  'P-02-ledge': say('rook', 'P-02.2'),

  'P-03-queue': [...say('neighbor', 'P-03.1'), ...say('worker', 'P-03.2'), ...say('neighbor', 'P-03.3'), ...say('worker', 'P-03.4')],
  'P-03-olmo': say('olmo', 'P-03.5', 'P-03.5b', 'P-03.6'),
  'P-03-traveler': [...say('traveler', 'P-03.7'), ...say('neighbor', 'P-03.8'), ...say('traveler', 'P-03.9')],
  'P-03-lia': [
    ...say('lia', 'P-03.10'),
    {
      choices: [
        { text: 'P-03.10a', flag: 'lia.star', reply: say('lia', 'P-03.11a') },
        { text: 'P-03.10b', flag: 'lia.tale', reply: say('lia', 'P-03.11b') },
      ],
    },
  ],
  'P-03-speech': say('aldric', 'P-03.12', 'P-03.12b', 'P-03.12c', 'P-03.13'),
  'P-03-smell': say('lia', 'P-03.14'),

  'P-04': [...say('barnaby', 'P-04.1', 'P-04.2'), ...say('rook', 'P-04.3'), ...say('barnaby', 'P-04.4')],
  'P-04-again': say('barnaby', 'P-04.7'),
  'P-04-mark': say('rook', 'P-04.5'),

  'P-05': say('rook', 'P-05.1'),
  'P-05-gun': say('rook', 'P-05.3', 'P-05.4'),
  'P-05-view': say('rook', 'P-05.2'),

  'P-06': [
    ...say('unknown', 'P-06.1'),
    {
      choices: [
        { text: 'P-06.1a', bond: 5, flag: 'miri.behind', reply: say('unknown', 'P-06.2a') },
        { text: 'P-06.1b', flag: 'miri.unseen', reply: say('unknown', 'P-06.2b') },
      ],
    },
  ],
  'P-06-drones': [...say('drone', 'P-06.3'), ...say('rook', 'P-06.4'), ...say('drone', 'P-06.5')],
  'P-06-run': say('unknown', 'P-06.6', 'P-06.7'),

  'P-07': [
    ...say('unknown', 'P-07.1'), ...say('rook', 'P-07.2'), ...say('unknown', 'P-07.3'),
    ...say('rook', 'P-07.4'), ...say('unknown', 'P-07.5'),
  ],
  'P-07-hack': say('unknown', 'P-07.6'),
  'P-07-open': say('unknown', 'P-07.7'),

  'P-08': [
    ...say('miri', 'P-08.1'), ...say('rook', 'P-08.2'), ...say('miri', 'P-08.3'), ...say('rook', 'P-08.4'),
    ...say('miri', 'P-08.5', 'P-08.6'), ...say('rook', 'P-08.7'), ...say('miri', 'P-08.8'),
    {
      choices: [
        { text: 'P-08.8a', reply: say('miri', 'P-08.9a') },
        { text: 'P-08.8b', bond: 3, flag: 'miri.asked', reply: say('miri', 'P-08.9b') },
      ],
    },
  ],
  'P-08-howl': say('miri', 'P-08.10'),

  'P-09': [...say('garm', 'P-09.1'), ...say('rook', 'P-09.2')],
  'P-09-core': say('miri', 'P-09.3'),
  'P-09-fall': say('miri', 'P-09.4'),

  'P-10': say('rook', 'P-10.1'),
  'P-10-mural': say('rook', 'P-10.2'),
  'P-10-pod': [...say('voice', 'P-10.3'), ...say('rook', 'P-10.4'), ...say('voice', 'P-10.5')],
  'P-10-calm': say('rook', 'P-10.6', 'P-10.7'),
  'P-10-eco': [
    ...say('eco', 'P-10.20'), ...say('rook', 'P-10.21'), ...say('eco', 'P-10.22'), ...say('rook', 'P-10.23'),
    ...say('eco', 'P-10.24'), ...say('rook', 'P-10.25'), ...say('eco', 'P-10.26'),
  ],
  'P-10-exit': [...say('voice', 'P-10.27'), ...say('rook', 'P-10.28'), ...say('eco', 'P-10.29')],
  'P-10-memory-1': [...say('record', 'P-10.30'), ...say('rook', 'P-10.31')],
  'P-10-memory-2': [...say('record', 'P-10.32'), ...say('rook', 'P-10.33')],
  'P-10-memory-3': [...say('eco', 'P-10.34'), ...say('record', 'P-10.35'), ...say('rook', 'P-10.36'), ...say('eco', 'P-10.37')],

  'P-11': [...say('miri', 'P-11.1'), ...say('rook', 'P-11.2'), ...say('miri', 'P-11.3'), ...say('rook', 'P-11.4')],
  'P-11-end': [
    ...say('record', 'P-11.5', 'P-11.6'), ...say('miri', 'P-11.7'), ...say('eco', 'P-11.8'),
    ...say('miri', 'P-11.9'), ...say('rook', 'P-11.10', 'P-11.11'), ...say('miri', 'P-11.12'),
  ],

  'P-12': [
    ...say('miri', 'P-12.1'), ...say('rook', 'P-12.2', 'P-12.3'), ...say('miri', 'P-12.4'), ...say('eco', 'P-12.5'),
    ...say('miri', 'P-12.6'), ...say('rook', 'P-12.7'), ...say('miri', 'P-12.8', 'P-12.9'),
    {
      choices: [
        { text: 'P-12.9a', bond: 5, flag: 'miri.trusted', reply: say('miri', 'P-12.10a') },
        { text: 'P-12.9b', flag: 'miri.doubted', reply: say('miri', 'P-12.10b') },
      ],
    },
    ...say('miri', 'P-12.11', 'P-12.12'), ...say('rook', 'P-12.13'), ...say('miri', 'P-12.14'),
    ...say('rook', 'P-12.15'), ...say('miri', 'P-12.16'), ...say('rook', 'P-12.17'), ...say('miri', 'P-12.18'),
    ...say('rook', 'P-12.19'), ...say('miri', 'P-12.20'),
  ],
  'P-13': say('varro', 'P-13.1'),
  'P-13-father': [
    ...say('aldric', 'P-13.2'), ...say('varro', 'P-13.3'), ...say('aldric', 'P-13.4', 'P-13.5', 'P-13.6'),
    ...say('varro', 'P-13.7'), ...say('aldric', 'P-13.8'),
  ],
  'P-13-plan': [
    ...say('tallyman', 'P-13.9'), ...say('varro', 'P-13.10', 'P-13.11'), ...say('tallyman', 'P-13.12'), ...say('varro', 'P-13.13', 'P-13.14'),
  ],
};
