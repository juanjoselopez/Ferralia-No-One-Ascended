/**
 * Lo que el jugador automático necesita saber del capítulo 5: bombas, gas, llamaradas, Foco, vidrio, Taladro y sus jefes.
 * Se instala después de bot-mill.mjs y antes que el bot.
 */
export function installRefinery() {
  const { state } = window.ferralia;
  const T = 16;
  const landed = ({ player, dx, up }, by = 14) => player.grounded && Math.abs(dx) < by && Math.abs(up) < 4;
  const lampOn = (scene) => scene.lamp.on || (state.can('lamp') && scene.lamp.set(true));

  /** Segundo salto al caer, y planeo si falta distancia. */
  function glide({ player, walk, press, frame }, x, y) {
    const dx = x - player.x;
    walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
    const need = player.y - y > -10 || Math.abs(dx) > 60;
    press('jump', !player.airJumpUsed && player.body.velocity.y > -30 && need ? frame % 4 < 2 : player.body.velocity.y < 0 || Math.abs(dx) > 30);
  }

  /** Camina hasta una columna por el suelo que pisa. Devuelve true al llegar. */
  function reach({ player, room, walk, press, frame }, x, by = 8) {
    const dx = x - player.x;
    if (Math.abs(dx) < by && player.grounded) return walk(0), press('jump', false), true;
    walk(Math.sign(dx));
    const wall = room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6);
    const edge = player.grounded && !room.isSolid(player.x + Math.sign(dx) * 10, player.y + 4) && !room.isPlatform(player.x + Math.sign(dx) * 10, player.y + 4);
    const thorns = [14, 26, 38].some((far) => room.isSpike(player.x + Math.sign(dx) * far, player.y - 4)) || room.isSpike(player.x, player.y + 40);
    press('jump', player.grounded || player.wade.afloat ? (wall || edge || thorns || player.wade.afloat) && frame % 8 < 6 : player.body.velocity.y < 0 || thorns);
    return false;
  }

  /** Alguien cerca, a la misma altura: lo encara y lo golpea. */
  function brawl({ player, combat, walk, press, pulse, follow }) {
    const near = combat.enemies.find((enemy) => enemy.active && enemy.touchDamage && Math.abs(enemy.x - player.x) < 46 && Math.abs(enemy.y - player.y) < 26);
    follow.tussle = near ? (follow.tussle ?? 0) + 1 : 0;
    if (!near || !player.grounded || follow.tussle % 300 > 200) return false;
    const side = Math.sign(near.x - player.x) || 1;
    walk(side !== player.facing ? side : 0);
    press('jump', false);
    pulse('attack', 16);
    return true;
  }

  /** La llamarada que hay entre Rook y su destino, si está por salir o encendida. */
  function heat({ scene, player, goal }) {
    return (scene.room.def.flares ?? []).find(([x, floor, top, ms, offset]) => {
      if (state.has('pit.closed')) return false;
      const way = Math.sign(goal[0] * T - player.x);
      const gap = (x * T - player.x) * way;
      if (gap < -14 || gap > 52 || player.y < top * T || player.y > floor * T + 40) return false;
      const clock = (scene.flareClock ?? 0) + offset * ms;
      const rest = ms - 760 - 1150;
      // Lo que tarda en terminar de cruzar desde donde está.
      return clock % ms > rest - (gap + 24) * 6;
    });
  }

  Object.assign(window.botModes, {
    /** Espera la cabeza de una bomba, sube a ella y salta a [columna, fila] cuando está alta. */
    bomba(it) {
      const { player, scene, goal, walk, press, follow, frame, route } = it;
      if (landed(it, 26)) return (follow.riding = false), it.next();
      const head = scene.rafts[goal[3]];
      const on = player.grounded && Math.abs(player.x - head.x) < 38 && Math.abs(player.y - head.y - 3) < 8;
      const far = goal[0] * T - player.x;
      if (on) {
        follow.riding = true;
        const ready = head.y < goal[1] * T + 60 || head.body.velocity.y > 2;
        if (!ready) return walk(Math.abs(head.x - player.x) > 8 ? Math.sign(head.x - player.x) : 0), press('jump', false);
        walk(Math.sign(far));
        return press('jump', frame % 8 < 6);
      }
      if (!player.grounded && !player.wade.afloat) return glide(it, follow.riding ? goal[0] * T : head.x, follow.riding ? goal[1] * T : head.y);
      follow.riding = false;
      if (player.y - goal[1] * T > 200 && route[follow.step - 1] && Math.abs(player.y - route[follow.step - 1][1] * T) > 60 && !player.wade.afloat) follow.step--;
      const gap = head.x - player.x;
      if (Math.abs(gap) > 150) return reach(it, head.x - Math.sign(gap) * 60);
      const low = player.y - head.y < 92;
      const edge = !scene.room.isSolid(player.x + Math.sign(gap) * 14, player.y + 4) && !scene.room.isPlatform(player.x + Math.sign(gap) * 14, player.y + 4);
      walk(low || !edge ? Math.sign(gap) : 0);
      press('jump', low && (edge || Math.abs(gap) < 90 || player.wade.afloat) && frame % 8 < 6);
    },

    /** Dispara desde lejos hasta que pase lo nombrado. */
    gas(it) {
      const { player, goal, walk, press, pulse, next } = it;
      if (state.has(goal[3])) return press('shoot', false), next();
      if (!reach(it, goal[0] * T)) return;
      if (player.facing < 0) return walk(1);
      walk(0);
      press('up', false);
      pulse('shoot', 20);
    },

    /** Devuelve bombas andantes contra los tablones. */
    batea(it) {
      const { player, scene, combat, goal, walk, press, pulse, next } = it;
      if (state.has(goal[3])) return next();
      const bomb = combat.enemies.find((enemy) => enemy.kind === 'walker' && enemy.active && enemy.angle === 0);
      const wall = scene.room.def.boards.find(({ id }) => id === goal[3]).column * T;
      if (!bomb) return (it.follow.lured = false), press('jump', false), walk(Math.abs(wall - 60 - player.x) > 10 ? Math.sign(wall - 60 - player.x) : 0);
      // La atrae hacia los tablones; cuando ya alcanza, la salta y la golpea desde atrás.
      const ahead = bomb.x - player.x;
      it.follow.lured ||= wall - bomb.x < 135;
      if (!it.follow.lured) {
        press('jump', false);
        const spot = Math.min(bomb.x + 70, wall - 24);
        return walk(Math.abs(spot - player.x) > 8 ? Math.sign(spot - player.x) : 0);
      }
      if (ahead < (player.grounded ? 12 : 58)) return walk(-1), press('jump', player.grounded ? it.frame % 6 < 4 : true);
      press('jump', false);
      if (!player.grounded) return walk(0);
      if (player.facing < 0) return walk(1);
      walk(ahead > 38 ? 1 : 0);
      if (ahead < 50) pulse('attack', 14);
    },

    /** Camina hasta ahí esperando el descanso de las llamas. */
    quema(it) {
      const { player, room, goal, walk, press, frame, up, dx, next } = it;
      if (landed(it)) return next();
      // Cayó a otro piso: retoma desde el último paso a esa altura.
      if (player.grounded && up > 40) {
        const back = it.route.slice(0, it.follow.step).findLastIndex(([, r, m]) => m !== 'quema' && Math.abs(r * T - player.y) < 4);
        if (back >= 0 && back < it.follow.step - 1) return void (it.follow.step = back);
      }
      // O subió de más: sigue desde ahí.
      if (player.grounded && up < -40) {
        const ahead = it.route.findIndex(([, r, m], i) => i > it.follow.step && m !== 'quema' && Math.abs(r * T - player.y) < 4);
        if (ahead > 0 && ahead < it.follow.step + 4) return void (it.follow.step = ahead);
      }
      if (brawl(it)) return;
      if (player.grounded && heat(it)) return walk(0), press('jump', false);
      if (!player.grounded) return heat(it) ? (walk(-Math.sign(dx)), press('jump', false)) : glide(it, goal[0] * T, goal[1] * T);
      walk(Math.sign(dx));
      const wall = room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6);
      const edge = !room.isSolid(player.x + Math.sign(dx) * 10, player.y + 4) && !room.isPlatform(player.x + Math.sign(dx) * 10, player.y + 4);
      press('jump', frame % 8 < 6 && (wall || (edge && (up > -8 || Math.abs(dx) > 70)) || (up > 8 && Math.abs(dx) < 110)));
    },

    /** Alumbra un vidrio Hacedor y sube a él mientras aguanta. */
    vidrio(it) {
      const { player, scene, goal, walk, press, dx, up, frame, next, follow } = it;
      lampOn(scene);
      if (landed(it, 24)) return next();
      if (!player.grounded) return press('up', false), glide(it, goal[0] * T, goal[1] * T);
      if (up < -20 || up > 120) {
        const back = it.route.slice(0, follow.step).findLastIndex(([, r]) => Math.abs(r * T - player.y) < 4);
        if (back >= 0 && back < follow.step - 1) return void (follow.step = back + 1);
      }
      // Desde unos pasos: el haz inclinado alcanza lo que está arriba.
      const side = Math.sign(dx) || 1;
      const want = goal[0] * T - side * 74;
      const lit = [...scene.physics.world.staticBodies].some((body) => body.enable && body.gameObject?.frame?.name === 'prop/glint' && Math.abs(body.gameObject.x + 24 - goal[0] * T) < 30 && Math.abs(body.gameObject.y - goal[1] * T) < 10);
      if (lit && Math.abs(dx) < 110) return press('up', false), walk(side), press('jump', frame % 8 < 6);
      press('jump', false);
      if (Math.abs(want - player.x) > 14 && Math.abs(dx) > 100) return walk(Math.sign(want - player.x));
      if (Math.abs(dx) < 50) return walk(-side);
      if (player.facing !== side) return walk(side);
      walk(0);
      press('up', true);
    },

    /** Salta y cae en picada: el Taladro atraviesa el suelo. La fila es la del piso siguiente. */
    taladro(it) {
      const { player, goal, walk, press, frame, next } = it;
      if (player.grounded && Math.abs(player.y - goal[1] * T) < 5) return next();
      if (player.grounded) {
        if (!reach(it, goal[0] * T, 10)) return;
        return press('jump', frame % 10 < 7);
      }
      walk(Math.abs(goal[0] * T - player.x) > 6 ? Math.sign(goal[0] * T - player.x) : 0);
      const falling = player.body.velocity.y > -60;
      press('jump', !falling);
      press('down', falling);
      press('attack', falling && frame % 6 < 3);
    },

    /** Avanza con el Foco encendido; suelta un Destello si la fila se acerca y pelea lo que ya tiene cuerpo. */
    foco(it) {
      const { player, scene, combat, goal, walk, press, pulse, dx, frame, next } = it;
      lampOn(scene);
      if (landed(it)) return next();
      press('up', false);
      const foe = combat.enemies.filter((enemy) => enemy.active && Math.abs(enemy.x - player.x) < 60 && Math.abs(enemy.y - player.y) < 60).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
      if (foe?.solid) {
        if (Math.sign(foe.x - player.x) !== player.facing) return walk(Math.sign(foe.x - player.x));
        walk(Math.abs(foe.x - player.x) > 36 ? Math.sign(foe.x - player.x) : 0);
        press('jump', false);
        return pulse('attack', 16);
      }
      if (foe && !foe.solid && scene.lamp.shining && Math.abs(foe.x - player.x) < 54) pulse('spark', 60);
      else press('spark', false);
      void dx;
      void frame;
      reach(it, goal[0] * T);
    },
  });

  const errand = window.botErrand;
  window.botErrand = (id) => {
    if (!state.has('C5-01')) return errand(id);
    if (id === 'dock') return 'dock_train';
    if (id === 'o_gate') return state.has('C5-09') ? 'gate_lift' : state.can('lamp') ? 'gate_wing' : 'gate_yard';
    if (id === 'o_beacon') return state.can('lamp') ? 'beacon_back' : 'o_beacon';
    return errand(id);
  };

  const strikes = (it, x, reachPx = 44) => {
    const { player, walk, pulse, press } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > reachPx) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    else walk(0);
    if (Math.abs(dx) < reachPx + 14) pulse('attack', 16);
    press('up', false);
  };
  const clear = (press) => ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark'].forEach((action) => press(action, false));
  const mill = window.botFights;
  const FIGHTS = {
    /** Lo atrae sobre el gas y dispara desde lejos; aturdido, a golpes. */
    'boss.nodder': (it, boss) => {
      const { player, scene, walk, press, pulse } = it;
      if (boss.exposed) return strikes(it, boss.x, 50);
      const cloud = scene.gas.clouds.find(({ rect, full }) => full > 0.5 && boss.x + 31 > rect.x && boss.x - 31 < rect.x + rect.w);
      const inside = scene.gas.clouds.some(({ rect }) => player.x > rect.x - 30 && player.x < rect.x + rect.w + 30);
      const dx = boss.x - player.x;
      const away = player.x < 5 * T ? 1 : player.x > 35 * T ? -1 : -Math.sign(dx);
      if (inside) return walk(away);
      if (cloud) {
        if (Math.sign(dx) !== player.facing) return walk(Math.sign(dx));
        return pulse('shoot', 14);
      }
      if (Math.abs(dx) < 90) return walk(away), press('jump', Math.abs(dx) < 60);
      if (Math.abs(dx) > 170) walk(Math.sign(dx));
    },
    /** Alumbra de cerca; expuesto, a golpes. En la segunda mitad salta hacia donde goteó. */
    'boss.leak': (it, boss) => {
      const { player, scene, combat, walk, press, pulse, frame } = it;
      if (boss.exposed) return strikes(it, boss.x, 40);
      if (boss.vigor > 0.5) {
        lampOn(scene);
        const body = combat.enemies.find((enemy) => enemy.solid && Math.abs(enemy.x - player.x) < 60);
        if (body) return strikes(it, body.x, 34);
        const dx = boss.x - player.x;
        if (Math.abs(dx) > 120) walk(Math.sign(dx));
        else if (Math.abs(dx) < 64) walk(player.x < 4 * T ? 1 : player.x > 36 * T ? -1 : -Math.sign(dx));
        else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
        return;
      }
      const near = Math.abs(boss.x - player.x);
      if (boss.visible && near < 110) return press('jump', player.grounded ? frame % 6 < 4 : true);
      press('jump', !player.grounded && player.body.velocity.y < 0);
    },
    /** Respeta la regla y golpea cuando ella la rompe. */
    'boss.mabel': (it, boss) => {
      const { player, combat, press, walk, frame } = it;
      const dx = boss.x - player.x;
      if (boss.open) return strikes(it, boss.x, 40), press('dash', Math.abs(dx) > 110 && Math.sign(dx) === player.facing && frame % 30 < 4);
      const jumpy = !boss.rules.includes('jump');
      const key = boss.anims.currentAnim?.key;
      if (key === 'mabel/ball' && jumpy && Math.abs(dx) < 86) return press('jump', player.grounded ? frame % 6 < 4 : true);
      if (key === 'mabel/leap' || (key === 'mabel/shut' && !jumpy)) return walk(player.x < 6 * T ? 1 : player.x > 34 * T ? -1 : -Math.sign(dx) || 1);
      const shot = combat.hazards.list.find(({ sprite }) => Math.abs(sprite.x - player.x) < 60 && Math.abs(sprite.y - player.y) < 30);
      if (shot && jumpy) return press('jump', player.grounded ? frame % 6 < 4 : true);
      if (Math.abs(dx) < 120) walk(player.x < 5 * T ? 1 : player.x > 35 * T ? -1 : -Math.sign(dx) || 1);
    },
    /** Dispara a la nube, pelea de cerca y, si bajan el gas, rompe el piso. */
    'boss.varga': (it, boss) => {
      const { player, scene, combat, walk, press, pulse, frame } = it;
      if (!boss.visible) {
        const floor = player.y < 25 * T ? 19 : player.y < 42 * T ? 36 : 53;
        const x = (Math.abs(player.x - 12 * T) < Math.abs(player.x - 28 * T) ? 12 : 28) * T;
        return window.botModes.taladro({ ...it, goal: [x / T, floor + 17], next: () => undefined, combat });
      }
      if (boss.stage === 3) {
        lampOn(scene);
        const body = combat.enemies.find((enemy) => enemy.solid && Math.abs(enemy.x - player.x) < 60);
        if (body) return strikes(it, body.x, 34);
        const shot = combat.hazards.list.find(({ sprite }) => Math.abs(sprite.x - player.x) < 56);
        if (shot) press('jump', player.grounded ? frame % 6 < 4 : true);
        return strikes(it, boss.x, 40);
      }
      const inside = scene.gas.clouds.find(({ rect }) => player.x > rect.x - 24 && player.x < rect.x + rect.w + 24);
      if (inside) {
        const out = player.x < inside.rect.x + inside.rect.w / 2 ? -1 : 1;
        return walk(player.x < 3 * T ? 1 : player.x > 37 * T ? -1 : out), press('dash', frame % 20 < 4);
      }
      strikes(it, boss.x, 42);
      void pulse;
    },
  };
  window.botFights = (it, boss) => {
    const master = it.scene.combat.enemies.find((enemy) => FIGHTS[enemy.title]);
    if (!master) return mill(it, boss);
    clear(it.press);
    FIGHTS[master.title]({ ...it, combat: it.scene.combat }, master);
    return true;
  };

  /** Lo que no es sala ni pelea: el final de Varga y el tiempo de las llamas. */
  window.botTick = (it) => {
    const { scene, player, walk, press } = it;
    // El reloj de las llamas empieza de cero en cada sala.
    if (scene.flareRoom !== scene.room) Object.assign(scene, { flareRoom: scene.room, flareClock: 0 });
    scene.flareClock += player.frozen ? 0 : scene.game.loop.delta;
    if (scene.room.def.id !== 'z_lift' || !state.has('varga.beaten') || state.has('varga.dead') || player.frozen) return false;
    clear(press);
    lampOn(scene);
    const dx = 20 * T - player.x;
    if (Math.abs(dx) > 150) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    press('down', scene.time.now % 1200 < 700);
    return true;
  };
}
