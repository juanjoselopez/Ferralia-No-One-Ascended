/**
 * Lo que el jugador automático necesita saber del capítulo 6: puntales, vagonetas, cristales, puertas de silencio,
 * Cargas, Martillo y sus jefes. Se instala después de bot-refinery.mjs y antes que el bot.
 */
export function installQuarry() {
  const { state } = window.ferralia;
  const T = 16;
  const ACTIONS = ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark'];
  const clear = (press) => ACTIONS.forEach((action) => press(action, false));

  /** Va a una columna por el suelo que pisa y se queda mirando hacia `side`. Devuelve true cuando ya está. */
  function stand({ player, room, scene, walk, press, frame }, x, side = 0, by = 7) {
    const dx = x - player.x;
    const golem = Math.abs(dx) > 44 && scene.combat.enemies.some((enemy) => enemy.active && enemy.kind === 'golem' && Math.abs(enemy.x - player.x) < 44 && Math.abs(enemy.y - player.y) < 20);
    if (Math.abs(dx) > by || !player.grounded) {
      walk(Math.abs(dx) > 4 ? Math.sign(dx) : 0);
      const wall = room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6);
      const edge = player.grounded && !room.isSolid(player.x + Math.sign(dx) * 10, player.y + 4) && !room.isPlatform(player.x + Math.sign(dx) * 10, player.y + 4);
      press('jump', player.grounded ? (wall || edge || golem) && frame % 8 < 6 : player.body.velocity.y < 0 || golem);
      return false;
    }
    press('jump', false);
    if (side && player.facing !== side) return walk(side), false;
    walk(0);
    return true;
  }

  /** Alguien cerca, a la misma altura: lo encara y lo golpea. */
  function brawl({ player, combat, walk, press, pulse, follow }) {
    const near = combat.enemies.find((enemy) => enemy.active && enemy.kind !== 'golem' && Math.abs(enemy.x - player.x) < 50 && Math.abs(enemy.y - player.y) < 26);
    follow.tussle = near ? (follow.tussle ?? 0) + 1 : 0;
    if (!near || !player.grounded || follow.tussle % 400 > 300) return false;
    const side = Math.sign(near.x - player.x) || 1;
    walk(side !== player.facing ? side : 0);
    press('jump', false);
    pulse('attack', 16);
    return true;
  }

  const focus = (scene) => scene.lamp.on || scene.lamp.set(true);

  Object.assign(window.botModes, {
    /** Dispara a un puntal hasta que cae: [columna, fila, 'losa', suceso, lado]. */
    losa(it) {
      const { goal, press, pulse, next, follow } = it;
      if (state.has(goal[3])) {
        press('shoot', false);
        follow.waited = (follow.waited ?? 0) + 1;
        return follow.waited > 70 ? next() : undefined;
      }
      if (brawl(it)) return;
      if (stand(it, goal[0] * T, goal[4] ?? 1)) pulse('shoot', 20);
    },

    /** Se sube a la vagoneta y baja al llegar: [columna, fila, 'vagoneta', índice]. */
    vagoneta(it) {
      const { player, scene, goal, walk, press, frame, dx, up, next } = it;
      if (player.grounded && Math.abs(dx) < 24 && Math.abs(up) < 4) return next();
      const cart = scene.rafts[goal[3]];
      const gap = cart.x - player.x;
      const on = player.grounded && Math.abs(gap) < 34 && Math.abs(player.y - cart.y - 2) < 8;
      if (on) {
        const near = Math.abs(goal[0] * T - player.x) < 100;
        walk(near ? Math.sign(dx) : Math.abs(gap) > 8 ? Math.sign(gap) : 0);
        return press('jump', near && frame % 8 < 6);
      }
      if (brawl(it)) return;
      if (!player.grounded) return walk(Math.abs(gap) < 70 && Math.abs(dx) > 90 ? Math.sign(gap) : Math.sign(dx)), press('jump', player.body.velocity.y < 0);
      if (Math.abs(gap) > 92) return walk(0), press('jump', false);
      walk(Math.sign(gap));
      press('jump', Math.abs(gap) < 74 && frame % 8 < 6);
    },

    /** Hace cantar cristales: [columna, fila, 'canta', suceso, [[índice, columna, lado, fila], …]]. En orden si la puerta lo pide. */
    canta(it) {
      if (!state.has(it.goal[3]) && brawl(it)) return;
      const { player, scene, goal, walk, press, pulse, next, follow, frame } = it;
      const [, , , flag, plan] = goal;
      if (state.has(flag)) return scene.lamp.set(false), press('up', false), press('down', false), next();
      follow.note ??= 0;
      if (follow.gate !== flag) Object.assign(follow, { gate: flag, note: 0, held: 0 });
      const [index, column, side, row] = plan[follow.note % plan.length];
      const chime = scene.chimes[index];
      if (chime.rung === undefined) (chime.rung = 0), chime.onRing.push(() => chime.rung++);
      if (follow.held > 0 && chime.rung > follow.base) return Object.assign(follow, { note: follow.note + 1, held: 0 }), press('up', false), press('down', false);
      if (row !== undefined && Math.abs(player.y - row * T) > 5) {
        press('up', false);
        press('down', false);
        return window.botModes.sube({ ...it, goal: [column, row], dx: column * T - player.x, up: player.y - row * T, next: () => undefined });
      }
      if (!stand(it, column * T, side)) return press('up', false), press('down', false);
      // Antes de la Resonancia, los cristales solo contestan al ruido: un disparo alcanza.
      if (!state.can('chime')) return pulse('shoot', 24);
      focus(scene);
      if (!follow.held) follow.base = chime.singing ? chime.rung - 1 : chime.rung;
      follow.held++;
      const rise = player.y - 24 - chime.y;
      const flat = Math.abs(chime.x - player.x);
      press('up', rise > flat * 0.3);
      press('down', rise < -flat * 0.3);
      if (follow.held > 260) follow.held = 0;
      void pulse;
      void walk;
      void frame;
    },

    /** Salta hasta una repisa. */
    sube(it) {
      const { player, room, walk, press, frame, dx, up, next, route, follow } = it;
      if (player.grounded && Math.abs(dx) < 14 && Math.abs(up) < 5) return next();
      // Cayó más de lo que alcanza un salto: retoma desde el paso de esa altura.
      const leap = state.can('boots') ? 104 : 70;
      if (player.grounded && up > leap && route) {
        const back = route.slice(0, follow.step).findLastIndex(([, row]) => Math.abs(row * T - player.y) < 5);
        if (back >= 0) return void Object.assign(follow, { step: back, waited: 0 });
        // En una repisa que no está en la ruta: sigue por el paso más cercano que alcance de un salto.
        const near = route.map(([column, row], i) => ({ i, off: Math.abs(column * T - player.x), rise: player.y - row * T })).filter(({ rise, i }) => i <= follow.step && rise > 8 && rise < leap).sort((a, b) => a.off - b.off)[0];
        if (near && near.off < 200) return void Object.assign(follow, { step: near.i, waited: 0 });
      }
      walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
      const edge = !room.isSolid(player.x + Math.sign(dx) * 10, player.y + 4) && !room.isPlatform(player.x + Math.sign(dx) * 10, player.y + 4);
      const wall = room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6);
      if (player.grounded && up < -20 && Math.abs(dx) < 40 && room.isPlatform(player.x, player.y + 4)) return press('down', true), press('jump', frame % 10 < 5);
      press('down', false);
      if (player.grounded) return press('jump', frame % 8 < 6 && ((up > 8 && Math.abs(dx) < 120) || edge || wall));
      press('jump', !player.airJumpUsed && player.body.velocity.y > -30 && up > -6 ? frame % 4 < 2 : player.body.velocity.y < 0);
    },

    /** Se queda quieto hasta que la puerta se abre. */
    calla(it) {
      const { goal, next, press } = it;
      if (state.has(goal[3])) return next();
      if (brawl(it)) return;
      if (stand(it, goal[0] * T)) ['attack', 'shoot', 'dash', 'jump'].forEach((action) => press(action, false));
    },

    /** Clava una Carga sísmica y espera a que se abra. */
    sismo(it) {
      const { goal, press, next, frame, scene } = it;
      if (state.has(goal[3])) return press('down', false), press('shoot', false), next();
      if (!stand(it, goal[0] * T, goal[4] ?? 1)) return press('down', false), press('shoot', false);
      press('down', !scene.seismic.busy);
      press('shoot', !scene.seismic.busy && frame % 60 > 8);
    },

    /** Junta fuego con el golpe apretado y lo suelta contra una enredadera. */
    zarza(it) {
      const { goal, press, next, frame } = it;
      if (state.has(goal[3])) return press('attack', false), next();
      if (!stand(it, goal[0] * T, goal[4] ?? 1)) return press('attack', false);
      press('attack', frame % 70 < 52);
    },

    /** Golpe de Martillo hasta partir la roca. */
    martillo(it) {
      const { goal, press, next, frame } = it;
      if (state.has(goal[3])) return press('down', false), press('attack', false), next();
      if (!stand(it, goal[0] * T, goal[4] ?? 1)) return press('down', false), press('attack', false);
      press('down', true);
      press('attack', frame % 56 < 6);
    },
  });

  const errand = window.botErrand;
  window.botErrand = (id) => {
    if (!state.has('ch5.done')) return errand(id);
    if (id === 'u_camp') return state.has('C6-02') ? 'camp_hole' : null;
    if (id === 'y_square') return 'y_square';
    return errand(id);
  };

  const strikes = (it, x, reachPx = 42) => {
    const { player, walk, pulse } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > reachPx) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    else walk(0);
    if (Math.abs(dx) < reachPx + 14) pulse('attack', 16);
  };
  const dodge = (it) => {
    const { player, scene, press, frame } = it;
    const wave = scene.combat.hazards.list.find(({ sprite }) => sprite.anims?.currentAnim?.key === 'fx/wave' && Math.abs(sprite.x - player.x) < 58);
    if (wave || !player.grounded) press('jump', player.grounded ? frame % 6 < 4 : true);
    return Boolean(wave);
  };

  const FIGHTS = {
    /** Le quita las piedras a golpes; sin ellas, lo persigue. */
    'boss.heap': (it, boss) => {
      const { player, press, frame, walk } = it;
      dodge(it);
      const dx = boss.x - player.x;
      if (boss.anims.currentAnim?.key === 'heap/roll' && Math.abs(dx) < 120) return press('jump', player.grounded ? frame % 6 < 4 : true), walk(-Math.sign(boss.body.velocity.x) || 1);
      strikes(it, boss.x, boss.bare ? 30 : 50);
    },
    /** Hace cantar el cristal que quede detrás de él y golpea mientras se tapa los oídos. */
    'boss.grit': (it, boss) => {
      const { player, scene, walk, press, pulse } = it;
      dodge(it);
      if (boss.open) return press('up', false), strikes(it, boss.x, 34);
      const behind = (player.x - boss.x) * boss.facing < 0;
      if (behind && Math.abs(boss.x - player.x) < 70) return strikes(it, boss.x, 34);
      const chime = [...scene.chimes].sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
      const want = chime.x + (player.x < chime.x ? -70 : 70);
      if (Math.abs(boss.x - player.x) < 60) return press('dash', it.frame % 20 < 4), walk(player.x < 6 * T ? 1 : player.x > 34 * T ? -1 : -Math.sign(boss.x - player.x));
      if (Math.abs(want - player.x) > 30) return walk(Math.sign(want - player.x));
      if (Math.sign(chime.x - player.x) !== player.facing) return walk(Math.sign(chime.x - player.x));
      walk(0);
      if (!chime.singing && boss.cool < 0) pulse('shoot', 26);
    },
    /** Hace sonar la columna más lejana y lo golpea cuando queda clavado. */
    'boss.awoken': (it, boss) => {
      const { player, scene, walk, press, pulse, frame } = it;
      if (boss.stuck) return strikes(it, boss.x, 46);
      // Con el sonar sonando, nadie se mueve.
      if (boss.listening) return walk(0);
      const pillars = boss.pillars();
      if (!pillars.length) return walk(0);
      const goal = [...pillars].sort((a, b) => Math.abs(b - player.x) - Math.abs(a - player.x))[0];
      const spot = goal > 20 * T ? 5 * T : 35 * T;
      if (boss.visible && Math.abs(boss.x - player.x) < 110) return press('jump', player.grounded ? frame % 6 < 4 : true), walk(Math.sign(player.x - boss.x));
      if (Math.abs(spot - player.x) > 30) return walk(Math.sign(spot - player.x));
      if (Math.sign(goal - player.x) !== player.facing) return walk(Math.sign(goal - player.x));
      walk(0);
      if (!boss.visible) pulse('shoot', 30);
      void scene;
    },
    /** Salta ondas y golpea por la espalda o cuando queda clavada; en la segunda fase se cuelga de las repisas. */
    'boss.basalto': (it, boss) => {
      const { player, room, press, walk, frame } = it;
      dodge(it);
      const key = boss.anims.currentAnim?.key;
      if (boss.open && player.grounded && player.y < boss.y - 20) return press('down', true), press('jump', frame % 10 < 5);
      press('down', false);
      if (boss.open) return strikes(it, boss.x, 40);
      if (key === 'basalto/feel') {
        // Salta sin parar: en el aire no la siente.
        const onLedge = player.grounded && room.isPlatform(player.x, player.y + 4);
        if (onLedge) return walk(0), press('jump', false);
        const ledge = [7, 20, 33].map((column) => column * T).sort((a, b) => Math.abs(a - player.x) - Math.abs(b - player.x))[0];
        walk(Math.abs(ledge - player.x) > 6 ? Math.sign(ledge - player.x) : 0);
        return press('jump', player.grounded ? frame % 6 < 4 : !player.airJumpUsed && player.body.velocity.y > -30 ? frame % 4 < 2 : player.body.velocity.y < 0);
      }
      if (key === 'basalto/rush' && Math.abs(boss.x - player.x) < 120) return press('jump', player.grounded ? frame % 6 < 4 : true), walk(-Math.sign(boss.body.velocity.x) || 1);
      const behind = (player.x - boss.x) * boss.facing < 0;
      if (behind) return strikes(it, boss.x, 40);
      if (Math.abs(boss.x - player.x) < 96) walk(player.x < 5 * T ? 1 : player.x > 35 * T ? -1 : -Math.sign(boss.x - player.x));
    },
  };
  const older = window.botFights;
  window.botFights = (it, boss) => {
    const master = it.scene.combat.enemies.find((enemy) => FIGHTS[enemy.title]);
    if (!master) return older(it, boss);
    clear(it.press);
    FIGHTS[master.title]({ ...it, combat: it.scene.combat }, master);
    return true;
  };

  const tick = window.botTick;
  /** Escenas que piden algo: alumbrar a Basalto, sostener la viga y golpear la campana. */
  window.botTick = (it) => {
    const { scene, player, walk, press } = it;
    const id = scene.room.def.id;
    const frame = Math.floor(scene.time.now / 16);
    if (id === 'ba_beam' && player.frozen && state.has('C6-beam') && !state.has('C6-beam-end')) {
      press('up', frame % 200 < 170);
      return true;
    }
    if (id === 'ba_office' && state.has('basalto.beaten') && !state.has('basalto.dead') && !player.frozen) {
      clear(press);
      focus(scene);
      if (player.facing < 0) walk(1);
      press('up', frame % 80 < 24);
      return true;
    }
    if (id === 'y_bell' && state.has('C6-bell') && !state.has('C6-bell-end') && !player.frozen) {
      clear(press);
      const dx = 21 * T - player.x;
      if (Math.abs(dx) > 8) return walk(Math.sign(dx)), true;
      if (player.facing < 0) return walk(1), true;
      press('down', true);
      press('attack', frame % 60 < 6);
      return true;
    }
    return tick(it);
  };
}
