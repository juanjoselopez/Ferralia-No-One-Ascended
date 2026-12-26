/** Conversaciones: 10.2, Saldado. */
import { say, type Step } from './types';

export const SETTLED: Record<string, Step[]> = {
  'C10-desks': [
    ...say('rook', 'C10-desks.1'),
    ...say('eco', 'C10-desks.2'),
  ],
  'C10-tinta': [
    ...say('tinta', 'C10-tinta.1', 'C10-tinta.2'),
    ...say('rook', 'C10-tinta.3'),
    ...say('tinta', 'C10-tinta.4'),
    ...say('rook', 'C10-tinta.5'),
    ...say('tinta', 'C10-tinta.6'),
    ...say('rook', 'C10-tinta.7'),
    ...say('tinta', 'C10-tinta.8'),
  ],
  'C10-tinta-orphans': [
    ...say('tinta', 'C10-tinta-orphans.1', 'C10-tinta-orphans.2'),
    ...say('rook', 'C10-tinta-orphans.3'),
    ...say('tinta', 'C10-tinta-orphans.4'),
  ],
  'C10-letters': [
    ...say('tinta', 'C10-letters.1'),
    ...say('rook', 'C10-letters.2'),
    ...say('eco', 'C10-letters.3'),
    ...say('rook', 'C10-letters.4'),
    ...say('tinta', 'C10-letters.5', 'C10-letters.6', 'C10-letters.7'),
  ],
  'C10-letter-1': [
    { choices: [{ text: 'C10-letter-1.1', flag: 'dictate.1.ask', reply: say('tinta', 'C10-letter-1.2') }, { text: 'C10-letter-1.3', flag: 'dictate.1.fear', reply: say('tinta', 'C10-letter-1.4') }] },
  ],
  'C10-letter-2': [
    { choices: [{ text: 'C10-letter-2.1', flag: 'dictate.2.wheat', reply: say('tinta', 'C10-letter-2.2') }, { text: 'C10-letter-2.3', flag: 'dictate.2.look', reply: say('tinta', 'C10-letter-2.4') }] },
  ],
  'C10-letter-3': [
    { choices: [{ text: 'C10-letter-3.1', flag: 'dictate.3.window', reply: say('tinta', 'C10-letter-3.2') }, { text: 'C10-letter-3.3', flag: 'dictate.3.sold', reply: say('tinta', 'C10-letter-3.4') }] },
  ],
  'C10-letter-4': [
    { choices: [{ text: 'C10-letter-4.1', flag: 'dictate.4.celia', reply: say('tinta', 'C10-letter-4.2') }, { text: 'C10-letter-4.3', flag: 'dictate.4.argue', reply: say('tinta', 'C10-letter-4.4') }] },
  ],
  'C10-letters-end': [
    ...say('tinta', 'C10-letters-end.1'),
    ...say('rook', 'C10-letters-end.2'),
    ...say('tinta', 'C10-letters-end.3', 'C10-letters-end.4'),
  ],
  'C10-air': [
    ...say('aire', 'C10-air.1'),
    ...say('rook', 'C10-air.2'),
    ...say('aire', 'C10-air.3'),
    ...say('rook', 'C10-air.4'),
    ...say('aire', 'C10-air.5'),
    ...say('eco', 'C10-air.6'),
    ...say('aire', 'C10-air.7'),
  ],
  'C10-air-down': [...say('aire', 'C10-air-down.1')],
  'C10-air-half': [...say('aire', 'C10-air-half.1')],
  'C10-air-end': [
    ...say('aire', 'C10-air-end.1'),
    ...say('rook', 'C10-air-end.2'),
    ...say('aire', 'C10-air-end.3'),
  ],
  'C10-air-name': [
    ...say('rook', 'C10-air-name.1'),
    ...say('aire', 'C10-air-name.2', 'C10-air-name.3'),
  ],
  'C10-air-bare': [...say('julian', 'C10-air-bare.1')],
  'C10-deck': [
    ...say('eco', 'C10-deck.1'),
    ...say('rook', 'C10-deck.2'),
  ],
  'C10-boats': [...say('ofelia', 'C10-boats.1')],
  'C10-boats-girl': [
    ...say('girl', 'C10-boats-girl.1'),
    ...say('rook', 'C10-boats-girl.2'),
  ],
  'C10-boats-last': [
    ...say('ofelia', 'C10-boats-last.1'),
    ...say('rook', 'C10-boats-last.2'),
    ...say('ofelia', 'C10-boats-last.3'),
  ],
  'C10-audit': [
    ...say('auditor', 'C10-audit.1'),
    ...say('rook', 'C10-audit.2'),
    ...say('auditor', 'C10-audit.3', 'C10-audit.4'),
  ],
  'C10-audit-two': [...say('auditor', 'C10-audit-two.1', 'C10-audit-two.2')],
  'C10-audit-three': [...say('auditor', 'C10-audit-three.1')],
  'C10-audit-end': [...say('rook', 'C10-audit-end.1')],
  'C10-audit-pages': [
    ...say('auditor', 'C10-audit-pages.1', 'C10-audit-pages.2'),
    ...say('rook', 'C10-audit-pages.3'),
  ],
  'C10-lever': [
    ...say('masked', 'C10-lever.1', 'C10-lever.2', 'C10-lever.3'),
    ...say('rook', 'C10-lever.4'),
    ...say('masked', 'C10-lever.5'),
    ...say('eco', 'C10-lever.6'),
    ...say('rook', 'C10-lever.7'),
    ...say('eco', 'C10-lever.8'),
  ],
  'C10-key': [],
  'C10-settled': [
    ...say('masked', 'C10-settled.1'),
    ...say('rook', 'C10-settled.2'),
  ],
  'C10-settled-mark': [...say('masked', 'C10-settled-mark.1')],
  'C10-jump': [...say('eco', 'C10-jump.1', 'C10-jump.2')],
  'C10-22': [...say('voice', 'C10-22.1', 'C10-22.2', 'C10-22.3')],
  'C10-lock': [...say('rook', 'C10-lock.1', 'C10-lock.2')],
  'C10-hall': [
    ...say('ines', 'C10-hall.1', 'C10-hall.2'),
    ...say('counter', 'C10-hall.3'),
  ],
  'C10-hall-key': [...say('ines', 'C10-hall-key.1', 'C10-hall-key.2')],
  'C10-pin': [
    ...say('tallyman', 'C10-pin.1'),
    ...say('varro', 'C10-pin.2'),
    ...say('tallyman', 'C10-pin.3'),
    ...say('varro', 'C10-pin.4', 'C10-pin.5', 'C10-pin.6', 'C10-pin.7'),
    ...say('tallyman', 'C10-pin.8'),
    ...say('varro', 'C10-pin.9'),
  ],
};
