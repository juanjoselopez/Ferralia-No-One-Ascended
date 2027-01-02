/**
 * Qué consejo se muestra, según lo que eligió quien juega: siempre, una sola vez o ninguno.
 * Solo decide sobre los textos `hint.*`. Lo que no es un consejo (una salida cerrada, un aviso de jefe) sale igual,
 * y también qué habilidad falta: sin eso, alguien podría quedar atascado sin saber por qué.
 */
import { settings, state } from '../core/state';
import type { Ability } from '../core/types';
import { HINT_NEEDS } from '../data/abilities';
import type { TextKey } from '../i18n';

/** Menos que esto no alcanza a leerse: pasar corriendo no lo gasta. */
const READ_MS = 1500;
/** Con «una sola vez», cuánto queda a la vista el consejo de un lugar mientras Rook no se aleje. */
const STAY_MS = 9000;

/** La habilidad que pide un consejo y que Rook no tiene. */
export function lackingFor(key: TextKey): Ability | undefined {
  const { [key]: needs } = HINT_NEEDS;
  return needs && !state.can(needs) ? needs : undefined;
}

/** Los ya leídos en esta partida. Las guardadas antes de esta opción no traen la lista. */
const read = (): string[] => (state.data.tips ??= []);

const isTip = (key: TextKey): boolean => key.startsWith('hint.') && !lackingFor(key);

export class Tips {
  /** El consejo a la vista y cuánto lleva ahí, en ms. */
  private reading?: { key: TextKey; ms: number } | undefined;

  /** De lo que pide la historia y lo que hay cerca, lo que corresponde mostrar. Lo de la historia va primero y dura lo que ella diga. */
  choose(story: TextKey | undefined, near: TextKey | undefined, dt: number): TextKey | undefined {
    const key = [story, near].find((one) => one && this.allows(one));
    if (key !== this.reading?.key) {
      this.finish();
      if (key && isTip(key)) this.reading = { key, ms: 0 };
    }
    if (!this.reading) return key;
    this.reading.ms += dt;
    if (settings.hints === 'once' && key !== story && this.reading.ms > STAY_MS) this.finish();
    return key;
  }

  private allows(key: TextKey): boolean {
    if (!isTip(key) || settings.hints === 'always') return true;
    return settings.hints === 'once' && !read().includes(key);
  }

  /** Dejó de verse. Se anota en todos los modos: quien cambie a «una sola vez» no vuelve a ver lo que ya leyó. */
  private finish(): void {
    if (this.reading && this.reading.ms >= READ_MS && !read().includes(this.reading.key)) read().push(this.reading.key);
    this.reading = undefined;
  }
}
