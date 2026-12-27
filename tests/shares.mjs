/**
 * El Reparto sin trampas: recorre todas las maneras de repartir las cargas de cada sala y comprueba que ninguna deja a nadie encerrado.
 * Es una cuenta sobre los planos, no una partida: caminar, saltar, caer, nadar y subir con los ventiladores.
 * Uso: node tests/shares.mjs [sala]
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const rooms = await g.page.evaluate(() => [...window.ferralia.rooms.values()].filter(({ sockets, boss }) => sockets?.length && !boss).map((room) => JSON.parse(JSON.stringify(room))));
await g.browser.close();
const only = process.argv[2];
/** Filas que sube de un salto y columnas que cruza en el aire. Se queda corto a propósito. */
const REACH = { rook: { up: 6, over: 9 }, pack: { up: 15, over: 20 }, miri: { up: 3, over: 4 } };
const TALL = 3;
const failures = [];

/** Lo que se pisa y lo que tapa, con esta repartición. */
function plan(room, on, open, clear) {
  const { width: w, height: h } = room;
  const solid = new Uint8Array(w * h);
  const shelf = new Uint8Array(w * h);
  const wet = new Uint8Array(w * h);
  const lift = new Int16Array(w * h);
  const fill = (grid, [x, y, cw, ch], value) => {
    for (let i = Math.max(0, x); i < Math.min(w, x + cw); i++) for (let j = Math.max(0, y); j < Math.min(h, y + ch); j++) grid[j * w + i] = value;
  };
  room.solids.forEach((rect) => fill(solid, rect, 1));
  (room.carve ?? []).forEach((rect) => fill(solid, rect, 0));
  [...(room.platforms ?? []), ...(room.steps ?? [])].forEach(([x, y, cw]) => fill(shelf, [x, y, cw, 1], 1));
  (room.water ?? []).forEach(({ x, w: cw, level }) => fill(wet, [x, Math.ceil(level), cw, 6], 1));
  room.sockets.forEach((socket, i) => {
    if (!on[i] && !clear) (socket.gates ?? []).forEach(([x, y]) => fill(solid, [x, y - 4, 1, 4], 1));
    if (!on[i]) return;
    (socket.steps ?? []).forEach(([x, y, cw]) => fill(shelf, [x, y, cw, 1], 1));
    if (socket.jet && !clear) fill(solid, [Math.floor(socket.jet[0] - 0.7), socket.jet[1], 2, socket.jet[2] - socket.jet[1]], 1);
    if (socket.lift) fill(lift, [Math.floor(socket.lift[0] - 1), socket.lift[2], 3, socket.lift[1] - socket.lift[2]], 1);
  });
  (room.locks ?? []).forEach(({ column, floor }, i) => !open[i] && fill(solid, [column, floor - 4, 1, 4], 1));
  return { w, h, solid, shelf, wet, lift };
}

/** Dónde puede quedar parado desde cada lugar, y qué salidas y objetos toca de paso. */
function mover(room, on, open, { up, over }, clear) {
  const { w, h, solid, shelf, wet, lift } = plan(room, on, open, clear);
  const at = (x, y) => (x < 0 || x >= w || y < 0 ? 1 : y >= h ? 0 : solid[y * w + x]);
  const free = (x, y) => {
    for (let k = 1; k <= TALL; k++) if (at(x, y - k)) return false;
    return true;
  };
  const firm = (x, y) => y < h && (at(x, y) || shelf[y * w + x]) && !(room.spikes ?? []).some(([sx, sy, sw]) => x >= sx && x < sx + sw && (y === sy || y === sy + 1));
  const memo = new Map();
  /** Todo lo que alcanza desde un lugar, sin tocar ninguna toma. */
  return (from) => {
    const known = memo.get(from);
    if (known) return known;
    const feet = new Set();
    const best = new Map();
    const queue = [[from % w, Math.floor(from / w), up, over]];
    while (queue.length) {
      let [x, y, rise, drift] = queue.pop();
      if (x < 0 || x >= w || y < TALL || y >= h || !free(x, y)) continue;
      const stand = firm(x, y);
      if (stand || (y > 0 && wet[(y - 1) * w + x]) || lift[(y - 1) * w + x]) [rise, drift] = [up, over];
      const key = (y * w + x) * 1;
      const past = best.get(key) ?? [];
      if (past.some(([r, d]) => r >= rise && d >= drift)) continue;
      best.set(key, [...past.filter(([r, d]) => !(rise >= r && drift >= d)), [rise, drift]]);
      if (stand) feet.add(key);
      const blown = lift[(y - 1) * w + x];
      if (rise > 0 || blown) queue.push([x, y - 1, blown ? rise : rise - 1, drift]);
      if (!at(x, y)) queue.push([x, y + 1, 0, drift]);
      for (const side of [-1, 1]) if (stand || drift > 0) queue.push([x + side, y, rise, stand && firm(x + side, y) ? over : drift - 1]);
    }
    // De cada repisa alcanza con una punta: a lo largo se camina.
    const ends = [...feet].filter((cell) => !feet.has(cell - 1) || cell % w === 0);
    const all = { feet, ends, touch: new Set(best.keys()) };
    // Lo que se alcanza desde aquí se alcanza igual desde cualquier lugar del que se pueda volver; se guarda por punto de partida.
    memo.set(from, all);
    return all;
  };
}

