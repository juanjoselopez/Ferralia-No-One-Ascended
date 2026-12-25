/** Página para escuchar la música sin jugar: cada tema, con los instrumentos de antes y los de ahora. */
import { Chiptune } from '../../src/audio/classic';
import { perform } from '../../src/audio/music/arrange';
import { SCORES } from '../../src/audio/music/scores';
import { Song } from '../../src/audio/music/song';
import type { MusicId } from '../../src/core/types';

type Track = Exclude<MusicId, 'none'>;
type Era = 'old' | 'new';

const ALBUM: [title: string, tracks: [id: Track, name: string, where: string][]][] = [
  ['En todo el juego', [['miri', 'Miri', 'Título y momentos con Miri'], ['boss', 'Jefes', 'Todas las peleas grandes'], ['chamber', 'Cámara Hacedora', 'La fiesta, como un canto fúnebre'], ['song', 'La canción de Elia', 'Escenas importantes']]],
  ['Prólogo · Cogsend', [['dump', 'Vertedero', 'La primera sala'], ['festival', 'La noche de los faroles', 'Plaza de Cogsend'], ['chase', 'Persecución', 'Mercado y huidas']]],
  ['Capítulo 1 · El Subsuelo', [['sewer', 'El Subsuelo', 'Canales y túneles']]],
  ['Capítulo 2 · Yermo y Crisol', [['glass', 'Yermo de Vidrio', 'El desierto'], ['inn', 'El Parador', 'Refugio del Yermo'], ['mirrors', 'Campo de Espejos', 'La central solar'], ['trench', 'La Zanja', 'Trincheras'], ['forge', 'Fundición Crisol', 'La fábrica'], ['office', 'La Torre', 'Oficinas de Crisol']]],
  ['Capítulo 3 · Bombas Anegadas', [['river', 'El Cauce', 'El río seco'], ['harbor', 'Puerto Salvia', 'El pueblo'], ['gallery', 'Galerías de vidrio', 'Agua limpia'], ['drowned', 'Pueblo hundido', 'Bajo la represa'], ['sluice', 'Compuertas', 'Ruedas y válvulas']]],
  ['Capítulo 4 · Caída Verde', [['stumps', 'Los Tocones', 'Donde estaba el bosque'], ['knot', 'Nudo', 'Una canción a la que le falta alguien'], ['mill', 'Aserradero', 'La fábrica'], ['woods', 'Bosque con Nombres', 'La canción de Elia, tarareada'], ['kiln', 'Secaderos', 'Humo'], ['manor', 'Casa Cardo', 'La mansión']]],
  ['Capítulo 5 · Pozo Negro', [['tar', 'La Mancha', 'Alquitrán'], ['candle', 'Candil', 'El pueblo sin noche'], ['tank', 'Patio de tanques', 'Gas'], ['ward', 'Ala Cerrada', 'Casi nada, a propósito'], ['burn', 'Torres de quema', 'Fuego'], ['pit', 'El Pozo', 'Cada compás baja un poco más']]],
  ['Capítulo 6 · Veta Hueca', [['quarry', 'El Tajo', 'La cantera'], ['felt', 'Susurro', 'El pueblo callado'], ['shaft', 'Galerías mudas', 'Madera que cruje'], ['geode', 'La Geoda', 'Cristales'], ['listen', 'Oído Nueve', 'Tres golpes, pausa, tres golpes'], ['vein', 'La Veta', 'La máquina']]],
];

const NAMES: Partial<Record<string, string>> = {
  piano: 'piano', rhodes: 'piano eléctrico', harpsi: 'clavecín', clavi: 'clavinete', celesta: 'celesta', musicbox: 'caja de música', glock: 'glockenspiel', vibes: 'vibráfono', marimba: 'marimba', dulcimer: 'dulcémele', tubular: 'campanas',
  harp: 'arpa', nylon: 'guitarra española', steel: 'guitarra acústica', clean: 'guitarra eléctrica', muted: 'guitarra apagada', dist: 'guitarra distorsionada', over: 'guitarra solista', koto: 'koto', upright: 'contrabajo', finger: 'bajo', pick: 'bajo a púa',
  slap: 'bajo slap', pizz: 'cuerdas pulsadas', strings: 'cuerdas', tremolo: 'cuerdas en trémolo', violin: 'violín', cello: 'violonchelo', contra: 'contrabajo con arco', choir: 'coro', voice: 'voces', flute: 'flauta', recorder: 'flauta dulce',
  ocarina: 'ocarina', shaku: 'flauta de bambú', oboe: 'oboe', english: 'corno inglés', clarinet: 'clarinete', bassoon: 'fagot', horn: 'corno', harmon: 'trompeta con sordina', brass: 'metales', trombone: 'trombón', accordion: 'acordeón',
  harmonica: 'armónica', reed: 'armonio', saw: 'sintetizador', halo: 'pad', warm: 'pad', timpani: 'timbales', drums: 'percusión',
};

