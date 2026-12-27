import { state } from '../core/state';
import type { Line } from '../data/dialogues';

const identity: Partial<Record<Line['who'], string>> = { unknown: 'miri', shadow: 'varro', record: 'voice' };

/** Usar la clave del guion mantiene los gestos sincronizados en ambos idiomas. */
export function portraitFor({ who, text }: Line): string {
  const face = identity[who] ?? who;
  switch (face) {
    case 'rook':
      if (/^(P-06\.7|P-07\.2|P-09\.2|P-10\.4|C1-04\.11|C8-wake\.2)$/.test(text)) return 'rook-alert';
      if (/^(P-06\.4|P-10\.6|C5-09\.2)$/.test(text)) return 'rook-tired';
      if (/^(P-11\.4|C5-09\.10|C8-12-stars\.5)$/.test(text)) return 'rook-relief';
      break;
    case 'miri':
      if (/^(P-06\.(1|6|10)|P-09\.4|P-11\.1|C5-09\.[135]|C8-dark\.1)$/.test(text)) return 'miri-scared';
      if (/^(P-08\.6$|C4-grave\.|C5-09\.[79]$)/.test(text)) return 'miri-quiet';
      if (state.has('C7-08') && !state.has('C7-12')) return 'miri-gown';
      if (text.startsWith('C2-north-go.') || (state.has('C2-north-go') && !state.has('mirrors.done'))) return 'miri-hat';
      break;
    case 'barnaby':
      if (/^(C2-barnaby\.4|P-04\.4|C3-marks\.8)$/.test(text)) return 'barnaby-clean';
      if (state.has('C2-north-go') && !state.has('mirrors.done')) return 'barnaby-bare';
      break;
    case 'ines':
      if (/^C1[01]-/.test(text)) return 'ines-wrap';
      if (text === 'C5-08.10' || state.has('C5-08')) return 'ines-free';
      break;
    case 'brakk':
      if (state.has('brakk.dead')) return 'brakk-free';
      break;
    case 'eco':
      if (/^(C10-eco-after\.[13]|C8-wake\.[35]|C11-diver-end\.2)$/.test(text)) return 'eco-sad';
      if (/^(C8-wake-up\.1|C11-05\.10)$/.test(text)) return 'eco-open';
      break;
    case 'baltasar':
      if (text === 'C10-baltasar-3.3' || state.has('C10-baltasar-3')) return 'baltasar-hat';
      break;
    case 'abel':
      if (/^C8-(12-stars|abel-5)\./.test(text)) return 'abel-stars';
      break;
    case 'nilo':
      if (/^C9-nilo-[345]\./.test(text)) return 'nilo-swim';
      break;
    case 'nela':
      if (state.has('ch8.done')) return 'nela-rest';
  }
  return face;
}
