/** Ruidos que suenan mientras se lee una línea: los golpes de Miri en las tuberías. */
import type { SfxId } from '../../audio/sfx';
import type { TextKey } from '../../i18n';

export interface LineSound {
  sfx: SfxId;
  times: number;
  everyMs: number;
}

const knocks = (times: number, everyMs = 260): LineSound => ({ sfx: 'knock', times, everyMs });

export const LINE_SOUNDS: Partial<Record<TextKey, LineSound>> = {
  'C6-05.2': knocks(1), 'C6-05.4': knocks(1), 'C6-05.6': knocks(11, 150),
  'C6-08.2': knocks(2), 'C6-08.4': knocks(12, 110), 'C6-08.6': knocks(1),
  'C6-memory-2.1': knocks(3), 'C6-memory-2.3': knocks(3), 'C6-memory-4.1': knocks(3), 'C6-memory-4.2': knocks(3),
};
