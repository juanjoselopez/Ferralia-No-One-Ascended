/** Música original del juego: ondas de chip, como en las primeras versiones. Se elige en Opciones. */
import type { MusicId } from '../core/types';
import { THEMES, type Theme, type Track } from './themes';

const LOOKAHEAD_S = 0.15;
const TICK_MS = 40;
const SEMITONES: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };

/** «A4» → 440 */
function frequency(note: string): number {
  const match = /^([A-G]#?)(\d)$/.exec(note);
  if (!match?.[1]) return 0;
  return 440 * 2 ** (((SEMITONES[match[1]] ?? 0) - 9) / 12 + Number(match[2]) - 4);
}

export class Chiptune {
  private timer?: number;
  private step = 0;
  private nextTime = 0;

  constructor(private readonly ctx: BaseAudioContext, private readonly musicBus: AudioNode, private readonly noise: AudioBuffer) {}

  play(id: Exclude<MusicId, 'none'>): void {
    this.stop();
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(THEMES[id]), TICK_MS);
  }

  stop(): void {
    clearInterval(this.timer);
  }

  /** Programa las notas un poco antes de que suenen, para que el ritmo no dependa de los cuadros. */
  private schedule(theme: Theme): void {
    const { ctx } = this;
    if (ctx.state !== 'running') return;
    if (this.nextTime < ctx.currentTime) this.nextTime = ctx.currentTime + 0.05;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD_S) {
      for (const track of theme.tracks) {
        const note = track.notes[this.step % track.notes.length];
        if (note && note !== '.') this.note(track, note, this.nextTime);
      }
      this.nextTime += theme.stepS;
      this.step++;
    }
  }

  private note(track: Track, note: string, start: number): void {
    const { ctx, musicBus } = this;
    const gain = ctx.createGain();
    gain.connect(musicBus);
    if (track.wave === 'drum') {
      this.drum(note, gain, track.gain, start);
      return;
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(track.gain, start + (track.attack ?? 0.008));
    gain.gain.exponentialRampToValueAtTime(0.0008, start + track.length);
    for (const pitch of note.split('+')) {
      const osc = ctx.createOscillator();
      osc.type = track.wave;
      osc.frequency.value = frequency(pitch);
      osc.connect(gain);
      osc.start(start);
      osc.stop(start + track.length + 0.02);
    }
  }

  /** k = bombo, s = caja, h = platillo */
  private drum(kind: string, gain: GainNode, level: number, start: number): void {
    const { ctx } = this;
    const time = kind === 'k' ? 0.16 : kind === 's' ? 0.14 : 0.04;
    gain.gain.setValueAtTime(level * (kind === 'h' ? 0.35 : 1), start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + time);
    if (kind === 'k') {
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(150, start);
      osc.frequency.exponentialRampToValueAtTime(42, start + time);
      osc.connect(gain);
      osc.start(start);
      osc.stop(start + time);
      return;
    }
    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'h' ? 'highpass' : 'bandpass';
    filter.frequency.value = kind === 'h' ? 7000 : 1800;
    filter.connect(gain);
    this.playNoise(filter, start, time);
  }

  private playNoise(target: AudioNode, start: number, time: number): void {
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    source.connect(target);
    source.start(start, Math.random());
    source.stop(start + time);
  }
}
