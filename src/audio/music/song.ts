/** Toca una partitura: reparte las notas entre los instrumentos, les da sala y eco, y las programa con anticipación. */
import { perform, type Note, type Part, type Performance, type Score } from './arrange';
import { instrument, type Instrument } from './instruments';

/** Cuánto se programa por adelantado. La música no responde a los botones, así que puede ir holgada. */
const AHEAD_S = 0.5;
/** Nadie toca como una máquina: cada nota llega un poco antes o después, y con otra fuerza. */
const HUMAN = { timeS: 0.007, drumS: 0.003, vel: 0.07 } as const;
const RELEASE_S = 0.09;
const PLUCK_RELEASE_S = 0.22;
/** Copias a cada lado de una parte ancha. */
const WIDE = { cents: 7, pan: 0.65, delayS: 0.013 } as const;
const VIBRATO_HZ = 5.4;
const SCOOP_S = 0.075;

const rooms = new WeakMap<BaseAudioContext, Map<string, AudioBuffer>>();

/** Cola de una sala: ruido que se apaga, distinto en cada oído, con los agudos muriendo antes. */
function hall(ctx: BaseAudioContext, size: number, bright: number): AudioBuffer {
  const key = `${size}/${bright}`;
  const known = rooms.get(ctx)?.get(key);
  if (known) return known;
  const rate = ctx.sampleRate;
  const buffer = ctx.createBuffer(2, Math.ceil(rate * size), rate);
  const silence = Math.floor(rate * 0.018);
  for (let side = 0; side < 2; side++) {
    const samples = buffer.getChannelData(side);
    let dull = 0;
    let energy = 0;
    for (let i = silence; i < samples.length; i++) {
      const t = (i - silence) / (samples.length - silence);
      const open = 0.06 + bright * 0.75 * (1 - t) ** 2;
      dull += open * (Math.random() * 2 - 1 - dull);
      const value = dull * Math.exp(-6.2 * t) * Math.min(1, (i - silence) / (rate * 0.012));
      samples[i] = value;
      energy += value * value;
    }
    // Reflejos sueltos al principio: dicen de qué tamaño es el lugar.
    for (const [ms, level] of [[23, 0.5], [37, 0.38], [53, 0.3], [71, 0.22]] as const) {
      const i = silence + Math.floor(((ms + side * 4) * rate) / 1000);
      if (i < samples.length) samples[i] = (samples[i] ?? 0) + level * Math.sqrt(energy) * 0.35;
    }
    const scale = 1 / Math.sqrt(energy + 1e-9);
    for (let i = 0; i < samples.length; i++) samples[i] = (samples[i] ?? 0) * scale;
  }
  if (!rooms.has(ctx)) rooms.set(ctx, new Map());
  rooms.get(ctx)?.set(key, buffer);
  return buffer;
}

interface Player {
  part: Part;
  notes: readonly Note[];
  input: AudioNode;
  sway?: GainNode;
  sound?: Instrument;
  next: number;
}

export class Song {
  readonly out: GainNode;
  readonly instruments: ReadonlySet<string>;
  private readonly players: Player[];
  private readonly show: Performance;
  private readonly nodes: AudioNode[] = [];
  /** Terminó de apagarse y se desarmó. */
  private gone = false;
  private readonly swayers: OscillatorNode[] = [];
  /** Momento en que empezó la vuelta que se está programando. */
  private origin = 0;
  private lapStart = 0;
  private ready = false;

  constructor(private readonly ctx: BaseAudioContext, private readonly score: Score, target: AudioNode) {
    this.show = perform(score);
    this.out = ctx.createGain();
    this.out.connect(target);
    const dry = this.own(ctx.createGain());
    dry.gain.value = score.level;
    dry.connect(this.out);
    const room = this.own(ctx.createConvolver());
    room.normalize = false;
    room.buffer = hall(ctx, score.room.size, score.room.bright);
    room.connect(dry);
    const echo = this.addEcho(dry, room);
    this.instruments = new Set(score.parts.map(({ inst }) => inst));
    this.players = score.parts.map((part, i) => ({ part, notes: this.show.parts[i] ?? [], next: 0, ...this.strip(part, dry, room, echo) }));
  }

