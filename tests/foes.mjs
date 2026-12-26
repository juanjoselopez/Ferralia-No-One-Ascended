/**
 * Todos los enemigos contra todos los ataques, sanos y a punto de morir.
 * Nació de una nota del autor: la Chispa consumía una Zarza y el juego seguía preguntando dónde estaba.
 */
import { openGame } from './browser.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}`);
  if (!ok) failures.push(name);
};
const ALL = ['dash', 'spark', 'dive', 'grip', 'mantle', 'charge', 'recall', 'counter', 'ember', 'boots', 'lance', 'rise', 'frost', 'sound', 'roll', 'mines', 'ricochet', 'hook', 'wind', 'disc', 'lamp', 'drill', 'cell', 'chime', 'seismic', 'hammer', 'seal', 'mirror', 'phase', 'storm', 'arc'];
const KINDS = await g.page.evaluate(() => [...new Set([...window.ferralia.rooms.values()].flatMap(({ enemies = [] }) => enemies.map(([kind]) => kind)))].concat('suit'));

/** Junta a Rook con un enemigo y le aplica cada ataque. Devuelve los que lanzaron un error. */
const trial = (kind, hp) => g.page.evaluate(async ([kind, hp]) => {
  const { game, state } = window.ferralia;
  const scene = game.scene.getScene('game');
  const { combat, player, eco } = scene;
  const gust = (chip) => () => {
    state.data.chip = chip;
    eco.cooldown = 0;
    eco.spark();
  };
  const hit = (extra) => (foe) => foe.takeHit({ damage: 2, x: foe.x - 10, y: foe.y - 10, kind: 'melee', ...extra });
  const attacks = {
    chispa: gust(undefined), brasa: gust('ember'), escarcha: gust('frost'), viento: gust('wind'), rayo: gust('storm'),
    llave: hit({}), pesado: hit({ heavy: true }), alzada: hit({ launch: true, heavy: true }), picada: hit({ kind: 'dive' }), disparo: hit({ kind: 'shot' }), cargado: hit({ kind: 'shot', charged: true, heavy: true }),
    explosion: hit({ kind: 'shot', blast: true, charged: true, heavy: true }), fuego: hit({ fire: true, heavy: true }), arder: (foe) => foe.burning.start(), hielo: (foe) => foe.freeze(), garfio: (foe) => scene.player.hook.catch?.(foe),
    contragolpe: () => combat.riposte(), veneno: hit({ venom: 3 }), acido: (foe) => foe.venom.add(3), destello: () => scene.lamp.burst(), descarga: (foe) => foe.shock(900), cadena: hit({ kind: 'shot', charged: true, heavy: true }),
  };
  const broken = [];
  for (const [name, run] of Object.entries(attacks)) {
    for (const other of [...combat.enemies]) {
      combat.retire(other);
      other.destroy();
    }
    player.body.reset(20 * 16, 19 * 16);
    state.data.hp = state.data.maxHp = 30;
    const foe = scene.spawn(kind, 22.5, 19);
    if (hp) foe.hp = hp;
    try {
      foe.tick(16);
      if (foe.active) run(foe);
      // Lo que se ataca junto con otro golpe en el mismo cuadro.
      if (foe.active) run(foe);
      void foe.middle.x;
      for (const enemy of [...combat.enemies]) if (enemy.active) enemy.tick(16);
    } catch (error) {
      broken.push(`${name}: ${error.message}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 45));
  }
  return broken;
}, [kind, hp]);

await g.enter('a_leak', 'top', { abilities: ALL, hp: 30, flags: ['prologue.done', 'leak.dead'] });
await g.wait(1200);
await g.skipTalk();
for (const kind of KINDS) {
  const before = g.errors.length;
  const broken = [...(await trial(kind, 0)), ...(await trial(kind, 1))];
  check(`${kind} aguanta todos los ataques${broken.length ? ` (${broken.join(' | ')})` : ''}`, !broken.length && g.errors.length === before);
}

/** Pone un enemigo en un punto y dice si sigue vivo un rato después. */
const fate = async (room, spawn, kind, x, y, ms) => {
  await g.enter(room, spawn, { abilities: ALL, hp: 30, flags: ['prologue.done', 'C4-belts', 'C4-flume'] });
  await g.wait(900);
  return g.page.evaluate(async ([kind, x, y, ms]) => {
    const scene = window.ferralia.game.scene.getScene('game');
    const foe = scene.spawn(kind, x, y);
    scene.player.body.reset((x - 6) * 16, scene.player.y);
    await new Promise((resolve) => setTimeout(resolve, ms));
    return foe.active;
  }, [kind, x, y, ms]);
};
check('un Talador que cae a las púas no sigue peleando', !(await fate('m_belts', 'left', 'feller', 14.5, 23, 900)));
check('un Talador que cae al agua se ahoga', !(await fate('l_flume', 'left', 'feller', 24, 22, 2600)));
check('una Anguila en el agua, no', await fate('l_flume', 'left', 'eel', 24, 24, 2600));

if (g.errors.length) console.error(g.errors);
await g.browser.close();
console.log(failures.length ? `Fallan ${failures.length}` : 'Enemigos en orden');
process.exit(failures.length || g.errors.length ? 1 : 0);
