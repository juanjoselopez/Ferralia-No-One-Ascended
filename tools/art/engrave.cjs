/** Acabado del atlas lógico. El contorno se calcula por material dentro de cada
 * recorte. Nunca se consulta un vecino de otra celda. Entrada RGBA sin comprimir. */
const fs = require('node:fs');
const platforms = new Set([
  'belt', 'brittle', 'carrier', 'container', 'crust', 'drillfloor', 'echo', 'footbridge',
  'glint', 'hangdeck', 'hatchplate', 'ice', 'light', 'lilypad', 'logbridge', 'loose',
  'pan', 'plate', 'pulsestep', 'raft', 'shadestep', 'traincar', 'tray',
]);

function protectedFrame(key) {
  const [group, id] = key.split('/');
  return (group === 'prop' && platforms.has(id)) || (group === 'fx' && ['lift', 'foamraft'].includes(id));
}

function finish(input, atlas, stride) {
  const out = Buffer.from(input);
  const step = stride * 4;
  const clamp = v => Math.min(255, Math.max(0, Math.round(v / 3) * 3));
  const light = i => (input[i] * 3 + input[i+1] * 6 + input[i+2]) / 10;
  for (const [key, [left, top, w, h]] of Object.entries(atlas)) {
    const [group, id] = key.split('/');
    if (group === "portrait") continue;
    if (protectedFrame(key)) {
      // Copia RGBA exacta de las superficies de 352e42d, independiente del empaquetado.
      const [width, height, data] = require("./platforms.json")[key];
      if (width !== w || height !== h) throw new Error(key);
      const pixels = require("node:zlib").inflateSync(Buffer.from(data, "base64"));
      for (let y = 0; y < h; y++) pixels.copy(out, (top + y) * step + left * 4, y * w * 4, (y + 1) * w * 4);
      continue;
    }
    const effect = group === 'fx' || group === 'emote' || group === 'ail';
    const prop = group === 'prop';
    const icon = group === 'item' || group === 'ui';
    const wood = prop && /chair|table|barrel|plank|bench|box|shelf|crate|board|door|desk|post|cart|rack|bed|stool|wagon|book|stump|log/.test(id);
    const cloth = prop && /flag|tent|bunk|hammock|curtain|sack|vest|rag|bag|cloak|sock|cloth|blanket/.test(id);
    const metal = prop && !wood && !cloth && /gauge|cannon|lamp|lever|pipe|wheel|boiler|tank|iron|steel|press|bell|bulkhead|panel|pump|clock|gate|stove|generator|locker|drum|crane|gear|console|valve|socket|booth/.test(id);
    const pitch = wood ? 9 : cloth ? 11 : 18;
    for (let y=0; y<h; y++) for (let x=0; x<w; x++) {
      const i = (top+y)*step + (left+x)*4;
      if (!input[i+3]) continue;
      const r=input[i], g=input[i+1], b=input[i+2], l=light(i);
      const up=y && input[i-step+3], down=y<h-1 && input[i+step+3];
      const west=x && input[i-1], east=x<w-1 && input[i+7];
      const edge = !west || !east || !up || !down;
      const a = up ? light(i-step) : 0, d = down ? light(i+step) : 0;
      const c = west ? light(i-4) : 0, e = east ? light(i+4) : 0;
      const face = (l-a>34 || l-c>45) && l>66;
      const recess = (d-l>32 || e-l>43);
      const dark = Math.max(0, 1-l/133);
      const bright = Math.min(1, Math.max(0, (l-90)/140));
      let shine = 0;
      if (effect) {
        // Núcleo caliente y borde coloreado. La opacidad del aviso sigue su animación.
        shine = (edge ? -8 : 8) + (face ? 13 : 0) + (l > 195 ? 12 : 0);
      } else if (edge && l < 95) {
        out[i]=clamp(25+l*.29); out[i+1]=clamp(13+l*.19); out[i+2]=clamp(33+l*.29);
        continue;
      } else {
        // Filete de luz arriba e izquierda, oclusión bajo los salientes.
        shine = (face ? (metal || icon ? 31 : 18) : 0) - (recess ? 13 : 0);
        if (!edge && !face && l>60 && l<220) {
          if (wood) {
            const grain=(x+Math.floor(y/5)*7)%23;
            if (y%pitch===0) shine-=21;
            if (y%pitch===1) shine+=11;
            if ((y+Math.floor(grain/9))%6===0 && grain<16) shine-=7;
          } else if (cloth) {
            const fold=(x+Math.floor(y/5))%pitch;
            shine += fold===1 ? 13 : fold===0 ? -14 : 0;
          } else if (metal) {
            const u=x%pitch, v=y%pitch;
            if (u===3 && v===3) shine+=62;
            else if (u===3 && v===4) shine-=42;
            else if ((x*2+y)%43<3 && l>100) shine+=14;
          } else if (icon && (x+y)%9===1 && l>140) shine+=19;
        }
      }
      // Los códigos luminosos rojos, verdes y turquesa conservan su familia de color.
      const saturated = Math.max(r,g,b)-Math.min(r,g,b)>80;
      const k = saturated ? .36 : 1;
      const contrast = (l-118)*.065;
      out[i]=clamp(r+contrast+shine+dark*12*k+bright*15*k+5*k);
      out[i+1]=clamp(g+contrast+shine*.85-dark*7*k+bright*3);
      out[i+2]=clamp(b+contrast+shine*.58+dark*17*k-bright*13*k);
    }
  }
  return out;
}
module.exports = { finish, protectedFrame };
if (require.main === module) {
  const atlas = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const input = fs.readFileSync(0);
  fs.writeFileSync(1, finish(input, atlas, Number(process.argv[3])));
}