const get = <T extends HTMLElement>(id: string): T => document.getElementById(id) as T;
const [list, toggle, title, detail, progress] = [get('list'), get<HTMLButtonElement>('toggle'), get('title'), get('detail'), get('progress')];

let ctx: AudioContext | undefined;
let chip: Chiptune | undefined;
let bus: GainNode;
let song: Song | undefined;
let timer = 0;
let started = 0;
/** Segundos que dura el tema y dónde vuelve a empezar. */
let [whole, first] = [1, 0];
let era: Era = 'new';
let current: { id: Track; name: string } | undefined;

function open(): AudioContext {
  if (ctx) return ctx;
  ctx = new AudioContext();
  // La misma cadena que en el juego, con el doble de volumen.
  bus = ctx.createGain();
  bus.gain.value = 0.62;
  const leash = ctx.createDynamicsCompressor();
  leash.threshold.value = -6;
  leash.ratio.value = 4;
  bus.connect(leash).connect(ctx.destination);
  const [chipBus, squeeze, after] = [ctx.createGain(), ctx.createDynamicsCompressor(), ctx.createGain()];
  chipBus.gain.value = 0.3;
  after.gain.value = 2;
  chipBus.connect(squeeze).connect(after).connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  chip = new Chiptune(ctx, chipBus, noise);
  return ctx;
}

function play(): void {
  if (!current) return;
  const audio = open();
  void audio.resume();
  clearInterval(timer);
  chip?.stop();
  song?.leave(0.4);
  song = undefined;
  const { id, name } = current;
  const score = SCORES[id];
  title.textContent = name;
  toggle.disabled = false;
  toggle.textContent = '❚❚';
  toggle.setAttribute('aria-label', 'Pausar');
  progress.style.backgroundSize = '0 100%, auto';
  if (era === 'old') {
    detail.textContent = 'Ondas de chip';
    return chip?.play(id);
  }
  const { steps, loop } = perform(score);
  [whole, first] = [steps * score.stepS, loop * score.stepS];
  detail.textContent = [...new Set(score.parts.map(({ inst }) => NAMES[inst] ?? inst))].join(', ');
  const next = new Song(audio, score, bus);
  song = next;
  void next.load().then(() => {
    if (song !== next) return;
    started = audio.currentTime + 0.15;
    next.begin(started);
    next.tick();
    timer = window.setInterval(() => audio.state === 'running' && next.tick(), 60);
  });
}

function mark(): void {
  document.querySelectorAll<HTMLElement>('[data-id]').forEach((button) => button.classList.toggle('on', button.dataset['id'] === current?.id));
  document.querySelectorAll<HTMLElement>('[data-era]').forEach((button) => button.classList.toggle('on', button.dataset['era'] === era));
}

for (const [heading, tracks] of ALBUM) {
  const head = document.createElement('h2');
  head.textContent = heading;
  const items = document.createElement('ul');
  for (const [id, name, where] of tracks) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const note = document.createElement('span');
    button.type = 'button';
    button.dataset['id'] = id;
    button.textContent = name;
    note.textContent = where;
    button.append(note);
    button.addEventListener('click', () => {
      current = { id, name };
      mark();
      play();
    });
    item.append(button);
    items.append(item);
  }
  list.append(head, items);
}

document.querySelectorAll<HTMLElement>('[data-era]').forEach((button) => button.addEventListener('click', () => {
  era = button.dataset['era'] as Era;
  mark();
  play();
}));

toggle.addEventListener('click', () => {
  if (!ctx) return;
  const running = ctx.state === 'running';
  void (running ? ctx.suspend() : ctx.resume());
  toggle.textContent = running ? '▶' : '❚❚';
  toggle.setAttribute('aria-label', running ? 'Seguir' : 'Pausar');
});

/** Avance dentro de la vuelta actual. */
function follow(): void {
  if (song && ctx) {
    const at = Math.max(0, ctx.currentTime - started);
    const place = at < whole ? at : first + ((at - whole) % (whole - first));
    progress.style.backgroundSize = `${((100 * place) / whole).toFixed(1)}% 100%, auto`;
  }
  setTimeout(follow, 250);
}
follow();
