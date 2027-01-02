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
  // La partida nueva pregunta antes por la dificultad, la brújula y los consejos.
  if (label === 'Nueva partida') await press('Enter', 'Enter', 'Enter');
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
await g.page.evaluate(() => { const { state } = window.ferralia; state.save(state.data.checkpoint); });
await home();
await start('Continuar');
check(`al continuar se conserva (${await frame()})`, (await frame()).startsWith('bronya/'));
await home();
await start('Nueva partida');
check(`sin código, la partida nueva es de Rook (${await frame()})`, (await frame()).startsWith('rook/'));

const lost = await g.page.evaluate(() => {
  const { player } = window.ferralia.game.scene.getScene('game'); const { state } = window.ferralia; state.data.bronya = true;
  // El gesto de espera es de cada quien y dura distinto: basta con que lo tenga.
  const frames = Object.keys(player.texture.frames).filter((name) => /^(rook|chained|spear|maul)\/(?!afk\/[1-9])/.test(name));
  return frames.filter((name) => {
    const target = name.startsWith('rook/') ? name.replace('rook/', 'bronya/') : `bronya/${name}`;
    return player.dressed(name) !== target || !player.texture.has(target);
  });
});
check(`cada pose tiene su par exacto ${lost}`, !lost.length);
const extras = await g.page.evaluate(() => {
  const { player } = window.ferralia.game.scene.getScene('game');
  const names = Object.keys(player.texture.frames);
  const expected = names.filter((n) => /^nine\//.test(n)).map((n) => `bronya/${n}`);
  expected.push('portrait/bronya', 'portrait/bronya_moved', 'portrait/bronya_glad', 'portrait/bronya_calm', 'portrait/bronya_nine', 'portrait/bronya_crash',
    ...[0,1,2].map((i) => `bronya/scene/pair12/${i}`));
  return expected.filter((n) => !player.texture.has(n));
});
check(`retratos, Muestra Nueve y escena final completos ${extras}`, !extras.length);
const animation = await g.page.evaluate(() => {
  const { player } = window.ferralia.game.scene.getScene('game');
  const counts = ['run', 'runshoot', 'shootup', 'roll'].map((action) => [action, player.scene.anims.get(`bronya/${action}`).frames.length]);
  player.loop('rook/run');
  const previous = player.anims.currentAnim.frames[3];
  player.anims.setCurrentFrame(previous);
  player.loop('rook/runshoot');
  return { counts, stride: player.frame.name, overhead: player.overhead };
});
check(`carrera y disparo conservan ocho cuadros ${JSON.stringify(animation.counts)}`, animation.counts[0][1] === 8 && animation.counts[1][1] === 8);
check(`cambiar a disparo conserva zancada ${animation.stride}`, animation.stride === 'bronya/runshoot/3');
const sheets = await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').player.texture.source.map(({ width, height, image }) => [width, height, image.width, image.height]));
check(`cada lámina se recorta con su propia medida ${JSON.stringify(sheets)}`, sheets.every(([w, h, realW, realH]) => w === realW && h === realH));
// La bola cabe donde cabe la de Rook.
const fits = await g.page.evaluate(() => {
  const { player } = window.ferralia.game.scene.getScene('game');
  const tall = (skin, i) => player.scene.anims.get(`${skin}/roll`).frames[i].frame.cutHeight;
  return [0, 1, 2, 3].map((i) => [tall('rook', i), tall('bronya', i)]);
});
check(`la bola no es más alta que la de Rook ${JSON.stringify(fits)}`, fits.every(([rook, bronya]) => bronya <= rook + 1));

// Disparo real con teclado, captura del origen y vector entregados a Shots.
await g.enter('watch', 'beacon', { flags: ['P-08', 'prologue.done'] });
await g.wait(300);
await g.page.evaluate(() => {
  const { game, state } = window.ferralia;
  state.data.bronya = true;
  const scene = game.scene.getScene('game');
  const { player, combat: { shots } } = scene;
  const shoot = shots.shoot.bind(shots);
  window.skinShots = [];
  shots.shoot = (x,y,dx,dy,heavy) => {
    window.skinShots.push({ dx,dy,reach:(x-player.x)*player.facing,rise:player.y-y });
    return shoot(x,y,dx,dy,heavy);
  };
});
await g.tap('c', 50);
await g.wait(450);
await g.down('ArrowUp');
await g.tap('c', 50);
await g.up('ArrowUp');
const fired = await g.page.evaluate(() => window.skinShots);
check(`disparo frontal desde la fila original ${JSON.stringify(fired)}`, fired.some((s) => Math.abs(s.dx)===1 && s.dy===0 && s.reach===16 && s.rise===20));
check('disparo vertical sin componente horizontal', fired.some((s) => s.dx===0 && s.dy===-1));
check(`sin errores ${g.errors}`, !g.errors.length);
await g.browser.close();
process.exitCode = failed ? 1 : 0;
