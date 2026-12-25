/**
 * Toca cada tema sin parlantes y revisa que esté bien escrito y bien mezclado.
 * Uso: node tests/music.mjs [tema,tema]
 *      node tests/music.mjs --uso archivo   guarda qué notas toca cada instrumento; tools/audio/build.py empaqueta solo esas.
 */
import { writeFileSync } from 'node:fs';
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}`);
  if (!ok) failures.push(name);
};

const use = await g.page.evaluate(() => {
  const { scores, perform } = window.ferralia.music;
  const notes = {};
  const hits = new Set();
  for (const score of Object.values(scores)) {
    perform(score).parts.forEach((list, i) => list.forEach(({ note, hit }) => (hit ? hits.add(hit) : ((notes[score.parts[i].inst] ??= new Set()).add(note)))));
  }
  return { notes: Object.fromEntries(Object.entries(notes).map(([id, set]) => [id, [...set].sort((a, b) => a - b)])), hits: [...hits].sort() };
});
const target = process.argv.indexOf('--uso');
if (target > 0) {
  writeFileSync(process.argv[target + 1], JSON.stringify(use));
  await g.browser.close();
  process.exit(0);
}

const only = process.argv[2]?.split(',');
const themes = (await g.page.evaluate(() => Object.keys(window.ferralia.music.scores))).filter((id) => !only || only.includes(id));

// ------------------------------------------------- escritos sin choques
/** Dos notas tenidas a medio tono, en el mismo registro y por más de lo que dura un adorno. */
const clashes = await g.page.evaluate((themes) => {
  const { scores, perform } = window.ferralia.music;
  const HELD = new Set(['strings', 'tremolo', 'violin', 'cello', 'contra', 'choir', 'voice', 'flute', 'recorder', 'ocarina', 'shaku', 'oboe', 'english', 'clarinet', 'bassoon', 'horn', 'harmon', 'brass', 'trombone', 'accordion', 'harmonica', 'reed', 'saw', 'halo', 'warm', 'over', 'dist']);
  return themes.flatMap((id) => {
    const score = scores[id];
    const held = perform(score).parts.flatMap((notes, i) => (HELD.has(score.parts[i].inst) ? notes.map((note) => ({ ...note, inst: score.parts[i].inst })) : [])).sort((a, b) => a.at - b.at);
    return held.flatMap((a, i) => {
      const found = [];
      for (let j = i + 1; j < held.length && held[j].at < a.at + a.len; j++) {
        const b = held[j];
        const seconds = (Math.min(a.at + a.len, b.at + b.len) - b.at) * score.stepS;
        if (Math.abs(a.note - b.note) === 1 && seconds > 1.6) found.push(`${id}, compás ${Math.floor(b.at / score.bar) + 1}: ${a.inst} y ${b.inst}`);
      }
      return found;
    });
  });
}, themes);
check(`ninguna nota tenida raspa con otra ${[...new Set(clashes)].slice(0, 6).join(' | ')}`, !clashes.length);

// --------------------------------------------------------- bien mezclados
/** Volumen percibido (LUFS aproximado) y pico de un tema entero. */
const measure = (id) => g.page.evaluate(async (id) => {
  const { scores, render } = window.ferralia.music;
  const buffer = await render(scores[id]);
  const rate = buffer.sampleRate;
  let [energy, peak] = [0, 0];
  const blocks = [];
  const size = Math.floor(rate * 0.4);
  const sums = new Float64Array(Math.ceil(buffer.length / size));
  for (let side = 0; side < 2; side++) {
    const samples = buffer.getChannelData(side);
    // Los graves cuentan menos y los agudos un poco más, como en el oído.
    let [high, last, low] = [0, 0, 0];
    const a = Math.exp((-2 * Math.PI * 60) / rate);
    const k = 1 - Math.exp((-2 * Math.PI * 1600) / rate);
    for (let i = 0; i < samples.length; i++) {
      peak = Math.max(peak, Math.abs(samples[i]));
      high = a * (high + samples[i] - last);
      last = samples[i];
      low += k * (high - low);
      sums[Math.floor(i / size)] += (low + (high - low) * 1.58) ** 2;
    }
  }
  for (const sum of sums) if (sum / size > 1e-7) blocks.push(sum / size);
  energy = blocks.reduce((sum, value) => sum + value, 0) / blocks.length;
  return { loud: 10 * Math.log10(energy) - 0.7, peak, quietest: 10 * Math.log10(blocks.sort((x, y) => x - y)[Math.floor(blocks.length * 0.1)]) };
}, id);
const levels = {};
for (const id of themes) levels[id] = await measure(id);
const text = (list) => list.map((id) => `${id} ${levels[id].loud.toFixed(1)}/${levels[id].peak.toFixed(2)}`).join(', ');
const off = themes.filter((id) => id !== 'ward' && (levels[id].loud > -12 || levels[id].loud < -23));
check(`los temas suenan parejos ${text(off)}`, !off.length);
const hot = themes.filter((id) => levels[id].peak > 1.15);
check(`ninguno satura ${text(hot)}`, !hot.length);

// ------------------------------------------------------------ en el juego
if (!only) {
  const heard = (ms = 700) => g.page.evaluate(async (ms) => {
    const { audio } = window.ferralia.music;
    const ear = audio.ctx.createAnalyser();
    ear.fftSize = 2048;
    audio.musicBus.connect(ear);
    audio.chipBus.connect(ear);
    let loudest = 0;
    const samples = new Float32Array(2048);
    for (const until = performance.now() + ms; performance.now() < until;) {
      await new Promise((resolve) => setTimeout(resolve, 40));
      ear.getFloatTimeDomainData(samples);
      loudest = Math.max(loudest, ...samples.map(Math.abs));
    }
    audio.musicBus.disconnect(ear);
    audio.chipBus.disconnect(ear);
    return loudest;
  }, ms);
  const music = (id) => g.page.evaluate((id) => window.ferralia.music.audio.music(id), id);
  await g.tap('Enter');
  await g.wait(2500);
  check('la música empieza con el primer botón', (await heard(1500)) > 0.01);
  await music('chase');
  await g.wait(2500);
  check('cambia de tema', (await heard()) > 0.01);
  for (const id of ['boss', 'miri', 'harbor', 'geode', 'burn']) await music(id);
  await g.wait(3000);
  check('muchos cambios seguidos dejan un solo tema', (await heard()) > 0.01 && (await g.page.evaluate(() => window.ferralia.music.audio.current)) === 'burn');
  await music('none');
  await g.wait(3500);
  check('el silencio es silencio', (await heard()) < 0.001);
  await music('dump');
  await g.wait(1200);
  await g.page.evaluate(() => {
    window.ferralia.settings.classicMusic = true;
    window.ferralia.music.audio.restart();
  });
  await g.wait(2200);
  check('se puede volver a la música original', (await heard(1500)) > 0.01);
}

await g.browser.close();
if (g.errors.length) console.error(g.errors);
console.log(failures.length ? `${failures.length} fallas` : `${themes.length} temas en orden`);
process.exit(failures.length || g.errors.length ? 1 : 0);
