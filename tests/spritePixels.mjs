/** Verificación visual automática contra el atlas del commit base. Requiere su historial local. */
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { openGame } from './browser.mjs';
import { protectedFrame } from '../tools/art/engrave.cjs';

const original = path => execFileSync('git', ['show', '352e42d99105657294799912684416dd4e51af90:src/assets/' + path], { maxBuffer: 16 * 1024 ** 2 });
const boxes = JSON.parse(original('atlas.json'));
const url = 'data:image/webp;base64,' + original('atlas.webp').toString('base64');
const preserved = Object.keys(boxes).filter(protectedFrame);
const g = await openGame();
try {
  await g.enter('dump', 'start', { flags: ['P-01'] });
  const result = await g.page.evaluate(async ({ boxes, url, preserved }) => {
    const tex = window.ferralia.game.textures.get('atlas');
    const old = new Image();
    await new Promise((ok, fail) => { old.onload = ok; old.onerror = fail; old.src = url; });
    const surface = document.createElement('canvas');
    const context = surface.getContext('2d', { willReadFrequently: true });
    const pixels = image => {
      surface.width = image.width;
      surface.height = image.height;
      context.drawImage(image, 0, 0);
      return new Uint32Array(context.getImageData(0, 0, image.width, image.height).data.buffer);
    };
    const before = pixels(old);
    const errors = [];
    let compared = 0;
    for (const source of tex.source) {
      const names = tex.getFrameNames(false).filter(key => tex.get(key).source === source);
      if (!names.length) continue;
      const after = pixels(source.image);
      const s = source.resolution;
      for (const name of names) {
        const f = tex.get(name);
        const [x,y,w,h,dx,dy,width,height] = boxes[name] || [];
        if (boxes[name] && (width !== f.realWidth || height !== f.realHeight)) errors.push('caja ' + name);
        let same = w*s === f.cutWidth && h*s === f.cutHeight && dx === f.x && dy === f.y;
        let visible = false;
        for (let j = 0; j < f.cutHeight && (same || !visible); j++) {
          for (let i = 0; i < f.cutWidth; i++) {
            const current = after[(f.cutY+j)*source.width+f.cutX+i];
            if (current) visible = true;
            if (same && current !== before[(y+Math.floor(j/s))*old.width+x+Math.floor(i/s)]) same = false;
          }
        }
        if (same !== preserved.includes(name) || !visible) errors.push(name);
        compared++;
      }
    }
    return { compared, errors };
  }, { boxes, url, preserved });
  console.log(result.compared, 'cuadros revisados,', preserved.length, 'superficies conservadas');
  assert.equal(result.compared, 3623);
  assert.deepEqual(result.errors, []);
  assert.deepEqual(g.errors, []);
} finally {
  await g.browser.close();
}
