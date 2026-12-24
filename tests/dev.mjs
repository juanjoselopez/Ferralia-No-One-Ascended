/** Comprueba el modo desarrollador: nota, consola, informe y repetición fiel sin tocar la partida guardada. */
import { writeFileSync } from 'node:fs';
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}`);
  if (!ok) failures.push(name);
};
const lines = [];
g.page.on('console', (message) => lines.push(message.text()));
const look = () => g.page.evaluate(() => {
  const { player, combat, molten } = window.ferralia.game.scene.getScene('game');
  return { x: player.x, y: player.y, hp: window.ferralia.state.data.hp, foes: combat.enemies.map(({ kind, x, hp }) => ({ kind, x, hp })), clock: molten?.pools[1]?.clock ?? 0 };
});

await g.enter('f_first', 'left', { flags: ['C2-first', 'C2-07'], abilities: ['dash', 'spark', 'charge'], hp: 3 });
await g.page.evaluate(() => {
  const { state, game } = window.ferralia;
  state.save({ room: 'f_first', spawn: 'left' });
  const { player, combat } = game.scene.getScene('game');
  player.body.reset(36 * 16, 19 * 16);
  combat.enemies[1].hp = 2;
  combat.enemies[0].destroy();
  combat.enemies.splice(0, 1);
});
const saved = await g.page.evaluate(() => localStorage.getItem('ferralia.save'));
await g.wait(2500);
await g.down('ArrowRight');
await g.wait(900);
await g.up('ArrowRight');
await g.wait(3600);
await g.tap('F2');
await g.page.waitForSelector('#dev textarea');
const frozen = await look();
await g.wait(600);
check('el juego se congela mientras se escribe', JSON.stringify(frozen) === JSON.stringify(await look()));
await g.shot('dev-nota');
await g.page.keyboard.type('La escoria atraviesa el muro');
await g.page.keyboard.press('Enter');
await g.wait(300);
check('la nota sale en la consola con sus datos', lines.some((line) => line.includes('La escoria atraviesa el muro')) && lines.some((line) => line.includes('"arrival"')));
const report = await g.page.evaluate(() => JSON.parse(window.notas.informe()));
check('el informe trae la situación y los segundos previos', report.notes.length === 1 && report.notes[0].now.foes.length === 1 && report.notes[0].before && report.notes[0].steps.some(([, , , held]) => held.includes('right')));
await g.wait(1500);
await g.enter('dump', 'start');
await g.tap('F4');
await g.wait(200);
await g.shot('dev-lista');
await g.page.click('#dev li button');
await g.page.waitForFunction(() => window.ferralia.game.scene.getScene('game').room?.def.id === 'f_first');
await g.wait(60);
const back = await look();
const near = (a, b, slack) => Math.abs(a - b) < slack;
check(`Rook vuelve a su lugar (${Math.round(back.x)}, ${Math.round(frozen.x)})`, near(back.x, frozen.x, 20) && back.hp === frozen.hp);
check(`los enemigos también, con su vida (${JSON.stringify(back.foes)})`, back.foes.length === 1 && back.foes[0].hp === 2 && near(back.foes[0].x, frozen.foes[0].x, 24));
check(`y el metal retoma su ciclo (${Math.round(back.clock)}, ${Math.round(frozen.clock)})`, near(back.clock, frozen.clock, 500));
await g.page.evaluate(() => window.ferralia.state.save({ room: 'plaza', spawn: 'left' }));
check('la partida guardada no cambia', saved === await g.page.evaluate(() => localStorage.getItem('ferralia.save')));
writeFileSync('/tmp/informe.json', JSON.stringify(report));
await g.page.evaluate(() => window.notas.repetir(1, true));
await g.wait(400);
const early = (await look()).x;
await g.wait(6500);
const late = await look();
check(`repite los segundos previos (${Math.round(early)} a ${Math.round(late.x)})`, early < frozen.x - 40 && near(late.x, frozen.x, 48));
await g.page.evaluate(() => window.notas.salir());
await g.wait(400);
check('al salir se recupera la partida', await g.page.evaluate(() => window.ferralia.state.data.checkpoint.room === 'f_first' && !window.ferralia.state.sandbox));

// Lo mismo con lo que se mueve en la represa: nivel del agua y cascadas congeladas.
const wet = () => g.page.evaluate(() => {
  const { water } = window.ferralia.game.scene.getScene('game');
  return { surface: water.basins[0]?.surface ?? 0, frozen: water.falls[0]?.frozen ?? false };
});
const again = async (text) => {
  const before = await wet();
  await g.tap('F2');
  await g.page.waitForSelector('#dev textarea');
  await g.page.keyboard.type(text);
  await g.page.keyboard.press('Enter');
  await g.wait(200);
  await g.enter('dump', 'start');
  await g.page.evaluate(() => window.notas.repetir(window.notas.lista?.().length ?? JSON.parse(window.notas.informe()).notes.length));
  await g.wait(500);
  return [before, await wet()];
};
await g.enter('c_locks', 'left', { flags: ['C2-15'], abilities: ['dash', 'spark', 'frost'] });
await g.wait(600);
await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').water.basins[0].setLevel(36));
await g.wait(2500);
const [level, levelBack] = await again('El agua no baja');
check(`el agua vuelve a su nivel (${Math.round(level.surface)}, ${Math.round(levelBack.surface)})`, Math.abs(level.surface - levelBack.surface) < 70);
await g.page.evaluate(() => window.notas.salir());
await g.wait(300);
check(`sin errores ${g.errors}`, !g.errors.length);
await g.browser.close();
process.exit(failures.length ? 1 : 0);
