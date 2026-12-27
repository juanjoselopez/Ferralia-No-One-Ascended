/** Apariencia secreta: el código de la portada, el guardado y las poses. */
import { openGame } from './browser.mjs';

const g = await openGame();
let failed = 0;
const check = (name, ok) => { console.log(`${ok ? 'bien ' : 'MAL  '} · ${name}`); if (!ok) failed++; };
const title = () => g.page.evaluate(() => { const s = window.ferralia.game.scene.getScene('title'); return { secret: s.secret, index: s.menu?.index, items: s.menu?.items.map((item) => item.text()) }; });
const frame = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('game').player?.frame.name);
const press = async (...keys) => { for (const key of keys) { await g.tap(key, 40); await g.wait(30); } };
const code = ['ArrowUp', 'ArrowUp', ...Array(9).fill('ArrowDown')];
const start = async (label) => {
  for (let i = 0; i < 6; i++) { const { items, index } = await title(); if (items[index] === label) break; await press('ArrowUp'); }
  await press('Enter');
  await g.page.waitForFunction(() => window.ferralia.game.scene.getScene('game')?.player?.frame, null, { timeout: 20_000 });
  await g.wait(700);
};
const home = async () => {
  await g.page.evaluate(() => { const { game } = window.ferralia; for (const key of ['game', 'ui', 'credits']) game.scene.stop(key); game.scene.start('title'); });
  await g.wait(900);
};

await g.wait(600);
await press(...code.slice(0, -1), 'ArrowUp');
check('un código a medias no la activa', !(await title()).secret);
await press(...code.slice(1));
check('arriba dos veces y abajo nueve la activa', (await title()).secret);
await g.page.screenshot({ path: '/tmp/skin-title.png' });
await start('Nueva partida');
check(`la partida nueva empieza con Bronya (${await frame()})`, (await frame()).startsWith('bronya/'));
await g.page.evaluate(() => window.ferralia.state.save?.());
await home();
await start('Continuar');
check(`al continuar se conserva (${await frame()})`, (await frame()).startsWith('bronya/'));
await home();
await start('Nueva partida');
check(`sin código, la partida nueva es de Rook (${await frame()})`, (await frame()).startsWith('rook/'));

const lost = await g.page.evaluate(() => {
  const { player } = window.ferralia.game.scene.getScene('game'); const { state } = window.ferralia; state.data.bronya = true;
  // «chained/up» está dibujada, pero ninguna escena la usa.
  const frames = Object.keys(player.texture.frames).filter((name) => /^(rook|chained)\/(?!up\/)/.test(name));
  return frames.filter((name) => !player.dressed(name).startsWith('bronya/') || !player.texture.has(player.dressed(name)));
});
check(`cada pose tiene su par ${lost}`, !lost.length);
const sheets = await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').player.texture.source.map(({ width, height, image }) => [width, height, image.width, image.height]));
check(`cada lámina se recorta con su propia medida ${JSON.stringify(sheets)}`, sheets.every(([w, h, realW, realH]) => w === realW && h === realH));
// La bola cabe donde cabe la de Rook.
const fits = await g.page.evaluate(() => {
  const { player } = window.ferralia.game.scene.getScene('game');
  const tall = (skin, i) => player.scene.anims.get(`${skin}/roll`).frames[i].frame.cutHeight;
  return [0, 1, 2, 3].map((i) => [tall('rook', i), tall('bronya', i)]);
});
check(`la bola no es más alta que la de Rook ${JSON.stringify(fits)}`, fits.every(([rook, bronya]) => bronya <= rook + 1));

check(`sin errores ${g.errors}`, !g.errors.length);
await g.browser.close();
process.exitCode = failed ? 1 : 0;
