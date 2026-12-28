/** Comprueba el video de presentación: espera un botón si hace falta, se salta y termina solo. Uso: node tests/intro.mjs */
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

const GAME = process.env.FERRALIA_GAME ? pathToFileURL(process.env.FERRALIA_GAME) : new URL('../dist/index.html', import.meta.url);
const executablePath = [process.env.FERRALIA_CHROMIUM, '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find(existsSync);
const failures = [];
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok ' : 'MAL'} ${name} ${detail}`); if (!ok) failures.push(name); };

async function open(policy) {
  const browser = await chromium.launch({ ...(executablePath && { executablePath }), args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', `--autoplay-policy=${policy}`] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`file://${fileURLToPath(GAME)}?test&intro`);
  await page.waitForSelector('#intro.playing, #intro.waiting', { timeout: 20_000 });
  return { browser, page, errors, phase: () => page.evaluate(() => document.getElementById('intro')?.className ?? 'gone'),
    scenes: () => page.evaluate(() => window.ferralia.game.scene.getScenes(true).map((scene) => scene.scene.key).join()),
    video: () => page.evaluate(() => { const v = document.querySelector('#intro video'); return v && { t: v.currentTime, muted: v.muted, volume: v.volume, w: v.videoWidth, h: v.videoHeight }; }) };
}

async function blocked() {
  const { browser, page, errors, phase, scenes, video } = await open('user-gesture-required');
  check('sin gesto espera un botón', await phase() === 'waiting');
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/waiting.png` });
  await page.keyboard.press('Shift');
  check('una tecla de sistema no lo empieza', await phase() === 'waiting');
  await page.keyboard.press('Enter');
  await page.waitForSelector('#intro.playing');
  await page.waitForTimeout(2500);
  const now = await video();
  check('empieza con sonido', now.t > 1 && !now.muted && now.volume > 0, JSON.stringify(now));
  check('la portada todavía no aparece', await scenes() === 'boot', await scenes());
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/playing.png` });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1500);
  check('se salta con una tecla y no elige nada en el menú', await phase() === 'gone' && await scenes() === 'title', await scenes());
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/title.png` });
  await page.keyboard.press('Enter', { delay: 80 });
  await page.waitForTimeout(3000);
  check('después el menú responde', (await scenes()).includes('game'), await scenes());
  check('sin errores al saltar', !errors.length, errors.join(' | '));
  await browser.close();
}

async function allowed() {
  const { browser, page, errors, phase, scenes } = await open('no-user-gesture-required');
  check('con permiso empieza solo', await phase() === 'playing');
  await page.evaluate(() => { document.querySelector('#intro video').currentTime = 33.5; });
  await page.waitForFunction(() => !document.getElementById('intro'), null, { timeout: 20_000 });
  check('al terminar pasa a la portada', await scenes() === 'title', await scenes());
  check('sin errores al terminar', !errors.length, errors.join(' | '));
  await browser.close();
}

async function touch() {
  const { browser, page, phase, scenes } = await open('no-user-gesture-required');
  await page.mouse.click(600, 300);
  await page.waitForTimeout(1200);
  check('se salta con un clic o un toque', await phase() === 'gone' && await scenes() === 'title', await scenes());
  await browser.close();
}

await Promise.all([blocked(), allowed(), touch()]);
if (failures.length) { console.error(`Fallas: ${failures.join(', ')}`); process.exit(1); }
