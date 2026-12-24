/** Conversaciones: ecos entre capítulos, tras la caída de Crisol. */
import { say, type Step } from './types';

export const LINKS: Record<string, Step[]> = {
  'C2-hum': [
    ...say('miri', 'C2-hum.1'),
    ...say('rook', 'C2-hum.2'),
    ...say('miri', 'C2-hum.3'),
    ...say('rook', 'C2-hum.4'),
    ...say('miri', 'C2-hum.5'),
    ...say('miri', 'C2-hum.6'),
    ...say('rook', 'C2-hum.7'),
    ...say('miri', 'C2-hum.8'),
  ],
  'C2-nadia-5': [
    ...say('nadia', 'C2-nadia-5.1'),
    ...say('rook', 'C2-nadia-5.2'),
    ...say('nadia', 'C2-nadia-5.3'),
    ...say('rook', 'C2-nadia-5.4'),
    ...say('nadia', 'C2-nadia-5.5'),
  ],
  'C2-plaza-queue': [
    ...say('neighbor', 'C2-plaza-queue.1'),
    ...say('worker', 'C2-plaza-queue.2'),
    ...say('rook', 'C2-plaza-queue.3'),
    ...say('worker', 'C2-plaza-queue.4'),
    ...say('rook', 'C2-plaza-queue.5'),
    ...say('worker', 'C2-plaza-queue.6'),
  ],
  'C2-plaza-lia': [...say('lia', 'C2-plaza-lia.1'), ...say('rook', 'C2-plaza-lia.2'), ...say('lia', 'C2-plaza-lia.3')],
  'C2-plaza-olmo': [
    ...say('olmo', 'C2-plaza-olmo.1'),
    ...say('rook', 'C2-plaza-olmo.2'),
    ...say('olmo', 'C2-plaza-olmo.3'),
    ...say('olmo', 'C2-plaza-olmo.4'),
  ],
  'C2-plaza-traveler': [
    ...say('traveler', 'C2-plaza-traveler.1'),
    ...say('traveler', 'C2-plaza-traveler.2'),
    ...say('rook', 'C2-plaza-traveler.3'),
    ...say('traveler', 'C2-plaza-traveler.4'),
  ],
  'C2-16': [...say('shadow', 'C2-16.1'), ...say('tallyman', 'C2-16.2'), ...say('shadow', 'C2-16.3')],
};
