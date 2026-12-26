/** Sonido del juego. Los efectos se sintetizan; la música la toca music/song.ts con instrumentos grabados. */
import { settings } from '../core/state';
import type { MusicId } from '../core/types';
import { SFX, type SfxId } from './sfx';
import { Chiptune } from './classic';
import { perform, type Score } from './music/arrange';
import { keepOnly } from './music/instruments';
import { SCORES } from './music/scores';
import { Song } from './music/song';

const TICK_MS = 60;
/** Lo que tarda un tema en irse: menos cuando entra otro, más cuando queda el silencio. */
const CHANGE_FADE_S = 0.9;
const SILENCE_FADE_S = 1.4;
/** Un tema que releva a otro entra de a poco. Los de pelea y huida, de golpe: es parte del susto. */
const ENTER_FADE_S = 1.6;
const SUDDEN: ReadonlySet<MusicId> = new Set(['boss', 'rival', 'chase']);

class AudioEngine {
  private ctx?: AudioContext;
  private musicBus?: GainNode;
  /** La música original pasa por donde pasaba, para sonar igual que siempre. */
  private chipBus?: GainNode;
  private sfxBus?: GainNode;
  private noise?: AudioBuffer;
  private current: MusicId = 'none';
  private timer?: number;
  private chip?: Chiptune;
  private song?: Song | undefined;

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
    // La música tiene su propio freno, suave: el de los efectos la haría encogerse con cada golpe.
    const leash = ctx.createDynamicsCompressor();
    leash.threshold.value = -10;
    leash.knee.value = 8;
    leash.ratio.value = 4;
    leash.attack.value = 0.008;
    leash.release.value = 0.18;
    this.musicBus.connect(leash).connect(ctx.destination);
    this.chipBus = ctx.createGain();
    this.chipBus.connect(master);
    this.sfxBus.connect(master);
    this.applyVolume();
    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const samples = this.noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    this.chip = new Chiptune(ctx, this.chipBus, this.noise);
    this.cue();
  }

  /** Calla todo mientras el juego está congelado. */
  hush(on: boolean): void {
    void (on ? this.ctx?.suspend() : this.ctx?.resume());
  }

  applyVolume(): void {
    if (this.musicBus) this.musicBus.gain.value = settings.music * 0.5;
    if (this.chipBus) this.chipBus.gain.value = settings.music * 0.5;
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
    this.cue();
  }

  /** Vuelve a empezar el tema, por ejemplo al cambiar entre la música nueva y la original. */
  restart(): void {
    this.cue();
  }

  private cue(): void {
    const { ctx, current: id } = this;
    clearInterval(this.timer);
    this.chip?.stop();
    this.song?.leave(id === 'none' ? SILENCE_FADE_S : CHANGE_FADE_S);
    const before = this.song;
    this.song = undefined;
    if (!ctx || !this.musicBus || id === 'none') return;
    if (settings.classicMusic) return this.chip?.play(id);
    const song = new Song(ctx, SCORES[id], this.musicBus);
    this.song = song;
    const starts = ctx.currentTime + (before ? CHANGE_FADE_S * 0.6 : 0.1);
    keepOnly(new Set([...song.instruments, ...(before?.instruments ?? [])]));
    void song.load().then(() => {
      // Mientras cargaba pudo cambiar el tema.
      if (this.song !== song) return;
      song.begin(Math.max(starts, ctx.currentTime + 0.08), before && !SUDDEN.has(id) ? ENTER_FADE_S : 0);
      song.tick();
      this.timer = window.setInterval(() => ctx.state === 'running' && song.tick(), TICK_MS);
    });
  }

  /** Graba un tema sin reproducirlo, programándolo de a poco como en la partida. Lo usan las pruebas. */
  async render(score: Score, seconds?: number, rate = 32_000): Promise<AudioBuffer> {
    const whole = perform(score).steps * score.stepS;
    const length = seconds ?? whole + 0.1;
    const ctx = new OfflineAudioContext(2, Math.ceil(length * rate), rate);
    const song = new Song(ctx, score, ctx.destination);
    await song.load();
    song.begin(0.05);
    song.tick(0);
    for (let at = 0.25; at < length; at += 0.25) void ctx.suspend(at).then(() => {
      song.tick(at);
      void ctx.resume();
    });
    return ctx.startRendering();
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
