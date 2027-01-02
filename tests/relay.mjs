/**
 * El relevo del Campo de Espejos: la compuerta se cierra de verdad, Miri queda del otro lado y Rook la abre cortando la pesa.
 * Y el Rompecaravanas: después de atragantarse ataca toda la arena antes de volver a ofrecer la boca.
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` ${extra}`}`);
  if (!ok) failures.push(name);
};
const ev = (run, arg) => g.page.evaluate(run, arg);
const FLAGS = ['prologue.done', 'alley.done', 'P-08', 'ch1.done', 'C2-rim'];
const put = (x, y = 19) => ev(([x, y]) => {
  const scene = window.ferralia.game.scene.getScene('game');
  for (const enemy of [...scene.combat.enemies]) scene.combat.retire(enemy), enemy.destroy();
  scene.player.body.reset(x * 16, y * 16);
}, [x, y]);
const relay = () => ev(() => {
  const { game, state } = window.ferralia;
  const { optics, miri, room } = game.scene.getScene('game');
  return { lit: optics.cells[0].lit, done: state.has('relay.open'), miri: miri && { x: miri.x / 16, mode: miri.mode }, room: room.def.id };
});

await g.enter('g_relay', 'left', { flags: FLAGS, abilities: ['dash', 'claws', 'mantle', 'spark'] });
await g.wait(600);
await put(13);
await g.wait(1300);
await g.skipTalk();
await g.wait(300);
await g.tap('KeyE', 60);
await g.wait(1100);
const held = await relay();
check('Miri sostiene la palanca y la compuerta se abre', held.lit && held.miri?.mode === 'lever', JSON.stringify(held));
await put(67);
await g.wait(200);
await put(70);
await g.wait(900);
const shut = await relay();
check('al cruzar, la compuerta se cierra y Miri queda del otro lado', !shut.lit && !shut.done && shut.miri.x < 60, JSON.stringify(shut));
await g.skipTalk();
await put(85.5);
await g.page.keyboard.down('ArrowRight');
await g.wait(900);
await g.page.keyboard.up('ArrowRight');
check('sin Miri no se sale de la sala', (await relay()).room === 'g_relay');
await g.skipTalk();
await put(70);
await g.wait(200);
await g.tap('KeyJ', 60);
await g.wait(4200);
const open = await relay();
check('al cortar la pesa la compuerta queda abierta y Miri llega', open.lit && open.done && open.miri.x > 60, JSON.stringify(open));
await g.skipTalk();
await g.enter('g_relay', 'left', { flags: [...FLAGS, 'C2-relay', 'relay.open'] });
await g.wait(900);
check('al volver, el espejo sigue girado y la compuerta abierta', (await relay()).lit);

// ------------------------------------------------------- Rompecaravanas

await g.enter('g_well', 'left', { flags: [...FLAGS, 'breaker.2', 'order.dead', 'C2-sunken'], abilities: ['dash', 'claws', 'mantle', 'spark', 'charge', 'recall'], hp: 6 });
const shoot = () => ev(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  window.ferralia.state.data.hp = 6;
  const boss = scene.combat.enemies.find(({ marks }) => marks);
  if (!boss) return 'nadie';
  return boss.charging ? boss.takeHit({ damage: 1, x: boss.x, y: boss.y, kind: 'shot', charged: true }) : 'espera';
});
const until = async (done, ms) => {
  for (const end = Date.now() + ms; Date.now() < end; await g.wait(60)) {
    if ((await g.info()).talking) await g.skipTalk();
    if (await done()) return true;
  }
  return false;
};
check('la carga en la boca lo deja abierto', await until(async () => (await shoot()) === 'hurt', 16_000));
const hurl = await until(() => ev(() => window.ferralia.game.scene.getScene('game').combat.enemies.find(({ marks }) => marks)?.frame.name.startsWith('breaker/roar')), 6_000);
const again = await ev(() => {
  const boss = window.ferralia.game.scene.getScene('game').combat.enemies.find(({ marks }) => marks);
  return boss.takeHit({ damage: 1, x: boss.x, y: boss.y, kind: 'shot', charged: true });
});
check('después ataca toda la arena, y mientras tanto no se le puede repetir', hurl && again === 'blocked', `${hurl} ${again}`);
check('luego vuelve a ofrecer la boca', await until(async () => (await shoot()) === 'hurt', 9_000));

check('sin errores del navegador', !g.errors.length, g.errors.slice(0, 2).join(' | '));
await g.browser.close();
console.log(failures.length ? `\n${failures.length} fallas` : '\nEl relevo y el Rompecaravanas funcionan.');
process.exit(failures.length ? 1 : 0);
