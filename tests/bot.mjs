/**
 * Jugador automático. Corre dentro de la página y decide en cada cuadro con las mismas
 * acciones que un jugador: moverse, saltar, golpear, disparar e impulsarse.
 */
export function installBot({ immortal }) {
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

  /**
   * Rutas del Subsuelo. Cada paso es [columna, fila, modo]: sin modo, pisar ahí; «boya» rebota
   * en picada; «balsa» espera una y cruza en ella; «vapor» sube hasta esa fila; «aire» sube planeando y «planea» llega hasta pisar ahí; «muro+» y «muro-» trepan por la derecha o la izquierda hasta esa fila; «chispa» enciende un nodo y, si se nombra, espera su suceso.
   */
  const ROUTES = {
    u_gate: [[34, 8], [22, 11], [18, 14], [13, 17], [10, 20], [23, 20], [27, 23], [32, 26], [36, 29], [17, 29], [12, 31], [6, 34], [11, 37], [6, 40], [12, 43], [6, 46], [0, 46]],
    u_pipes: [[80, 21], [68.6, 21], [64, 20.4, 'boya'], [58.5, 20.4, 'boya'], [52, 21], [36.6, 21], [31, 20.4, 'boya'], [26.5, 20.2, 'boya'], [22, 19], [20.4, 19], [15, 20.4, 'boya'], [8, 21], [0, 21]],
    u_works: [[45, 13], [28, 15], [25, 20, 'chispa', 'works.upper'], [34.5, 20], [38, 23], [40, 32], [25, 32, 'chispa', 'works.lower'], [4, 32], [0, 32]],
    u_lock: [[39, 13], [28, 13], [22, 16], [27, 22], [31, 22], [36, 40], [31.4, 40], [11, 40, 'balsa'], [7.5, 23, 'vapor'], [3.5, 26], [0, 26]],
    u_archive: [[39, 32], [10, 32], [7, 29], [8, 26], [14, 23], [31, 23, 'chispa'], [36, 20], [29, 17], [22, 15], [15, 13], [0, 13]],
    g_canyon: [[36, 44], [30, 41], [22, 38], [14, 35], [8, 32], [15, 29], [23, 26], [31, 23], [23, 20], [16, 17], [8, 14], [0, 14]],
    g_shrine: [[60, 38], [48, 38], [30, 7, 'aire'], [52, 15, 'planea'], [63, 15]],
    inn_north: [[25, 22], [21, 22], [21, -4, 'aire']],
    inn_cellar: [[25, 22], [61, 22, 'puerta']],
    cellar_west: [[40, 19], [29.5, 17], [26.8, 15], [26.5, 15, 'chispa', 'cellar.vault'], [7, 19, 'puerta']],
    cellar_east: [[40, 19], [41, 19, 'carga', 'cellar.pane'], [45, 19]],
    g_field: [[3, 22], [23, 19], [24, 16], [28, 13], [28.4, 13, 'gira', 0], [38, 22], [43, 22], [45.5, 19], [48.6, 17], [48.7, 17, 'gira', 1], [58.5, 19], [62.6, 17], [62.7, 17, 'gira', 2], [74, 22], [80, 22], [103, 22]],
    g_relay: [[3, 19], [13, 19, 'consola'], [66, 19], [72, 19], [87, 19]],
    g_tower: [[3, 56], [8, 40, 'aire'], [16, 42, 'planea'], [26, 39], [31, 36], [35, 33], [29, 30], [22, 28], [13, 26], [23, 9, 'aire'], [36, 14, 'planea'], [43, 14]],
    g_focus: [[3, 19], [20, 19], [29, 19, 'carga', 'focus.pane'], [40, 19], [48.5, 25]],
    g_mouth: [[40, 9], [34, 9], [8, 48, 'planea'], [0, 48]],
    g_signal: [[70, 19], [48, 19], [34, 19], [33.4, 19, 'recuerdo'], [5, 19], [0, 19]],
    g_gallery: [[98, 24], [90, 24], [89.4, 24, 'recuerdo'], [61, 24], [42, 24], [37, 24], [36.4, 24, 'recuerdo'], [32, 21], [24, 18], [17, 15], [10, 12], [0, 12]],
    g_doors: [[72, 19], [44, 19], [43.4, 19, 'chispa', 'doors.in'], [30, 19], [0, 19]],
    g_command: [[36, 19], [33, 19, 'puerta']],
    g_sunken: [[3, 24], [16.4, 24], [17, 24, 'recuerdo'], [44, 24], [55, 7, 'aire'], [63, 9, 'planea'], [70, 24], [87, 24, 'carga', 'sunken.pane'], [107, 24]],
    g_gate: [[3, 19], [41, 19], [70, 19, 'carga', 'crisol.gate'], [91, 19]],
    dorm_tower: [[74, 28], [63, 28], [69, 21], [83, 21]],
    f_first: [[3, 19], [14, 19], [22.5, 17], [34, 19], [44, 19, 'metal', 1, 24.5], [51, 22], [60, 22], [69, 22], [77, 19], [101, 19]],
    f_valves: [[3, 19], [12.8, 19, 'valvula', 0], [34, 19], [38.8, 19, 'valvula', 1], [76, 19], [79, 19, 'metal', 2, -20.6], [98, 19], [109, 19]],
    f_bellows: [[3, 19], [17, 19], [30, 19], [48, 19], [57, 18], [66, 18], [74.5, 18], [82, 19], [111, 19]],
    f_sluice: [[3, 50], [13.5, 47], [21.5, 44], [29.5, 41], [21.5, 38], [13.5, 35], [5.5, 32], [13.5, 29], [21.5, 26], [29.5, 23], [21.5, 20], [13.5, 17], [21.5, 14], [31, 12], [39, 12]],
    f_embers: [[3, 19], [15, 19], [23.5, 19, 'chispa', 'embers.root'], [47, 19]],
    f_hooks: [[3, 19], [12.5, 19], [52, 19, 'cadena'], [56, 19], [99, 19, 'cadena'], [111, 19]],
    f_reverse: [[3, 19], [8.6, 19, 'palanca', 'x'], [12.5, 19], [58, 19, 'cadena'], [59.6, 19, 'palanca', 'x'], [63.5, 19], [95, 19, 'cadena'], [107, 19]],
    f_lift: [[3, 54], [9.6, 54, 'palanca', 'y'], [13.4, 54], [28, 16, 'monta'], [39, 16]],
    f_bridge: [[3, 19], [34, 19, 'puerta']],
    t_facade: [[3, 72], [12, 72], [17, 66], [8, 60], [18, 54], [8, 48], [16, 42], [9, 36], [9, 19.5, 'aire'], [17, 22, 'planea'], [9, 16], [17, 12], [27, 8], [49, 8]],
    f_escape: [[3, 19], [40, 19, 'jaula', 'saved.1'], [86, 19, 'jaula', 'saved.2'], [126, 19, 'jaula', 'saved.3'], [174, 19]],
    u_climb: [[26, 56], [10, 56], [8, 40, 'muro-'], [4, 40], [0, 40]],
  };

  function follow({ player, combat, room }, id) {
    const route = ROUTES[id];
    ['spark', 'attack', 'down', 'up', 'dash', 'shoot'].forEach((action) => press(action, false));
    if (follow.id !== id) Object.assign(follow, { id, step: 1 });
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
      pulse('spark', 20);
      follow.waited = (follow.waited ?? 0) + 1;
      if (flag ? state.has(flag) : follow.waited > 30) Object.assign(follow, { step: follow.step + 1, waited: 0 });
      return;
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
        if (row > 0 ? pool.surface > row * 16 && pool.clock % pool.def.ms < pool.def.ms * 0.1 : pool.surface < -row * 16) follow.step++;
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
      if (player.grounded && Math.abs(up) < 4 && dx < 60) return void follow.step++;
      if (player.grounded && player.body.velocity.y >= 0) {
        // Elige la próxima bandeja que le quede a un salto.
        follow.pan = rafts.filter((item) => item.x - player.x > 45 && item.x - player.x < 210 && item.alpha > 0.8).sort((a, b) => a.x - b.x)[0];
        const land = dx < 200;
        // Una cadena rápida a favor se cabalga: la bandeja de adelante no se alcanza.
        const ride = rafts.find((item) => item.body.velocity.x > 90 && Math.abs(item.x - player.x) < 34 && Math.abs(item.y + 46 - player.y) < 6);
        if (ride && !land) return walk(Math.abs(ride.x - player.x) > 6 ? Math.sign(ride.x - player.x) : 0), press('jump', false);
        walk(follow.pan || land ? 1 : 0);
        return press('jump', Boolean(follow.pan || land) && frame % 4 !== 0);
      }
      const aim = dx < 200 ? dx : (follow.pan?.x ?? player.x) - player.x;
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
    if (player.grounded && Math.abs(dx) < 12 && Math.abs(up) < 4) follow.step++;
    else if (player.grounded && Math.abs(up) > 4) {
      // Cayó en otro nivel: retoma desde el paso más cercano de esa fila.
      // Nunca se salta algo que hay que accionar.
      const action = route.findIndex(([, , m], i) => i >= follow.step && ['chispa', 'puerta', 'consola', 'carga', 'gira', 'recuerdo', 'metal', 'valvula', 'palanca', 'cadena', 'monta', 'jaula'].includes(m));
      const same = route.map(([c, r, m], i) => ({ i, off: Math.abs(c * 16 - player.x), ok: Math.abs(r * 16 - player.y) < 4 && ((!m || m === 'chispa' || m === 'planea') && (action < 0 || i < action) || (i === action && m === 'chispa' && Math.abs(c * 16 - player.x) < 120)) }))
        .filter((point) => point.ok).sort((a, b) => a.off - b.off)[0];
      if (same && same.i > follow.step) follow.step = same.i;
      else if (same && same.i < follow.step && up > 72 && same.i < follow.step - 1) follow.step = same.i;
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
    if (!state.has('C2-back')) return ROUTES[id] ? id : null;
    if (id === 'f_dorm') return state.has('brakk.dead') ? 'dorm_tower' : null;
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
    if (scene.room.def.id === 'shaft') return climb(scene);
    const route = errand(scene.room.def.id);
    if (route) return follow(scene, route);
    const back = (scene.room.def.id === 'g_inn' && state.can('mantle')) || (state.has('order.dead') && ['g_wall', 'g_tracks', 'g_dunes'].includes(scene.room.def.id));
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
    const ambush = ['f_press', 't_hall'].includes(room.def.id) && frame - anchor.frame > 240;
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
        return press('shoot', !(boss.charging && player.charge.held > 640));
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

  function fight(scene, boss) {
    if (boss.coolers) return cool(scene, boss);
    if (boss.onStage) return audit(scene, boss);
    if (boss.phase_) return dig(scene, boss);
    if (boss.cars) return board(scene, boss);
    if (boss.perform) return duel(scene, boss);
    const { player, combat } = scene;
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
  };
  game.events.on('poststep', step);
  window.__s = () => follow.step;
  window.bot = { log, stop: () => (game.events.off('poststep', step), release()) };
}
