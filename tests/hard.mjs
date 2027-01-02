/**
 * Modo difícil: la pregunta al empezar, la barrera, el ritmo y los ataques finales.
 * De cada ataque final se anota qué zona hiere en cada cuadro, y se busca un camino para Rook, sin habilidades
 * (solo caminar y saltar), que lo esquive entero. Los que persiguen se prueban corriendo.
 * Uso: node tests/hard.mjs [rival,rival…]
 */
import { openGame } from './browser.mjs';

const only = process.argv.slice(2).find((arg) => !arg.startsWith('--'))?.split(',');
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}`);
  if (!ok) failures.push(name);
};

/** Rook persigue huecos o huye: estos ataques van a donde él esté. */
const CHASERS = ['king', 'harrow'];

/** Corre en la página. Lleva un jefe hasta su ataque final y anota las zonas que hieren. */
async function record({ id, chase }) {
  const { game, state, rush, RIVALS, input } = window.ferralia;
  const rivalId = id === 'king' ? 'rattigan' : id;
  const { room, spawn } = RIVALS.find((rival) => rival.id === rivalId);
  rush.start(false);
  const offer = { rival: rivalId, level: 3, reward: { kind: 'heart' } };
  rush.data.offers = [offer];
  rush.engage(offer, false);
  for (const key of ['title', 'credits', 'game', 'ui', 'rush']) game.scene.stop(key);
  game.scene.start('ui');
  game.scene.start('game', { room, spawn: spawn ?? 'left', by: 'fade' });
  let clock = window.__clock ?? game.loop.time;
  Date.now = () => Math.round(1.8e12 + clock);
  const scene = () => game.scene.getScene('game');
  const step = async (n = 1) => {
    for (let i = 0; i < n; i++) {
      clock += 1000 / 60;
      game.headlessStep(clock, 1000 / 60);
      scene().cameras?.main?.preRender();
      await null;
      if (i % 30 === 0) await new Promise((resolve) => { const { port1, port2 } = new MessageChannel(); port1.onmessage = resolve; port2.postMessage(0); });
    }
  };
  const boss = () => scene().combat?.enemies.find((enemy) => enemy.scripted && enemy.ultimate);
  let guard = 0;
  while ((!rush.opened || !boss() || scene().player.frozen) && guard++ < 1200) await step();
  if (id === 'king') {
    for (let i = 0; i < 6000 && boss()?.title !== 'boss.rattigan2'; i++) {
      if (i % 20 === 0 && boss() && !scene().player.frozen) boss().takeHit({ damage: 6, x: 0, y: 0, kind: 'melee', heavy: true });
      state.data.hp = state.data.maxHp;
      await step();
    }
    while (scene().player.frozen) await step();
  }
  const foe = boss();
  foe.ultimate.wait = 0;
  const { player, combat } = scene();
  for (let i = 0; i < 1500 && !foe.ultimate.busy; i++) {
    state.data.hp = state.data.maxHp;
    await step();
  }
  if (!foe.ultimate.busy) return { id, missing: true };
  // Una distancia de pelea cualquiera, con tiempo de sobra antes de que lo suelte.
  if (!chase) player.body.reset(foe.x + (foe.x > 320 ? -170 : 170), player.safe?.y ?? player.y);
  window.__clock = clock;
  const { hazards } = combat;
  const frames = [];
  let now = [];
  const { strike } = hazards;
  hazards.strike = (rect, ...rest) => {
    now.push([rect.x, rect.y, rect.w, rect.h]);
    return chase ? strike.call(hazards, rect, ...rest) : false;
  };
  let hits = 0;
  if (!chase) player.hurt = () => false;
  const start = { x: player.x, y: player.y };
  let way = player.x < 320 ? 1 : -1;
  const press = (action, on) => input.touch(action, on);
  for (let i = 0; i < 1200 && foe.ultimate.busy; i++) {
    now = [];
    const hp = state.data.hp;
    if (chase) {
      // Va y viene, saltando a quien se le cruce.
      if (player.x > 560) way = -1;
      if (player.x < 80) way = 1;
      press('right', way > 0);
      press('left', way < 0);
      const gap = (foe.x - player.x) * way;
      press('jump', gap > 0 && gap < 90);
    }
    await step();
    if (state.data.hp < hp) hits += hp - state.data.hp;
    state.data.hp = state.data.maxHp;
    const { x, y, w, h } = foe.hitbox();
    // Quien está cansado no empuja: solo cuenta mientras ataca.
    if (foe.touchDamage && foe.ultimate.part !== 'rest') now.push([x, y, w, h]);
    frames.push(now);
  }
  for (const action of ['left', 'right', 'jump']) press(action, false);
  hazards.strike = strike;
  delete player.hurt;
  const after = foe.ultimate.busy;
  await step(30);
  window.__clock = clock;
  const width = scene().room.widthPx;
  game.scene.stop('rush');
  rush.leave();
  game.scene.start('title');
  await step(2);
  return { id, start, frames, hits, after, width, floor: Math.round(player.safe?.y ?? 304), feet: [start.y, foe.y] };
}

/** ¿Hay un camino? Rook camina a 150 px/s y salta 68 px, o la mitad si suelta el botón. */
function escape({ start, frames, width, floor }) {
  const STEP = 2.5; // Lo que camina en un cuadro.
  const count = Math.floor((width - 48) / STEP);
  const [up, gravity] = [377.8, 1049];
  const arc = (cut) => {
    const heights = [];
    let [y, v] = [0, up];
    for (let i = 0; i < 80; i++) {
      if (cut && i === 6) v *= 0.42;
      v -= (v < 0 ? gravity * 1.28 : gravity) / 60;
      y += Math.max(-380, v) / 60;
      if (y <= 0) break;
      heights.push(y);
    }
    return heights;
  };
  // Estado 0: en el suelo. Después, cada cuadro de un salto entero o de uno corto.
  const [full, short] = [arc(false), arc(true)];
  const lifts = [0, ...full, ...short];
  const next = lifts.map((_, s) => (s === 0 ? [0, 1, 1 + full.length] : s === full.length || s === lifts.length - 1 ? [0] : [s + 1]));
  let alive = new Uint8Array(count * lifts.length);
  alive[Math.round((start.x - 24) / STEP) * lifts.length] = 1;
  for (let f = 0; f < frames.length; f++) {
    const then = new Uint8Array(alive.length);
    let any = false;
    for (let i = 0; i < count; i++) for (let s = 0; s < lifts.length; s++) {
      if (!alive[i * lifts.length + s]) continue;
      for (const s2 of next[s]) for (const d of [-1, 0, 1]) {
        const j = i + d;
        if (j < 0 || j >= count || then[j * lifts.length + s2]) continue;
        const [x, y] = [24 + j * STEP - 7, floor - lifts[s2] - 34];
        if (frames[f].some(([rx, ry, rw, rh]) => x < rx + rw && x + 14 > rx && y < ry + rh && y + 34 > ry)) continue;
        then[j * lifts.length + s2] = 1;
        any = true;
      }
    }
    if (!any) return { ok: false, at: Math.round(f / 60 * 10) / 10 };
    alive = then;
  }
  return { ok: true };
}

const g = await openGame();

if (!only) {
  // La pregunta al empezar.
  const menu = () => g.page.evaluate(() => { const { menu: m } = window.ferralia.game.scene.getScene('title'); return m && { chosen: m.items[m.index].text(), items: m.items.map((item) => item.text()) }; });
  const begin = async (hard) => {
    await g.page.evaluate(() => { const { game } = window.ferralia; for (const key of ['game', 'ui', 'title']) game.scene.stop(key); game.scene.start('title'); });
    await g.wait(900);
    for (let i = 0; i < 6 && (await menu()).chosen !== 'Nueva partida'; i++) await g.tap('ArrowDown');
    await g.tap('Enter');
    const asked = await menu();
    await g.shot('hard-ask');
    if (hard) await g.tap('ArrowDown');
    // Dificultad, modo asistido y consejos: cada pregunta se acepta como viene.
    for (let i = 0; i < 3; i++) {
      await g.tap('Enter');
      await g.wait(200);
    }
    await g.page.waitForFunction(() => window.ferralia.game.scene.isActive('game'), null, { timeout: 20_000 });
    return asked;
  };
  const asked = await begin(false);
  check(`pregunta y parte en Normal (${asked.items})`, asked.items.join() === 'Normal,Difícil,Volver' && asked.chosen === 'Normal');
  check('Normal no activa nada', !(await g.page.evaluate(() => window.ferralia.state.data.hard)));
  await begin(true);
  check('Difícil se guarda y vuelve al continuar', await g.page.evaluate(() => { const { state } = window.ferralia; state.save(state.data.checkpoint); state.newGame(); const off = !state.data.hard; state.load(); return off && state.data.hard === true; }));

  // La misma sala, el mismo enemigo, en los dos modos.
  const trial = async (hard) => {
    await g.enter('market', 'left');
    await g.wait(900);
    return g.page.evaluate(async (hard) => {
      const { game, state } = window.ferralia;
      const scene = game.scene.getScene('game');
      state.data.hard = hard;
      const { combat } = scene;
      const foe = scene.spawn('rat', 12, 19);
      foe.hp = 50;
      // Cuánto corren su reloj y su cuerpo por cada segundo de juego.
      const ran = { clock: 0, body: 0, game: 0 };
      const { act } = foe;
      foe.act = (dt) => { ran.clock += dt; act.call(foe, dt); };
      const { tick } = combat;
      let last = foe.x;
      combat.tick = (dt) => {
        // Contra lo que diría su velocidad en ese cuadro.
        const due = Math.abs(foe.body.velocity.x) * dt / 1000;
        if (due && ran.game) ran.body += Math.abs(foe.x - last);
        if (due && ran.game) ran.due = (ran.due ?? 0) + due;
        last = foe.x;
        ran.game += dt;
        tick.call(combat, dt);
      };
      const hit = (extra = {}) => { const before = foe.hp; combat.inflict(foe, { damage: 2, x: 0, y: 0, kind: 'melee', weapon: 'wrench', ...extra }); return before - foe.hp; };
      const shot = { kind: 'shot', weapon: 'gauntlet' };
      const out = { near: hit() + hit(), first: hit(shot), second: hit(shot), charged: hit({ ...shot, charged: true }), close: hit() };
      const at = game.loop.time;
      await new Promise((resolve) => { const wait = () => (foe.barrier > 0 && game.loop.time - at < 2000 ? requestAnimationFrame(wait) : resolve()); wait(); });
      const ms = game.loop.time - at;
      const again = hit(shot);
      // Los golpes lo aturden un momento: se mide cuando ya volvió a caminar.
      for (let i = 0; i < 120; i++) {
        if (i === 30) Object.assign(ran, { clock: 0, body: 0, game: 0, due: 0 });
        await new Promise(requestAnimationFrame);
      }
      delete combat.tick;
      return { ...out, ms, again, clock: ran.clock / ran.game, body: ran.body / ran.due };
    }, hard);
  };
  const [easy, hard] = [await trial(false), await trial(true)];
  check(`en Normal entra todo seguido ${JSON.stringify(easy)}`, easy.near === 4 && easy.first === 2 && easy.second === 2);
  check(`en Difícil los golpes de cerca entran siempre ${JSON.stringify(hard)}`, hard.near === 4 && hard.close === 2);
  check('en Difícil el segundo disparo no entra, el cargado sí, y a los 0,3 s vuelve a entrar', hard.first === 2 && hard.second === 0 && hard.charged === 2 && hard.again === 2 && hard.ms > 200 && hard.ms < 900);
  const [clock, body] = [hard.clock / easy.clock, hard.body / easy.body];
  check(`en Difícil caminan un 12 % más rápido (${body.toFixed(2)}) y esperan menos entre ataques (${clock.toFixed(2)})`, Math.abs(body - 1.12) < 0.05 && Math.abs(clock - 1.4) < 0.05);
}

await g.page.evaluate(() => window.ferralia.game.loop.stop());
const ids = ['garm', 'brakk', 'drain', 'ines', 'rattigan', 'king', 'ossia', 'corwen', 'cardo', 'nodder', 'varga', 'basalto', 'lucanne', 'kade', 'harrow', 'auditor', 'argument', 'meridian'];
for (const id of ids.filter((one) => !only || only.includes(one))) {
  const chase = CHASERS.includes(id);
  const take = await g.page.evaluate(record, { id, chase });
  if (take.missing) { check(`${id}: suelta su ataque final`, false); continue; }
  const seconds = Math.round(take.frames.length / 6) / 10;
  if (chase) check(`${id}: corriendo se esquiva (${seconds} s, ${take.hits} golpes)`, take.hits <= 1 && !take.after);
  else {
    const { ok, at } = escape(take);
    // Quedarse quieto tiene que doler: si no, no es un ataque.
    const still = take.frames.some((rects) => rects.some(([x, y, w, h]) => take.start.x - 7 < x + w && take.start.x + 7 > x && y < take.floor && y + h > take.floor - 34));
    check(`${id}: se esquiva caminando y saltando (${seconds} s, piso ${take.floor}, pies ${take.feet.map(Math.round)}, x ${Math.round(take.start.x)})${ok ? '' : ` sin salida a los ${at} s`}${still ? '' : ', y quieto no pega'}`, ok && !take.after);
  }
}
/** Corre en la página. Hace que Cardo tire una tanda de sierras y anota las zonas que hieren hasta que se gastan. */
async function volley(which) {
  const { game, rush, RIVALS } = window.ferralia;
  const { room, spawn } = RIVALS.find((rival) => rival.id === 'cardo');
  rush.start(false);
  const offer = { rival: 'cardo', level: 3, reward: { kind: 'heart' } };
  rush.data.offers = [offer];
  rush.engage(offer, false);
  for (const key of ['title', 'credits', 'game', 'ui', 'rush']) game.scene.stop(key);
  game.scene.start('ui');
  game.scene.start('game', { room, spawn: spawn ?? 'left', by: 'fade' });
  let clock = window.__clock ?? game.loop.time;
  Date.now = () => Math.round(1.8e12 + clock);
  const scene = () => game.scene.getScene('game');
  const step = async () => {
    clock += 1000 / 60;
    game.headlessStep(clock, 1000 / 60);
    scene().cameras?.main?.preRender();
    await null;
  };
  const boss = () => scene().combat?.enemies.find((enemy) => enemy.scripted);
  for (let i = 0; i < 1200 && (!rush.opened || !boss() || scene().player.frozen); i++) await step();
  const foe = boss();
  const { player, combat } = scene();
  foe.ultimate.wait = Infinity;
  foe.ultimate.used = true;
  foe.stage = 2;
  foe.volleys = which;
  player.body.reset(foe.x + (foe.x > 320 ? -190 : 190), 304);
  player.hurt = () => false;
  const frames = [];
  let now = [];
  combat.hazards.strike = (rect) => (now.push([rect.x, rect.y, rect.w, rect.h]), false);
  const start = { x: player.x, y: player.y };
  foe.hurl([]);
  for (let i = 0; i < 480; i++) {
    now = [];
    // Solo importan las sierras: después de tirarlas se queda donde está.
    if (foe.saws.loose && i > 110) foe.perform(() => undefined, Infinity);
    await step();
    frames.push(now);
  }
  window.__clock = clock;
  const width = scene().room.widthPx;
  rush.leave();
  game.scene.start('title');
  await step();
  return { start, frames, width, floor: 304 };
}

if (!only || only.includes('cardo')) for (const which of [0, 1]) {
  const take = await g.page.evaluate(volley, which);
  const { ok, at } = escape(take);
  check(`cardo: la tanda de sierras ${which + 1} se esquiva caminando y saltando${ok ? '' : `, sin salida a los ${at} s`}`, ok && take.frames.some((rects) => rects.length >= 2));
}
check(`sin errores del navegador ${g.errors.slice(0, 3).join(' | ')}`, !g.errors.length);
await g.browser.close();
console.log(failures.length ? `Fallaron: ${failures.length}` : 'El modo difícil funciona.');
process.exit(failures.length ? 1 : 0);