  private own<T extends AudioNode>(node: T): T {
    this.nodes.push(node);
    return node;
  }

  /** Eco que rebota de un lado al otro y se va apagando. */
  private addEcho(dry: AudioNode, room: AudioNode): AudioNode {
    const { ctx, score } = this;
    const time = Math.min(1.4, score.stepS * (score.echoSteps ?? 3));
    const input = this.own(ctx.createGain());
    const [left, right] = [this.own(ctx.createDelay(1.5)), this.own(ctx.createDelay(1.5))];
    const back = this.own(ctx.createGain());
    const dull = this.own(ctx.createBiquadFilter());
    dull.type = 'lowpass';
    dull.frequency.value = 3200;
    back.gain.value = 0.34;
    left.delayTime.value = time;
    right.delayTime.value = time;
    const sides = [-0.7, 0.7].map((pan) => {
      const node = this.own(ctx.createStereoPanner());
      node.pan.value = pan;
      node.connect(dry);
      node.connect(room);
      return node;
    });
    input.connect(left).connect(right).connect(dull).connect(back).connect(left);
    if (sides[0]) left.connect(sides[0]);
    if (sides[1]) right.connect(sides[1]);
    return input;
  }

  /** Canal de una parte: volumen, brillo, lado y envíos. */
  private strip(part: Part, dry: AudioNode, room: AudioNode, echo: AudioNode): Pick<Player, 'input' | 'sway'> {
    const { ctx } = this;
    const input = this.own(ctx.createGain());
    input.gain.value = part.vol;
    let end: AudioNode = input;
    if (part.bright) {
      const filter = this.own(ctx.createBiquadFilter());
      filter.type = 'lowpass';
      filter.frequency.value = part.bright;
      filter.Q.value = 0.3;
      end = end.connect(filter);
    }
    if (part.pan) {
      const pan = this.own(ctx.createStereoPanner());
      pan.pan.value = part.pan;
      end = end.connect(pan);
    }
    end.connect(dry);
    for (const [amount, send] of [[part.room ?? 0.25, room], [part.echo ?? 0, echo]] as const) {
      if (!amount) continue;
      const gain = this.own(ctx.createGain());
      gain.gain.value = amount;
      end.connect(gain).connect(send);
    }
    if (!part.vibrato) return { input };
    const [wave, sway] = [ctx.createOscillator(), this.own(ctx.createGain())];
    wave.frequency.value = VIBRATO_HZ;
    sway.gain.value = part.vibrato;
    wave.connect(sway);
    wave.start();
    this.swayers.push(wave);
    return { input, sway };
  }

  /** Trae los instrumentos. Hasta entonces, silencio. */
  async load(): Promise<void> {
    await Promise.all(this.players.map(async (player) => {
      player.sound = await instrument(this.ctx, player.part.inst);
    }));
    this.ready = true;
  }

  begin(time: number, fadeS = 0): void {
    this.origin = time;
    this.lapStart = 0;
    this.players.forEach((player) => (player.next = 0));
    if (!fadeS) return;
    const { gain } = this.out;
    const level = gain.value;
    gain.setValueAtTime(0.0001, this.ctx.currentTime).setValueAtTime(0.0001, time).linearRampToValueAtTime(level, time + fadeS);
  }

  /** Programa lo que falta hasta un poco más allá de ahora. */
  tick(now: number = this.ctx.currentTime): void {
    if (!this.ready) return;
    const { stepS } = this.score;
    // Tras una pausa larga (otra pestaña, el teléfono bloqueado) no se recupera el tiempo perdido: se corre el origen.
    const behind = now - this.due();
    if (behind > 0.25) this.origin += behind;
    while (this.fill(now + AHEAD_S)) {
      // Terminó la vuelta: la siguiente empieza donde dice la partitura.
      this.origin += (this.show.steps - this.lapStart) * stepS;
      this.lapStart = this.show.loop;
      this.players.forEach((player) => {
        const first = player.notes.findIndex(({ at }) => at >= this.lapStart);
        player.next = first < 0 ? player.notes.length : first;
      });
    }
  }

  private timeOf(at: number): number {
    return this.origin + (at - this.lapStart) * this.score.stepS;
  }

