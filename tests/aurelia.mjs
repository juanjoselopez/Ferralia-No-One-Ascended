/**
 * Lo propio de Cumbres Aurelia: el Reparto, la mochila, el tramo con Miri, la víspera, las dos decisiones y los encargos.
 * Uso: node tests/aurelia.mjs [poderes | cierre]
 */
import { openGame } from './browser.mjs';
import { aurelia } from './aurelia-kit.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` ${JSON.stringify(extra)}`}`);
  if (!ok) failures.push(name);
};
const run = (code, arg) => g.page.evaluate(`(${code})(window.ferralia.game.scene.getScene('game'), ${JSON.stringify(arg ?? null)}, window.ferralia)`);
await g.page.evaluate(() => {
  const scene = () => window.ferralia.game.scene.getScene('game');
  window.frame = () => new Promise((resolve) => scene().events.once('postupdate', resolve));
  window.frames = async (n, each) => {
    for (let i = 0; i < n; i++) {
      each?.(i);
      await window.frame();
    }
  };
  window.held = async (n, ...actions) => {
    const { input } = window.ferralia;
    await window.frames(n, () => actions.forEach((action) => input.touch(action, true)));
    actions.forEach((action) => input.touch(action, false));
    await window.frames(3);
  };
});

/** Entra a una sala sin enemigos y se para donde haga falta. */
async function bench(room, x, y, { minus = [], plus = [], spawn = 'left', pickups = [], abilities = [], beyond = true, clean = true } = {}) {
  const state = aurelia(room, beyond);
  await g.enter(room, spawn, { ...state, pickups, abilities: [...new Set([...state.abilities, ...abilities])], flags: [...state.flags.filter((flag) => !minus.includes(flag)), ...plus] });
  await g.wait(700);
  await g.skipTalk();
  await run((s, [x, y, clean]) => {
    if (clean) [...s.combat.enemies].forEach((enemy) => (s.combat.retire(enemy), enemy.destroy()));
    s.player.body.reset(x * 16, y * 16);
    s.player.face(1);
  }, [x, y, clean]);
  await g.wait(250);
}
const only = process.argv[2];

