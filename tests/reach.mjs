/**
 * Ninguna salida puede estar tapada y todo objeto debe tener por dónde llegar.
 * Con todos los poderes: se camina y se salta por donde quepa Rook de pie, y los huecos de una baldosa solo se cruzan
 * rodando, así que hay que poder pararse justo a su altura. Uso: node tests/reach.mjs
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const faults = await g.page.evaluate(() => {
  const { rooms } = window.ferralia;
  const within = (list, x, y) => (list ?? []).some(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h);
  const strips = (list, x, y) => (list ?? []).some(([a, b, w]) => x >= a && x < a + w && y === b);
  const out = [];
  for (const def of rooms.values()) {
    const { width, height } = def;
    const solid = (x, y) => x < 0 || x >= width || y >= height || (y >= 0 && within(def.solids, x, y) && !within(def.carve, x, y));
    const ledges = [...(def.platforms ?? []), ...(def.brittle ?? []), ...(def.echoes ?? []), ...(def.glints ?? []), ...(def.floors ?? []).map(({ strip }) => strip), ...(def.lids ?? []).map(({ strip }) => strip)];
    const footing = (x, y) => solid(x, y + 1) || strips(ledges, x, y + 1);
    const tall = (x, y) => !solid(x, y) && !solid(x, y - 1) && !solid(x, y - 2);
    const low = (x, y) => !solid(x, y) && !tall(x, y) && footing(x, y);
    const seen = new Set();
    const queue = [];
    const visit = (x, y) => {
      const key = `${x},${y}`;
      if (seen.has(key) || y < -2) return;
      seen.add(key);
      queue.push([x, y]);
    };
    for (const [x, y] of Object.values(def.spawns)) visit(Math.floor(x), Math.floor(y) - 1);
    while (queue.length) {
      const [x, y] = queue.pop();
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const [nx, ny] = [x + dx, y + dy];
        if (tall(nx, ny) && (tall(x, y) || dy === 0)) visit(nx, ny);
        // A un hueco bajo se entra rodando desde el suelo, a su misma altura.
        else if (dy === 0 && low(nx, ny) && footing(x, y)) visit(nx, ny);
      }
    }
    const near = (x, y) => [-1, 0, 1].some((dx) => [-2, -1, 0].some((dy) => seen.has(`${Math.floor(x) + dx},${Math.ceil(y) - 1 + dy}`)));
    for (const { id, x, y } of [...(def.pickups ?? []), ...(def.leaks ?? []), ...(def.plates ?? []).map(({ id, x, floor }) => ({ id, x, y: floor }))]) if (!near(x, y)) out.push(`${def.id}: no se llega a ${id}`);
    for (const exit of def.exits) {
      const [x, y, w, h] = exit.rect.map(Math.floor);
      const cells = Array.from({ length: w * h }, (_, i) => [x + (i % w), y + Math.floor(i / w)]);
      if (cells.every(([cx, cy]) => solid(cx, cy))) out.push(`${def.id}: una pared tapa la salida a ${exit.to}`);
      else if (!cells.some(([cx, cy]) => seen.has(`${cx},${cy}`) || cy < 0)) out.push(`${def.id}: no se llega a la salida a ${exit.to}`);
      const target = rooms.get(exit.to);
      if (!target?.spawns[exit.spawn]) out.push(`${def.id}: ${exit.to} no tiene la llegada ${exit.spawn}`);
    }
  }
  return out;
});
await g.browser.close();
faults.forEach((fault) => console.log(`MAL  ${fault}`));
console.log(faults.length ? `${faults.length} fallas` : 'OK  toda salida está libre y todo objeto tiene camino');
process.exit(faults.length ? 1 : 0);
