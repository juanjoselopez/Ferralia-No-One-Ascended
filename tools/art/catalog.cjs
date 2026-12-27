/** Crea un comparador local de las hojas del juego contra la revisión de referencia. */
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const base = path => execFileSync('git', ['show', '352e42d99105657294799912684416dd4e51af90:src/assets/' + path], { maxBuffer: 16 * 1024 ** 2 });
const sheets = ['atlas', 'atlas-classic', 'figures', ...fs.readdirSync('src/assets/cast')
  .filter(name => name.endsWith('.webp')).sort().map(name => name.slice(0, -5))];
const old = JSON.parse(base('atlas.json'));
const types = {}, fine = {};
for (const line of fs.readFileSync('docs/INVENTARIO_SPRITES.tsv', 'utf8').trim().split('\n').slice(1)) {
  const [key, , kind, sheet, ...coords] = line.split('\t');
  types[key] = kind;
  if (!sheets.includes(sheet)) throw Error(sheet);
  fine[key] = [sheets.indexOf(sheet), ...coords.map(Number)];
}
const urls = sheets.map((name, i) => {
  const bytes = i === 1 ? base('atlas.webp') : fs.readFileSync('src/assets/' + (i >= 3 ? 'cast/' : '') + name + '.webp');
  return 'data:image/webp;base64,' + bytes.toString('base64');
});
const template = fs.readFileSync('tools/art/catalog.html', 'utf8');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/Ferralia_Catalogo.html', template.replace('=DATA;', () => '=' + JSON.stringify({ fine, sheets, old, types, urls }) + ';'));
