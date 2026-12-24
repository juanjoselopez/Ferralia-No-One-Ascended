import { CHAPTER_1 } from './chapter1';
import { CRISOL } from './crisol';
import { GLASS } from './glass';
import { PROLOGUE } from './prologue';
import { UNDERCITY } from './undercity';
import { WASTE } from './waste';
import type { Step } from './types';

export type { Choice, Line, Speaker } from './types';

export const DIALOGUES: Record<string, Step[]> = { ...PROLOGUE, ...CHAPTER_1, ...UNDERCITY, ...GLASS, ...WASTE, ...CRISOL };
