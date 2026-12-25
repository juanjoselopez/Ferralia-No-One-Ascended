/** Lo que el autor anotó jugando, convertido en comprobaciones para que no vuelva. */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` ${extra}`}`);
  if (!ok) failures.push(name);
};
const only = process.argv[2];
const section = async (name, run) => (!only || name.includes(only)) && run();
const ALL = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'recall', 'counter', 'ember', 'boots', 'lance', 'rise', 'frost', 'sound', 'roll', 'mines', 'ricochet', 'hook', 'wind'];
const scene = (run, arg) => g.page.evaluate(`(${run})(window.ferralia.game.scene.getScene('game'), ${JSON.stringify(arg ?? null)}, window.ferralia)`);

// Contrapesos: nadie parpadea al bajar, y vacíos vuelven a su lugar.
await section('contrapesos', async () => {
  await g.enter('m_weights', 'bottom', { abilities: ALL, hp: 30, flags: ['prologue.done', 'C4-weights'] });
  await g.wait(900);
  const ride = await scene(async (s) => {
    const [pan] = s.rafts;
    s.player.body.reset(pan.x, pan.y - 2);
    const seen = [];
    let last = '';
    for (let i = 0; i < 70; i++) {
      await new Promise((resolve) => s.events.once('postupdate', resolve));
      const now = s.player.anims.currentAnim.key;
      if (i > 12 && now !== last) seen.push(now);
      last = now;
    }
    return { seen, low: pan.y };
  });
  check('Rook no parpadea mientras baja un contrapeso', ride.seen.length <= 1, JSON.stringify(ride.seen));
  const back = await scene(async (s) => {
    const [pan, other] = s.rafts;
    s.player.body.reset(3 * 16, 58 * 16);
    await new Promise((resolve) => setTimeout(resolve, 4200));
    return Math.abs(pan.y - other.y);
  });
  check('los contrapesos vacíos vuelven a quedar parejos', back < 4, String(back));
});

// Garfio: la orden vale con los botones en cualquier orden, y de una argolla se pasa a otra sin que salga el Impulso.
await section('garfio', async () => {
  const near = async (x, y, vx, vy) => {
    await g.enter('n_homes', 'bottom', { abilities: ALL, hp: 30, flags: ['prologue.done', 'hackett.dead'] });
    await g.wait(700);
    await scene((s, [x, y, vx, vy]) => {
      s.player.body.reset(x, y);
      s.player.body.setVelocity(vx, vy);
    }, [x, y, vx, vy]);
  };
  const state = () => scene((s) => ({ swing: s.player.hook.swinging, dash: s.player.dashing, x: s.player.hook.anchor.x }));
  await near(315, 380 + 90, 0, -120);
  await g.down('Shift');
  await g.wait(40);
  await g.down('ArrowUp');
  await g.wait(90);
  const late = await state();
  check('arriba después de Shift también lanza el Garfio', late.swing, JSON.stringify(late));
  await g.up('Shift');
  await g.wait(50);
  await g.down('Shift');
  await g.wait(120);
  const again = await state();
  check('al soltar una argolla, el siguiente intento no es un Impulso', !again.dash, JSON.stringify(again));
  for (const key of ['Shift', 'ArrowUp']) await g.up(key);
  // Cerca de dos argollas, recién soltada una, elige la otra.
  await near(23 * 16 + 10, 25 * 16 + 60, 60, -160);
  for (const key of ['ArrowUp', 'Shift']) await g.down(key);
  await g.wait(260);
  const first = await state();
  await g.up('Shift');
  await g.down('ArrowRight');
  await scene((s) => s.player.body.reset(27 * 16, 23 * 16));
  await g.down('Shift');
  await g.wait(160);
  const second = await state();
  check('de una argolla se pasa a la siguiente', first.swing && second.swing && first.x !== second.x, JSON.stringify([first, second]));
  for (const key of ['Shift', 'ArrowUp', 'ArrowRight']) await g.up(key);
});

// Miri: llega a cualquier repisa donde esté Rook, en todas las salas que recorren juntos.
await section('miri', async () => {
  const flags = ['prologue.done', 'alley.done', 'garm.fell', 'garm.dead', 'miri.base', 'C2-north-go', 'C4-02', 'C4-03', 'hackett.dead', 'C4-edge', 'C6-02', 'camp.clear', 'C2-01', 'C4-nudo', 'C6-beam'];
  const rooms = await g.page.evaluate(() => [...window.ferralia.rooms.values()].filter(({ id, escort, cutscene }) => /^(l_|n_|b_|m_gate|j_|y_square)/.test(id) && !cutscene && escort !== false && !['b_heart', 'l_den', 'l_deck'].includes(id)).map(({ id }) => id));
  const lost = [];
  let tried = 0;
  for (const room of rooms) {
    const out = await g.page.evaluate((id) => {
      const { spawns, platforms = [], solids = [], height } = window.ferralia.rooms.get(id);
      const tops = [...platforms.map(([x, y, w]) => [x + w / 2, y]), ...solids.filter(([, y, w]) => w > 3 && y > 4 && y < height - 2).map(([x, y, w]) => [x + w / 2, y])];
      return { start: Object.keys(spawns)[0], tops };
    }, room);
    await g.enter(room, out.start, { flags, abilities: ALL, hp: 30 });
    await g.wait(700);
    await g.skipTalk();
    const misses = await scene(async (s, tops) => {
      const missed = [];
      if (!s.miri) return ['sin Miri'];
      for (const [x, y] of tops) {
        if (s.room.isSolid(x * 16, y * 16 - 8) || s.room.isSolid(x * 16, y * 16 - 30)) continue;
        s.player.frozen = false;
        s.player.body.reset(x * 16, y * 16);
        await new Promise((resolve) => setTimeout(resolve, 260));
        // Un hueco, un hongo o algo que se mueve: ahí Rook tampoco se queda de pie.
        if (!s.player.grounded || Math.abs(s.player.y - y * 16) > 10) continue;
        const began = s.time.now;
        let close = false;
        while (s.time.now - began < 8500 && !close) {
          await new Promise((resolve) => setTimeout(resolve, 60));
          const { state } = window.ferralia;
          state.data.hp = 30;
          if (s.player.frozen) s.player.frozen = false;
          if (Math.abs(s.player.y - y * 16) > 12) s.player.body.reset(x * 16, y * 16);
          close = Math.abs(s.miri.x - s.player.x) < 80 && Math.abs(s.miri.y - s.player.y) < 24 && s.miri.grounded;
        }
        if (!close) missed.push([Math.round(x), y, Math.round(s.miri.x / 16), Math.round(s.miri.y / 16)]);
      }
      return missed;
    }, out.tops);
    tried += out.tops.length;
    if (misses.length) lost.push(`${room}: ${JSON.stringify(misses)}`);
  }
  check(`Miri llega a donde esté Rook (${tried} lugares)`, !lost.length, `\n${lost.join('\n')}`);
});

if (g.errors.length) console.error(g.errors);
await g.browser.close();
console.log(failures.length ? `Fallan ${failures.length}` : 'Notas en orden');
process.exit(failures.length || g.errors.length ? 1 : 0);
