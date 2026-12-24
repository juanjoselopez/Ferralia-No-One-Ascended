/** Cambios del mundo que alteran cómo se ve más de una zona. */
import { state } from './state';

/** Suceso tras el cual ya no hay metal líquido en Crisol. */
export const COLD_FLAG = 'crisol.fallen';

const FALLEN = {
  /** Fondos que cambian, por capa. */
  layers: new Map([['glass-far', 'glassfallen-far']]),
  props: new Map([['prop/furnace', 'prop/furnace/cold']]),
  /** La fábrica pierde su resplandor. */
  tint: 0x8088a8,
} as const;

/** Con qué se dibuja una capa del fondo. */
export function layerLook(backdrop: string, layer: string): { key: string; tint?: number } {
  const key = `${backdrop}-${layer}`;
  if (!state.has(COLD_FLAG)) return { key };
  if (backdrop === 'forge') return { key, tint: FALLEN.tint };
  return { key: FALLEN.layers.get(key) ?? key };
}

export const propLook = (frame: string): string => (state.has(COLD_FLAG) ? (FALLEN.props.get(frame) ?? frame) : frame);
