/** Comprueba reglas que ya fallaron una vez. */
import { installBot } from './bot.mjs';
import { openGame } from './browser.mjs';
import { ROUTES } from './routes.mjs';

const g = await openGame();
const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? 'bien ' : 'FALLA'} · ${name}`);
  if (!ok) failures.push(name);
};
const foes = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('game').combat.enemies.map(({ x, y }) => [x, y]));

// Los enemigos se detienen durante los diálogos, incluso a media embestida.
await g.enter('market', 'left');
await g.wait(900);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  scene.spawn('rat', 12, 19);
  scene.spawn('scout', 14, 12);
});
await g.wait(1200);
await g.page.evaluate(() => void window.ferralia.game.scene.getScene('game').talk('P-07'));
await g.wait(120);
const before = await foes();
await g.wait(1500);
check('enemigos quietos durante un diálogo', JSON.stringify(before) === JSON.stringify(await foes()));
await g.skipTalk();
await g.wait(900);
check('enemigos retoman la acción al terminar', JSON.stringify(before) !== JSON.stringify(await foes()));

// Una compuerta cerrada frena a los enemigos.
await g.enter('sink', 'left');
await g.wait(900);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  scene.player.body.reset(60 * 16, 19 * 16);
  const rat = scene.spawn('rat', 53, 19);
  rat.act = () => rat.body.setVelocityX(200);
});
await g.wait(2500);
check('enemigos no cruzan compuertas', (await foes()).every(([x]) => x < 56.5 * 16));

// Desde el andén solo se vuelve subiendo por el pozo.
await g.enter('dockfire', 'hatch', { abilities: ['dash'], flags: ['P-11'] });
await g.wait(1900);
const { y, x } = await g.info();
check('Rook sale del boquete y queda sobre el andén', y === 304 && x > 100);

// Miri esquiva a los enemigos y no se queda atrás en los abismos.
await g.enter('market', 'left', { flags: ['P-07', 'alley.done'] });
await g.wait(1300);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  Math.random = () => 0.5; // Fija la suerte: aquí siempre los ve venir.
  scene.player.body.reset(14 * 16, 19 * 16);
  scene.miri.body.reset(12 * 16, 19 * 16);
  for (const column of [21, 28, 35]) {
    const rat = scene.spawn('rat', column, 19);
    rat.act = () => rat.body.setVelocityX(-130);
  }
});
await g.wait(4500);
const hits = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('game').miri.hits);
check('Miri esquiva tres embestidas cuando las ve venir', (await hits()) === 0);
await g.enter('market', 'left', { flags: ['P-07', 'alley.done'] });
await g.wait(1300);
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  Math.random = () => 0.99; // Distraída.
  const rat = scene.spawn('rat', 10, 19);
  rat.act = () => rat.body.setVelocityX(-130);
});
await g.wait(2200);
check('Miri recibe un golpe cuando se distrae', (await hits()) >= 1);

// En suelo firme va a pie: la mochila es solo para el vacío.
await g.enter('market', 'left', { flags: ['P-07', 'alley.done', 'market.hacked'] });
await g.page.evaluate(() => {
  const { game } = window.ferralia;
  const scene = game.scene.getScene('game');
  [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
  window.flights = { flying: 0, total: 0 };
  scene.events.on('postupdate', () => {
    window.flights.total++;
    if (scene.miri?.flying) window.flights.flying++;
  });
});
await g.wait(1200);
await g.page.evaluate(installBot, { immortal: true, routes: ROUTES });
await g.wait(9000);
await g.page.evaluate(() => window.bot.stop());
const { flying, total } = await g.page.evaluate(() => window.flights);
check(`Miri va a pie en suelo firme (vuela ${Math.round((100 * flying) / total)} % del tiempo)`, flying / total < 0.05);

await g.enter('abyss', 'left', { abilities: ['dash'] });
await g.wait(1300);
await g.page.evaluate(installBot, { immortal: true, routes: ROUTES });
let farthest = 0;
let flew = 0;
let deepest = 0;
for (let i = 0; i < 24; i++) {
  await g.wait(250);
  const { miri, x: rookX, y: rookY, frozen } = await g.info();
  if (!miri) break;
  if (await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').miri?.flying)) flew++;
  deepest = Math.max(deepest, miri.y);
  if (!frozen) farthest = Math.max(farthest, Math.hypot(miri.x - rookX, miri.y - rookY));
}
await g.page.evaluate(() => window.bot.stop());
check(`Miri cruza los abismos cerca de Rook (${Math.round(farthest)} px)`, farthest < 260);
check(`usa la mochila en los abismos y luego aterriza (${flew} de 24 muestras)`, flew > 0 && flew < 18);
check('Miri nunca cae al vacío', deepest < 22 * 16);
await g.wait(2500);
check('termina con la mochila apagada', await g.page.evaluate(() => !window.ferralia.game.scene.getScene('game').miri?.flying));

// Junto a un borde, Miri espera a pie en vez de despegar sin parar.
await g.enter('abyss', 'left', { abilities: ['dash'] });
await g.wait(1300);
for (const column of [23.4, 31.6, 41.4]) {
  await g.page.evaluate((column) => {
    const { player, miri } = window.ferralia.game.scene.getScene('game');
    player.body.reset(column * 16, (column > 40 ? 17 : 19) * 16);
    player.face(1);
    miri.body.reset(player.x, player.y);
    window.takeoffs = 0;
    const original = miri.takeOff.bind(miri);
    miri.takeOff = () => (window.takeoffs++, original());
  }, column);
  await g.wait(1800);
  check(`junto al borde ${column} no despega sin motivo`, (await g.page.evaluate(() => window.takeoffs)) === 0);
}

// Eco muestra el ánimo que corresponde a cada situación.
const mood = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('game').eco.mood());
await g.enter('watch', 'beacon', { abilities: ['dash', 'spark'], flags: ['P-08'] });
await g.wait(900);
check('Eco contento en calma', (await mood()) === 'happy');
await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').spawn('rat', 30, 19));
await g.wait(100);
check('Eco enfadado en combate', (await mood()) === 'angry');
await g.page.evaluate(() => void window.ferralia.game.scene.getScene('game').talk('P-05'));
await g.wait(200);
check('Eco pensativo en diálogos', (await mood()) === 'wonder');

// Eco no aparece en la escena de los antagonistas y sus caritas son ocasionales, variadas y de su contexto.
await g.enter('study', 'start', { abilities: ['dash', 'spark'] });
check('Eco no está en Cumbres Aurelia', await g.page.evaluate(() => !window.ferralia.game.scene.getScene('game').eco));
await g.enter('watch', 'beacon', { abilities: ['dash', 'spark'], flags: ['P-08'] });
const faces = await g.page.evaluate(() => {
  const { eco } = window.ferralia.game.scene.getScene('game');
  const { emotes } = eco;
  const simulate = (mood, minutes) => {
    const shown = [];
    const show = emotes.show.bind(emotes);
    emotes.show = (group) => (show(group), shown.push(emotes.bubble.frame.name));
    for (let i = 0; i < minutes * 60 * 60; i++) emotes.tick(1000 / 60, mood, 0, 0);
    delete emotes.show;
    return shown;
  };
  return { happy: simulate('happy', 20), angry: simulate('angry', 5) };
});
check(`calma: ${faces.happy.length} caritas en 20 minutos, ${new Set(faces.happy).size} distintas`, faces.happy.length < 45 && new Set(faces.happy).size >= 12);
check(`pelea: ${faces.angry.length} caritas en 5 minutos, ${new Set(faces.angry).size} distintas`, faces.angry.length < 30 && new Set(faces.angry).size >= 12);
check('cada situación usa solo su grupo', faces.happy.every((name) => name.includes('happy')) && faces.angry.every((name) => name.includes('angry')));

// Todo camino lleva a una sala y a un punto que existen, y ninguna sala es un callejón sin salida. El muro, la última corta y la cubierta en el mar las termina la historia; de la esclusa se sale por su Faro.
const world = await g.page.evaluate(() => {
  const rooms = [...window.ferralia.rooms.values()];
  const broken = rooms.flatMap((room) => room.exits.filter(({ to, spawn }) => !window.ferralia.rooms.get(to)?.spawns[spawn]).map(({ to }) => `${room.id} → ${to}`));
  const shut = rooms.filter((room) => !room.cutscene && !room.exits.length && !['h_wall', 'm_run', 'ba_run', 'al_sea', 'fo_lock', 'mr_post', 'os_room', 'ds_office', 'fa_radio', 'fb_plaza', 'fb_yard', 'fb_lantern'].includes(room.id)).map((room) => room.id);
  const oneWay = rooms.flatMap((room) => room.exits.filter(({ to }) => !window.ferralia.rooms.get(to).exits.some((back) => back.to === room.id)).map(({ to }) => `${room.id} → ${to}`));
  return { broken, shut, oneWay };
});
check(`salidas válidas ${world.broken}`, !world.broken.length);
check(`sin callejones ${world.shut}`, !world.shut.length);
// Solo bajar por el boquete y volver por el pozo son de un sentido; el Condensador cae de vuelta al Parador; el Pasillo de carga sale por la entrada.
// El mirador de Inés baja a la plaza, y la trampilla de los Conductos cae a ella.
// Del Archivo se sube con el agua detrás, y se vuelve por el túnel de la Encrucijada.
// De cada guardián se vuelve al vestíbulo; el tramo de Miri, el pasillo a oscuras y los finales van hacia adelante.
// En el Ala Cerrada se baja al Fondo y se sale por la escalera del Patio; del Pozo se sube por La salida.
check(`se puede volver por donde se llegó (${world.oneWay.join(', ')})`, world.oneWay.every((path) => /dock|shaft|g_focus|f_escape|s_tower|c_ducts|a_back|a_leak|z_exit|up_run|^fu_base|^ve_hall|^hu_hedge|^lb_index|^ck_china|^sn_board|^mr_|^f[ab]_|^nu_core|^os_hall/.test(path)));

// Quien baja por un lado vuelve subiendo por el mismo lado: la salida junto a la que se aparece es la inversa de la que se tomó.
// El caño del Reparto dobla bajo el suelo: se cae por él y se sale caminando por su boca.
const turned = await g.page.evaluate(() => {
  const REACH = 6;
  const OPPOSITE = { up: 'down', down: 'up' };
  const rooms = [...window.ferralia.rooms.values()];
  return rooms.flatMap((room) => room.exits.flatMap(({ to, spawn, by }) => {
    const there = window.ferralia.rooms.get(to);
    const [x, y] = there.spawns[spawn];
    const beside = there.exits.filter((back) => back.to === room.id && Math.hypot(back.rect[0] + back.rect[2] / 2 - x, back.rect[1] + back.rect[3] - y) < REACH);
    return beside.length && !beside.some((back) => back.by === OPPOSITE[by]) ? [`${room.id} → ${to}`] : [];
  }));
});
check(`se vuelve por el mismo lado por el que se llegó (${turned.join(', ')})`, turned.every((path) => /re_square → av_metro|av_metro → re_square/.test(path)));

// Una enredadera tapa su paso entero: arriba tiene pared, y no alcanza con saltarla.
const leaps = await g.page.evaluate(() => [...window.ferralia.rooms.values()].flatMap((room) => (room.thickets ?? []).filter(({ column, floor }) => {
  const top = floor - 5;
  return ![column, column + 1].some((x) => room.solids.some(([left, up, w, h]) => x >= left && x < left + w && top >= up && top < up + h));
}).map(({ id }) => id)));
check(`ninguna enredadera se salta por arriba (${leaps.join(', ')})`, !leaps.length);

// En toda huida, lo que persigue a Rook le quita la mitad de la vida total cuando lo alcanza.
for (const [room, spawn, ...flags] of [['f_escape', 'left', 'C2-13'], ['ba_run', 'left'], ['h_wall', 'bottom', 'C3-wall'], ['up_run', 'start']]) {
  await g.enter(room, spawn, { flags: ['prologue.done', ...flags], hp: 5 });
  const left = await g.page.evaluate(async () => {
    const { game, state, input } = window.ferralia;
    const begun = performance.now();
    for (let n = 0; performance.now() - begun < 15_000 && state.data.hp === state.data.maxHp; n++) {
      input.touch('interact', Boolean(game.scene.getScene('game').player?.frozen) && n % 12 < 6);
      await new Promise(requestAnimationFrame);
    }
    input.touch('interact', false);
    return [state.data.maxHp, state.data.hp];
  });
  check(`${room}: quedarse atrás cuesta media vida (${left.join(' → ')})`, left[1] === left[0] - Math.ceil(left[0] / 2));
}

// El petróleo traga a quien camina sin saltar, y en Difícil más rápido. Siempre deja tiempo de saltar.
const swallow = async (hard) => {
  await g.enter('p_shore', 'left', { flags: ['prologue.done'], hp: 5 });
  return g.page.evaluate(async (hard) => {
    const { game, state, input } = window.ferralia;
    state.data.hard = hard;
    const { player } = game.scene.getScene('game');
    player.body.reset(17 * 16, 19 * 16);
    input.touch('right', true);
    const begun = game.loop.time;
    while (game.loop.time - begun < 6000 && state.data.hp === state.data.maxHp) await new Promise(requestAnimationFrame);
    input.touch('right', false);
    return Math.round(game.loop.time - begun);
  }, hard);
};
const [calm, fierce] = [await swallow(false), await swallow(true)];
check(`el petróleo hunde a los ${calm} ms en Normal y a los ${fierce} ms en Difícil`, calm > 1700 && calm < 2600 && fierce > 1000 && fierce < calm * 0.75);

// La llave gana técnicas con la experiencia y encadena solo lo que ya aprendió.
const chain = async (xp) => {
  await g.enter('watch', 'beacon', { flags: ['P-08'] });
  await g.wait(500);
  return g.page.evaluate((xp) => new Promise((resolve) => {
    const { game, state, input } = window.ferralia;
    state.data.xp.wrench = xp;
    const { player } = game.scene.getScene('game');
    const poses = new Set();
    let frame = 0;
    const step = () => {
      input.touch('attack', frame % 16 < 6);
      if (player.wrench.busy) poses.add(player.wrench.frame.split('/')[1]);
      if (++frame < 130) return;
      input.touch('attack', false);
      game.events.off('poststep', step);
      resolve([...poses].join(' '));
    };
    game.events.on('poststep', step);
  }), xp);
};
check('nivel 1: un solo golpe', (await chain(0)) === 'slash');
check('nivel 2: dos golpes', (await chain(10)) === 'slash slash2');
check('nivel 4: tres golpes', (await chain(150)) === 'slash slash2 slash3');

// Vencer enemigos da experiencia al arma que remata, y las misiones avanzan solas.
await g.enter('market', 'left', { flags: ['P-07', 'alley.done', 'market.hacked', 'prologue.done', 'C1-moss', 'miri.base'] });
const growth = await g.page.evaluate(() => {
  const { game, state } = window.ferralia;
  const scene = game.scene.getScene('game');
  for (let i = 0; i < 8; i++) scene.spawn('blob', 8, 19).takeHit({ damage: 9, x: 0, y: 0, kind: i < 5 ? 'shot' : 'melee' });
  return { xp: { ...state.data.xp }, hunted: state.done('kill.blob.8') };
});
check(`experiencia por arma (${JSON.stringify(growth.xp)})`, growth.xp.gauntlet === 10 && growth.xp.wrench === 6);
check('la caza de Lodos se cuenta sola', growth.hunted);

// Un arma nueva empieza en el nivel 1, y el Guantelete no aprende la Carga rápida sin el Disparo cargado.
const gated = await g.page.evaluate(() => {
  const { state } = window.ferralia;
  state.newGame();
  state.data.xp.wrench = state.data.xp.gauntlet = 600;
  state.learn('lance');
  state.gain('gauntlet', 500);
  const [lance, before] = [state.data.xp.lance, state.skill('quickcharge')];
  state.learn('charge');
  state.gain('gauntlet', 1);
  return { lance, before, after: state.skill('quickcharge') };
});
check(`arma nueva desde cero y Carga rápida con su poder (${JSON.stringify(gated)})`, gated.lance === 0 && !gated.before && gated.after);

// Estallido: el Disparo cargado también alcanza a quien está al lado del que recibe el golpe.
const blast = (xp) => g.page.evaluate((xp) => new Promise((resolve) => {
  const { game, state } = window.ferralia;
  const scene = game.scene.getScene('game');
  [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
  state.data.xp.gauntlet = xp;
  const [front, back] = [22, 24].map((x) => Object.assign(scene.spawn('shield', x, 19), { hp: 40 }));
  [front, back].forEach((enemy) => { enemy.tick = () => {}; enemy.takeHit = (hit) => ((enemy.hp -= hit.damage), 'blocked'); });
  scene.combat.shots.shootCharged(front.x - 50, front.body.center.y, 1, 0);
  setTimeout(() => resolve([front.hp, back.hp]), 700);
}), xp);
const [plain, burst] = [await blast(0), await blast(1000)];
check(`Estallido alcanza a quien está al lado (${plain} y ${burst})`, plain[0] < 40 && plain[1] === 40 && burst[1] < 40);

// Nadie espera pegado a la puerta: al entrar a las Vías por la izquierda, el escorpión de ese lado no está; por la derecha, sí.
const scorpions = async (spawn) => {
  await g.enter('g_tracks', spawn, { flags: ['prologue.done', 'miri.base', 'C2-inn'], abilities: ['dash', 'spark'] });
  return g.page.evaluate(() => window.ferralia.game.scene.getScene('game').combat.enemies.length);
};
const [nearby, away] = [await scorpions('left'), await scorpions('right')];
check(`la entrada queda libre de enemigos (${nearby} y ${away})`, nearby === away - 1);

// Un golpe en la entrada empuja, pero no saca a Rook de la sala.
await g.enter('g_doors', 'left', { flags: ['prologue.done', 'garm.dead', 'miri.base', 'C2-back'], abilities: ['dash', 'spark'] });
await g.wait(600);
for (let i = 0; i < 3; i++) {
  await g.page.evaluate(() => {
    const { player } = window.ferralia.game.scene.getScene('game');
    player.invulnerable = 0;
    player.hurt(0, player.x + 10);
  });
  await g.wait(700);
}
const shoved = await g.info();
check(`un golpe junto a la puerta no cambia de sala (${shoved.room}, columna ${(shoved.x / 16).toFixed(1)})`, shoved.room === 'g_doors' && shoved.x < 48);

// Cada paso de cada misión apunta a una sala real y a textos existentes.
const quests = await g.page.evaluate(() => window.ferralia.quests.flatMap((quest) => quest.steps.filter((step) => !window.ferralia.rooms.has(step.room)).map((step) => `${quest.id}: ${step.room}`)));
check(`misiones con salas válidas ${quests}`, !quests.length);

// Las salas solo usan imágenes que existen y cada salida llega a un punto real.
const broken = await g.page.evaluate(() => {
  const { rooms, game } = window.ferralia;
  const atlas = game.textures.get('atlas');
  return [...rooms.values()].flatMap((room) => [
    ...(room.props ?? []).filter(({ frame }) => !atlas.has(frame)).map(({ frame }) => `${room.id}: ${frame}`),
    ...room.exits.filter(({ to, spawn }) => !rooms.get(to)?.spawns[spawn]).map(({ to, spawn }) => `${room.id} → ${to}.${spawn}`),
  ]);
});
check(`imágenes y salidas de las salas ${broken}`, !broken.length);

// Crisol: el metal avisa antes de subir, enfriado sostiene a Rook, y el segundo salto suma altura una sola vez.
await g.enter('f_first', 'left', { flags: ['C2-first'], abilities: ['dash', 'spark'] });
await g.wait(900);
const metal = await g.page.evaluate(() => new Promise((resolve) => {
  const { game } = window.ferralia;
  const pool = game.scene.getScene('game').molten.pools[1];
  let warned = 0;
  let last = pool.surface;
  const step = () => {
    if (pool.warning) warned += game.loop.delta;
    if (pool.surface < last - 0.5 && warned) {
      game.events.off('poststep', step);
      resolve(warned);
    }
    if (pool.surface > last) warned = 0;
    last = pool.surface;
  };
  game.events.on('poststep', step);
}));
check(`el metal avisa ${Math.round(metal)} ms antes de subir`, metal > 700);
const crust = await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  scene.molten.pools[0].cool();
  scene.player.body.reset(19 * 16, 20 * 16);
  return true;
}) && (await g.wait(900), await g.page.evaluate(() => {
  const { player } = window.ferralia.game.scene.getScene('game');
  return player.grounded && Math.abs(player.y - 21 * 16) < 6;
}));
check('el metal frío sostiene a Rook', crust);
const rise = (abilities) => g.enter('f_gate', 'right', { flags: ['C2-07'], abilities }).then(() => g.wait(1200)).then(() => g.page.evaluate(() => new Promise((resolve) => {
  const { game, input } = window.ferralia;
  const { player } = game.scene.getScene('game');
  const floor = player.y;
  let frame = 0;
  let top = floor;
  let apex = 0;
  const step = () => {
    frame++;
    // Suelta en lo más alto y vuelve a pulsar: contar cuadros fallaba en una máquina cargada.
    const { y: vy } = player.body.velocity;
    if (!apex && frame > 6 && !player.grounded && vy > -20) apex = frame;
    input.touch('jump', apex ? frame > apex + 1 : frame > 2);
    top = Math.min(top, player.y);
    if (frame < 100) return;
    game.events.off('poststep', step);
    input.touch('jump', false);
    resolve(floor - top);
  };
  game.events.on('poststep', step);
})));
const [single, double] = [await rise([]), await rise(['boots'])];
check(`segundo salto (${Math.round(single)} px y ${Math.round(double)} px)`, single < 80 && double > 95 && double < 130);

// Al morir aparece la pantalla de derrota y se puede volver.
await g.enter('sink', 'left', { hp: 1, flags: ['P-01', 'P-01-mural'] });
await g.wait(900);
await g.page.evaluate(() => window.ferralia.game.scene.getScene('game').player.hurt(1, 0));
await g.wait(2200);
await g.shot('muerte');
check('pantalla de derrota visible', await g.page.evaluate(() => Boolean(window.ferralia.game.scene.getScene('ui').death)));
await g.tap('Enter');
await g.wait(1500);
const back = await g.info();
check('vuelve al punto de guardado con vida completa', back.room === 'dump' && back.hp === 5 && !back.frozen);

// Cada objeto tiene un nombre propio, y los engranajes completan vidas enteras.
const things = await g.page.evaluate(() => [...window.ferralia.rooms.values()].flatMap(({ pickups = [] }) => pickups.map(({ id, kind }) => ({ id, kind }))));
const twice = things.map(({ id }) => id).filter((id, i, all) => all.indexOf(id) !== i);
check(`ningún objeto se repite ${twice}`, !twice.length);
const errands = await g.page.evaluate(() => window.ferralia.quests.map(({ id }) => id));
const same = errands.filter((id, i, all) => all.indexOf(id) !== i);
check(`ninguna misión se repite ${same}`, !same.length);
const gears = things.filter(({ kind }) => kind === 'gear').length;
check(`los engranajes suman vidas enteras (${gears})`, gears % 4 === 0);

// Veta Hueca: caminar no hace caer el techo; un golpe que acierta, sí. Quieto, la puerta de silencio se abre; golpeando, no.
const QUARRY = ['ch5.done', 'C6-01', 'C6-02', 'C6-03', 'C6-03-fall', 'C6-gate', 'C6-04', 'heap.dead', 'grit.dead', 'C6-08', 'C6-hush'];
const rocks = () => g.page.evaluate(() => window.ferralia.game.scene.getScene('game').rocks.filter(({ mode }) => ['fall', 'gone'].includes(mode)).length);
await g.enter('j_crack', 'door', { abilities: ['dash'], flags: QUARRY });
await g.skipTalk();
await g.page.evaluate(() => {
  const scene = window.ferralia.game.scene.getScene('game');
  [...scene.combat.enemies].forEach((enemy) => (scene.combat.retire(enemy), enemy.destroy()));
  scene.miri?.destroy();
});
await g.page.evaluate(() => {
  const { game, rooms } = window.ferralia;
  const [[x, , w]] = rooms.get('j_crack').loose;
  const scene = game.scene.getScene('game');
  scene.player.body.reset((x - 4) * 16, 19 * 16);
  window.span = [x, w];
});
await g.page.evaluate(() => window.ferralia.input.touch('right', true));
await g.wait(1500);
await g.page.evaluate(() => window.ferralia.input.touch('right', false));
check('caminar no hace caer el techo', (await rocks()) === 0);
await g.page.evaluate(() => {
  const { player, noise } = window.ferralia.game.scene.getScene('game');
  noise.make(player.x, player.y - 20, 150);
});
await g.wait(200);
check('el techo avisa antes de caer', (await rocks()) === 0);
await g.wait(2200);
check('el ruido hace caer el techo', (await rocks()) > 0);

const silent = async (noisy) => {
  await g.enter('tu_door', 'left', { abilities: ['dash'], flags: QUARRY });
  await g.skipTalk();
  await g.page.evaluate(() => {
    const { game, rooms } = window.ferralia;
    const [{ x, floor }] = rooms.get('tu_door').hushes;
    const { player } = game.scene.getScene('game');
    player.body.reset(x * 16, floor * 16);
  });
  for (let i = 0; i < 16; i++) {
    if (noisy && i % 4 === 0) await g.page.evaluate(() => {
      const { player, noise } = window.ferralia.game.scene.getScene('game');
      noise.make(player.x, player.y - 20, 150);
    });
    await g.wait(300);
  }
  return g.page.evaluate(() => window.ferralia.state.has(window.ferralia.rooms.get('tu_door').hushes[0].id));
};
check('la puerta de silencio se abre si nadie hace ruido', await silent(false));
check('la puerta de silencio no se abre con ruido', !(await silent(true)));

// Una sala más angosta que la pantalla deja el vacío a la vista al lado de la salida: parece un precipicio.
const narrow = await g.page.evaluate(() => [...window.ferralia.rooms.values()].filter(({ width, height }) => width < 40 || height * 16 < 360).map(({ id }) => id));
check(`ninguna sala es más chica que la pantalla ${narrow}`, !narrow.length);

// Los dos acabados de los dibujos se cambian en plena partida y comparten cada cuadro.
const art = await g.page.evaluate(() => {
  const { game, settings, applyArt } = window.ferralia;
  const { textures, player } = game.scene.getScene('game');
  const shown = () => player.frame.sourceIndex;
  const seen = [shown()];
  for (const classic of [true, false]) {
    settings.classicArt = classic;
    applyArt(textures);
    seen.push(shown());
  }
  const [fine, original] = textures.get('atlas').source;
  return { seen, same: fine.width === original.width && fine.height === original.height };
});
check('los dibujos cambian de acabado y vuelven', art.same && art.seen.join() === '0,1,0');

await g.browser.close();
if (g.errors.length) console.error(g.errors);
process.exit(failures.length || g.errors.length ? 1 : 0);
