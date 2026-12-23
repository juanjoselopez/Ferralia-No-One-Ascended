/** Comprueba reglas que ya fallaron una vez. */
import { installBot } from './bot.mjs';
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}`);
  if (!ok) failures.push(name);
};
const foes = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('game').combat.enemies.map(({ x, y }) => [x, y]));

// Los enemigos se detienen durante los diálogos, incluso a media embestida.
await g.enter('market', 'left');
await g.wait(900);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  scene.spawn('rat', 12, 19);
  scene.spawn('scout', 14, 12);
});
await g.wait(1200);
await g.page.evaluate(() => void window.ferralia.game.scene.getScene('game').talk('P-07'));
await g.wait(120);
const before = await foes();
await g.wait(1500);
check('enemigos quietos durante un diálogo', JSON.stringify(before) === JSON.stringify(await foes()));
await g.skipTalk();
await g.wait(900);
check('enemigos retoman la acción al terminar', JSON.stringify(before) !== JSON.stringify(await foes()));

// Una compuerta cerrada frena a los enemigos.
await g.enter('sink', 'left');
await g.wait(900);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  scene.player.body.reset(60 * 16, 19 * 16);
  const rat = scene.spawn('rat', 53, 19);
  rat.act = () => rat.body.setVelocityX(200);
});
await g.wait(2500);
check('enemigos no cruzan compuertas', (await foes()).every(([x]) => x < 56.5 * 16));

// Desde el andén solo se vuelve subiendo por el pozo.
await g.enter('dockfire', 'hatch', { abilities: ['dash'], flags: ['P-11'] });
await g.wait(1900);
const { y, x } = await g.info();
check('Rook sale del boquete y queda sobre el andén', y === 304 && x > 100);

// Miri esquiva a los enemigos y no se queda atrás en los abismos.
await g.enter('market', 'left', { flags: ['P-07'] });
await g.wait(1300);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  Math.random = () => 0.5; // Fija la suerte: aquí siempre los ve venir.
  for (const column of [12, 17, 22]) {
    const rat = scene.spawn('rat', column, 19);
    rat.act = () => rat.body.setVelocityX(-130);
  }
});
await g.wait(4500);
const hits = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('game').miri.hits);
check('Miri esquiva tres embestidas cuando las ve venir', (await hits()) === 0);
await g.enter('market', 'left', { flags: ['P-07'] });
await g.wait(1300);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  Math.random = () => 0.99; // Distraída.
  const rat = scene.spawn('rat', 10, 19);
  rat.act = () => rat.body.setVelocityX(-130);
});
await g.wait(2200);
check('Miri recibe un golpe cuando se distrae', (await hits()) >= 1);

await g.enter('abyss', 'left', { abilities: ['dash'] });
await g.wait(1300);
await g.page.evaluate(installBot, { immortal: true });
let farthest = 0;
for (let i = 0; i < 24; i++) {
  await g.wait(250);
  const { miri, x: rookX, y: rookY, frozen } = await g.info();
  if (!frozen) farthest = Math.max(farthest, Math.hypot(miri.x - rookX, miri.y - rookY));
}
await g.page.evaluate(() => window.bot.stop());
check(`Miri cruza los abismos cerca de Rook (${Math.round(farthest)} px)`, farthest < 260);

// Al morir aparece la pantalla de derrota y se puede volver.
await g.enter('sink', 'left', { hp: 1, flags: ['P-01', 'P-01-mural'] });
await g.wait(900);
await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').player.hurt(1, 0));
await g.wait(2200);
await g.shot('muerte');
check('pantalla de derrota visible', await g.page.evaluate(() => Boolean(window.ferralia.game.scene.getScene('ui').death)));
await g.tap('Enter');
await g.wait(1500);
const back = await g.info();
check('vuelve al punto de guardado con vida completa', back.room === 'dump' && back.hp === 5 && !back.frozen);

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
