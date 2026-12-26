import { ABSENT } from './absent';
import { AVERAGE } from './average';
import { CALM_TALK } from './calm';
import { CANDLE } from './candle';
import { CHAPTER_1 } from './chapter1';
import { CRISOL } from './crisol';
import { DAM } from './dam';
import { GLASS } from './glass';
import { GOOD_NIGHT } from './goodnight';
import { GROVE } from './grove';
import { LINE_TWO } from './linetwo';
import { LINKS } from './links';
import { NIGHTSHIFT } from './nightshift';
import { NOONDAY } from './noonday';
import { PROLOGUE } from './prologue';
import { RIVER } from './river';
import { SAWMILL } from './sawmill';
import { UNDERCITY } from './undercity';
import { UNLABELED } from './unlabeled';
import { HUSH_TALK } from './hush';
import { VEIN } from './vein';
import { WASTE } from './waste';
import { WHISPER } from './whisper';
import type { Step } from './types';

export type { Choice, Line, Speaker } from './types';

export const DIALOGUES: Record<string, Step[]> = { ...PROLOGUE, ...CHAPTER_1, ...UNDERCITY, ...GLASS, ...WASTE, ...CRISOL, ...LINKS, ...RIVER, ...DAM, ...SAWMILL, ...GROVE, ...NIGHTSHIFT, ...ABSENT, ...CANDLE, ...HUSH_TALK, ...VEIN, ...WHISPER, ...AVERAGE, ...CALM_TALK, ...UNLABELED, ...LINE_TWO, ...GOOD_NIGHT, ...NOONDAY };
