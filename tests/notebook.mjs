/**
 * Lo que orienta a quien juega: mapa, colección por regiones, misiones, carteles, marcas, escotillas y avisos.
 * También revisa que toda animación que pide la historia exista: una que falta no da error, pero el personaje se arrastra.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` ${extra}`}`);
  if (!ok) failures.push(name);
};
const ev = (run, arg) => g.page.evaluate(run, arg);
const TOWN = ['prologue.done', 'alley.done', 'P-08', 'ch1.done'];

// ------------------------------------------------------------- regiones

const regions = await ev(() => {
  const { biomes, regions: all, regionOfItem, collection } = window.ferralia.guide;
  return {
    biomes: biomes.filter(({ id }) => all.filter((region) => region.biomes.includes(id)).length !== 1).map(({ id }) => id),
    items: collection.filter((item) => !regionOfItem(item)).map(({ id }) => id),
  };
});
check('todo bioma está en una región, y en una sola', !regions.biomes.length, regions.biomes.join(', '));
check('toda pieza de la colección sabe de qué región es', !regions.items.length, regions.items.join(', '));

// ------------------------------------------------------------- carteles

const signs = await ev(() => {
  const { guide, rooms } = window.ferralia;
  return Object.keys(guide.signs).filter((id) => !rooms.has(id));
});
check('todo cartel está en una sala que existe', !signs.length, signs.join(', '));

await g.enter('plaza', 'left', { flags: TOWN });
await g.wait(700);
const plates = () => ev(() => window.ferralia.game.scene.getScene('game').signs.list.map(({ x, plate }) => ({ x, alpha: plate.alpha })));
const [board] = await plates();
check('lejos del cartel no hay placa', board?.alpha === 0);
await ev((x) => window.ferralia.game.scene.getScene('game').player.body.reset(x, 16 * 16), board.x);
await g.wait(600);
await g.skipTalk();
await g.wait(400);
check('al lado del cartel se lee la placa', (await plates())[0].alpha > 0.9, JSON.stringify([await plates(), await g.info()]));

// ------------------------------------------- mapa, colección y misiones

const page = async (name) => {
  await ev((name) => window.ferralia.game.scene.getScene('ui').openNotebook(name), name);
  await g.wait(250);
  await g.shot(`notebook-${name}`);
  const texts = await ev(() => {
    const ui = window.ferralia.game.scene.getScene('ui');
    const deep = (list) => list.flatMap((item) => (item.list ? deep(item.list) : [item]));
    return deep(ui.children.list).filter((item) => item.text && item.visible).map(({ text, x, y, width }) => ({ text, x, y, width }));
  });
  await ev(() => window.ferralia.game.scene.getScene('ui').closeNotebook());
  await g.wait(150);
  return texts;
};
for (const name of ['map', 'items', 'quests']) {
  const texts = await page(name);
  check(`la página «${name}» se dibuja y nada se sale a la derecha`, texts.length > 4 && texts.every(({ x, width }) => x + width <= 642), JSON.stringify(texts.filter(({ x, width }) => x + width > 642)));
}

// ------------------------------------------------ consejos en su altura

await g.enter('u_gate', 'right', { flags: TOWN });
const rows = await ev(() => [...window.ferralia.rooms.values()].flatMap(({ id, hints = [] }) => hints.filter(({ rows: span }) => span && span[0] >= span[1]).map(() => id)));
check('los consejos con altura la tienen al derecho', !rows.length, rows.join(', '));

// ------------------------------------------------------------ escotillas

const hatch = async (flags) => {
  await g.enter('g_inn', 'left', { flags: [...TOWN, ...flags] });
  await g.wait(400);
  return ev(() => window.ferralia.game.scene.getScene('game').room.hatches.map(({ frame }) => frame.name));
};
check('la escotilla del Parador se ve abierta cuando se puede bajar', (await hatch(['C2-inn'])).every((name) => name === 'prop/hatch/open'));

// ---------------------------------------------------------- animaciones

const files = readdirSync(new URL('../src', import.meta.url), { recursive: true }).filter((name) => /\.ts$/.test(name) && !/i18n|data/.test(name));
const asked = new Set(files.flatMap((name) => [...readFileSync(new URL(`../src/${name}`, import.meta.url), 'utf8').matchAll(/\.play\('([^'$]+)'/g)].map(([, key]) => key)));
const missing = await ev((keys) => keys.filter((key) => !window.ferralia.game.anims.exists(key)), [...asked]);
check(`las ${asked.size} animaciones que pide el código existen`, !missing.length, missing.join(', '));

check('sin errores del navegador', !g.errors.length, g.errors.slice(0, 2).join(' | '));
await g.browser.close();
console.log(failures.length ? `\n${failures.length} fallas` : '\nEl cuaderno y las señas están en orden.');
process.exit(failures.length ? 1 : 0);