if (only !== 'cierre') {
  // ----------------------------------------------------------- el Reparto
  await bench('sn_carriage', 16, 24);
  const share = await run(async (s) => {
    const { player, shares } = s;
    const [from, , , door] = shares.sockets;
    const count = () => shares.sockets.filter(({ on }) => on).length + (shares.held ? 1 : 0);
    const before = count();
    await window.held(3, 'interact');
    const took = { held: shares.held, off: !from.on };
    player.body.reset(door.x, 24 * 16);
    await window.frames(8);
    await window.held(3, 'interact');
    await window.frames(30);
    const shut = s.barriers.filter((item) => item.body?.enable && Math.abs(item.x - 58.5 * 16) < 20).length;
    return { ...took, on: door.on, empty: !shares.held, same: before === count(), shut };
  });
  check('la carga sale de un lugar, entra en otro y nunca hay más', share.held && share.off && share.on && share.empty && share.same && share.shut === 0, share);

  await bench('sn_carriage', 16, 24);
  const kept = await run(async (s) => {
    const { shares, player } = s;
    await window.held(3, 'interact');
    player.body.reset(22 * 16, 24 * 16);
    s.spawn('footman', 24, 24);
    await window.frames(10);
    await window.held(3, 'down', 'spark');
    await window.held(3, 'attack');
    player.hurt(1, player.x + 10);
    await window.frames(60);
    return { held: shares.held, home: shares.sockets[0].on };
  });
  check('ni pegar, ni cambiar de chip, ni recibir un golpe hacen perder la carga', kept.held && !kept.home, kept);

  await bench('sn_carriage', 80, 24, { spawn: 'right' });
  check('al volver por la salida, el paso está libre', await run((s) => s.barriers.filter((item) => item.body?.enable && Math.abs(item.x - 58.5 * 16) < 20).length === 0));

  // ------------------------------------------------------------ la mochila
  const height = async (abilities, minus) => {
    await bench('nu_shaft', 22, 80, { abilities });
    return run(async (s, minus, { state }) => {
      state.data.abilities = state.data.abilities.filter((item) => item !== minus);
      const { player } = s;
      let top = player.y;
      for (let i = 0; i < 190; i++) {
        const up = player.body.velocity.y;
        window.ferralia.input.touch('jump', player.grounded ? i % 8 < 6 : up < -30 || player.airJumpUsed || i % 4 < 2);
        await window.frame();
        top = Math.min(top, player.y);
        if (i > 40 && player.grounded) break;
      }
      window.ferralia.input.touch('jump', false);
      return Math.round((80 * 16 - top) / 16);
    }, minus);
  };
  const [without, withPack] = [await height([], 'pack'), await height(['pack'])];
  check('la mochila de Miri llega a donde no llegan las botas', withPack >= 13 && withPack - without >= 5, { without, withPack });

  // -------------------------------------------------------- el tramo de Miri
  await bench('mr_walls', 19, 22);
  const miri = await run(async (s, _, { state }) => {
    const { player, shares } = s;
    const skin = player.frame.name.startsWith('miri/');
    const hp = state.data.hp;
    await window.held(3, 'interact');
    await window.frames(20);
    const open = shares.sockets[0].on;
    player.hurt(3, player.x + 10);
    await window.held(8, 'attack');
    // Se prueba cada botón de Rook, en el suelo y en el aire: nunca se ve como Rook.
    const wrong = new Set();
    const watch = () => !player.frame.name.startsWith('miri/') && wrong.add(player.frame.name);
    for (const keys of [['attack'], ['shoot'], ['spark'], ['dash'], ['up', 'attack'], ['down', 'attack'], ['jump'], ['jump', 'attack'], ['jump', 'shoot'], ['jump', 'dash'], ['down', 'dash'], ['tools'].slice(1)]) {
      await window.frames(16, () => (keys.forEach((key) => window.ferralia.input.touch(key, true)), watch()));
      keys.forEach((key) => window.ferralia.input.touch(key, false));
      await window.frames(14, watch);
    }
    return { guest: state.guest, skin, open, unhurt: state.data.hp === hp, wrong: [...wrong] };
  });
  check('Miri lleva una carga, no pelea, nada la hiere y nunca se ve como Rook', miri.guest && miri.skin && miri.open && miri.unhurt && !miri.wrong.length, miri);
  // Desde el rincón donde quedaba encerrada, vuelve.
  await bench('mr_walls', 50.6, 22);
  check('Miri puede volver desde el otro lado de los bloques', await run(async (s) => {
    const { player } = s;
    for (let i = 0; i < 700 && player.x > 30 * 16; i++) {
      window.ferralia.input.touch('left', true);
      window.ferralia.input.touch('jump', player.grounded ? i % 8 < 6 : player.body.velocity.y < 0);
      await window.frame();
    }
    ['left', 'jump'].forEach((key) => window.ferralia.input.touch(key, false));
    return player.x <= 30 * 16;
  }));
  await bench('ve_hall', 60, 32, { spawn: 'beacon' });
  check('al volver, Rook tiene todo lo suyo', await run((s, _, { state }) => !state.guest && s.player.frame.name.startsWith('rook/')));

  // ------------------------------------------------------------- los hornos
  await bench('ck_ovens', 30, 28);
  check('los hornos de la casa siguen calientes', await run(async (s) => {
    await window.frames(10);
    return s.molten.pools.every(({ solid }) => !(solid > 0)) && s.molten.burns(38 * 16, 29.4 * 16);
  }));
}

