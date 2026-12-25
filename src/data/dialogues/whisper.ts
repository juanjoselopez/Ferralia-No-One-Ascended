/** Conversaciones: Susurro y las secundarias del capítulo 6. */
import { say, type Step } from './types';

export const WHISPER: Record<string, Step[]> = {
  'C6-miri-1': [
    ...say('miri', 'C6-miri-1.1'),
  ],
  'C6-miri-2': [
    ...say('miri', 'C6-miri-2.1', 'C6-miri-2.2'),
  ],
  'C6-miri-3': [
    ...say('miri', 'C6-miri-3.1'),
  ],
  'C6-vera-1': [
    ...say('vera', 'C6-vera-1.1'),
    ...say('rook', 'C6-vera-1.2'),
  ],
  'C6-vera-nela': [
    ...say('rook', 'C6-vera-nela.1'),
    ...say('vera', 'C6-vera-nela.2'),
    ...say('timo', 'C6-vera-nela.3', 'C6-vera-nela.4'),
    ...say('vera', 'C6-vera-nela.5'),
    ...say('timo', 'C6-vera-nela.6'),
  ],
  'C6-vera-2': [
    ...say('vera', 'C6-vera-2.1'),
    ...say('rook', 'C6-vera-2.2'),
    ...say('vera', 'C6-vera-2.3'),
  ],
  'C6-vera-4': [
    ...say('vera', 'C6-vera-4.1'),
  ],
  'C6-vera-5': [
    ...say('vera', 'C6-vera-5.1'),
    ...say('timo', 'C6-vera-5.2'),
  ],
  'C6-bell-look': [
    ...say('eco', 'C6-bell-look.1'),
    ...say('rook', 'C6-bell-look.2'),
    ...say('eco', 'C6-bell-look.3'),
  ],
  'C6-homes': [
    ...say('rook', 'C6-homes.1'),
    ...say('eco', 'C6-homes.2'),
  ],
  'C6-timo-1': [
    ...say('timo', 'C6-timo-1.1', 'C6-timo-1.2'),
    ...say('rook', 'C6-timo-1.3'),
    ...say('timo', 'C6-timo-1.4'),
  ],
  'C6-timo-2': [
    ...say('timo', 'C6-timo-2.1'),
  ],
  'C6-timo-3': [
    ...say('rook', 'C6-timo-3.1'),
    ...say('timo', 'C6-timo-3.2'),
    ...say('rook', 'C6-timo-3.3'),
    ...say('timo', 'C6-timo-3.4'),
  ],
  'C6-timo-4': [
    ...say('timo', 'C6-timo-4.1'),
  ],
  'C6-rocco-1': [
    ...say('rocco', 'C6-rocco-1.1', 'C6-rocco-1.2', 'C6-rocco-1.3', 'C6-rocco-1.4'),
  ],
  'C6-rocco-2': [
    ...say('rocco', 'C6-rocco-2.1'),
  ],
  'C6-rocco-3': [
    ...say('rocco', 'C6-rocco-3.1', 'C6-rocco-3.2'),
  ],
  'C6-rocco-4': [
    ...say('rocco', 'C6-rocco-4.1'),
  ],
  'C6-grit-1': [
    ...say('grit', 'C6-grit-1.1', 'C6-grit-1.2'),
    ...say('rook', 'C6-grit-1.3'),
  ],
  'C6-grit-2': [
    ...say('grit', 'C6-grit-2.1'),
  ],
  'C6-grit-3': [
    ...say('rook', 'C6-grit-3.1'),
    ...say('grit', 'C6-grit-3.2'),
    ...say('eco', 'C6-grit-3.3'),
    ...say('grit', 'C6-grit-3.4'),
    ...say('eco', 'C6-grit-3.5'),
    ...say('grit', 'C6-grit-3.6'),
    ...say('eco', 'C6-grit-3.7'),
    ...say('grit', 'C6-grit-3.8'),
  ],
  'C6-grit-4': [
    ...say('grit', 'C6-grit-4.1'),
  ],
  'C6-basalto-1': [
    ...say('basalto', 'C6-basalto-1.1', 'C6-basalto-1.2'),
  ],
  'C6-tula': [
    ...say('tula', 'C6-tula.1', 'C6-tula.2'),
  ],
  'C6-moss': [
    ...say('moss', 'C6-moss.1', 'C6-moss.2'),
  ],
  'C6-celia-1': [
    ...say('celia', 'C6-celia-1.1', 'C6-celia-1.2'),
    ...say('rook', 'C6-celia-1.3'),
    ...say('celia', 'C6-celia-1.4'),
  ],
  'C6-celia-2': [
    ...say('celia', 'C6-celia-2.1'),
  ],
  'C6-celia-3': [
    ...say('celia', 'C6-celia-3.1'),
    ...say('rook', 'C6-celia-3.2'),
    ...say('celia', 'C6-celia-3.3'),
    ...say('rook', 'C6-celia-3.4'),
    ...say('celia', 'C6-celia-3.5'),
  ],
  'C6-celia-4': [
    ...say('celia', 'C6-celia-4.1'),
  ],
  'C6-pico-1': [
    ...say('pico', 'C6-pico-1.1'),
    ...say('rook', 'C6-pico-1.2'),
    ...say('pico', 'C6-pico-1.3'),
  ],
  'C6-pico-2': [
    ...say('pico', 'C6-pico-2.1'),
  ],
  'C6-pico-3': [
    ...say('pico', 'C6-pico-3.1', 'C6-pico-3.2', 'C6-pico-3.3'),
  ],
  'C6-pip-1': [
    ...say('rook', 'C6-pip-1.1'),
    ...say('pip', 'C6-pip-1.2', 'C6-pip-1.3', 'C6-pip-1.4'),
    ...say('rook', 'C6-pip-1.5'),
  ],
  'C6-barnaby': [
    ...say('barnaby', 'C6-barnaby.1'),
    ...say('rook', 'C6-barnaby.2'),
    ...say('barnaby', 'C6-barnaby.3'),
  ],
  'C6-timo-5': [
    ...say('timo', 'C6-timo-5.1'),
  ],
  'C6-rocco-5': [
    ...say('rocco', 'C6-rocco-5.1'),
  ],
  'C6-grit-5': [
    ...say('grit', 'C6-grit-5.1'),
  ],
  'C6-celia-5': [
    ...say('celia', 'C6-celia-5.1'),
  ],
};
