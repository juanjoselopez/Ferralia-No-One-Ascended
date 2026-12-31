/**
 * Boss rush: cada rival tiene que poder vencerse sin ninguna habilidad, en todos sus niveles.
 * Un jugador automático pelea con la llave y el guantelete, sin morir, en tiempo acelerado y sin dibujar.
 * Uso: node tests/rush.mjs [rival,rival…] [nivel] [--miri]
 * Con WITH=dash,boots pelea con esas habilidades, y con XP=400 lleva las armas a ese punto.
 */
import { openGame } from './browser.mjs';

const args = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const MIRI = process.argv.includes('--miri');
const only = args[0] && args[0] !== 'todos' ? args[0].split(',') : undefined;
const PAGES = Number(process.env.PAGES ?? 4);
const LIMIT_S = Number(process.env.LIMIT ?? 240);

/** Corre dentro de la página: juega muchas partidas sin pelear, eligiendo de varias formas, y revisa las reglas. */
function simulate(runs) {
  const { rush, RIVALS } = window.ferralia;
  const finals = RIVALS.filter(({ final }) => final).map(({ id }) => id);
  const errors = new Set();
  const seen = { fights: [], cards: [], hp: [], abilities: [] };
  // En qué tarjeta salió el Impulso.
  const dash = [0, 0, 0];
  for (let run = 0; run < runs; run++) {
    rush.start(false);
    const { data } = rush;
    if (data.abilities.length || Object.values(data.xp).some(Boolean)) errors.add('empieza con algo aprendido');
    let [cards, hearts] = [0, 0];
    while (!rush.complete) {
      const { offers } = data;
      if (!offers.length || (offers.length < 3 && finals.filter((id) => (data.beaten[id] ?? 0) < 3).length > 2)) errors.add(`solo ${offers.length} tarjetas en el combate ${data.won + 1}`);
      if (new Set(offers.map(({ rival }) => rival)).size < offers.length) errors.add('un rival repetido entre las tarjetas');
      const prizes = offers.map(({ reward }) => reward).filter(({ kind }) => kind !== 'heart').map((reward) => JSON.stringify(reward));
      if (new Set(prizes).size < prizes.length) errors.add('un premio repetido entre las tarjetas');
      for (const { rival, level } of offers) if (level !== (data.beaten[rival] ?? 0) + 1 || level > (finals.includes(rival) ? 3 : 1)) errors.add(`${rival} sale en nivel ${level}`);
      const at = offers.flatMap(({ reward }, i) => (reward.ability === 'dash' ? [i] : []));
      if (at.length !== Number(!data.abilities.includes('dash'))) errors.add(`el Impulso sale en ${at.length} tarjetas en el combate ${data.won + 1}`);
      if (at.length) dash[at[0]]++;
      if (!offers.some(({ rival }) => finals.includes(rival))) errors.add('ninguna tarjeta de un jefe final');
      // Al azar, siempre los que aparecen una vez, o siempre los finales.
      const mine = offers.filter(({ rival }) => run % 3 === 0 || finals.includes(rival) === (run % 3 === 1));
      const from = mine.length ? mine : offers;
      const offer = from[Math.floor(Math.random() * from.length)];
      rush.engage(offer, data.cards >= 3);
      rush.begin(0);
      const saved = JSON.parse(JSON.stringify(data));
      const spoils = rush.win(1000);
      cards += Number(spoils.card);
      hearts += Number(offer.reward.kind === 'heart') + Number(spoils.heart);
      if (spoils.heart !== (data.won % 3 === 0)) errors.add('el corazón no llega cada tres combates');
      if (offer.reward.kind !== 'heart' && JSON.stringify([saved.abilities, saved.xp, saved.gifts]) === JSON.stringify([data.abilities, data.xp, data.gifts])) errors.add(`el premio ${JSON.stringify(offer.reward)} no da nada`);
      if (data.won > 45) { errors.add('más de 45 combates'); break; }
    }
    if (finals.some((id) => data.beaten[id] !== 3)) errors.add('termina sin vencer a todos en nivel 3');
    if (data.maxHp !== 8 + hearts) errors.add('la vida no cuadra');
    seen.fights.push(data.won); seen.cards.push(cards); seen.hp.push(data.maxHp); seen.abilities.push(data.abilities.length);
  }
  if (Math.min(...dash) * 5 < Math.max(...dash)) errors.add(`el Impulso sale casi siempre en la misma tarjeta: ${dash}`);
  // Una partida guardada antes de esta regla también lo recibe.
  rush.start(false);
  rush.data.offers.forEach((offer) => (offer.reward = { kind: 'heart' }));
  rush.save();
  rush.resume();
  if (!rush.data.offers.some(({ reward }) => reward.ability === 'dash')) errors.add('una partida vieja sigue sin ofrecer el Impulso');
  rush.forget();
  rush.leave();
  const range = Object.fromEntries(Object.entries(seen).map(([key, all]) => [key, `${Math.min(...all)}-${Math.max(...all)}`]));
  return { errors: [...errors], range };
}

