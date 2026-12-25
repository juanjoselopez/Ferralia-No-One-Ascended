/** Lo propio de Verdín: qué hace cada líquido solo y mezclado, los dos poderes nuevos y las técnicas de las armas. */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` ${JSON.stringify(extra)}`}`);
  if (!ok) failures.push(name);
};
const ALL = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'recall', 'counter', 'ember', 'boots', 'lance', 'rise', 'frost', 'sound', 'roll', 'mines', 'ricochet', 'hook', 'wind', 'disc', 'lamp', 'drill', 'cell', 'chime', 'seismic', 'hammer'];
const FLAGS = ['prologue.done', 'ch6.done', 'C7-01', 'C7-02', 'C7-03', 'C7-04', 'C7-05', 'C7-06', 'C7-radio-1', 'C7-radio-2', 'culture.dead', 'fango.dead', 'nine.dead', 'C7-08', 'C7-09', 'ail.poison'];
const run = (code, arg) => g.page.evaluate(`(${code})(window.ferralia.game.scene.getScene('game'), ${JSON.stringify(arg ?? null)}, window.ferralia)`);

/** Sala vacía y tranquila donde probar, con la experiencia que haga falta. */
async function bench(extra = [], xp = 0) {
  await g.enter('me_lab', 'left', { abilities: [...ALL, ...extra], flags: FLAGS, hp: 30 });
  await g.wait(700);
  await g.skipTalk();
  await run((s, xp, { state }) => {
    for (const weapon of Object.keys(state.data.xp)) state.data.xp[weapon] = xp;
    [...s.combat.enemies].forEach((enemy) => (s.combat.retire(enemy), enemy.destroy()));
    s.player.body.reset(10 * 16, 19 * 16);
  }, xp);
  await g.wait(150);
}
const frames = () => run((s) => s.children.list.filter((child) => child.active && child.visible !== false).map((child) => child.frame?.name).filter((name) => /^fx\/(lift|foamraft|fume|spill)/.test(name ?? '')));
const count = (list, what) => list.filter((name) => name.startsWith(`fx/${what}`)).length;

// ------------------------------------------------------------- líquidos
for (const [name, liquids, seen, ms] of [
  ['el azul suelta burbujas', ['blue'], 'lift', 1100],
  ['el blanco se vuelve escalón', ['white'], 'foamraft', 500],
  ['verde y azul hacen dos nubes', ['green', 'blue'], 'fume', 500],
  ['azul y blanco hacen una balsa', ['blue', 'white'], 'foamraft', 500],
]) {
  await bench();
  await run((s, liquids) => liquids.forEach((liquid) => s.spills.pour(liquid, 26 * 16, 18 * 16)), liquids);
  await g.wait(ms);
  const list = await frames();
  check(name, count(list, seen) >= (seen === 'fume' ? 2 : 1), list);
}
await bench();
await run((s) => (s.spills.pour('white', 26 * 16, 18 * 16), s.spills.pour('green', 26 * 16 + 60, 18 * 16)));
await g.wait(300);
check('el verde queda en el suelo', count(await frames(), 'spill') === 1);

/** Rook quieto sobre un charco verde: cuántos puntos de veneno junta. */
const soak = async (extra) => {
  await bench(extra);
  await run((s) => s.spills.pour('green', s.player.x, s.player.y - 6));
  await g.wait(2600);
  return run((s) => ({ ailing: s.ailments.active('poison'), coated: s.spills.coated, hp: window.ferralia.state.data.hp }));
};
const bare = await soak([]);
const sealed = await soak(['seal']);
check('sin el Sello, el ácido envenena y no queda en las armas', bare.ailing && !bare.coated, bare);
check('con el Sello, el ácido se lleva en las armas', sealed.coated && !sealed.ailing, sealed);

// ---------------------------------------------------------------- Guardia
const mirror = async (extra) => {
  await bench(extra);
  return run(async (s, _, { input }) => {
    s.player.body.reset(12 * 16, 19 * 16);
    s.player.face(1);
    s.combat.hazards.spit(18 * 16, 19 * 16 - 18, -210, 0, true);
    let back = false;
    for (let i = 0; i < 80 && !back; i++) {
      await new Promise((resolve) => s.events.once('postupdate', resolve));
      const near = s.combat.hazards.list.some(({ sprite }) => Math.abs(sprite.x - s.player.x) < 44);
      input.touch('attack', near);
      back = s.combat.shots.tracers.length > 0;
    }
    input.touch('attack', false);
    return back;
  });
};
check('la Guardia devuelve un disparo', await mirror(['seal', 'mirror']));
check('sin la Guardia, no vuelve', !(await mirror(['seal'])));

// --------------------------------------------------------------- técnicas
const foe = async (xp, act, ms = 300) => {
  await bench(['seal', 'mirror'], xp);
  return run(async (s, [act, ms]) => {
    const enemy = s.spawn('collector', 14, 19);
    enemy.hp = enemy.maxHp = 200;
    // eslint-disable-next-line no-new-func
    const seen = await new Function('s', 'enemy', `return (async () => { ${act} })()`)(s, enemy);
    await new Promise((resolve) => setTimeout(resolve, ms));
    return { venom: enemy.venom.on, hp: Math.round(enemy.hp), seen };
  }, [act, ms]);
};
const venom = await foe(0, 'enemy.venom.add(3);', 1500);
check('el veneno le quita vida a un enemigo', venom.hp < 200, venom);
const HEAVY = "for (let i = 0; i < 3; i++) s.combat.inflict(enemy, { damage: 1, x: enemy.x - 8, y: enemy.y - 8, kind: 'melee', heavy: true, weapon: 'wrench' });";
check('Mala dosis envenena con tres golpes pesados', (await foe(5000, HEAVY)).venom);
check('sin Mala dosis, no', !(await foe(0, HEAVY)).venom);
const BURN = "enemy.venom.add(3); s.combat.inflict(enemy, { damage: 1, x: enemy.x - 8, y: enemy.y - 8, kind: 'melee', heavy: true, fire: true, weapon: 'lance' });";
const [oven, plain] = [await foe(5000, BURN), await foe(0, BURN)];
check('Horno hace estallar a quien está envenenado', plain.hp - oven.hp > 8, [plain, oven]);
const TAG = "window.ferralia.state.data.ranged = 'gauntlet'; s.player.face(1); enemy.setPosition(s.player.x + 90, s.player.y); const { input } = window.ferralia; for (let i = 0; i < 40; i++) { input.touch('shoot', i % 12 < 5); await new Promise((resolve) => s.events.once('postupdate', resolve)); } input.touch('shoot', false); return s.children.list.some((child) => child.frame?.name === 'fx/tag/0');";
check('Etiqueta marca al que recibe el primer disparo', (await foe(5000, TAG)).seen);
const SAW = "window.ferralia.state.data.ranged = 'saw'; s.player.face(1); s.spills.pour('green', s.player.x + 50, s.player.y - 6); enemy.setPosition(s.player.x + 100, s.player.y); const { input } = window.ferralia; for (let i = 0; i < 70; i++) { input.touch('shoot', i % 30 < 6); await new Promise((resolve) => s.events.once('postupdate', resolve)); } input.touch('shoot', false);";
const splash = await foe(5000, SAW, 100);
check('Salpicadura: la Sierra lleva el ácido', splash.venom || splash.hp < 200, splash);
const POUND = "window.ferralia.state.data.melee = 'maul'; s.player.face(1); enemy.setPosition(s.player.x + 260, s.player.y); let most = 0; let echoes = 0; let before = 0; const { input } = window.ferralia; for (let i = 0; i < 150; i++) { input.touch('attack', i < 6); await new Promise((resolve) => s.events.once('postupdate', resolve)); const now = s.cameras.main.shakeEffect.isRunning ? 1 : 0; if (now && !before) echoes++; before = now; } return echoes;";
const [late, once] = [await foe(5000, POUND), await foe(0, POUND)];
check('Réplica: el suelo tiembla otra vez', late.seen > once.seen, [late.seen, once.seen]);

if (g.errors.length) console.error(g.errors.slice(0, 5));
await g.browser.close();
console.log(failures.length ? `Fallan ${failures.length}` : 'Verdín en orden');
process.exit(failures.length || g.errors.length ? 1 : 0);
