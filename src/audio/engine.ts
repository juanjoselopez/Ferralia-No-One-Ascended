/** Sonido sintetizado: todo se genera con Web Audio, sin archivos. */
import { settings } from '../core/state';
import type { MusicId } from '../core/types';
import { SFX, type SfxId } from './sfx';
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

class AudioEngine {
  private ctx?: AudioContext;
  private musicBus?: GainNode;
  private sfxBus?: GainNode;
  private noise?: AudioBuffer;
  private current: MusicId = 'none';
  private timer?: number;
  private step = 0;
  private nextTime = 0;

  /** Los navegadores solo permiten sonido tras un gesto del usuario. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    if (typeof AudioContext === 'undefined') return;
    const ctx = new AudioContext();
    this.ctx = ctx;
    const master = ctx.createDynamicsCompressor();
    master.connect(ctx.destination);
    this.musicBus = ctx.createGain();
    this.sfxBus = ctx.createGain();
    this.musicBus.connect(master);
    this.sfxBus.connect(master);
    this.applyVolume();
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    const wanted = this.current;
    this.current = 'none';
    this.music(wanted);
  }

  /** Calla todo mientras el juego está congelado. */
  hush(on: boolean): void {
    void (on ? this.ctx?.suspend() : this.ctx?.resume());
  }

  applyVolume(): void {
    if (this.musicBus) this.musicBus.gain.value = settings.music * 0.5;
    if (this.sfxBus) this.sfxBus.gain.value = settings.sfx * 0.7;
  }

  /** `at` lo coloca a un lado, de -1 a 1, y lo aleja bajándole el volumen. */
  sfx(id: SfxId, at?: { pan: number; gain: number }): void {
    const { ctx } = this;
    if (!ctx || !this.sfxBus) return;
    let sfxBus: AudioNode = this.sfxBus;
    if (at) {
      const pan = ctx.createStereoPanner();
      const level = ctx.createGain();
      pan.pan.value = at.pan;
      level.gain.value = at.gain;
      pan.connect(level).connect(this.sfxBus);
      sfxBus = pan;
    }
    for (const layer of SFX[id]) {
      const start = ctx.currentTime + (layer.delay ?? 0);
      const end = start + layer.time;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(layer.gain, start);
      gain.gain.exponentialRampToValueAtTime(0.001, end);
      gain.connect(sfxBus);
      if (layer.wave === 'noise') {
        const filter = ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(layer.from, start);
        filter.frequency.exponentialRampToValueAtTime(layer.to, end);
        filter.connect(gain);
        this.playNoise(filter, start, layer.time);
      } else {
        const osc = ctx.createOscillator();
        osc.type = layer.wave;
        osc.frequency.setValueAtTime(layer.from, start);
        osc.frequency.exponentialRampToValueAtTime(layer.to, end);
        osc.connect(gain);
        osc.start(start);
        osc.stop(end);
      }
    }
  }

  music(id: MusicId): void {
    if (id === this.current) return;
    this.current = id;
    clearInterval(this.timer);
    if (!this.ctx || id === 'none') return;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.1;
    this.timer = window.setInterval(() => this.schedule(THEMES[id]), TICK_MS);
  }

  /** Programa las notas un poco antes de que suenen, para que el ritmo no dependa de los cuadros. */
  private schedule(theme: Theme): void {
    const { ctx } = this;
    if (!ctx || ctx.state !== 'running') return;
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
    if (!ctx || !musicBus) return;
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
    if (!ctx) return;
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
    if (!this.ctx || !this.noise) return;
    const source = this.ctx.createBufferSource();
    source.buffer = this.noise;
    source.loop = true;
    source.connect(target);
    source.start(start, Math.random());
    source.stop(start + time);
  }
}

export const audio = new AudioEngine();