/** Corre dentro de la página: pelea un combate entero y cuenta cómo fue. */
async function duel({ id, level, miri, limit, abilities, xp }) {
  const { game, state, rush, RIVALS, input } = window.ferralia;
  const { room, spawn } = RIVALS.find((rival) => rival.id === id);
  rush.start(false);
  rush.data.abilities.push(...abilities);
  if (xp) for (const weapon of Object.keys(rush.data.xp)) rush.data.xp[weapon] = xp;
  const offer = { rival: id, level, reward: { kind: 'heart' } };
  rush.data.offers = [offer];
  rush.engage(offer, miri);
  for (const key of ['title', 'credits', 'game', 'ui', 'rush']) game.scene.stop(key);
  game.scene.start('ui');
  game.scene.start('game', { room, spawn: spawn ?? 'left', by: 'fade' });
  const held = new Map();
  const press = (action, on) => {
    if (held.get(action) === on) return;
    held.set(action, on);
    input.touch(action, on);
  };
  const report = { id, level, seconds: 0, hits: 0, damage: 0, longest: 0 };
  let [frame, hp, quiet, clock, side] = [0, state.data.hp, 0, window.__clock ?? game.loop.time, 1];
  // Las animaciones de Phaser miran la hora de la máquina: aquí el tiempo es el del combate.
  Date.now = () => Math.round(1.8e12 + clock);
  const life = new Map();
  // Las antenas del Trueno: cuál toca, y cuáles ya abrieron su traba.
  const spent = new Set();
  let rod = 0;
  let started;
  while (frame < limit * 60) {
    frame++;
    clock += 1000 / 60;
    game.headlessStep(clock, 1000 / 60);
    // Sin dibujar, la cámara no anota qué parte de la sala se ve, y las balas dependen de eso.
    game.scene.getScene('game').cameras?.main?.preRender();
    // Las escenas avanzan con promesas, y los fondos se leen de verdad.
    await null;
    if (frame % 120 === 0) await new Promise((resolve) => { const { port1, port2 } = new MessageChannel(); port1.onmessage = resolve; port2.postMessage(0); });
    if (!rush.on) break;
    const scene = game.scene.getScene('game');
    const { player, combat } = scene;
    if (!player?.body || !combat) continue;
    if (state.data.hp < hp) report.hits += hp - state.data.hp;
    state.data.hp = hp = state.data.maxHp;
    if (rush.opened && !started) started = frame;
    if (!rush.opened) continue;
    // Cuánto pasa sin que el rival pierda vida.
    let hurt = false;
    for (const enemy of combat.enemies) if (enemy.scripted) {
      const before = life.get(enemy);
      if (before !== undefined && enemy.hp < before) (hurt = true, report.damage += before - enemy.hp);
      life.set(enemy, enemy.hp);
    }
    quiet = hurt || player.frozen ? 0 : quiet + 1;
    report.longest = Math.max(report.longest, Math.round(quiet / 60));
    if (player.frozen) { for (const action of held.keys()) press(action, false); continue; }
    const boxes = combat.enemies.filter((enemy) => enemy.active && enemy.hp > 0 && enemy.speaks !== false && !enemy.broken).map((enemy) => ({ enemy, box: enemy.hitbox() })).filter(({ box }) => box.y < 4000 && box.w > 2);
    const far = ({ box }) => Math.hypot(box.x + box.w / 2 - player.x, box.y + box.h / 2 - player.y + 20);
    // De las torretas, la única que se alcanza desde el suelo.
    if (id === 'hulk') boxes.splice(0, boxes.length, ...boxes.filter(({ box }) => box.y > 180));
    boxes.sort((a, b) => Number(b.enemy.scripted) - Number(a.enemy.scripted) || far(a) - far(b));
    // Si nada le entra al rival, prueba con lo que haya en la sala: vainas, caños, tableros.
    const loose = quiet > 180 && quiet % 480 > 120 ? combat.hittables.map(({ rect }) => ({ box: rect })).filter(({ box }) => box.y < 4000) : [];
    // Corwen, al final, no se golpea: hay que abrir las ruedas que siguen cerradas.
    const wheels = (boxes[0]?.enemy.wheels ?? []).filter(({ open }) => !open).map(({ x, y }) => ({ box: { x: x - 22, y: y - 22, w: 44, h: 46 } }));
    const goal = wheels.sort((a, b) => far(a) - far(b))[0] ?? loose.sort((a, b) => far(a) - far(b))[0] ?? boxes[0] ?? (combat.hittables[0] && { box: combat.hittables[0].rect });
    const walkTo = (x) => ['left', 'right', 'up', 'down', 'jump', 'attack', 'shoot'].forEach((action) => press(action, action === (x < player.x - 6 ? 'left' : x > player.x + 6 ? 'right' : '')));
    if (!goal) { press('left', false); press('right', false); continue; }
    const main = goal.enemy ?? boxes[0]?.enemy;
    // El piso de la excavadora cedió: hay que bajar por el hueco.
    if (id === 'varga' && main?.scripted && !main.visible) { walkTo(12 * 16); continue; }
    // El Trueno no se golpea: se levanta una antena y se espera el rayo. Tomás tampoco: quiere las chapas que se caen.
    if (id === 'thunder') {
      if (hurt) spent.add(rod);
      if (spent.has(rod)) rod = (rod + 1) % 4;
      const lure = scene.storm.lures[rod];
      const spot = lure.x + (lure.x < 320 ? 1 : -1) * (lure.raised ? 60 : 20);
      walkTo(spot);
      if (!lure.raised && Math.abs(spot - player.x) < 8) { press(lure.x > player.x ? 'right' : 'left', player.facing * (lure.x - player.x) < 0); press('attack', frame % 40 < 5); }
      continue;
    }
    if (id === 'tomas' && main?.scripted) { walkTo(main.carrying || !main.tag ? main.x : main.tag.x); press('jump', frame % 60 < 10); continue; }
    // Dos llaves: hay que pararse en una punta y después en la otra.
    if (id === 'argument' && main?.phase === 2) { walkTo(main.keys[main.used === 0 ? 1 : 0]); continue; }
    const { box } = goal;
    const [left, right] = [box.x - player.x, box.x + box.w - player.x];
    // Se acerca hasta tenerlo a tiro de llave, y cada tanto cambia de lado.
    if (frame % 600 === 0) side = -side;
    const above = player.y - 40 - (box.y + box.h);
    const close = above > 40 ? -4 : 26;
    const near = left > close ? 1 : right < -close ? -1 : 0;
    const face = Math.sign(left + right) || side;
    press('right', near > 0 || (!near && face > 0 && player.facing < 0));
    press('left', near < 0 || (!near && face < 0 && player.facing > 0));
    const wet = scene.water?.at?.(player.x, player.y - 20);
    press('up', above > 6);
    press('down', Boolean(wet) && box.y > player.y);
    const wantsJump = (above > -10 && Math.abs(left + right) < 220) || (near !== 0 && player.body.blocked[near > 0 ? 'right' : 'left']);
    press('jump', Boolean(wantsJump) && frame % 50 < 22);
    // Si está lejos o alto, dispara; si no, golpea.
    // A ratos cambia de arma: hay a quien no le entra dos veces la misma.
    const swap = quiet % 600 > 150 && quiet % 600 < 420;
    const shoot = swap || Math.abs(near ? Math.min(Math.abs(left), Math.abs(right)) : 0) > 40 || above > 40;
    press('attack', !shoot && frame % 14 < 5);
    press('shoot', shoot && frame % 16 < 6);
  }
  for (const action of held.keys()) press(action, false);
  window.__clock = clock;
  report.seconds = Math.round((frame - (started ?? 0)) / 60);
  report.won = !rush.on;
  if (rush.on) {
    const scene = game.scene.getScene('game');
    report.left = scene.combat?.enemies.filter((enemy) => enemy.scripted).map(({ hp, maxHp, x, y }) => [Math.round(hp), Math.round(maxHp), Math.round(x), Math.round(y)]);
    report.rook = [Math.round(scene.player?.x), Math.round(scene.player?.y), scene.player?.frozen, rush.opened];
  }
  game.scene.stop('rush');
  rush.leave();
  game.scene.start('title');
  game.headlessStep(clock += 16, 16);
  return report;
}

