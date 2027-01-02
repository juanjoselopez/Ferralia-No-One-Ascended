/** Comprueba los sistemas del capítulo 3: agua, compuertas, hielo, crecidas, viaje entre Faros y los golpes que abren camino. */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}`);
  if (!ok) failures.push(name);
};
const FLAGS = ['prologue.done', 'garm.dead', 'miri.base', 'C2-15', 'C2-16', 'C3-01', 'C3-beacons', 'C3-lock', 'C3-siren', 'C3-flood', 'C3-05', 'C3-intake', 'C3-gully-1', 'C3-diver', 'C3-falls', 'C3-marks', 'C3-walk', 'gully.dead'];
const ALL = ['dash', 'spark', 'dive', 'grip', 'mantle', 'recall', 'ember', 'boots', 'rise', 'frost', 'roll', 'mines'];

const enter = async (room, spawn, { abilities = ALL, flags = [] } = {}) => {
  await g.enter(room, spawn, { flags: [...FLAGS, ...flags], abilities });
  await g.wait(900);
  await g.skipTalk();
};

/** Pone a Rook en un punto, sin enemigos, y sostiene acciones por un tiempo; `keys` son [acción, desde, hasta] en cuadros. */
const act = (at, keys, frames) => g.page.evaluate(([at, keys, frames]) => new Promise((resolve) => {
  const { game, input, state } = window.ferralia;
  const scene = game.scene.getScene('game');
  const { player } = scene;
  [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
  if (at) player.body.reset(at[0] * 16, at[1] * 16);
  let frame = 0;
  let top = Infinity;
  const names = new Set(keys.map(([action]) => action));
  const step = () => {
    frame++;
    names.forEach((name) => input.touch(name, keys.some(([action, from, to]) => action === name && frame >= from && frame < to)));
    if (frame > 20) top = Math.min(top, player.y);
    if (frame < frames) return;
    names.forEach((name) => input.touch(name, false));
    game.events.off('poststep', step);
    resolve({ x: player.x / 16, y: player.y / 16, top: top / 16, grounded: player.grounded, afloat: player.wade.afloat, hp: state.data.hp, flags: [...state.data.flags] });
  };
  game.events.on('poststep', step);
}), [at, keys, frames]);
const basin = (i) => g.page.evaluate((i) => {
  const { surface, moving } = window.ferralia.game.scene.getScene('game').water.basins[i];
  return { surface: surface / 16, moving };
}, i);

// Agua: Rook flota cerca de la superficie y puede salir de un salto.
await enter('w_intake', 'left');
const float = await act([28, 23], [], 150);
check(`Rook flota en el agua (fila ${float.y.toFixed(1)})`, float.afloat && !float.grounded && float.y > 21 && float.y < 23);
const out = await act(null, [['jump', 1, 40], ['left', 1, 90]], 100);
check(`y sale de un salto (fila ${out.y.toFixed(1)})`, out.y <= 20.1);

// El Impulso en el agua llega menos lejos que en seco.
const dashed = async (at) => {
  await act(at, [], 90);
  const from = (await g.info()).x / 16;
  return (await act(null, [['dash', 1, 4]], 14)).x - from;
};
const [onLand, damp] = [await dashed([10, 20]), await dashed([28, 23])];
check(`el Impulso empuja menos en el agua (${Math.abs(damp).toFixed(1)} de ${Math.abs(onLand).toFixed(1)} baldosas)`, Math.abs(damp) > 1 && Math.abs(damp) < Math.abs(onLand) * 0.75);

// Miri también flota, nada detrás de Rook y sale con él. También contra la corriente del canal de troncos.
const pals = () => g.page.evaluate(() => {
  const { player, miri } = window.ferralia.game.scene.getScene('game');
  return { rook: [player.x / 16, player.y / 16], miri: [miri.x / 16, miri.y / 16], look: miri.anims.currentAnim.key };
});
const BOTH = ['prologue.done', 'garm.dead', 'C1-plaza', 'alley.done', 'C4-02'];
for (const [room, x, y] of [['w_intake', 29, 22], ['l_flume', 40, 22], ['gr_pool', 30, 21]]) {
  await g.enter(room, 'left', { flags: BOTH, abilities: ALL });
  await g.wait(900);
  await g.skipTalk();
  await act([x, y], [['right', 1, 170]], 170);
  const { rook, miri, look } = await pals();
  check(`${room}: Miri flota a la altura de Rook (filas ${miri[1].toFixed(1)} y ${rook[1].toFixed(1)}) y nada con él`, Math.abs(miri[1] - rook[1]) < 0.6 && Math.abs(miri[0] - rook[0]) < 6 && look === 'miri/swim');
}
await act(null, [['right', 1, 420], ['jump', 200, 230], ['jump', 260, 290], ['jump', 320, 350], ['jump', 380, 410]], 420);
await g.wait(1500);
const landfall = await pals();
check(`y sale del agua con él (filas ${landfall.miri[1].toFixed(1)} y ${landfall.rook[1].toFixed(1)})`, landfall.rook[1] < 20 && Math.abs(landfall.miri[1] - landfall.rook[1]) < 0.5);

// Compuertas: cerradas mientras haya agua; la rueda la baja y abren.
await enter('c_locks', 'left');
const shut = await act([29, 34], [['right', 1, 160]], 170);
check(`la compuerta aguanta el agua (columna ${shut.x.toFixed(1)})`, shut.x < 31.7);
await act([4.4, 18], [['right', 1, 4], ['attack', 12, 18]], 30);
await g.wait(6500);
const dry = await basin(0);
const passed = await act([29, 36], [['right', 1, 80]], 90);
check(`al bajar el agua se abre (nivel ${dry.surface.toFixed(1)}, columna ${passed.x.toFixed(1)})`, !dry.moving && dry.surface > 35.5 && passed.x > 32.5);

// Escarcha: la cascada empuja; congelada, sostiene. El hielo sobre el agua también.
await enter('c_falls', 'left');
const wash = await act([32, 28], [], 40);
await act([29.6, 34], [['right', 1, 3], ['spark', 20, 26]], 60);
const climb = await act([32, 30.6], [], 50);
check('la cascada congelada sostiene a Rook', wash.y > 33.5 && climb.grounded && climb.y < 32);
await enter('w_intake', 'left');
await g.page.evaluate(() => { window.ferralia.state.data.chip = 'frost'; });
await act([22.6, 20], [['right', 1, 3], ['spark', 20, 26]], 60);
const ice = await g.page.evaluate(() => { const { water } = window.ferralia.game.scene.getScene('game'); return [24.5, 25.5, 26.5, 27.5].find((x) => water.iceOver(x * 16)); });
const stood = ice ? await act([ice, 19], [], 40) : { grounded: false, y: 0 };
check(`el hielo sobre el agua lo sostiene (fila ${stood.y.toFixed(1)})`, stood.grounded && stood.y < 21.4);

// Rodar: un hueco de una baldosa se cruza hecho un ovillo, y no de pie.
await enter('c_ducts', 'left');
const blocked = await act([13.5, 22], [['right', 1, 120]], 130);
await enter('c_ducts', 'left');
const rolled = await act([13.5, 22], [['right', 1, 170], ['down', 8, 170], ['dash', 10, 14]], 180);
check(`rodar pasa por donde no se cabe de pie (${blocked.x.toFixed(1)} y ${rolled.x.toFixed(1)})`, blocked.x < 16.5 && rolled.x > 23);

// Alzada: rompe techos agrietados; otro golpe no.
await enter('r_wreck', 'top');
const lid = await act([35.5, 14], [['up', 1, 60], ['attack', 4, 60]], 80);
await enter('r_wreck', 'top', { abilities: ALL.filter((name) => name !== 'rise') });
const kept = await act([35.5, 14], [['up', 1, 60], ['attack', 4, 60]], 80);
check('la Alzada rompe el techo agrietado, y solo ella', lid.flags.includes('lid.wreck') && !kept.flags.includes('lid.wreck'));

// Minas: abren un muro agrietado.
await enter('g_signal', 'left', { flags: ['C2-memory-3', 'order.dead', 'C2-back'] });
const crack = await g.page.evaluate(() => {
  const { cracks } = window.ferralia.rooms.get('g_signal');
  return cracks[0];
});
await act([crack.column - 0.6, crack.floor], [['down', 1, 20], ['shoot', 6, 12], ['left', 24, 60]], 70);
await g.wait(2600);
check('la mina abre el muro agrietado', (await g.info()).flags.includes(crack.id));

// Crecida: avisa con tiempo; en lo alto no toca, abajo golpea y devuelve a lugar seguro.
await enter('r_shoal', 'left', { flags: [] });
const surge = await g.page.evaluate(() => new Promise((resolve) => {
  const { game, state } = window.ferralia;
  const scene = game.scene.getScene('game');
  const { flood, player } = scene;
  [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
  player.body.reset(30 * 16, 22 * 16);
  flood.call();
  let warned = 0;
  const step = () => {
    if (flood.warning) warned += game.loop.delta;
    if (state.data.hp === 5 && warned < 9000) return;
    game.events.off('poststep', step);
    resolve({ warned, hp: state.data.hp, y: player.y / 16 });
  };
  game.events.on('poststep', step);
}));
check(`la crecida avisa ${Math.round(surge.warned)} ms y golpea una vez`, surge.warned > 3000 && surge.hp === 4);

// El Canal negro hiere hasta que vuelve el río.
const dip = async (flags) => {
  await enter('u_canal', 'right', { flags });
  const spot = await g.page.evaluate(() => {
    const [x, y, w] = window.ferralia.rooms.get('u_canal').liquids[0];
    return [x + w / 2, y + 1];
  });
  return (await act(spot, [], 60)).hp;
};
const [foul, clean] = [await dip([]), await dip(['river.free', 'C3-11', 'C3-12', 'C3-13'])];
check(`el Canal negro hiere, y con el río deja de hacerlo (${foul} y ${clean} de vida)`, foul < 5 && clean === 5);

// Red de Faros: solo ofrece los que Rook ya pisó, y lleva al elegido.
await enter('g_inn', 'beacon');
await g.page.evaluate(() => {
  const { game, state } = window.ferralia;
  state.data.visited = ['g_inn', 'u_camp', 'plaza', 'g_flats'];
  game.scene.getScene('ui').openTravel();
});
await g.wait(200);
await g.shot('faros');
const chosen = await g.page.evaluate(() => window.ferralia.game.scene.getScene('ui').menu.menu.pick.room.id);
await g.tap('Enter');
await g.wait(2000);
const landed = (await g.info()).room;
check(`el viaje entre Faros llega (${landed})`, landed === chosen && landed !== 'g_inn');

// Cada cuatro engranajes suman un corazón: no puede sobrar ninguno en todo el mundo.
const gears = await g.page.evaluate(() => [...window.ferralia.rooms.values()].flatMap(({ pickups = [] }) => pickups).filter(({ kind }) => kind === 'gear').length);
check(`los ${gears} engranajes completan corazones enteros`, gears % 4 === 0);

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
