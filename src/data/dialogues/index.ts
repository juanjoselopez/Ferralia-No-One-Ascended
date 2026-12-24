import { CHAPTER_1 } from './chapter1';
import { CRISOL } from './crisol';
import { DAM } from './dam';
import { GLASS } from './glass';
import { LINKS } from './links';
import { PROLOGUE } from './prologue';
import { RIVER } from './river';
import { UNDERCITY } from './undercity';
import { WASTE } from './waste';
import type { Step } from './types';

export type { Choice, Line, Speaker } from './types';

export const DIALOGUES: Record<string, Step[]> = { ...PROLOGUE, ...CHAPTER_1, ...UNDERCITY, ...GLASS, ...WASTE, ...CRISOL, ...LINKS, ...RIVER, ...DAM };
