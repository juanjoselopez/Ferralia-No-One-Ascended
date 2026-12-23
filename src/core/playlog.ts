/**
 * Registro de la partida: tiempo, golpes y muertes por sala.
 * Se queda en este navegador. El juego nunca lo envía; solo se comparte si alguien lo copia.
 */
import { ROOMS } from '../data/rooms';
import { t } from '../i18n';
import { state } from './state';

export interface RoomLog {
  ms: number;
  hits: number;
  deaths: number;
}

export interface PlayLog {
  rooms: Record<string, RoomLog>;
  shots: number;
  swings: number;
}

function current(room: string): RoomLog {
  const { rooms } = state.data.log;
  return (rooms[room] ??= { ms: 0, hits: 0, deaths: 0 });
}

export const playlog = {
  time: (room: string, ms: number): void => void (current(room).ms += ms),
  hit: (room: string): void => void current(room).hits++,
  death: (room: string): void => void current(room).deaths++,
  shot: (): void => void state.data.log.shots++,
  swing: (): void => void state.data.log.swings++,

  /** Tiempo total de juego. */
  clock(): string {
    const ms = Object.values(state.data.log.rooms).reduce((sum, room) => sum + room.ms, 0);
    return `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
  },

  /** Resumen legible, una línea por sala visitada. */
  report(): string {
    const { rooms, shots, swings } = state.data.log;
    const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor(ms / 1000) % 60).padStart(2, '0')}`;
    const line = (name: string, { ms, hits, deaths }: RoomLog) => `${name}: ${clock(ms)} / ${hits} / ${deaths}`;
    const total: RoomLog = { ms: 0, hits: 0, deaths: 0 };
    const lines = [...ROOMS.values()].flatMap((room) => {
      const entry = rooms[room.id];
      if (!entry || !room.map[2]) return [];
      total.ms += entry.ms;
      total.hits += entry.hits;
      total.deaths += entry.deaths;
      return [line(t(room.name), entry)];
    });
    return [t('log.head'), ...lines, line(t('log.total'), total), `${t('log.shots')}: ${shots} · ${t('log.swings')}: ${swings}`].join('\n');
  },
};

/** Copia texto incluso al abrir el juego como archivo local. */
export async function copyText(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement('textarea');
    area.value = text;
    document.body.append(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
}