for (const room of rooms) {
  if (only && room.id !== only) continue;
  const guest = room.id.startsWith('mr_');
  const reach = guest ? REACH.miri : /^(sn_ice|sn_board|nu_)/.test(room.id) ? REACH.pack : REACH.rook;
  const { width: w, sockets, locks = [], exits, spawns } = room;
  const near = (cells, x, y, by = 1) => [...cells].some((cell) => Math.abs((cell % w) + 0.5 - x) <= by + 0.5 && Math.floor(cell / w) === y);
  const targets = [
    ...exits.map(({ rect: [x, y, cw, ch], to }) => ({ name: `salida a ${to}`, test: (cell) => (cell % w) >= x - 1 && (cell % w) <= x + cw && Math.floor(cell / w) > y && Math.floor(cell / w) <= y + ch })),
    ...(room.pickups ?? []).map(({ id, x, y }) => ({ name: id, test: (cell) => Math.abs((cell % w) - x) <= 1 && Math.abs(Math.floor(cell / w) - y) <= 1 })),
  ];
  for (const [spawn, [sx, sy]] of Object.entries(spawns)) {
    const movers = new Map();
    const moverFor = (on, open) => {
      const key = on.map(Number).join('') + '/' + open.map(Number).join('');
      if (!movers.has(key)) movers.set(key, mover(room, on, open, reach, spawn === 'right'));
      return movers.get(key);
    };
    // Al volver por la derecha, la puerta con llave ya quedó abierta.
    const back = sx > w * 0.6;
    const begin = { cell: Math.floor(sy) * w + Math.floor(sx), on: sockets.map(({ on }) => on === true), held: room.handed === true, open: locks.map(() => back) };
    // Los lugares se agrupan por lo que se alcanza desde ellos: solo importan las tomas y las metas.
    const nodes = new Map();
    const name = ({ cell, on, held, open }) => `${cell}|${on.map(Number).join('')}|${Number(held)}|${open.map(Number).join('')}`;
    const queue = [begin];
    nodes.set(name(begin), { state: begin, next: new Set(), goals: new Set() });
    while (queue.length) {
      const here = queue.shift();
      const node = nodes.get(name(here));
      const all = moverFor(here.on, here.open)(here.cell);
      const { ends, touch } = all;
      targets.forEach(({ test }, i) => [...touch].some(test) && node.goals.add(i));
      const go = (state) => {
        const key = name(state);
        node.next.add(key);
        if (nodes.has(key)) return;
        nodes.set(key, { state, next: new Set(), goals: new Set() });
        queue.push(state);
      };
      // Los rincones sin toma cuentan: hay que poder volver de cada uno.
      if (!here.rest) for (const cell of ends) go({ ...here, cell, rest: true });
      sockets.forEach((socket, i) => {
        if (here.on[i] === here.held || !near(all.feet, socket.x, socket.y)) return;
        const on = here.on.map((was, k) => (k === i ? !was : was));
        const open = here.open.map((was, k) => was || locks[k].needs.every((n) => on[n]));
        const cell = socket.y * w + Math.floor(socket.x);
        go({ cell, on, held: !here.held, open });
        // Las puertas lentas: alcanza a pasar con la carga en la mano.
        if (here.on[i] && socket.lingerMs) for (const spot of moverFor(here.on, here.open)(cell).feet) if (Math.abs((spot % w) - socket.x) < 8 && !socket.gates.some(([x]) => x === spot % w)) go({ cell: spot, on, held: true, open });
      });
    }
    // Hacia atrás: desde qué estados se llega a cada meta.
    const before = new Map([...nodes.keys()].map((key) => [key, []]));
    nodes.forEach(({ next }, key) => next.forEach((to) => before.get(to).push(key)));
    const lost = [];
    const never = [];
    targets.forEach((target, i) => {
      const good = new Set([...nodes].filter(([, { goals }]) => goals.has(i)).map(([key]) => key));
      const walk = [...good];
      while (walk.length) for (const key of before.get(walk.pop())) if (!good.has(key)) good.add(key), walk.push(key);
      if (!good.has(name(begin))) return void never.push(target.name);
      const bad = [...nodes].find(([key]) => !good.has(key));
      if (bad) lost.push(`${target.name} desde ${bad[1].state.cell % w},${Math.floor(bad[1].state.cell / w)} con ${bad[0]}`);
    });
    const ok = !lost.length;
    console.log(`${ok ? 'bien ' : 'FALLA'} · ${room.id} (${spawn}): ${nodes.size} situaciones${never.length ? ` · fuera de la cuenta: ${never.join(', ')}` : ''}${ok ? '' : `\n        ${lost.join('\n        ')}`}`);
    if (!ok) failures.push(`${room.id} (${spawn})`);
  }
  // Lo que se ve tiene que ser lo que hace.
  for (const { x, look = 'lamp', lift, jet, gates, steps } of sockets) {
    const wrong = (!room.autosave && ((look === 'fan' && !lift) || (look === 'fountain' && !jet))) || (lift && look !== 'fan') || (jet && look !== 'fountain') || (gates && look !== 'door') || (steps && look !== 'lamp');
    if (wrong) failures.push(`${room.id}: la toma ${x} parece otra cosa`), console.log(`FALLA · ${room.id}: la toma ${x} parece otra cosa (${look})`);
  }
}
console.log(failures.length ? `Fallas: ${failures.join(' · ')}` : 'Ningún reparto encierra a nadie');
process.exit(failures.length ? 1 : 0);
