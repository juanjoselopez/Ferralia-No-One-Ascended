/** Verifica las figuras del juego compilado, incluidas las transiciones de acabado. */
import assert from 'node:assert/strict';
import { openGame } from './browser.mjs';

const g = await openGame();
const page = g.page;
try {
  await g.enter('dump', 'start', { flags: ['P-01'] });
  const result = await page.evaluate(() => {
    const { game, settings, applyArt } = window.ferralia;
    const texture = game.textures.get('atlas');
    const frames = texture.getFrameNames(false).map(key => texture.get(key));
    const hero = /^(rook|miri|gowned|miri-hat|spear|maul|chained|pip|nela|varro)\//;
    const snapshot = f => [f.realWidth, f.realHeight].join(',');
    const full = frames.map(snapshot);
    const issues = [];
    const figures = new Set();
    for (const f of frames) {
      if (hero.test(f.name) && f.sourceIndex !== 2) issues.push(f.name);
      if (f.sourceIndex !== 2) continue;
      figures.add(f.name.split('/')[0]);
      if (f.cutX < 0 || f.cutY < 0 || f.cutX + f.cutWidth > f.source.width ||
          f.cutY + f.cutHeight > f.source.height) issues.push(f.name);
    }
    for (const name of ['rook','miri','pip','nela','varro']) {
      const idle = frames.filter(f => f.name.startsWith(name + '/idle/'));
      if (!idle.length || new Set(idle.map(f => f.y + f.height)).size !== 1) issues.push(name);
    }
    const signature = () => frames.map(f => [f.sourceIndex, f.cutX, f.cutY, f.cutWidth, f.cutHeight, f.x, f.y].join(','));
    const first = signature();
    settings.classicArt = true;
    applyArt(game.textures);
    if (frames.some((f, i) => f.sourceIndex !== 1 || snapshot(f) !== full[i])) issues.push('classic');
    settings.classicArt = false;
    applyArt(game.textures);
    if (signature().some((f, i) => f !== first[i])) issues.push('fine');
    return { issues, figures: figures.size, keys: frames.filter(f => f.sourceIndex === 2).length };
  });
  console.log(result);
  assert.deepEqual(result.issues, []);
  for (const scale of [2, 3, 1]) {
    await page.setViewportSize({ width: 640 * scale, height: 360 * scale });
    await page.waitForFunction(s => document.querySelector('canvas').width === 640 * s, scale);
    await g.wait(200);
  }
  assert.deepEqual(g.errors, []);
} finally {
  await g.browser.close();
}