if (only !== 'poderes') {
  // ------------------------------------------------------------- la víspera
  const before = aurelia('fu_base');
  await g.enter('lantern', 'beacon', { ...before, flags: before.flags.filter((flag) => !flag.startsWith('C12')) });
  await g.wait(4500);
  await g.skipTalk(140);
  await g.wait(2500);
  await g.skipTalk(140);
  await g.wait(2500);
  const eve = await g.info();
  check('la víspera empieza sola en la Linterna y devuelve el control', eve.flags.includes('C12-eve-2') && !eve.frozen && eve.room === 'lantern', eve.room);
  await g.enter('plaza', 'beacon', aurelia('fu_base'));
  await g.wait(600);
  check('la estación aparece detrás de la plaza', await run((s) => s.children.list.some((item) => item.frame?.name === 'prop/sign12/0') && s.room.def.exits.some(({ to }) => to === 'fu_base')));

  // ----------------------------------------------------------- la decisión
  for (const [key, flag, room] of [['down', 'C12-dawn', 'fb_plaza'], ['shoot', 'C12-rust', 'fa_lantern']]) {
    await g.enter('ds_office', 'left', aurelia('ds_office'));
    for (let i = 0; i < 90; i++) {
      if (await run((s, _, { state }) => state.has('C12-05'))) break;
      await g.skipTalk(4);
      await g.wait(300);
    }
    // Nada ocurre si nadie elige.
    await g.wait(3000);
    const waits = await run((s, _, { state }) => s.room.def.id === 'ds_office' && !state.has('C12-dawn') && !state.has('C12-rust'));
    const asked = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('ui').children.list.some((item) => item.list?.some(({ text }) => /Dispararle|Disparar igual/.test(text ?? ''))));
    const shown = await asked();
    // Bajar el arma alcanza con una vez. Para disparar hay que insistir tres veces.
    let holds = 0;
    for (let i = 0; i < 90; i++) {
      if ((await g.info()).room === room) break;
      if (await asked()) {
        holds++;
        await run(async (s, key) => window.held(key === 'down' ? 6 : 90, key), key);
      }
      await g.skipTalk(4);
      await g.wait(400);
    }
    const info = await g.info();
    check(`la pregunta y sus teclas se ven, y sin reloj el botón decide (${flag})`, waits && shown && holds === (key === 'down' ? 1 : 3) && info.room === room && info.flags.includes(flag), { waits, shown, holds, room: info.room });
  }

  // ------------------------------------------------------------ otra vuelta
  await g.enter('fz_archive', 'left', { ...aurelia('ds_office', true), flags: [...aurelia('ds_office', true).flags, 'C12-dawn'] });
  for (let i = 0; i < 160; i++) {
    const info = await g.info();
    if (info.room === 've_hall') break;
    await g.tap('Enter', 40);
    await g.wait(300);
  }
  await g.wait(2500);
  const again = await run((s, _, { state, settings }) => ({ room: s.room.def.id, done: state.has('ch12.done'), open: !state.has('C12-05') && !state.has('C12-dawn'), seen: settings.seen, wings: state.has('board.dead') }));
  check('después de los créditos vuelve la víspera, con todo y sin decidir', again.room === 've_hall' && again.done && again.open && again.wings && again.seen.includes('dawn'), again);

  await run((s) => s.player.body.reset(57 * 16, 25 * 16));
  await g.wait(400);
  await run(() => window.held(4, 'interact'));
  await g.wait(1800);
  check('desde el vestíbulo se vuelve directo al Despacho', (await g.info()).room === 'ds_office');

  // ------------------------------------------------------------- las misiones
  const quests = await g.page.evaluate(() => {
    const { rooms } = window.ferralia;
    const all = [...rooms.values()];
    const items = all.flatMap(({ pickups = [] }) => pickups.map(({ id }) => id));
    return { rooms: all.length, twice: items.filter((id, i) => items.indexOf(id) !== i), envelopes: items.filter((id) => /^envelope\./.test(id)).length, relics: items.filter((id) => /^relic\.3[789]$/.test(id)).length };
  });
  check('cuatro sobres, tres reliquias y ningún objeto repetido', quests.envelopes === 4 && quests.relics === 3 && !quests.twice.length, quests);
  for (const [room, n] of [['hu_dome', 1], ['lb_stacks', 2], ['ck_plates', 3], ['sn_cloak', 4]]) {
    const state = aurelia(room);
    await g.enter(room, 'left', { ...state, flags: [...state.flags, 'C12-lid'] });
    await g.wait(500);
    const found = await run(async (s, n, { state }) => {
      [...s.combat.enemies].forEach((enemy) => (s.combat.retire(enemy), enemy.destroy()));
      const he = s.children.list.find((item) => item.anims?.currentAnim?.key.startsWith('eusebio/') && item.alpha < 0.5);
      if (!he) return 'no está';
      s.player.body.reset(he.x, he.y);
      await window.frames(12);
      await window.held(3, 'interact');
      return state.data.pickups.includes(`euse.${n}`);
    }, n);
    check(`Eusebio está escondido y se lo encuentra (${room})`, found === true, found);
  }
}

if (g.errors.length) failures.push('errores de la página');
console.log(g.errors.slice(0, 4).join('\n'));
await g.browser.close();
console.log(failures.length ? `Fallas: ${failures.join(' · ')}` : 'Cumbres Aurelia, en orden');
process.exit(failures.length ? 1 : 0);
