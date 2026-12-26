/**
 * Con todas las farolas del capítulo 11 encendidas, se tiene que poder pasar igual: lo que Rook enciende no se apaga, y una luz no puede dejar a nadie encerrado.
 * En el agua se va a cualquier lado; en el aire se camina, se cae y se sube hasta dos saltos. Uso: node tests/airpockets.mjs
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const faults = await g.page.evaluate(() => {
  /** Lo que se sube con dos saltos, en medias baldosas. */
  const JUMP = 10;
  /** Quien sale del agua hacia arriba trae impulso. */
  const LEAP = 7;
  const inside = (list, x, y) => (list ?? []).some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
  const out = [];
  for (const def of window.ferralia.rooms.values()) {
    if (def.sea !== 0) continue;
    const [w, h] = [def.width * 2, def.height * 2];
    const solid = (x, y) => x < 0 || x >= w || y >= h || (y >= 0 && inside(def.solids, x / 2 + 0.25, y / 2 + 0.25) && !inside(def.carve, x / 2 + 0.25, y / 2 + 0.25));
    const ledge = (x, y) => (def.platforms ?? []).some(([a, b, long]) => x / 2 >= a && x / 2 < a + long && y === b * 2);
    // Las que se quedan encendidas para siempre: las fijas y las que quedan registradas.
    const lit = (def.globes ?? []).filter(({ hidden, id, mode }) => !hidden && (id || mode === 'fixed'));
    const dry = (x, y) => lit.some((globe) => Math.hypot(x / 2 + 0.25 - globe.x, y / 2 + 0.25 - globe.y) < globe.r);
    const fits = (x, y) => y >= 0 && [0, 1].every((dx) => [0, 1, 2, 3].every((dy) => !solid(x + dx, y - dy) || y - dy < 0));
    const best = new Map();
    const queue = [];
    const visit = (x, y, budget) => {
      if (!fits(x, y)) return;
      const wet = !dry(x, y - 2);
      const floor = solid(x, y + 1) || solid(x + 1, y + 1) || ledge(x, y + 1);
      const now = wet ? LEAP : floor ? JUMP : budget;
      const key = y * w + x;
      if (now < 0 || (best.get(key) ?? -1) >= now) return;
      best.set(key, now);
      queue.push([x, y, now, wet]);
    };
    for (const [x, y] of Object.values(def.spawns)) visit(Math.floor(x * 2), Math.floor(y * 2) - 1, JUMP);
    while (queue.length) {
      const [x, y, budget] = queue.pop();
      for (const d of [-1, 1]) visit(x + d, y, budget);
      visit(x, y + 1, budget);
      visit(x, y - 1, budget - 1);
    }
    const reached = (x, y, by = 3) => {
      for (let dx = -by; dx <= by; dx++) for (let dy = -by - 1; dy <= by; dy++) if (best.has((Math.floor(y * 2) - 1 + dy) * w + Math.floor(x * 2) + dx)) return true;
      return false;
    };
    // De un lado a otro: cada entrada tiene que poder llegar a cada salida, no solo la suma de todas.
    for (const { rect: [x, y, long, tall], to } of def.exits) if (!reached(x + long / 2, y + tall, 4)) out.push(`${def.id}: no se llega a la salida a ${to}`);
    for (const { id, x, y } of def.pickups ?? []) if (!reached(x, y)) out.push(`${def.id}: no se llega a ${id}`);
    const doors = Object.entries(def.spawns);
    for (const [name, [sx, sy]] of doors) {
      best.clear();
      visit(Math.floor(sx * 2), Math.floor(sy * 2) - 1, JUMP);
      while (queue.length) {
        const [x, y, budget] = queue.pop();
        for (const d of [-1, 1]) visit(x + d, y, budget);
        visit(x, y + 1, budget);
        visit(x, y - 1, budget - 1);
      }
      for (const { rect: [x, y, long, tall], to } of def.exits) if (!reached(x + long / 2, y + tall, 4)) out.push(`${def.id}: desde «${name}» no se llega a ${to}`);
      for (const globe of def.globes ?? []) if (!globe.hidden && globe.id && !reached(globe.x, globe.y + 1, 5)) out.push(`${def.id}: desde «${name}» no se llega a la farola ${globe.id}`);
    }
  }
  return out;
});
await g.browser.close();
faults.forEach((fault) => console.log(fault));
console.log(faults.length ? `${faults.length} pasos cerrados por la luz` : 'Con todo encendido se pasa igual');
process.exit(faults.length ? 1 : 0);
