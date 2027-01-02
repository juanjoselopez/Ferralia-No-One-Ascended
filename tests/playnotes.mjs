/** Lo que se notó jugando y no puede volver: bucles entre salas, puertas que no tapan nada, cajas que tiemblan y derrotas que dejan la partida trabada. */
import { openGame } from './browser.mjs';
import { kit } from './ledger-kit.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${detail ? ` · ${detail}` : ''}`);
  if (!ok) failures.push(name);
};
const look = () => g.page.evaluate(() => {
  const { player, room } = window.ferralia.game.scene.getScene('game');
  return { room: room.def.id, x: player.x, vx: player.body.velocity.x, pose: player.anims.currentAnim?.key, talking: window.ferralia.game.scene.getScene('ui').dialogue.open };
});

// ------------------------------------------------ lo que dicen los datos

const data = await g.page.evaluate(() => {
  const inside = (list, x, y) => (list ?? []).some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
  // Cierran un hueco de cuatro baldosas: encima tiene que haber algo macizo.
  const DOORS = ['bulkheads', 'chalks', 'seals', 'marks', 'grates', 'blastdoors'];
  const [open, blind, twins] = [[], [], []];
  for (const def of window.ferralia.rooms.values()) {
    const solid = (x, y) => y < 0 || (inside(def.solids, x, y) && !inside(def.carve, x, y));
    for (const key of DOORS) for (const { column, floor, id } of def[key] ?? []) if (typeof column === 'number' && ![3, 4, 5].some((n) => solid(Math.floor(column), floor - n - 1)) && !solid(column + 1, floor - 5) && !solid(column - 1, floor - 5)) open.push(`${def.id}:${id}`);
    for (const { door, by, rect: [x, y] } of def.exits) if (door && (by === 'up' || by === 'down') && !(def.props ?? []).some((prop) => Math.abs(prop.x - x - 1) < 3 && Math.abs(prop.y - y - 3) < 8 && /ladder|hatch|door|well|wagon|barrel/.test(prop.frame))) blind.push(`${def.id} → ${by}`);
    // El molinete gira con el chip de Viento: como adorno, confunde.
    if ((def.props ?? []).some(({ frame }) => frame === 'prop/fan')) twins.push(def.id);
  }
  return { open, blind, twins };
});
check('ninguna puerta deja un hueco por arriba', !data.open.length, data.open.join(', '));
// En el pecio y en la última parada del Tendido, la escotilla y la cabina las dibuja su escena.
check('toda bajada y subida se ve', data.blind.every((name) => /^(r_wreck|te_dock)/.test(name)), data.blind.join(', '));
check('los molinetes que se usan no aparecen como adorno', !data.twins.length, data.twins.join(', '));

// ------------------------------------------------------ entrar corriendo

await g.enter('r_lock', 'bottom', { flags: ['P-11', 'C3-01', 'seal.river'], abilities: ['dash', 'spark'] });
await g.wait(1200);
await g.down('ArrowLeft');
const rooms = new Set();
for (let i = 0; i < 20; i++) {
  await g.wait(250);
  rooms.add((await look()).room);
}
const last = (await look()).room;
await g.up('ArrowLeft');
check('con la flecha apretada no se vuelve a la sala anterior', last === 'u_lock' && rooms.size === 2, [...rooms].join(', '));
await g.wait(150);
await g.down('ArrowLeft');
await g.wait(700);
await g.up('ArrowLeft');
await g.wait(1500);
const back = await look();
check('al soltarla y volver a apretar, sí', back.room === 'r_lock', back.room);

// --------------------------------------------------- de pie en una caja

await g.enter('bk_ink', 'left', kit('bk_ink'));
await g.wait(900);
const poses = await g.page.evaluate(async () => {
  const scene = window.ferralia.game.scene.getScene('game');
  for (const enemy of [...scene.combat.enemies]) enemy.destroy();
  const seen = new Set();
  for (const box of scene.children.list.filter((item) => item.frame?.name?.startsWith('prop/parcel/'))) {
    scene.player.body.reset(box.x, box.y - 24);
    for (let i = 0; i < 60; i++) {
      await new Promise(requestAnimationFrame);
      if (i > 25) seen.add(scene.player.anims.currentAnim?.key);
    }
  }
  return [...seen];
});
check('sobre una caja, Rook está de pie', poses.join() === 'rook/idle', poses.join(', '));

// ------------------------------- caer justo cuando el jefe cambia de fase

const { flags, ...rest } = kit('bk_ink');
await g.enter('va_hull', 'left', { ...rest, flags: [...flags.filter((flag) => !/^(hulk|C9-hulk|C10|ch9)/.test(flag)), 'C9-hulk'] });
await g.wait(4600);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  window.ferralia.state.data.hp = 1;
  scene.player.invulnerable = 0;
  scene.player.hurt(9, 0);
  for (const enemy of scene.combat.enemies) enemy.crumble?.();
});
await g.wait(2400);
check('la derrota no abre un diálogo debajo', !(await look()).talking);
await g.tap('KeyE');
await g.wait(4600);
await g.down('ArrowRight');
await g.wait(500);
const again = await look();
await g.up('ArrowRight');
check('al reintentar, Rook se mueve', again.room === 'va_hull' && again.vx > 60);

// ------------------------------------------------- resbalar no es caminar

await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  const hulk = scene.combat.enemies.find(({ title }) => title === 'boss.hulk');
  scene.player.invulnerable = 1e9;
  scene.player.body.reset(24 * 16, 19 * 16);
  hulk.lifted = true;
  hulk.resume();
});
await g.wait(1700);
const slide = await look();
const angle = await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').cameras.main.rotation);
check('el barco se dibuja cayendo hacia donde empuja', slide.vx < -30 && angle < 0, `${Math.round(slide.vx)} px/s`);
check('y Rook resbala sin caminar', slide.pose === 'rook/brace', slide.pose);

check('sin errores', !g.errors.length, g.errors.join(' | '));
await g.browser.close();
if (failures.length) process.exit(1);