  /** Cuándo toca lo próximo que falta programar. */
  private due(): number {
    return Math.min(this.timeOf(this.show.steps), ...this.players.map(({ notes, next }) => (notes[next] ? this.timeOf(notes[next].at) : Infinity)));
  }

  /** Devuelve true si ya se programó la vuelta entera. */
  private fill(until: number): boolean {
    let over = true;
    for (const player of this.players) {
      for (;;) {
        const note = player.notes[player.next];
        if (!note) break;
        if (this.timeOf(note.at) >= until) {
          over = false;
          break;
        }
        this.play(player, note);
        player.next++;
      }
    }
    return over && this.timeOf(this.show.steps) < until;
  }

  private play({ part, sound, input, sway }: Player, note: Note): void {
    const voice = sound?.pick(note.note, note.hit);
    if (!voice) return;
    const loose = note.hit === undefined ? HUMAN.timeS : HUMAN.drumS;
    const start = Math.max(this.ctx.currentTime, this.timeOf(note.at) + (Math.random() * 2 - 1) * loose);
    const level = voice.gain * note.vel ** 1.4 * (1 + (Math.random() * 2 - 1) * HUMAN.vel);
    if (!part.wide) return this.sing(voice, part, note, start, level, input, 0, sway);
    for (const side of [-1, 1] as const) {
      const pan = this.ctx.createStereoPanner();
      pan.pan.value = side * WIDE.pan;
      pan.connect(input);
      this.sing(voice, part, note, start + (side > 0 ? WIDE.delayS : 0), level * 0.72, pan, side * WIDE.cents, sway);
    }
  }

  private sing(voice: NonNullable<ReturnType<Instrument['pick']>>, part: Part, note: Note, start: number, level: number, target: AudioNode, cents: number, sway?: GainNode): void {
    const { ctx, score } = this;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = voice.buffer;
    const rate = 2 ** (voice.shift / 12);
    source.playbackRate.value = rate;
    source.detune.value = cents;
    if (part.scoop) {
      source.detune.setValueAtTime(cents + part.scoop, start);
      source.detune.linearRampToValueAtTime(cents, start + SCOOP_S);
    }
    sway?.connect(source.detune);
    const whole = voice.length / rate;
    const held = note.len * score.stepS;
    const release = part.release ?? (voice.loop ? RELEASE_S : PLUCK_RELEASE_S);
    // Lo pulsado y lo golpeado se apaga solo; lo que se sostiene repite un tramo hasta soltarlo.
    const until = note.hit !== undefined ? start + whole : voice.loop ? start + held : Math.min(start + whole, start + held);
    const attack = part.attack ?? 0.003;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(level, start + Math.min(attack, held * 0.8));
    if (note.hit === undefined) {
      gain.gain.setValueAtTime(level, Math.max(until, start + Math.min(attack, held * 0.8)));
      gain.gain.setTargetAtTime(0, Math.max(until, start + attack), release / 3);
    }
    if (voice.loop) {
      source.loop = true;
      source.loopStart = voice.loop.start;
      source.loopEnd = voice.loop.end;
    }
    source.connect(gain).connect(target);
    source.start(start, voice.start);
    source.stop(voice.loop ? until + release * 1.6 : Math.min(start + whole, until + release * 1.6));
    source.onended = () => {
      // Si el tema ya se fue, su vibrato está suelto y soltarlo otra vez da error.
      if (!this.gone) sway?.disconnect(source.detune);
      gain.disconnect();
      if (target instanceof StereoPannerNode) target.disconnect();
    };
  }

  /** Se va apagando y deja de existir. */
  leave(seconds: number): void {
    const { ctx, out } = this;
    this.ready = false;
    // Si todavía estaba entrando, se olvida de seguir subiendo.
    const level = out.gain.value;
    out.gain.cancelScheduledValues(ctx.currentTime);
    out.gain.setValueAtTime(level, ctx.currentTime);
    out.gain.linearRampToValueAtTime(0, ctx.currentTime + seconds);
    setTimeout(() => {
      this.gone = true;
      this.swayers.forEach((wave) => wave.stop());
      [out, ...this.nodes].forEach((node) => node.disconnect());
    }, seconds * 1000 + 200);
  }
}
