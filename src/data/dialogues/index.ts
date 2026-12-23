import { CHAPTER_1 } from './chapter1';
import { PROLOGUE } from './prologue';
import type { Step } from './types';

export type { Choice, Line, Speaker } from './types';

export const DIALOGUES: Record<string, Step[]> = { ...PROLOGUE, ...CHAPTER_1 };
