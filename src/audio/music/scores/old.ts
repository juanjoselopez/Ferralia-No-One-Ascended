import { THEMES } from '../../themes';

/** Pista de la primera versión de un tema: las melodías son las mismas, cambia quién las toca. */
export const old = (id: keyof typeof THEMES, track: number): readonly string[] => THEMES[id].tracks[track]?.notes ?? [];
