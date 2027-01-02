/**
 * Todo suelo que sostiene a Rook sostiene también a Miri: losas que se rompen, tapas, puentes, hielo, peldaños, balsas y montacargas.
 * Recorre todas las salas, pone a los dos sobre una pieza de cada tipo y mira que ninguno caiga. También cruza de verdad la losa de la Plaza.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { openGame } from './browser.mjs';

const failures = [];
const check = (name, ok, extra = '') => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}${ok ? '' : ` · ${typeof extra === 'string' ? extra : JSON.stringify(extra)}`}`);
  if (!ok) failures.push(name);
};

// ------------------------------------------------ lo que dice el código

/** Lo que choca solo con Rook a propósito: se empuja, flota en el agua o es parte de una pelea donde Miri no está. */
const ALONE = ['story/grid.ts', 'systems/parcels.ts', 'systems/casks.ts', 'systems/buoy.ts', 'entities/bosses/dredge.ts', 'entities/bosses/caravan.ts', 'entities/enemies/yard.ts', 'entities/enemies/forge.ts', 'story/cranes.ts', 'systems/footing.ts', 'scenes/game.ts'];
const src = new URL('../src/', import.meta.url);
const loose = readdirSync(src, { recursive: true }).map((name) => name.replaceAll('\\', '/')).filter((name) => name.endsWith('.ts') && !ALONE.includes(name) && /collider\(\[?(this\.)?(game\.)?player/.test(readFileSync(new URL(name, src), 'utf8')));
check('ningún suelo choca solo con Rook (usar game.footing)', !loose.length, loose);

// ------------------------------------------------------- todas las salas

const PAGES = 4;
/** Lo que esperan quietos sobre la pieza, y cuánto puede haberse movido la altura de los pies. */
const [STAND_MS, NEAR_PX] = [420, 10];
const SEEN = ['prologue.done', 'alley.done', 'C1-plaza', 'P-03-speech', 'P-03-olmo'];

async function sweep(g, rooms) {
  const out = [];
  for (const room of rooms) {
    await g.enter(room, '', { flags: SEEN, abilities: ['dash', 'spark', 'lance'], hp: 12 });
    const kinds = await g.page.evaluate(() => {
      const scene = window.ferralia.game.scene.getScene('game');
      const name = (floor) => floor.frame.name.replace(/\/\d+$/, '');
      const wide = (floor) => floor.body.enable && floor.body.checkCollision.up && floor.body.width > 20;
      return [...new Set(scene.footing.floors.filter(wide).map(name))];
    });
    for (const kind of kinds) {
      await g.page.evaluate((kind) => {
        const scene = window.ferralia.game.scene.getScene('game');
        const floor = scene.footing.floors.find((one) => one.body?.enable && one.body.width > 20 && one.frame.name.replace(/\/\d+$/, '') === kind);
        if (!floor) return;
        const miri = scene.miri ?? scene.addMiri(1, 1);
        miri.leaping = false;
        scene.tweens.killTweensOf(miri);
        miri.body.setEnable(true);
        for (const actor of [scene.player, miri]) actor.body.reset(floor.body.center.x, floor.body.top - 1);
        window.zz = floor;
      }, kind);
      await g.wait(STAND_MS);
      const feet = await g.page.evaluate(() => {
        const { player, miri } = window.ferralia.game.scene.getScene('game');
        const { body } = window.zz ?? {};
        return body?.enable && miri && { top: body.top, rook: player.body.bottom, miri: miri.body.bottom, flying: miri.flying };
      });
      const held = feet && Math.abs(feet.rook - feet.top) < NEAR_PX;
      out.push({ room, kind, held, ok: !held || (Math.abs(feet.miri - feet.top) < NEAR_PX && !feet.flying), feet });
    }
  }
  return out;
}

const pages = await Promise.all(Array.from({ length: PAGES }, () => openGame()));
const rooms = await pages[0].page.evaluate(() => [...window.ferralia.rooms.values()].filter(({ cutscene }) => !cutscene).map(({ id }) => id));
const found = (await Promise.all(pages.map((g, i) => sweep(g, rooms.filter((_, n) => n % PAGES === i))))).flat();
const kinds = [...new Set(found.filter(({ held }) => held).map(({ kind }) => kind))].sort();
console.log(`${rooms.length} salas, ${found.length} suelos, tipos: ${kinds.join(', ')}`);
if (process.env.VERBOSE) console.log(found.filter(({ held }) => !held).map(({ room, kind, feet }) => `${room} ${kind} ${JSON.stringify(feet)}`).join('\n'));
check('se probaron todos los suelos comunes', ['prop/drillfloor', 'prop/brittle', 'prop/raft', 'prop/pan'].every((kind) => kinds.includes(kind)), kinds);
const fell = found.filter(({ ok }) => !ok);
check('Miri se sostiene donde se sostiene Rook', !fell.length, fell.map(({ room, kind, feet }) => `${room} ${kind} ${JSON.stringify(feet)}`).join('\n'));

// --------------------------------------------------- la losa de la Plaza

const [g, ...others] = pages;
await Promise.all(others.map(({ browser }) => browser.close()));
await g.enter('plaza', 'well', { flags: SEEN, abilities: ['dash', 'spark'] });
await g.skipTalk();
await g.page.evaluate(() => {
  const { player, miri } = window.ferralia.game.scene.getScene('game');
  player.body.reset(1190, 304);
  miri.body.reset(1150, 304);
});
let lowest = 0;
await g.down('ArrowRight');
for (let i = 0; i < 24; i++) {
  await g.wait(60);
  const { x, miri } = await g.info();
  lowest = Math.max(lowest, miri.y);
  if (x > 1340) await g.up('ArrowRight');
}
await g.up('ArrowRight');
const { miri } = await g.info();
check('Miri cruza la losa de la Plaza detrás de Rook', lowest <= 306 && miri.x > 1290, { lowest, miri });
check('sin errores', !pages.some(({ errors }) => errors.length), pages.flatMap(({ errors }) => errors));
await g.browser.close();
console.log(failures.length ? `\n${failures.length} fallas` : '\nTodo bien');
process.exit(failures.length ? 1 : 0);
