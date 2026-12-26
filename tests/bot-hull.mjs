/**
 * Lo que el jugador automático necesita saber del capítulo 9: grúas, contenedores que se hamacan, torretas, la Carrera límite y sus jefes.
 * Se instala después de bot-storm.mjs y antes que el bot.
 */
export function installHull() {
  const { state } = window.ferralia;
  const T = 16;
  const ACTIONS = ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark', 'arm', 'gun'];
  const clear = (press) => ACTIONS.forEach((action) => press(action, false));
  const named = (scene, start) => scene.children.list.filter((child) => child.active && child.frame?.name?.startsWith?.(start));

  const ground = ({ room, player, scene }, x) => room.isSolid(x, player.y + 4) || room.isPlatform(x, player.y + 4) || scene.barriers.some((item) => item.active && item.body?.enable && x > item.body.left && x < item.body.right && Math.abs(item.body.top - player.y) < 5);
  const wallAhead = ({ room, player, scene }, side) => {
    const x = player.x + side * 17;
    return room.isSolid(x, player.y - 6) || scene.barriers.some((item) => item.active && item.body?.enable && x > item.body.left && x < item.body.right && item.body.top < player.y - 6 && item.body.bottom > player.y - 20);
  };

  /** Va a una columna del suelo que pisa, saltando lo que haya en el medio. Devuelve true al llegar. */
  function stand(it, x, side = 0, by = 7) {
    const { player, walk, press, frame } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > by || !player.grounded) {
      walk(Math.abs(dx) > 4 ? Math.sign(dx) : 0);
      const hop = player.grounded && (wallAhead(it, Math.sign(dx)) || !ground(it, player.x + Math.sign(dx) * 10));
      press('jump', player.grounded ? hop && frame % 8 < 6 : player.body.velocity.y < 0 || (!player.airJumpUsed && wallAhead(it, Math.sign(dx)) && frame % 4 < 2));
      return false;
    }
    press('jump', false);
    if (side && player.facing !== side) return walk(side), false;
    walk(0);
    return true;
  }

  /** Saca del medio a quien esté encima. */
  function brawl({ player, combat, walk, press, pulse, follow }) {
    const near = combat.enemies.find((enemy) => enemy.active && Math.abs(enemy.x - player.x) < 54 && Math.abs(enemy.y - player.y) < 26);
    follow.tussle = near ? (follow.tussle ?? 0) + 1 : 0;
    if (!near || !player.grounded || follow.tussle % 400 > 300) return false;
    const side = Math.sign(near.x - player.x) || 1;
    walk(side !== player.facing ? side : 0);
    press('jump', false);
    pulse('attack', 16);
    return true;
  }

  Object.assign(window.botModes, {
    /** Golpea la palanca de una grúa hasta que la carga llega a su lugar: [columna, fila, 'palanca', id de la grúa, lugar]. */
    palanca(it) {
      const { goal, scene, pulse, press, next } = it;
      const { spots, size } = scene.room.def.cranes.find(({ id }) => id === goal[3]);
      const piece = named(scene, `prop/container/${size[0]}x${size[1]}`).find((child) => Math.abs(child.x - spots[goal[4]][0] * T) < 3 && Math.abs(child.y - spots[goal[4]][1] * T) < 3);
      const there = (state.data.dials[goal[3]] ?? 0) === goal[4];
      if (there) return press('attack', false), void (piece ? next() : stand(it, goal[0] * T));
      if (brawl(it)) return;
      if (stand(it, goal[0] * T - 18, 1)) pulse('attack', 60);
    },

    /** Gira una torreta y se queda del otro lado hasta que rompe algo: [columna donde espera, fila, 'torreta', suceso, columna de la torreta, hacia dónde]. */
    torreta(it) {
      const { goal, scene, pulse, press, next } = it;
      if (state.has(goal[3])) return press('attack', false), next();
      const gun = named(scene, 'prop/turret/').find(({ x }) => Math.abs(x - goal[4] * T) < 4);
      if ((gun.flipX ? -1 : 1) === goal[5]) return press('attack', false), void (brawl(it) || stand(it, goal[0] * T));
      if (stand(it, gun.x - goal[5] * 24, goal[5])) pulse('attack', 50);
    },

    /** Sube a un contenedor y salta con su envión: [columna, fila donde cae, 'hamaca', cuál, columna desde donde salta, otro contenedor donde caer]. */
    hamaca(it) {
      const { player, goal, scene, walk, press, frame, dx, up, next, follow, route } = it;
      const decks = scene.rafts;
      const deck = decks[goal[3]];
      const other = decks[goal[5]];
      const side = Math.sign((other?.x ?? goal[0] * T) - deck.x) || 1;
      const on = (raft) => player.grounded && Math.abs(player.y - raft.y) < 7 && Math.abs(player.x - raft.x) < 40;
      // Puede pasar de largo, caerse o irse en una pinza: el suelo firme que pisa dice en qué paso está.
      if (player.grounded && !decks.some(on) && !decks.includes(player.held)) {
        const known = route.map(([column, row, , , , raft], i) => ({ i, off: Math.abs(column * T - player.x), firm: raft === undefined && Math.abs(row * T - player.y) < 4 })).filter(({ firm }) => firm);
        const here = known.sort((a, b) => a.off - b.off)[0];
        if (here && here.i + 1 !== follow.step) return void Object.assign(follow, { step: here.i + 1, waited: 0, flung: false });
      }
      if (other ? on(other) : player.grounded && Math.abs(dx) < 40 && Math.abs(up) < 5) return next();
      const riding = on(deck);
      if (riding) {
        follow.flung = false;
        // Se corre hacia el borde y espera a que vaya rápido hacia donde quiere ir.
        const edge = deck.x + side * 20 - player.x;
        walk(Math.abs(edge) > 5 ? Math.sign(edge) : 0);
        const close = !other || Math.abs(other.x - deck.x) < 15 * T;
        // Para caer en otro contenedor, espera a que los dos se acerquen.
        const meets = !other || Math.abs(other.x + other.body.velocity.x * 0.5 - (deck.x + side * 330 * 0.5)) < 60;
        const { x: pivot, length, degrees, ms } = scene.room.def.swings[goal[3]];
        // Para subir conviene saltar cerca de la punta; para llegar lejos, apenas pasado el medio: antes, el contenedor lo alcanza.
        const high = player.y - goal[1] * T > 70;
        const top = ((length * T * degrees * Math.PI) / 180) * ((Math.PI * 2000) / ms);
        const go = other ? close && meets : high ? deck.body.velocity.x * side > top * 0.3 && (deck.x - pivot * T) * side > 3 * T : deck.body.velocity.x * side > top * 0.8 && (deck.x - pivot * T) * side > 0;
        if (go) walk(side), (follow.flung = true);
        return press('jump', go);
      }
      if (!player.grounded) {
        const goalX = follow.flung ? (other?.x ?? goal[0] * T) : deck.x;
        const goalY = follow.flung ? (other?.y ?? goal[1] * T) : deck.y;
        const way = goalX + (follow.flung && other ? other.body.velocity.x * 0.25 : 0) - player.x;
        walk(Math.abs(way) > 6 ? Math.sign(way) : 0);
        const low = player.y > goalY + (Math.abs(way) > 40 ? -6 : 10);
        return press('jump', player.body.velocity.y < -20 ? true : !player.airJumpUsed && low && player.body.velocity.y > -10 ? frame % 4 < 2 : player.body.velocity.y < 0);
      }
      follow.flung = false;
      if (brawl(it) || !stand(it, goal[4] * T)) return;
      // Salta cuando el contenedor viene hacia él y está cerca.
      const gap = Math.abs(deck.x - player.x);
      const coming = deck.body.velocity.x * Math.sign(player.x - deck.x) > 0;
      if (gap < 128 && coming) walk(Math.sign(deck.x - player.x)), press('jump', true);
    },

    /** Usa una carga como ascensor: golpea la palanca, se sube y salta al pasar cerca: [columna, fila, 'monta', id de la grúa, columna de la palanca]. */
    monta(it) {
      const { player, goal, scene, walk, press, pulse, frame, dx, up, next, follow } = it;
      if (player.grounded && Math.abs(dx) < 44 && Math.abs(up) < 5) return next();
      const { size: [w, h], spots } = scene.room.def.cranes.find(({ id }) => id === goal[3]);
      const piece = named(scene, `prop/container/${w}x${h}`).find((child) => child.body && !child.body.checkCollision?.none && child.originX === 0);
      const [half, middle] = [(w * T) / 2, piece.x + (w * T) / 2];
      const parked = spots.some(([x, y]) => Math.abs(piece.x - x * T) < 2 && Math.abs(piece.y - y * T) < 2);
      const riding = player.grounded && Math.abs(player.y - piece.y) < 7 && Math.abs(player.x - middle) < half + 6;
      const dial = state.data.dials[goal[3]] ?? 0;
      const hop = (x, y, by) => {
        const way = x - player.x;
        walk(Math.abs(way) > 6 ? Math.sign(way) : 0);
        press('jump', player.grounded ? Math.abs(way) < by && frame % 10 < 8 : player.body.velocity.y < -20 || (!player.airJumpUsed && player.y > y - 4 && frame % 4 < 2));
      };
      if (follow.mode === 'subir') {
        press('attack', false);
        if (riding && !parked) follow.mode = 'viajar';
        else if (!riding && piece.y < player.y - h * T - 40) follow.mode = 'tirar';
        return hop(middle, piece.y, half + 34);
      }
      if (follow.mode === 'viajar') {
        if (parked) return void (follow.mode = 'tirar');
        const side = Math.sign(dx);
        const edge = middle + side * (half - 9) - player.x;
        const ready = Math.abs(dx) < 150 && up < -14;
        // Al subir, los pies se despegan un cuadro sí y otro no: eso no es haberse bajado.
        follow.air = riding ? 0 : (follow.air ?? 0) + 1;
        if (ready || follow.air > 9) return hop(goal[0] * T, goal[1] * T, 200);
        press('jump', false);
        return walk(Math.abs(edge) > 5 ? Math.sign(edge) : 0);
      }
      // Tirar: espera a que la carga esté quieta y va hasta la palanca.
      if (follow.dial !== undefined && follow.dial !== dial) {
        follow.dial = undefined;
        if (Math.abs(middle - goal[4] * T) < 12 * T) return void (follow.mode = 'subir');
      }
      if (!stand(it, goal[4] * T - 16, 1) || !parked) return press('attack', false);
      follow.dial = dial;
      pulse('attack', 40);
    },

    /** Golpea una manija que está más alta: [columna, fila, 'manija', suceso]. */
    manija(it) {
      const { player, goal, pulse, press, next, frame } = it;
      if (state.has(goal[3])) return press('attack', false), press('jump', false), next();
      if (player.grounded && brawl(it)) return;
      if (player.grounded && !stand(it, goal[0] * T - 14, 1)) return press('attack', false);
      press('jump', player.grounded ? frame % 40 < 20 : player.body.velocity.y < 0);
      pulse('attack', 14);
    },

    /** Corre a fondo hasta una columna: [columna, fila, 'corre', cuadros que retrocede]. Si algo la frena, toma distancia otra vez. */
    corre(it) {
      const { player, goal, walk, press, dx, up, next, follow } = it;
      const side = Math.sign(dx) || 1;
      if (player.grounded && Math.abs(dx) < 18 && Math.abs(up) < 5) return press('dash', false), next();
      // Se cayó al agua: sale del lado por donde venía y vuelve a tomar carrera.
      if (player.wade.medium === 'water' || follow.wet > 0) {
        follow.wet = player.wade.medium === 'water' ? 40 : follow.wet - 1;
        press('dash', false);
        walk(-side);
        press('jump', it.frame % 12 < 8);
        if (follow.wet === 1) follow.back = 60;
        return;
      }
      if (follow.back > 0) {
        follow.back--;
        press('dash', false);
        press('jump', false);
        return walk(-side);
      }
      const stopped = player.grounded && Math.abs(player.x - (follow.lastX ?? 0)) < 0.4;
      follow.lastX = player.x;
      follow.still = stopped ? (follow.still ?? 0) + 1 : 0;
      if (follow.still > 26) return void Object.assign(follow, { back: goal[3] ?? 70, still: 0 });
      walk(side);
      press('jump', false);
      press('dash', player.facing === side);
    },

    /** Dispara el Riel hacia un lado hasta que algo cede: [columna, fila, 'riel', suceso, lado]. */
    riel(it) {
      const { goal, press, pulse, next, scene } = it;
      if (state.has(goal[3])) return press('shoot', false), next();
      if (state.data.ranged !== 'rail') return press('shoot', false), pulse('gun', 20);
      void scene;
      if (stand(it, goal[0] * T, goal[4], 12)) pulse('shoot', 30);
    },

    /** Lee lo que haya en el lugar hasta que ocurre algo: [columna, fila, 'mira', suceso]. */
    mira(it) {
      const { goal, pulse, press, next } = it;
      if (state.has(goal[3])) return press('interact', false), next();
      if (stand(it, goal[0] * T)) pulse('interact', 20);
    },
  });

  // -------------------------------------------------------------- jefes

  const strikes = (it, x, reachPx = 42) => {
    const { player, walk, pulse } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > reachPx) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    else walk(0);
    if (Math.abs(dx) < reachPx + 14) pulse('attack', 16);
  };
  /** Algo rueda o corre por el suelo hacia Rook. */
  const hops = (it, by = 62) => {
    const { player, scene, press, frame } = it;
    const low = scene.combat.hazards.list.find(({ sprite }) => Math.abs(sprite.x - player.x) < by && sprite.y > player.y - 40 && sprite.y < player.y + 8 && !sprite.frame?.name?.startsWith?.('fx/slab'));
    if (low || !player.grounded) press('jump', player.grounded ? frame % 6 < 5 : player.body.velocity.y < 0);
    return Boolean(low);
  };

  /** En la botadura: ya tiene distancia y viene corriendo. */
  let charging = false;

  const FIGHTS = {
    /** Se pega a una torreta para que las otras le den; con el ojo abierto, golpea el puente. */
    'boss.hulk': (it, boss) => {
      const { player, scene, walk, press, frame } = it;
      const guns = scene.combat.enemies.filter((enemy) => enemy !== boss && !enemy.broken);
      const low = guns.find(({ y }) => y > 17 * T);
      if (low) return void (stand(it, low.x - 34, 1, 6) && it.pulse('attack', 18));
      if (guns.length > 1) {
        // Arriba a la izquierda, por la tabla chica.
        const high = guns.find(({ y }) => y < 11 * T && y > 7 * T);
        const goal = player.y > 13 * T ? [11, 12] : [6.6, 9];
        const dx = goal[0] * T - player.x;
        if (player.grounded && Math.abs(player.y - 9 * T) < 4) return void (stand(it, high.x + 34, -1, 6) && it.pulse('attack', 18));
        walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
        return press('jump', player.grounded ? Math.abs(dx) < 60 && frame % 8 < 6 : player.body.velocity.y < 0 || (!player.airJumpUsed && player.body.velocity.y > -30 && frame % 4 < 2));
      }
      hops(it);
      strikes(it, boss.x - 40, 30);
    },
    'boss.remache': (it, boss) => {
      hops(it, 40);
      strikes(it, boss.x, 40);
    },
    /** De a uno, empezando por quien esté más cerca. */
    'boss.buyers': (it, boss) => {
      const { player } = it;
      const target = boss.buyers.filter((buyer) => !buyer.down).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
      if (!target) return;
      hops(it, 46);
      strikes(it, target.x, 36);
    },
    /** De frente rebota: pasa por encima y golpea de atrás; en la rampa, embiste. */
    'boss.harrow': (it, boss) => {
      const { player, walk, press, frame, scene } = it;
      const danger = hops(it, 58);
      const front = boss.facing === Math.sign(player.x - boss.x);
      const near = Math.abs(player.x - boss.x) < 90;
      if (scene.room.def.id === 'al_deck' && state.has('harrow.1')) {
        // De atrás no se cubre. De frente, toma carrera desde abajo y lo levanta del suelo.
        if (player.x < boss.x + 10) return (charging = false), press('dash', false), strikes(it, boss.x, 44);
        if (boss.dazed) return (charging = false), press('dash', false), strikes(it, boss.x, 40);
        if (player.x > 29 * T) charging = true;
        else if (player.x < boss.x + 58) charging = false;
        walk(charging ? -1 : 1);
        return press('dash', charging && player.facing < 0);
      }
      if (front && near && !boss.dazed && player.grounded && !danger) {
        walk(Math.sign(boss.x - player.x));
        return press('jump', frame % 8 < 6);
      }
      if (!player.grounded) {
        walk(Math.sign(boss.x - player.x) || player.facing);
        return press('jump', player.body.velocity.y < 0 || (!player.airJumpUsed && frame % 4 < 2));
      }
      strikes(it, boss.x, 44);
    },
  };
  const older = window.botFights;
  window.botFights = (it, boss) => {
    const master = it.scene.combat.enemies.find((enemy) => FIGHTS[enemy.title]);
    if (!master) return older(it, boss);
    clear(it.press);
    FIGHTS[master.title]({ ...it, room: it.scene.room, combat: it.scene.combat }, master);
    return true;
  };

  // ------------------------------------------------------------ encargos

  const errand = window.botErrand;
  window.botErrand = (id) => {
    if (!state.has('ch8.done')) return errand(id);
    const go = (room, spawn) => window.ferralia.game.scene.getScene('game').travel({ room, spawn, by: 'fade' });
    if (id === 'lantern' && state.has('C9-01') && !state.has('C9-02')) return go('s_quay', 'right'), 'va_shore';
    if (id === 's_quay') return 'quay_dredge';
    if (id === 'gr_stand') return state.has('C9-ines') ? 'stand_dock' : 'gr_stand';
    if (id === 'di_tarp') return state.has('C9-part-2') ? 'tarp_slip' : state.has('C9-08') ? 'tarp_down' : 'di_tarp';
    if (id === 'cu_quay') return ['C9-rec-1', 'C9-rec-2', 'C9-rec-3', 'C9-rec-4'].every((talk) => state.has(talk)) ? 'quay_deck' : `quay_${[1, 2, 3, 4].find((n) => !state.has(`C9-rec-${n}`))}`;
    if (/^cu_\d$/.test(id)) return state.has(`C9-rec-${id.at(-1)}`) ? 'hull_back' : id;
    return errand(id);
  };
}
