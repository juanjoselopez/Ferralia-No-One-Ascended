/** Censo del HTML compilado. Ejecutar desde la raíz tras npm run build. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { openGame } from './browser.mjs';
import { protectedFrame } from '../tools/art/engrave.cjs';

const read = file => JSON.parse(fs.readFileSync('src/assets/' + file + '.json'));
const atlas = read('atlas'), poses = read('poses'), rig = read('rig');
const adapted = new Set(fs.readFileSync("tools/art/adapted.txt", "utf8").trim().split("\n").filter(Boolean));
for (const key of adapted) assert.ok(rig[key], key);
const path = 'docs/INVENTARIO_SPRITES.tsv';
const write = process.argv.includes('--write');
const original = write
  ? Object.keys(JSON.parse(execFileSync('git', ['show', '352e42d99105657294799912684416dd4e51af90:src/assets/atlas.json'])))
  : fs.readFileSync(path, 'utf8').split('\n').filter(row => row.includes('\toriginal\t')).map(row => row.split('\t')[0]);
assert.equal(original.length, 3451);
for (const key of original) assert.ok(atlas[key], key);
const sheets = ['atlas', 'atlas-classic', 'figures', ...fs.readdirSync('src/assets/cast')
  .filter(f => f.endsWith('.webp')).sort().map(f => f.slice(0, -5))];
const g = await openGame();
try {
  await g.enter('dump', 'start', { flags: ['P-01'] });
  const result = await g.page.evaluate(() => {
    const { game, settings, applyArt } = window.ferralia;
    const tex = game.textures.get('atlas');
    const frames = tex.getFrameNames(false).sort().map(name => tex.get(name));
    const get = () => Object.fromEntries(frames.map(f => {
      const s = f.source;
      if (f.cutX < 0 || f.cutY < 0 || f.cutX + f.cutWidth > s.width || f.cutY + f.cutHeight > s.height ||
          f.cutWidth <= 0 || f.cutHeight <= 0 || tex.source[f.sourceIndex] !== s) throw Error(f.name);
      return [f.name, [f.sourceIndex, f.cutX, f.cutY, f.cutWidth, f.cutHeight, f.x, f.y, f.realWidth, f.realHeight, s.resolution]];
    }));
    const fine = get();
    settings.classicArt = true;
    applyArt(game.textures);
    const classic = get();
    settings.classicArt = false;
    applyArt(game.textures);
    if (JSON.stringify(get()) !== JSON.stringify(fine)) throw Error('Restauración');
    return { fine, classic };
  });
  const { fine, classic } = result;
  assert.deepEqual(Object.keys(fine).sort(), Object.keys(atlas).sort());
  const rows = ['clave\torigen\ttratamiento\thoja\tx\ty\tancho\talto\tdx\tdy\tcajaX\tcajaY\tescala'];
  const totals = {};
  for (const [key, box] of Object.entries(atlas)) {
    const [index, ...rect] = fine[key];
    assert.deepEqual(classic[key], [1, ...box, 1], key);
    assert.deepEqual(rect.slice(6, 8), box.slice(6), key);
    const group = key.split('/')[0];
    const type = protectedFrame(key) ? 'superficie' : group === 'portrait' ? 'retrato' :
      group === 'item' ? 'objeto' : group === 'prop' ? 'utilería' :
      ['fx','ail','emote','ui'].includes(group) ? group : adapted.has(key) ? 'adaptado' : rig[key] ? 'movimiento' : 'figura';
    const page = poses[key] ? 'plates-' + poses[key][4] : rig[key] ? 'rig-' + rig[key][4] : type === 'figura' ? 'figures' : 'atlas';
    assert.equal(sheets[index], page, key);
    assert.equal(rect[8], index < 2 ? 1 : rig[key] ? 2 : 3, key);
    totals[type] = (totals[type] || 0) + 1;
    rows.push([key, original.includes(key) ? 'original' : 'ampliación', type, page, ...rect].join('\t'));
  }
  const report = rows.join('\n') + '\n';
  if (write) fs.writeFileSync(path, report);
  else assert.equal(report, fs.readFileSync(path, 'utf8'));
  if (process.env.CATALOG) fs.writeFileSync(process.env.CATALOG, JSON.stringify({ fine, sheets }));
  assert.deepEqual(g.errors, []);
  console.log(rows.length - 1, totals);
} finally {
  await g.browser.close();
}
