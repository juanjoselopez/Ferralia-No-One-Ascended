/** Nada flota: cada plataforma, cada bloque suelto y cada objeto tiene algo que lo sostiene a la vista. */
import { openGame } from './browser.mjs';

/** Lo que va clavado a una pared del fondo, cuelga, nada o cruza el aire por su cuenta. Todo lo demás necesita piso. */
const HELD = [
  // Colgado: rigging.ts le dibuja la cuerda, el poste o el caño.
  'canopy', 'oillamp', 'lantern10', 'lantern/on', 'chandelier', 'hammock', 'washline', 'clothesline', 'namestrings', 'curtain', 'vests', 'dropsign', 'tubes', 'cocoon', 'pipe', 'grainspout', 'trunk',
  // En la pared o parte de ella.
  'glasswall', 'stillcolumn', 'drain', 'bigwheel', 'sluicewheel', 'chalkmark', 'wallmirror', 'valve', 'web', 'board', 'jars', 'wardsign', 'mural', 'chalkboard', 'chart', 'lineboard', 'districts', 'fan', 'extractor', 'chalk', 'hatch', 'map', 'tally', 'marks',
  'clock', 'namewall', 'officewindow', 'hand', 'turnboard', 'brotherphoto', 'seachart', 'hullstrut', 'ladder', 'crane', 'pole', 'soothill',
  'hooks', 'filesign', 'drawings', 'blackboard', 'exitsign', 'truemural', 'salesign', 'greenlamp', 'bigclock', 'manager', 'warmap', 'pinmap', 'wingdraw', 'potrack', 'servebell',
  // En el agua, en el barro o sobre un tronco.
  'footbridge', 'netrack', 'post', 'stump', 'boat', 'toyship', 'idle',
];

const g = await openGame();
const { rooms, bare, adrift } = await g.page.evaluate((held) => {
  const { rooms, supportGrid } = window.ferralia;
  const bare = [];
  const adrift = [];
  let count = 0;
  for (const [id, def] of rooms) {
    if (def.cutscene) continue;
    count++;
    const { width: W, height: H, platforms = [], brittle = [] } = def;
    const inside = (rects, c, r) => (rects ?? []).some(([x, y, w, h]) => c >= x && c < x + w && r >= y && r < y + h);
    const solid = (c, r) => c < 0 || c >= W || r >= H || r < 0 || (inside(def.solids, c, r) && !inside(def.carve, c, r));
    const grid = supportGrid(def, (c, r) => c >= 0 && c < W && r >= 0 && r < H && solid(c, r));
    const strips = [...platforms, ...brittle];
    const ledge = (c, r) => strips.some(([x, y, w]) => r === y && c >= x && c < x + w);
    /** Desde esa casilla, siguiendo los apoyos hacia arriba o hacia abajo, se llega a algo firme o al borde de la sala. */
    const reaches = (c, r, way) => {
      for (let row = r; ; row += way) {
        if (row < 0 || row >= H || solid(c, row) || (row !== r && ledge(c, row))) return true;
        if ((grid[row]?.[c] ?? -1) < 0) return false;
      }
    };
    for (const [x, y, w] of strips) {
      if (solid(x - 1, y) || solid(x + w, y) || ledge(x - 1, y) || ledge(x + w, y)) continue;
      const columns = Array.from({ length: w + 1 }, (_, i) => x + i);
      if (!columns.some((c) => (grid[y]?.[c] ?? -1) >= 0 && reaches(c, y, 1)) && !columns.some((c) => (grid[y - 1]?.[c] ?? -1) >= 0 && reaches(c, y - 1, -1))) bare.push(`${id}: plataforma en ${x},${y}`);
    }
    const spots = [...strips, ...(def.echoes ?? []), ...(def.glints ?? [])];
    for (const { frame, x, y } of def.props ?? []) {
      if (held.some((name) => frame.split('/').slice(1).join('/').startsWith(name))) continue;
      const [c, r] = [Math.floor(x), Math.round(y)];
      if (![-1, 0, 1].some((d) => solid(c + d, r)) && !spots.some(([sx, sy, w]) => sy === r && c >= sx - 1 && c <= sx + w)) adrift.push(`${id}: ${frame} en ${x},${y}`);
    }
  }
  return { rooms: count, bare, adrift };
}, HELD);
await g.browser.close();

for (const line of [...bare, ...adrift]) console.error(`En el aire · ${line}`);
console.log(`${rooms} salas: ${bare.length} plataformas y ${adrift.length} objetos sin apoyo`);
process.exit(bare.length || adrift.length ? 1 : 0);
