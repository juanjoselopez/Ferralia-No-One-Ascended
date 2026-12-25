/**
 * Instrumentos: grabaciones cortas de notas sueltas, como en las consolas de los noventa.
 * Se decodifican la primera vez que un tema los pide. El archivo lo arma tools/audio/build.py.
 */
import packUrl from '../../assets/music/instruments.bin?inline';
import indexData from '../../assets/music/instruments.json';

export type InstrumentId = Exclude<keyof typeof indexData, 'drums'>;

/** Nota o golpe, dónde empieza y cuánto dura; si sostiene, el tramo que se repite. En segundos. */
type Zone = [key: number | string, start: number, length: number, loopStart?: number, loopEnd?: number];

interface Entry {
  at: number;
  size: number;
  gain: number;
  zones: Zone[];
}

export interface Voice {
  buffer: AudioBuffer;
  start: number;
  length: number;
  loop?: { start: number; end: number };
  /** Semitonos entre la nota pedida y la grabada. */
  shift: number;
  gain: number;
}

export interface Instrument {
  pick(note: number, hit?: string): Voice | undefined;
}

const INDEX = indexData as unknown as Record<string, Entry>;
/** La marca del principio cae dentro de este tiempo, por mucho que el navegador atrase el archivo. */
const MARK_S = 0.13;

let pack: Uint8Array<ArrayBuffer> | undefined;

function bytes(): Uint8Array<ArrayBuffer> {
  if (pack) return pack;
  const text = atob(packUrl.slice(packUrl.indexOf(',') + 1));
  pack = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) pack[i] = text.charCodeAt(i);
  return pack;
}

/** Cada navegador agrega un silencio distinto al decodificar un MP3: la marca dice dónde empieza todo. */
function origin(buffer: AudioBuffer): number {
  const samples = buffer.getChannelData(0);
  let peak = 0;
  for (let i = 0; i < buffer.sampleRate * MARK_S; i++) if (Math.abs(samples[i] ?? 0) > Math.abs(samples[peak] ?? 0)) peak = i;
  return peak / buffer.sampleRate;
}

const loaded = new Map<string, Promise<Instrument>>();

/** Trae un instrumento listo para tocar. */
export function instrument(ctx: BaseAudioContext, id: InstrumentId | 'drums'): Promise<Instrument> {
  const known = loaded.get(id);
  if (known) return known;
  const entry = INDEX[id];
  if (!entry) throw new Error(`Falta el instrumento ${id}`);
  const ready = ctx.decodeAudioData(bytes().slice(entry.at, entry.at + entry.size).buffer).then((buffer): Instrument => {
    const zero = origin(buffer);
    return {
      pick(note, hit) {
        const zone = hit === undefined
          ? entry.zones.reduce((best, now) => (Math.abs(Number(now[0]) - note) < Math.abs(Number(best[0]) - note) ? now : best))
          : entry.zones.find(([key]) => key === hit);
        if (!zone) return undefined;
        const [key, start, length, loopStart, loopEnd] = zone;
        return {
          buffer, start: zero + start, length, shift: hit === undefined ? note - Number(key) : 0, gain: entry.gain,
          ...(loopStart !== undefined && loopEnd !== undefined && { loop: { start: zero + start + loopStart, end: zero + start + loopEnd } }),
        };
      },
    };
  });
  loaded.set(id, ready);
  return ready;
}

/** Olvida lo que ningún tema reciente usa, para no llenar la memoria del teléfono. */
export function keepOnly(ids: ReadonlySet<string>): void {
  for (const id of loaded.keys()) if (!ids.has(id)) loaded.delete(id);
}
