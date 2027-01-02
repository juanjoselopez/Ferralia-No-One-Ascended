/**
 * Cuántos consejos se ven: siempre, una sola vez o ninguno. Se elige al empezar y en Opciones, y vale al instante.
 * Lo que no es un consejo (qué habilidad falta, una salida cerrada) tiene que salir en los tres modos.
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` · ${JSON.stringify(extra)}`}`);
  if (!ok) failures.push(name);
};
const ev = (run, arg) => g.page.evaluate(run, arg);
const mode = (hints) => ev((hints) => void (window.ferralia.settings.hints = hints), hints);
const shown = () => ev(() => window.ferralia.game.scene.getScene('ui').hud.current);
const story = (key, ms) => ev(([key, ms]) => window.ferralia.game.scene.getScene('ui').hint(key, ms), [key, ms]);
/** Lleva a Rook junto al primer consejo de la sala, o lejos de todos. */
const near = (on) => ev((on) => {
  const { player, room } = window.ferralia.game.scene.getScene('game');
  player.body.reset((on ? room.def.hints[0].x : 50) * 16, player.y);
}, on);

// --------------------------------------------------- junto a su lugar

// En la Plaza hay un solo consejo, el del Faro, y nada que pelear.
const PLAZA = { flags: ['prologue.done', 'miri.base', 'alley.done', 'C1-plaza', 'P-03-speech', 'P-03-olmo'], abilities: ['dash', 'spark'] };
const enter = async (hints) => {
  await mode(hints);
  await g.enter('plaza', 'beacon', PLAZA);
  await g.skipTalk();
  await near(false);
  await g.wait(200);
};
const visit = async (ms) => {
  await near(true);
  await g.wait(250);
  const text = await shown();
  await g.wait(ms);
  await near(false);
  await g.wait(250);
  return text;
};

await enter('always');
check('siempre: sale cada vez que se vuelve', (await visit(1800)) && !(await shown()) && (await visit(0)), await shown());
await mode('once');
check('pasar a una sola vez no repite lo ya leído', !(await visit(0)));

await enter('once');
check('una sola vez: pasar corriendo no lo gasta', (await visit(0)) && (await visit(1800)));
check('una sola vez: ya leído, no vuelve', !(await visit(0)));
check('queda en la partida', (await ev(() => window.ferralia.state.data.tips)).includes('hint.beacon'));
await enter('once');
await near(true);
await g.wait(7000);
const still = await shown();
await g.wait(3500);
check('una sola vez: quieto al lado, al rato se va', still && !(await shown()), still);

await enter('never');
check('ninguno: no sale', !(await visit(300)));

// ------------------------------------------------- los de la historia

await story('hint.both', 3000);
await g.wait(200);
check('ninguno: tampoco los de la historia', !(await shown()), await shown());
await story('hint.grip', 3000);
await g.wait(200);
const lacking = await shown();
check('la habilidad que falta se dice igual', lacking.includes('Agarre de muro'), lacking);
await story('ui.barred', 3000);
await g.wait(200);
check('una salida cerrada se dice igual', Boolean(await shown()));
await mode('once');
await story('hint.both', 2200);
await g.wait(200);
const first = await shown();
await g.wait(2400);
await story('hint.both', 2200);
await g.wait(200);
check('una sola vez: el de la historia sale una', first && !(await shown()), { first, now: await shown() });
await ev(() => void delete window.ferralia.state.data.tips);
await story('hint.both', 1000);
await g.wait(200);
check('una partida guardada de antes funciona', Boolean(await shown()));

// -------------------------------------------------- opciones y partida nueva

const menu = () => ev(() => { const { menu: m } = window.ferralia.game.scene.getScene('title'); return m && { chosen: m.items[m.index].text(), items: m.items.map((item) => item.text()) }; });
const title = async () => {
  await ev(() => { const { game } = window.ferralia; for (const key of ['game', 'ui', 'title']) game.scene.stop(key); game.scene.start('title'); });
  await g.wait(900);
};
const pick = async (text) => {
  for (let i = 0; i < 12 && !(await menu()).chosen.includes(text); i++) await g.tap('ArrowDown');
};
for (const [lang, options, hints, fresh] of [['es', 'Opciones', 'Consejos', 'Nueva partida'], ['en', 'Options', 'Hints', 'New game']]) {
  await ev((lang) => void (window.ferralia.settings.lang = lang), lang);
  await mode('always');
  await title();
  await pick(options);
  await g.tap('Enter');
  await pick(hints);
  const modes = [];
  for (let i = 0; i < 3; i++) {
    modes.push(await ev(() => window.ferralia.settings.hints));
    if (i === 2) await g.shot(`tips-options-${lang}`);
    await g.tap('ArrowRight');
  }
  check(`${lang}: Opciones recorre los tres y vuelve al primero`, modes.join() === 'always,once,never' && (await ev(() => window.ferralia.settings.hints)) === 'always', modes);
  await title();
  await pick(fresh);
  for (let i = 0; i < 3; i++) {
    await g.tap('Enter');
    await g.wait(120);
  }
  const asked = await menu();
  await g.shot(`tips-ask-${lang}`);
  check(`${lang}: la partida nueva pregunta y parte en lo elegido`, asked.items.length === 4 && asked.chosen === asked.items[0], asked);
  await g.tap('ArrowDown');
  await g.tap('Enter');
  await g.page.waitForFunction(() => window.ferralia.game.scene.isActive('game'), null, { timeout: 20_000 });
  check(`${lang}: la respuesta vale y se guarda`, await ev(() => window.ferralia.settings.hints === 'once' && Object.values(localStorage).some((text) => text.includes('"hints":"once"'))));
}

check('sin errores', !g.errors.length, g.errors);
await g.browser.close();
console.log(failures.length ? `\n${failures.length} fallas` : '\nTodo bien');
process.exit(failures.length ? 1 : 0);
