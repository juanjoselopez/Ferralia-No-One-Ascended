/**
 * Jugador automático. Corre dentro de la página y decide en cada cuadro con las mismas
 * acciones que un jugador: moverse, saltar, golpear, disparar e impulsarse.
 */
export function installBot({ immortal, routes: ROUTES }) {
  const { game, state, input } = window.ferralia;
  const held = new Map();
  const log = { hurts: 0, rooms: [] };
  let frame = 0;
  let anchor = { x: 0, y: 0, frame: 0 };
  let lastHp = state.data.hp;

  const press = (action, on) => {
    if (held.get(action) === on) return;
    held.set(action, on);
    input.touch(action, on);
  };
  const pulse = (action, every = 10) => press(action, frame % every < every / 2);
  const release = () => held.forEach((on, action) => on && press(action, false));

  const walk = (direction) => {
    press('right', direction > 0);
    press('left', direction < 0);
  };

  /** Puntos de paso del pozo: columna y fila donde pisar, en orden. */
  const CLIMB = [[11.5, 57], [19.5, 54], [30, 51], [20, 48], [16.5, 45], [8, 42], [25, 42], [36, 42], [36, 39], [36, 36], [36, 33], [29, 30],
    [16, 30], [6.5, 27], [13.5, 24], [6.5, 21], [14.5, 18], [23.5, 15], [31, 12]];

  function follow({ player, combat, room }, id) {
    const route = ROUTES[id];
    ['spark', 'attack', 'down', 'up', 'dash', 'shoot'].forEach((action) => press(action, false));
    if (follow.id !== id) Object.assign(follow, { id, step: 1 });
    // Un golpe de más vuelve a girar la rueda y el agua regresa: si lleva rato sin avanzar, repite ese paso.
    if (frame - anchor.frame > 700) {
      const { basins } = game.scene.getScene('game').water ?? {};
      const undone = route.findLastIndex(([, , kind, basin, level], i) => i < follow.step && kind === 'rueda' && Math.abs(basins[basin].goal - level * 16) > 2);
      if (undone >= 0) Object.assign(follow, { step: undone, waited: 0 }), (anchor.frame = frame);
    }
    // Un golpe interrumpido por el agua no giró la rueda: vuelve a intentarlo.
    if (frame - anchor.frame > 320) {
      const struck = route.findLastIndex(([, , kind], i) => i < follow.step && kind === 'golpea');
      if (struck >= 0) Object.assign(follow, { step: struck, waited: 0 }), (anchor.frame = frame);
    }
    const goal = route[follow.step];
    if (!goal) return walk(Math.sign(route.at(-1)[0] * 16 - player.x));
    const [column, row, mode, flag] = goal;
    const dx = column * 16 - player.x;
    const up = player.y - row * 16;
    const near = combat.enemies.find((enemy) => Math.abs(enemy.x - player.x) < 40 && enemy.y - player.y > -30 && enemy.y - player.y < 12);
    if (mode === 'chispa') {
      if (player.grounded && up > 20) return void follow.step--;
      if (Math.abs(dx) > 8 || !player.grounded) return walk(Math.sign(dx));
      walk(0);
      // Con el Foco encendido, V es Destello.
      const { lamp } = game.scene.getScene('game');
      if (lamp?.on) lamp.set(false);
      pulse('spark', 20);
      follow.waited = (follow.waited ?? 0) + 1;
      if (flag ? state.has(flag) : follow.waited > 30) Object.assign(follow, { step: follow.step + 1, waited: 0 });
      return;
    }
    const special = window.botModes?.[mode];
    if (special) {
      const scene = game.scene.getScene('game');
      return special({ idle: frame - anchor.frame, route, scene, player, room, combat, goal, follow, dx, up, frame, walk, press, pulse, next: () => Object.assign(follow, { step: follow.step + 1, waited: 0 }) });
    }
    const { recall, optics } = game.scene.getScene('game');
    if (['puerta', 'consola', 'carga', 'gira', 'recuerdo'].includes(mode)) {
      const there = Math.abs(dx) < (mode === 'gira' ? 5 : 10) && player.grounded;
      follow.waited = there ? (follow.waited ?? 0) + 1 : 0;
      const next = () => Object.assign(follow, { step: follow.step + 1, waited: 0 });
      if (!there) {
        walk(Math.sign(dx));
        // Un enemigo puede sacarlo del sitio: vuelve al paso anterior si cayó.
        if (player.grounded && up > 20) follow.step--;
        return press('jump', player.grounded ? room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6) && frame % 4 !== 0 : player.body.velocity.y < 0);
      }
      walk(0);
      press('jump', false);
      if (mode === 'puerta') return pulse('interact', 20);
      if (mode === 'consola') return follow.waited > 12 ? next() : press('interact', follow.waited > 4);
      if (mode === 'gira') {
        press('up', true);
        if (optics.mirrors[flag].tilt === -1) return next();
        return pulse('attack', 40);
      }
      if (mode === 'recuerdo') {
        if (recall.active && recall.left > 3800) return next();
        return press('spark', !recall.active && follow.waited % 60 < 45);
      }
      if (state.has(flag)) return next();
      if (player.facing < 0) return walk(1);
      return press('shoot', follow.waited % 70 < 56);
    }
    const { flood, water } = game.scene.getScene('game');
    const next = () => Object.assign(follow, { step: follow.step + 1, waited: 0 });
    if (mode === 'crecida' && player.grounded && Math.abs(dx) < 20 && Math.abs(up) < 4) {
      walk(Math.abs(dx) > 8 ? Math.sign(dx) : 0);
      press('jump', false);
      // Sale apenas pasó el agua: es cuando más tiempo hay.
      if (!flood || flood.held || (!flood.running && !flood.warning && flood.clock < 1600)) next();
      return;
    }
    if (mode === 'rueda') {
      const basin = water.basins[flag];
      if (Math.abs(basin.goal - goal[4] * 16) < 2) return next();
      if (Math.abs(dx) > 7) {
        walk(Math.sign(dx));
        return press('jump', player.grounded || player.wade.afloat ? room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6) && frame % 4 !== 0 : player.body.velocity.y < 0);
      }
      if (player.grounded && up < -20) {
        walk(0);
        press('down', true);
        return pulse('jump', 10);
      }
      walk(player.facing < 0 ? 1 : 0);
      press('jump', false);
      return pulse('attack', 40);
    }
    if (mode === 'congela') {
      if (water.falls[flag].frozen && water.falls[flag].left > 7600) return next();
      if (Math.abs(dx) > 40 || !player.grounded) {
        walk(Math.sign(dx));
        return press('jump', player.grounded ? room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6) && frame % 4 !== 0 : player.body.velocity.y < 0);
      }
      walk(0);
      press('jump', false);
      return pulse('spark', 120);
    }
    if (mode === 'trepa') {
      if (player.grounded && Math.abs(up) < 4) return next();
      // Se derritió a mitad de camino: vuelve a congelar.
      if (!water.falls[route[follow.step - 1][3]].frozen && player.grounded) return void follow.step--;
      walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
      return press('jump', player.grounded ? frame % 4 !== 0 : player.body.velocity.y < 0);
    }
    if (mode === 'bola') {
      if (dx < 6 && !player.roll.active) return next();
      walk(1);
      press('down', true);
      return pulse('dash', 8);
    }
    if (mode === 'lee') {
      if (state.has(flag)) return next();
      if (Math.abs(dx) > 10) return walk(Math.sign(dx));
      walk(0);
      return pulse('interact', 20);
    }
    if (mode === 'golpea' && player.grounded && Math.abs(dx) < 12 && Math.abs(up) < 4) {
      walk(0);
      const shut = game.scene.getScene('game').barriers.filter((item) => item.body?.enable).length;
      if (!follow.waited) follow.shut = shut;
      follow.waited = (follow.waited ?? 0) + 1;
      // Con un suceso anotado, insiste hasta que ocurra.
      if (follow.waited > 26 && (flag ? state.has(flag) : shut < follow.shut || follow.waited > 200)) return next();
      return pulse('attack', 12);
    }
    const { rafts, molten } = game.scene.getScene('game');
    if (mode === 'metal' || mode === 'valvula' || mode === 'palanca') {
      if (Math.abs(dx) > 5 || !player.grounded) {
        walk(Math.sign(dx));
        return press('jump', player.grounded ? room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6) : player.body.velocity.y < 0);
      }
      walk(0);
      press('jump', false);
      const pool = molten?.pools[flag];
      if (mode === 'metal') {
        const row = goal[4];
        // Positivo: espera a que baje de esa fila; negativo, a que suba.
        // Si algo que salta del metal lo tira siempre en el mismo momento, prueba un poco más tarde.
        const late = ((follow.retry ?? 0) % 3) * 0.07;
        const part = (pool.clock % pool.def.ms) / pool.def.ms;
        if (row > 0 ? pool.surface > row * 16 && part >= late && part < late + 0.1 : pool.surface < -row * 16) (follow.retry = (follow.retry ?? 0) + 1), follow.step++;
      } else if (mode === 'valvula') {
        if (pool.cold && pool.solid > 5400) return void follow.step++;
        pulse('attack', 40);
      } else {
        const pan = [...rafts].sort((a, b) => Math.abs(a.x - player.x - 60) - Math.abs(b.x - player.x - 60))[0];
        if (flag === 'x' ? pan.body.velocity.x > 10 : pan.body.velocity.y < -10) return void follow.step++;
        if (follow.step === 1 && player.facing < 0) return walk(1);
        pulse('attack', 60);
      }
      return;
    }
    if (mode === 'jaula') {
      if (state.has(flag)) return void follow.step++;
      if (Math.abs(dx) > 34) {
        walk(Math.sign(dx));
        return hop();
      }
      if (Math.sign(dx) !== player.facing) return walk(Math.sign(dx));
      walk(0);
      press('jump', false);
      return pulse('attack', 18);
    }
    if (mode === 'monta') {
      const pan = rafts.find((item) => player.grounded && Math.abs(item.x - player.x) < 30 && Math.abs(item.y + 46 - player.y) < 6);
      if (player.grounded && Math.abs(up) < 4 && Math.abs(dx) < 40) return void follow.step++;
      if (pan) {
        walk(up > -8 && up < 40 ? 1 : Math.abs(pan.x - player.x) > 5 ? Math.sign(pan.x - player.x) : 0);
        return press('jump', up > -8 && up < 40);
      }
      if (player.grounded) {
        const ready = rafts.some((item) => item.y + 46 - player.y > 30 && item.y + 46 - player.y < 66);
        walk(ready ? 1 : player.x > 13.9 * 16 ? -1 : 0);
        return press('jump', ready);
      }
      if (up < 60) {
        walk(1);
        return press('jump', true);
      }
      walk(Math.abs(rafts[0].x - player.x) > 5 ? Math.sign(rafts[0].x - player.x) : 0);
      return press('jump', player.body.velocity.y < 0);
    }
    if (mode === 'cadena') {
      const reach = flag ? 120 : 200;
      if (player.grounded && Math.abs(up) < 4 && dx < 60) return void follow.step++;
      if (player.grounded && player.body.velocity.y > -60) {
        // Elige la próxima bandeja que le quede a un salto.
        follow.pan = rafts.filter((item) => item.x - player.x > 45 && item.x - player.x < (flag ?? 210) && item.alpha > 0.8).sort((a, b) => a.x - b.x)[0];
        const land = dx < reach;
        // Una cadena rápida a favor se cabalga: la bandeja de adelante no se alcanza.
        const ride = rafts.find((item) => item.body.velocity.x > (flag ? 30 : 90) && Math.abs(item.x - player.x) < 34 && Math.abs(item.y + 46 - player.y) < 6);
        if (ride && !land) return walk(Math.abs(ride.x - player.x) > 6 ? Math.sign(ride.x - player.x) : 0), press('jump', false);
        walk(follow.pan || land ? 1 : 0);
        return press('jump', Boolean(follow.pan || land) && frame % 4 !== 0);
      }
      const aim = dx < reach ? dx : (follow.pan?.x ?? player.x) - player.x;
      walk(Math.abs(aim) > 6 ? Math.sign(aim) : 0);
      return press('jump', Math.abs(aim) > 26 || player.body.velocity.y < 0);
    }
    function hop() {
      const side = Math.sign(dx) * 16;
      const drop = !room.isSolid(player.x + side * 0.7, player.y + 4);
      if (player.grounded) press('jump', frame % 4 !== 0 && (drop || room.isSolid(player.x + side, player.y - 6)));
      else press('jump', true);
    }
    if (mode === 'aire' || mode === 'planea') {
      walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
      press('jump', player.grounded ? frame % 6 !== 0 : true);
      if (mode === 'aire' ? up < 0 : player.grounded && Math.abs(up) < 4) follow.step++;
      else if (mode === 'planea' && player.grounded && up > 80) follow.step--;
      return;
    }
    if (mode === 'vapor') {
      walk(Math.abs(dx) > 3 ? Math.sign(dx) : 0);
      press('jump', false);
      if (up < 0) follow.step++;
      return;
    }
    if (mode === 'balsa') {
      const raft = game.scene.getScene('game').rafts[0];
      const gap = raft.x - player.x;
      const riding = player.grounded && Math.abs(gap) < 42 && Math.abs(player.y - raft.y) < 8;
      if (Math.abs(dx) < 60 || (player.grounded && Math.abs(player.y - row * 16) < 3 && dx > -20)) {
        follow.step++;
        return;
      }
      if (riding) {
        const near = player.x - column * 16 < 90;
        walk(near ? -1 : Math.abs(gap) > 14 ? Math.sign(gap) : 0);
        return press('jump', near);
      }
      if (player.grounded) {
        const ready = gap < 0 && gap > -88 && raft.body.velocity.x > 0;
        walk(ready ? -1 : 0);
        return press('jump', ready);
      }
      walk(Math.abs(gap) > 8 && player.x > column * 16 + 70 ? Math.sign(gap) : -1);
      return press('jump', player.body.velocity.y < 0);
    }
    if (mode === 'boya') {
      walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
      press('jump', player.grounded ? frame % 4 !== 0 : true);
      const over = Math.abs(dx) < 12 && up < -14 && player.body.velocity.y > -40;
      press('down', over);
      press('attack', over && frame % 4 < 2);
      if (player.aerial.bouncing && Math.abs(dx) < 20) follow.step++;
      // Tras caer al agua, retoma desde la primera boya de la serie.
      if (player.grounded && Math.abs(dx) > 100 && route[follow.step - 1]?.[2] === 'boya') follow.step--;
      return;
    }
    if (mode?.startsWith('muro')) {
      walk(mode.endsWith('+') ? 1 : -1);
      press('jump', player.grounded ? frame % 6 !== 0 : player.aerial.grip ? frame % 6 < 3 : player.body.velocity.y < 0);
      if (up > -10) return;
      follow.step++;
      return;
    }
    if (player.grounded && Math.abs(dx) > 100 && route[follow.step - 1]?.[2] === 'boya') return void follow.step--;
    if ((player.grounded && Math.abs(dx) < 12 && Math.abs(up) < 4) || (player.wade.afloat && Math.abs(dx) < 12 && Math.abs(up) < 14)) follow.step++;
    else if (player.grounded && Math.abs(up) > 4) {
      // Cayó en otro nivel: retoma desde el paso más cercano de esa fila.
      // Nunca se salta algo que hay que accionar.
      const action = route.findIndex(([, , m], i) => i >= follow.step && ['chispa', 'puerta', 'consola', 'carga', 'gira', 'recuerdo', 'metal', 'valvula', 'palanca', 'cadena', 'monta', 'jaula', 'crecida', 'rueda', 'congela', 'trepa', 'bola', 'lee', 'golpea', ...Object.keys(window.botModes ?? {})].includes(m));
      // Tampoco vuelve atrás de una rueda ya girada: el agua cambió el camino.
      const turned = route.slice(0, follow.step).findLastIndex(([, , m]) => m === 'rueda');
      const same = route.map(([c, r, m], i) => ({ i, off: Math.abs(c * 16 - player.x), ok: Math.abs(r * 16 - player.y) < 4 && ((!m || m === 'chispa' || m === 'planea') && (action < 0 || i < action) || (i === action && m === 'chispa' && Math.abs(c * 16 - player.x) < 120)) }))
        .filter((point) => point.ok && point.i > turned).sort((a, b) => a.off - b.off)[0];
      if (same && same.i > follow.step) follow.step = same.i;
      else if (same && same.i < follow.step && up > 72 && same.i < follow.step - 1) follow.step = same.i;
    }
    // Flotando se salta igual que desde el suelo.
    if (player.wade.afloat && !player.grounded) {
      walk(Math.abs(dx) > 4 ? Math.sign(dx) : 0);
      return press('jump', frame % 12 < 9 && (up > 0 || room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6) || player.wade.medium === 'mud'));
    }
    // Si el metal lo devolvió a la orilla, espera otra vez a que baje.
    const [edgeX, , kind, index, level] = route[follow.step - 1] ?? [];
    if (kind === 'metal' && level > 0 && player.grounded && Math.abs(player.x - edgeX * 16) < 40 && molten.pools[index].surface < level * 16) return void follow.step--;
    // El destino está justo debajo de una plataforma: se deja caer.
    if (player.grounded && up < -20 && Math.abs(dx) < 16 && room.isPlatform(player.x, player.y + 4)) {
      walk(0);
      press('down', true);
      return pulse('jump', 10);
    }
    walk(Math.abs(dx) > 4 ? Math.sign(dx) : 0);
    // Quien se cubre de frente no cae a golpes: tras un rato, sigue de largo.
    follow.brawl = near ? (follow.brawl ?? 0) + 1 : 0;
    if (near && player.grounded && follow.brawl % 300 < 180) {
      walk(Math.sign(near.x - player.x) !== player.facing ? Math.sign(near.x - player.x) : 0);
      return pulse('attack', 18);
    }
    const wall = room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6) && Math.abs(dx) > 20;
    const ahead = player.x + Math.sign(dx) * 10;
    const edge = !room.isSolid(ahead, player.y + 4) && !room.isPlatform(ahead, player.y + 4) && up > -8;
    // Contra un Fuellero se espera a que termine de soplar.
    const gale = combat.enemies.find((enemy) => enemy.kind === 'bellows' && (enemy.mode !== 'rest' || enemy.time > 1200) && (enemy.x - player.x) * dx > 0 && Math.abs(enemy.x - player.x) < 210 && Math.abs(enemy.y - goal[1] * 16) < 60);
    if (gale && player.grounded && (edge || up > 8)) return walk(0), press('jump', false);
    // Recién despegado, el cuerpo aún figura en el suelo: soltar ahí recortaría el salto.
    if (player.grounded && player.body.velocity.y >= 0) press('jump', frame % 4 !== 0 && ((up > 8 && Math.abs(dx) < 110) || edge || wall));
    else press('jump', state.can('boots') && !player.airJumpUsed && player.body.velocity.y > -30 && up > -6 ? frame % 4 < 2 : player.body.velocity.y < 0);
    press('dash', frame % 4 < 2 && !player.grounded && player.body.velocity.y > 20 && Math.abs(dx) > 60 && Math.abs(up) < 70);
  }

  /** Salas que se recorren hacia la izquierda. */
  const WESTWARD = ['u_camp', 'u_station', 'u_webs', 'u_shrine', 'u_vault', 'u_canal', 'u_sump', 'u_junction', 'u_nest', 'u_throne', 'lantern',
    'g_door', 'g_flats', 'g_inn', 'g_dunes', 'g_tracks', 'g_wall', 'g_camp', 'g_pass', 'g_bunks', 'g_sap'];

  /** A dónde va según lo ya hecho en el Yermo: norte, abajo y al final hacia el agua. */
  function errand(id) {
    const fourth = window.botErrand?.(id);
    if (fourth) return fourth;
    if (state.has('C3-01')) {
      if (id === 'u_lock') return 'lock_river';
      if (id === 's_square') return state.has('C3-05') ? 'square_dam' : 'square_up';
      if (id === 'w_frost') return state.has('C3-recall-wheel') ? 'frost_up' : 'frost_town';
      return ROUTES[id] ? id : null;
    }
    if (!state.has('C2-back')) return ROUTES[id] ? id : null;
    if (id === 'f_dorm') return state.has('brakk.dead') ? 'dorm_tower' : null;
    // Terminado el capítulo 2, en el Parador esperan con la noticia del río.
    if (id === 'g_inn' && state.has('C2-15')) return 'inn_river';
    if (id === 'g_inn') return state.has('mirrors.done') ? 'inn_cellar' : 'inn_north';
    if (id === 'g_cellar') return state.has('order.dead') ? 'cellar_east' : 'cellar_west';
    return ROUTES[id] ? id : null;
  }

  function climb({ player }) {
    // Enciende los nodos al pasar junto a ellos.
    const row = Math.round(player.y / 16);
    const byNode = player.grounded && ((row === 30 && player.x < 12 * 16) || row === 18 || row === 12);
    press('spark', byNode && frame % 20 < 6);
    if (player.grounded) {
      // El punto más cercano de la fila que pisa indica por dónde va.
      const here = CLIMB.map(([column, row], i) => ({ i, off: Math.abs(player.x - column * 16), same: Math.abs(player.y - row * 16) < 3 }))
        .filter((point) => point.same)
        .sort((one, two) => one.off - two.off)[0];
      climb.goal = here ? here.i + 1 : 0;
    }
    const goal = CLIMB[climb.goal ?? 0];
    if (!goal) {
      walk(Math.abs(player.x - 36.4 * 16) < 8 ? 0 : Math.sign(36.4 * 16 - player.x));
      return pulse('interact', 20);
    }
    const dx = goal[0] * 16 - player.x;
    const up = player.y - goal[1] * 16;
    walk(Math.abs(dx) > 6 ? Math.sign(dx) : 0);
    const room = game.scene.getScene('game').room;
    const edge = !room.isSolid(player.x + Math.sign(dx) * 10, player.y + 4) && !room.isPlatform(player.x + Math.sign(dx) * 10, player.y + 4);
    if (player.grounded) press('jump', frame % 4 !== 0 && ((up > 8 && Math.abs(dx) < 100) || edge));
    else press('jump', player.body.velocity.y < 0);
    const beam = player.grounded && Math.abs(player.y - 42 * 16) < 3 && 30 * 16 - player.x > 10 && 30 * 16 - player.x < 44;
    press('dash', frame % 4 < 2 && (beam || (!player.grounded && player.body.velocity.y > 20 && Math.abs(dx) > 60 && Math.abs(up) < 60)));
  }

  function travel(scene) {
    if (scene.room.def.id === 'shaft' && !state.can('chime')) return climb(scene);
    // Del capítulo 3 al 4 se cruza el mundo por la red de Faros.
    if (state.has('ch3.done') && !state.has('C4-03')) {
      if (scene.room.def.id === 's_square' && !state.has('C4-01')) return scene.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
      if (scene.room.def.id === 'lantern' && state.has('C4-01')) return scene.travel({ room: 's_square', spawn: 'left', by: 'fade' });
    }
    const route = errand(scene.room.def.id);
    if (route) return follow(scene, route);
    // Del capítulo 4 al 5 se va al Andén, y del Andén en tren.
    if (scene.room.def.id === 'lantern' && state.has('C5-01') && !state.has('C5-03')) return scene.travel({ room: 'watch', spawn: 'beacon', by: 'fade' });
    // Los Faros ya se conocen entre ellos: el bot viaja como quien lo elige en el menú.
    if (scene.room.def.id === 'g_inn' && state.has('C3-beacons')) return scene.travel({ room: 'u_camp', spawn: 'beacon', by: 'fade' });
    const back = (scene.room.def.id === 'g_inn' && state.can('mantle') && !state.has('C2-15')) || (scene.room.def.id === 'u_camp' && state.has('C3-01')) || (state.has('order.dead') && ['g_wall', 'g_tracks', 'g_dunes'].includes(scene.room.def.id));
    const way = WESTWARD.includes(scene.room.def.id) && !back ? -1 : 1;
    const { player, room, combat } = scene;
    const ground = (dx, dy = 4) => room.isSolid(player.x + dx, player.y + dy) || room.isPlatform(player.x + dx, player.y + dy);
    const foe = combat.enemies
      // Quien está del otro lado de un muro no cuenta.
      .filter((enemy) => enemy.active && enemy.kind !== 'anvil' && !(enemy.kind === 'sapper' && enemy.mode !== 'up') && !(player.grounded && enemy.grounded && room.isSolid(player.x + Math.sign(enemy.x - player.x) * 16, player.y - 20) && Math.abs(enemy.x - player.x) > 24) && Math.abs(enemy.x - player.x) < 120 && Math.abs(enemy.y - player.y) < (['scorpion', 'roller', 'slag', 'bellows', 'welder', 'sentry'].includes(enemy.kind) ? 24 : 100))
      .sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];

    if (room.def.id === 'sink' && !state.has('sink.gate') && player.x > 49.6 * 16) {
      walk(player.x > 50.6 * 16 ? -1 : 0);
      press('up', true);
      return pulse('attack', 30);
    }
    if (room.def.id === 'roofs' && !state.has('roofs.gate') && player.x > 7.6 * 16) {
      walk(player.x > 9 * 16 ? -1 : 0);
      press('up', true);
      return pulse('shoot', 20);
    }
    if (room.def.id === 'chamber' && !state.can('dash') && player.x > 37 * 16) {
      walk(0);
      return pulse('interact', 20);
    }
    if (room.def.id === 'chamber' && state.can('spark') && !state.has('chamber.gate') && player.x > 70 * 16) {
      walk(0);
      return pulse('spark', 20);
    }
    press('spark', false);
    press('up', false);
    // Durante la defensa de Miri no se aleja de ella.
    const guarding = scene.miri?.mode === 'hack';
    if (guarding && !foe) return walk(player.x > 88 * 16 ? -1 : player.x < 84 * 16 ? 1 : 0);

    if (foe) {
      const dx = foe.x - player.x;
      const above = player.y - foe.y > 40;
      const shield = foe.anims?.currentAnim?.key.startsWith('shield');
      if (shield) {
        // Pasa por encima y golpea la espalda.
        const behind = Math.sign(player.x - foe.x) !== foe.facing;
        walk(behind && Math.abs(dx) < 26 ? 0 : behind ? Math.sign(dx) : foe.facing * -1);
        if (!behind && (Math.abs(dx) < 74 || room.isSolid(player.x + 16, player.y - 6))) press('jump', true);
        else press('jump', !player.grounded && player.body.velocity.y < 0);
        if (behind) {
          press(dx > 0 ? 'right' : 'left', true);
          pulse('attack', 18);
        }
        return;
      }
      if (foe.kind === 'roller') pulse('spark', 40);
      if (above) {
        press('up', true);
        pulse(Math.abs(dx) < 30 ? 'attack' : 'shoot', 14);
        return walk(Math.abs(dx) > 24 ? Math.sign(dx) : 0);
      }
      if (Math.abs(dx) < 46) {
        walk(Math.sign(dx) * (Math.abs(dx) < 26 ? -0 : 0));
        if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
        return pulse('attack', 18);
      }
      if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
      return pulse('shoot', 14);
    }
    press('attack', false);
    press('shoot', false);

    // Si la sala está cerrada, sale a buscar a quien falte.
    const ambush = ['f_press', 't_hall', 'l_camp'].includes(room.def.id) && frame - anchor.frame > 240;
    const target = (scene.locked || ambush) && combat.enemies.find((enemy) => enemy.active && enemy.kind !== 'anvil');
    if (target) return walk(Math.sign(target.x - player.x));

    walk(way);
    const wall = room.isSolid(player.x + 16 * way, player.y - 6);
    const gap = player.grounded && !ground(12 * way) && !room.isSolid(player.x + 12 * way, player.y + 40);
    const beam = room.def.id === 'chamber' && [48, 98].some((column) => column * 16 - player.x > 12 && column * 16 - player.x < 44);
    if (beam && player.grounded) {
      press('jump', false);
      return pulse('dash', 6);
    }
    if (player.grounded) press('jump', (wall || gap) && frame % 4 !== 0);
    else press('jump', player.body.velocity.y < 0 || wall);
    // En el aire, usa el Impulso cuando ya empieza a caer y no hay suelo debajo.
    const falling = !player.grounded && player.body.velocity.y > 60 && room.floorBelow(player.x, player.y) - player.y > 20;
    press('dash', state.can('dash') && falling && frame % 4 < 2);
  }

  /** La Caravana: salta el frente, corre por el techo hasta el enganche y, al final, esquiva la embestida. */
  function board({ player }, boss) {
    ['jump', 'attack', 'left', 'right', 'spark', 'shoot', 'up', 'down', 'dash'].forEach((action) => press(action, false));
    const hook = boss.cars.at(-1)?.hook;
    const front = boss.x + boss.facing * 50 - player.x;
    const coming = Math.sign(front) === -boss.facing;
    if (hook) {
      const dx = hook.x - player.x;
      const aboard = player.y < boss.y - 40 && player.grounded;
      if (aboard) {
        walk(Math.abs(dx) > 26 || Math.sign(dx) !== player.facing ? Math.sign(dx) : 0);
        if (Math.abs(dx) < 44) pulse('attack', 17);
        return;
      }
      if (!player.grounded) walk(-boss.facing);
      return press('jump', !player.grounded || (coming && Math.abs(front) < 60));
    }
    const dx = boss.x - player.x;
    if (Math.abs(boss.body.velocity.x) > 150) {
      if (!player.grounded) walk(-boss.facing);
      return press('jump', !player.grounded || (coming && Math.abs(front) < 60));
    }
    if (Math.abs(dx) > 66) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    pulse('attack', 17);
  }

  /** Jefes del capítulo 1: salta olas, corta el cable y abre la coraza. */
  function duel(scene, boss) {
    const { player, combat } = scene;
    ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark'].forEach((action) => press(action, false));
    const dx = boss.x - player.x;
    const danger = combat.hazards.list.find(({ sprite }) => ['fx/wave', 'fx/disc'].includes(sprite.anims.currentAnim?.key) && Math.abs(sprite.x - player.x) < 52);
    if (danger || !player.grounded) press('jump', true);
    pulse('spark', 90);
    if (boss.hanging && player.y - boss.y > 60) {
      walk(Math.abs(dx) > 14 ? Math.sign(dx) : 0);
      press('up', true);
      return pulse('shoot', 14);
    }
    if (Math.abs(dx) > 60) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    pulse('attack', 17);
  }

  /** El Rompecaravanas: en cada fase usa la habilidad que toca. */
  function dig(scene, boss) {
    const { player, recall } = scene;
    ['jump', 'attack', 'dash', 'up', 'down', 'left', 'right'].forEach((action) => press(action, false));
    const dx = boss.x - player.x;
    if (boss.phase_ === 2) {
      press('spark', false);
      if (boss.open) press('shoot', false);
      else {
        if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
        return press('shoot', !(boss.charging && player.gauntlet.charge.held > 640));
      }
    }
    if (boss.phase_ === 3) {
      press('spark', !recall.active && frame % 60 < 45);
      if (!recall.active) return walk(player.x < 5 * 16 || player.x > 34 * 16 ? 0 : player.x < 20 * 16 ? -1 : 1);
    }
    if (!boss.open) return;
    if (Math.abs(dx) > 62) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    const wave = scene.combat.hazards.list.find(({ sprite }) => sprite.anims.currentAnim?.key === 'fx/wave' && Math.abs(sprite.x - player.x) < 46);
    press('jump', Boolean(wave) || (!player.grounded && player.body.velocity.y < 0));
    pulse('attack', 17);
  }

  /** La Colada: espera bajo un enfriador, le dispara cuando sale y golpea el metal frío. */
  function cool(scene, boss) {
    const { player, combat } = scene;
    ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark'].forEach((action) => press(action, false));
    const dx = boss.x - player.x;
    if (boss.cold) {
      if (Math.abs(dx) > 44) walk(Math.sign(dx));
      else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
      return pulse('attack', 17);
    }
    const cooler = [...boss.coolers].filter(({ ready }) => ready < scene.time.now + 900).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
    if (!cooler) return;
    const side = cooler.x + (player.x < cooler.x ? -36 : 36) - player.x;
    if (Math.abs(side) > 5) return walk(Math.sign(side));
    if (!boss.hidden && Math.abs(boss.x - cooler.x) < 40 && boss.y < boss.floor - 60) {
      press('up', true);
      pulse('shoot', 20);
    }
    if (combat.hazards.list.some(({ sprite }) => Math.abs(sprite.x - player.x) < 30)) press('jump', true);
  }

  /** Ossia: la sigue a donde esté; sobre el horno cruza por las repisas con dos saltos. */
  function audit(scene, boss) {
    const { player } = scene;
    ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark'].forEach((action) => press(action, false));
    const dx = boss.x - player.x;
    const up = player.y - boss.y;
    if (boss.stage !== 2 || Math.abs(up) < 30) {
      if (Math.abs(dx) > 48) walk(Math.sign(dx));
      else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
      if (Math.abs(dx) < 60) pulse('attack', 17);
    } else walk(Math.abs(dx) > 20 ? Math.sign(dx) : 0);
    if (boss.stage !== 2) return press('jump', scene.combat.hazards.list.some(({ sprite }) => Math.abs(sprite.x - player.x) < 60 && sprite.visible));
    const { room } = scene;
    const edge = !room.isSolid(player.x + Math.sign(dx) * 10, player.y + 4) && !room.isPlatform(player.x + Math.sign(dx) * 10, player.y + 4);
    if (player.grounded) press('jump', frame % 4 !== 0 && Math.abs(dx) > 40 && (edge || up > 20));
    else press('jump', !player.airJumpUsed && player.body.velocity.y > -30 ? frame % 4 < 2 : player.body.velocity.y < 0 || Math.abs(dx) > 30);
  }

  /** Las tres ruedas del muro: va a la que falte y salta de repisa en repisa. */
  function open(scene, boss) {
    const { player, room } = scene;
    ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark'].forEach((action) => press(action, false));
    const goal = boss.wheels.filter((wheel) => !wheel.open).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
    if (!goal) return;
    const dx = goal.x - player.x;
    const up = player.y - goal.y;
    if (Math.abs(dx) < 24 && up < 60) return pulse('attack', 16);
    walk(Math.abs(dx) > 12 ? Math.sign(dx) : 0);
    const free = player.grounded || player.wade.afloat;
    const edge = !room.isSolid(player.x + Math.sign(dx) * 10, player.y + 4) && !room.isPlatform(player.x + Math.sign(dx) * 10, player.y + 4);
    if (free) press('jump', frame % 8 < 6 && (up > 46 || edge));
    else press('jump', !player.airJumpUsed && player.body.velocity.y > -30 ? frame % 4 < 2 : player.body.velocity.y < 0);
  }

  /** El Desagüe: espera en la repisa más cercana a que un barril lo atasque, y baja al agua a golpearlo. */
  function unclog({ player, room }, boss) {
    ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark'].forEach((action) => press(action, false));
    const dx = boss.x - player.x;
    if (boss.jammed) {
      if (Math.abs(dx) > 30 || Math.sign(dx) !== player.facing) walk(Math.sign(dx));
      if (player.wade.afloat) press('jump', frame % 14 < 8);
      return pulse('attack', 17);
    }
    const ledges = room.def.platforms.map(([x, y, w]) => ({ x: (x + w / 2) * 16, y: y * 16 }));
    const ledge = ledges.sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
    const gap = ledge.x - player.x;
    if (Math.abs(gap) > 8) walk(Math.sign(gap));
    if (player.y > ledge.y + 4) press('jump', player.grounded || player.wade.afloat ? frame % 14 < 8 : !player.airJumpUsed && player.body.velocity.y > -30 ? frame % 4 < 2 : player.body.velocity.y < 0);
  }

  function fight(scene, boss) {
    const { player, room } = scene;
    if (window.botFights?.({ scene, player, room, frame, walk, press, pulse }, boss)) return;
    if (boss.whirl) return unclog(scene, boss);
    if (boss.wheels) return open(scene, boss);
    if (boss.coolers) return cool(scene, boss);
    if (boss.onStage) return audit(scene, boss);
    if (boss.phase_) return dig(scene, boss);
    if (boss.cars) return board(scene, boss);
    if (boss.perform) return duel(scene, boss);
    const { combat } = scene;
    const dx = boss.x - player.x;
    const animation = boss.anims.currentAnim?.key ?? '';
    const fire = combat.hazards.list.find((hazard) => hazard.sprite.anims?.currentAnim?.key === 'fx/fire');
    ['jump', 'attack', 'shoot', 'dash', 'up', 'left', 'right'].forEach((action) => press(action, false));
    if (boss.phase === 'artillery') {
      const marks = combat.hazards.list.filter((hazard) => hazard.extra);
      const danger = marks.find((hazard) => Math.abs(hazard.extra.x - player.x) < 30);
      if (danger) return walk(Math.sign(player.x - danger.extra.x) || 1);
      if (Math.abs(dx) > 16) return walk(Math.sign(dx));
      press('up', true);
      return pulse('shoot', 12);
    }
    if (fire) {
      const gap = fire.sprite.x - player.x;
      if (Math.abs(gap) < 46) {
        walk(Math.sign(gap));
        return press('dash', true);
      }
      return Math.sign(gap) !== player.facing ? walk(Math.sign(gap)) : undefined;
    }
    if (animation === 'garm/stun' || animation === 'garm/idle') {
      if (Math.abs(dx) > 52) return walk(Math.sign(dx));
      if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
      return pulse('attack', 17);
    }
    if (animation === 'garm/run') {
      const speed = boss.body.velocity.x;
      const coming = Math.sign(speed) === Math.sign(player.x - boss.x) && Math.abs(speed) > 100;
      if (coming && Math.abs(dx) < 118) {
        walk(Math.sign(dx));
        return press('jump', true);
      }
      if (!player.grounded) {
        walk(Math.sign(dx) || 1);
        return press('jump', true);
      }
      return;
    }
    // Aviso de ataque: toma distancia.
    if (Math.abs(dx) < 170) walk(-Math.sign(dx) || 1);
    else pulse('shoot', 14);
    if (Math.abs(dx) < 80 && player.body.blocked.left | player.body.blocked.right) press('jump', true);
  }

  const step = () => {
    frame++;
    const scene = game.scene.getScene('game');
    const ui = game.scene.getScene('ui');
    if (!game.scene.isActive('game') || !scene.player?.active) return release();
    const id = scene.room.def.id;
    if (log.rooms.at(-1) !== id) log.rooms.push(id);
    if (state.data.hp < lastHp) log.hurts += lastHp - state.data.hp;
    if (immortal) state.data.hp = state.data.maxHp;
    lastHp = state.data.hp;
    // Un tropiezo no es un bloqueo: si lleva mucho en el mismo sitio, se abre paso.
    if (Math.abs(scene.player.x - anchor.x) > 60 || Math.abs(scene.player.y - anchor.y) > 60) anchor = { x: scene.player.x, y: scene.player.y, frame };
    if (ui.dialogue.open || ui.card) {
      release();
      return pulse('interact', 8);
    }
    press('interact', false);
    window.botTick && scene.flareClock === undefined && (scene.flareClock = 0);
    if (window.botTick?.({ scene, player: scene.player, walk, press })) return;
    if (scene.player.frozen) return release();
    const boss = scene.combat.enemies.find((enemy) => enemy.scripted);
    const idle = frame - anchor.frame;
    if (!boss && id === 'market' && idle > 900 && !scene.miri?.mode.startsWith('hack')) {
      release();
      walk(1);
      press('jump', frame % 50 < 25);
      if (idle > 1000) anchor.frame = frame;
      return;
    }
    if (boss) fight(scene, boss);
    else travel(scene);
    // En los Secaderos, Eco abre el humo cada tanto.
    if (!boss && /^k_/.test(id) && state.can('wind') && frame % 240 < 6) press('spark', true);
  };
  game.events.on('poststep', step);
  window.__s = () => follow.step;
  window.bot = { log, stop: () => (game.events.off('poststep', step), release()) };
}