const first = await openGame();
const all = await first.page.evaluate(() => window.ferralia.RIVALS.map(({ id, final }) => ({ id, final })));
const { errors: broken, range } = await first.page.evaluate(simulate, 300);
console.log(broken.length ? `Partidas con errores: ${broken.join('; ')}` : `300 partidas simuladas: ${range.fights} combates, ${range.cards} cartas de Miri, ${range.hp} de vida y ${range.abilities} habilidades al final`);
const jobs = all.filter(({ id }) => !only || only.includes(id)).flatMap(({ id, final }) => (args[1] ? [Number(args[1])] : final ? [1, 3] : [1]).map((level) => ({ id, level })));
const failed = broken.length ? ['las reglas de la partida'] : [];
const pages = [first, ...(await Promise.all(Array.from({ length: Math.min(PAGES, jobs.length) - 1 }, openGame)))];
await Promise.all(pages.map(async (g) => {
  await g.page.evaluate(() => { const { game } = window.ferralia; game.loop.stop(); });
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const errors = g.errors.length;
    let line;
    try {
      const { won, ...rest } = await g.page.evaluate(duel, { ...job, miri: MIRI, limit: LIMIT_S, abilities: (process.env.WITH ?? '').split(',').filter(Boolean), xp: Number(process.env.XP ?? 0) });
      line = `${won ? 'bien ' : 'FALLA'} ${job.id} nivel ${job.level}: ${rest.seconds} s, ${rest.hits} golpes recibidos, ${rest.longest} s sin daño${won ? '' : ` ${JSON.stringify(rest)}`}`;
      if (!won) failed.push(job.id);
    } catch (error) {
      line = `FALLA ${job.id} nivel ${job.level}: ${String(error).slice(0, 300)}`;
      failed.push(job.id);
    }
    if (g.errors.length > errors) (failed.push(job.id), (line += `\n   ${g.errors.slice(errors, errors + 3).join('\n   ')}`));
    console.log(line);
  }
}));
await Promise.all(pages.map(({ browser }) => browser.close()));
console.log(failed.length ? `Fallaron: ${[...new Set(failed)].join(', ')}` : 'Todos los rivales se pueden vencer.');
process.exit(failed.length ? 1 : 0);
