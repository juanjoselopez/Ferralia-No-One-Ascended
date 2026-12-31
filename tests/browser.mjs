/** Abre el juego compilado en un navegador real y da herramientas para jugarlo. */
import { existsSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

/** Con FERRALIA_GAME se prueba otra compilación, sin tocar `dist`. */
const GAME = process.env.FERRALIA_GAME ? pathToFileURL(process.env.FERRALIA_GAME) : new URL('../dist/index.html', import.meta.url);

export async function openGame({ page: options = {} } = {}) {
  const executablePath = [process.env.FERRALIA_CHROMIUM, '/usr/bin/google-chrome', '/usr/bin/chromium'].filter(Boolean).find(existsSync);
  const browser = await chromium.launch({ ...(executablePath && { executablePath }), args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 640, height: 360 }, ...options });
  const errors = [];
  page.on('pageerror', (error) => errors.push((error.stack ?? error.message).split('\n').slice(0, 5).join(' ← ').slice(0, 900)));
  page.on('console', (message) => message.type() === 'error' && errors.push(message.text()));
  await page.goto(`file://${fileURLToPath(GAME)}?test`);
  await page.waitForFunction(() => window.ferralia?.game.scene.isActive('title'), null, { timeout: 20_000 });

  const api = {
    browser, page, errors,
    shot: (name) => page.screenshot({ path: `/tmp/shots/${name}.png` }),
    wait: (ms) => page.waitForTimeout(ms),
    down: (key) => page.keyboard.down(key),
    up: (key) => page.keyboard.up(key),
    async tap(key, ms = 60) {
      await page.keyboard.down(key);
      await page.waitForTimeout(ms);
      await page.keyboard.up(key);
      await page.waitForTimeout(40);
    },
    /** Salta directo a una sala con los sucesos indicados ya ocurridos. */
    async enter(room, spawn, { flags = [], abilities = [], hp = 5, seized = [], pickups = [] } = {}) {
      await page.evaluate(([room, spawn, flags, abilities, hp, seized, pickups]) => {
        const { game, state } = window.ferralia;
        state.newGame();
        Object.assign(state.data, { flags, abilities, hp, seized, pickups });
        for (const key of ['title', 'credits', 'game', 'ui']) game.scene.stop(key);
        game.scene.start('ui');
        game.scene.start('game', { room, spawn });
      }, [room, spawn, flags, abilities, hp, seized, pickups]);
      await page.waitForTimeout(500);
    },
    info: () => page.evaluate(() => {
      const { game, state } = window.ferralia;
      const scene = game.scene.getScene('game');
      const ui = game.scene.getScene('ui');
      const { player, miri, room, combat } = scene;
      return {
        room: room?.def.id, x: Math.round(player?.x), y: Math.round(player?.y), hp: state.data.hp, frozen: player?.frozen,
        locked: scene.locked, talking: ui.dialogue?.open ?? false, card: Boolean(ui.card), enemies: combat?.enemies.length,
        miri: miri && { x: Math.round(miri.x), y: Math.round(miri.y), mode: miri.mode }, bond: state.data.bond, flags: state.data.flags,
        boss: combat?.enemies.find((enemy) => enemy.phase) && { hp: combat.enemies[0].hp, phase: combat.enemies[0].phase, x: combat.enemies[0].x },
        fps: Math.round(game.loop.actualFps), active: game.scene.getScenes(true).map((item) => item.scene.key),
      };
    }),
    /** Avanza diálogos y tarjetas hasta recuperar el control. */
    async skipTalk(limit = 60) {
      for (let i = 0; i < limit; i++) {
        const { talking, card, frozen } = await api.info();
        if (!talking && !card && !frozen) return;
        await api.tap('Enter', 40);
        await page.waitForTimeout(90);
      }
    },
  };
  return api;
}
