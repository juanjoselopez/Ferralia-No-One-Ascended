/**
 * Abre un informe de notas de prueba y vuelve a la situación de cada una.
 * Uso: node tests/replay.mjs informe.json [número] [--antes] [--segundos=4]
 * Con --antes empieza unos segundos antes y repite los botones. Deja imágenes en /tmp/shots/nota-*.png.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { openGame } from './browser.mjs';

const [file, ...rest] = process.argv.slice(2);
const only = Number(rest.find((arg) => /^\d+$/.test(arg)) ?? 0);
const before = rest.includes('--antes');
const seconds = Number(rest.find((arg) => arg.startsWith('--segundos='))?.slice(11) ?? 4);
const { build, notes } = JSON.parse(readFileSync(file, 'utf8'));
mkdirSync('/tmp/shots', { recursive: true });
console.log(`Informe de la versión ${build} · ${notes.length} notas`);

const g = await openGame();
for (const note of notes.filter(({ id }) => !only || id === only)) {
  const { now } = note;
  console.log(`\n#${note.id} «${note.text}»\n  ${now.arrival.room} · x ${(now.player.x / 16).toFixed(1)} y ${(now.player.y / 16).toFixed(1)} · ${now.player.animation} · vida ${now.save.hp}/${now.save.maxHp} · ${now.save.abilities.join(', ')}`);
  if (now.dialogue) console.log(`  Diálogo: ${now.dialogue}`);
  if (now.foes.length) console.log(`  Enemigos: ${now.foes.map((foe) => `${foe.kind} ${(foe.x / 16).toFixed(0)},${(foe.y / 16).toFixed(0)} vida ${foe.hp} ${foe.animation}`).join(' | ')}`);
  if (note.errors.length) console.log(`  Errores: ${note.errors.join(' | ')}`);
  if (note.image) writeFileSync(`/tmp/shots/nota-${note.id}-original.jpg`, Buffer.from(note.image.split(',')[1], 'base64'));
  await g.page.evaluate(([entry, early]) => window.notas.cargar(entry, early), [note, before]);
  await g.wait(before ? 300 : 500);
  await g.shot(`nota-${note.id}-inicio`);
  await g.wait(seconds * 1000);
  await g.shot(`nota-${note.id}-despues`);
  const { room, x, y, hp } = await g.info();
  console.log(`  Tras ${seconds} s: ${room} · x ${(x / 16).toFixed(1)} y ${(y / 16).toFixed(1)} · vida ${hp}`);
}
if (g.errors.length) console.error('Errores al repetir:', g.errors);
await g.browser.close();
