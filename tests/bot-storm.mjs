/**
 * Lo que el jugador automático necesita saber del capítulo 8: cables, el pulso, antenas, signos, llaves de reparto, fase y sus jefes.
 * Se instala después de bot-verdin.mjs y antes que el bot.
 */
export function installStorm() {
  const { state } = window.ferralia;
  const T = 16;
  const ACTIONS = ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark', 'arm', 'gun'];
  const clear = (press) => ACTIONS.forEach((action) => press(action, false));

  /** Va a una columna por el suelo que pisa. Devuelve true al llegar. */
  function stand({ player, room, walk, press, frame }, x, side = 0, by = 7) {
    const dx = x - player.x;
    if (Math.abs(dx) > by || !player.grounded) {
      walk(Math.abs(dx) > 4 ? Math.sign(dx) : 0);
      const wall = room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6);
      const edge = player.grounded && !room.isSolid(player.x + Math.sign(dx) * 10, player.y + 4) && !room.isPlatform(player.x + Math.sign(dx) * 10, player.y + 4);
      press('jump', player.grounded ? (wall || edge) && frame % 8 < 6 : player.body.velocity.y < 0);
      return false;
    }
    press('jump', false);
    if (side && player.facing !== side) return walk(side), false;
    walk(0);
    return true;
  }

  /** Saca del medio a quien esté encima. */
  function brawl({ player, combat, walk, press, pulse, follow }) {
    const near = combat.enemies.find((enemy) => enemy.active && Math.abs(enemy.x - player.x) < 50 && Math.abs(enemy.y - player.y) < 26);
    follow.tussle = near ? (follow.tussle ?? 0) + 1 : 0;
    if (!near || !player.grounded || follow.tussle % 400 > 300) return false;
    const side = Math.sign(near.x - player.x) || 1;
    walk(side !== player.facing ? side : 0);
    press('jump', false);
    pulse('attack', 16);
    return true;
  }

  /** Lo que pasa en el aire de un salto hacia un punto. */
  function fly({ player, walk, press, frame, dx, up }) {
    walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
    press('jump', !player.airJumpUsed && player.body.velocity.y > -30 && up > -6 ? frame % 4 < 2 : player.body.velocity.y < 0);
  }

  const rods = (scene) => scene.children.list.filter((child) => child.active && child.frame?.name?.startsWith?.('prop/rod/'));

  Object.assign(window.botModes, {
    /** Viaja por un cable: [columna, fila, 'cable', columna desde donde salta, hace falta el segundo salto]. */
    cable(it) {
      const { player, goal, walk, press, frame, dx, next } = it;
      if (player.cable.active) return clear(press);
      if (player.grounded && Math.abs(dx) < 90 && Math.abs(player.y - goal[1] * T) < 5) return next();
      if (!player.grounded) {
        walk(Math.sign(dx));
        return press('jump', goal[4] && !player.airJumpUsed && player.body.velocity.y > -30 ? frame % 4 < 2 : player.body.velocity.y < 0 && frame % 40 < 30);
      }
      if (brawl(it) || !stand(it, goal[3] * T)) return;
      press('jump', frame % 30 < 20);
    },

    /** Salta a un peldaño que late, cuando al llegar vaya a estar: [columna, fila, 'late', 'lit' | 'shade']. */
    late(it) {
      const { player, goal, scene, walk, press, frame, dx, up, next, route, follow } = it;
      const { pulse } = scene;
      if (player.grounded && Math.abs(dx) < 22 && Math.abs(up) < 5) return next();
      if (player.grounded && up > 104) {
        const back = route.slice(0, follow.step).findLastIndex(([, row]) => Math.abs(row * T - player.y) < 5);
        if (back >= 0) return void Object.assign(follow, { step: back, waited: 0 });
      }
      if (!player.grounded) return fly(it);
      const at = (ms) => ((pulse.clock + ms) % pulse.ms < pulse.ms * pulse.share) === (goal[3] === 'lit');
      const ready = at(340) && at(580) && at(820);
      if (!ready) return walk(0), press('jump', false);
      walk(Math.sign(dx));
      press('jump', frame % 8 < 6);
    },

    /** Levanta una antena y espera el rayo: [columna, fila, 'antena', suceso, columna de la antena]. */
    antena(it) {
      const { goal, scene, player, pulse, press, next } = it;
      if (state.has(goal[3])) return press('attack', false), next();
      const rod = rods(scene).find(({ x }) => Math.abs(x - goal[4] * T) < 4);
      if (rod.frame.name.endsWith('/1')) return press('attack', false), void (brawl(it) || stand(it, goal[0] * T));
      if (stand(it, (goal[4] + Math.sign(goal[0] - goal[4]) * 1.6) * T, -Math.sign(goal[0] - goal[4]))) pulse('attack', 40);
      void player;
    },

    /** Baja una antena que distrae al rayo: [columna, fila, 'baja', columna de la antena]. */
    baja(it) {
      const { goal, scene, pulse, press, next } = it;
      const rod = rods(scene).find(({ x }) => Math.abs(x - goal[3] * T) < 4);
      if (rod.frame.name.endsWith('/0')) return press('attack', false), next();
      if (stand(it, (goal[3] + Math.sign(goal[0] - goal[3]) * 1.6) * T, -Math.sign(goal[0] - goal[3]))) pulse('attack', 40);
    },

    /** Toma el signo de un poste: [columna, fila, 'poste', signo]. */
    poste(it) {
      const { goal, scene, next } = it;
      if (scene.polarity.sign === goal[3]) return next();
      stand(it, goal[0] * T, 0, 3);
    },

    /** Se deja levantar por una placa del suelo hasta poder pisar: [columna, fila, 'iman', columna de la placa]. */
    iman(it) {
      const { player, goal, walk, press, up, dx, next } = it;
      if (player.grounded && Math.abs(dx) < 30 && Math.abs(up) < 5) return next();
      press('jump', false);
      if (up < 2) return walk(Math.sign(dx));
      const at = goal[3] * T - player.x;
      if (player.grounded && brawl(it)) return;
      walk(Math.abs(at) > 6 ? Math.sign(at) : 0);
      if (player.grounded) stand(it, goal[3] * T);
    },

    /** Camina por el techo hasta una columna y se suelta: [columna, fila donde cae, 'techo', columna desde donde salta]. */
    techo(it) {
      const { player, goal, scene, walk, press, frame, dx, up, next } = it;
      if (player.grounded && Math.abs(dx) < 40 && Math.abs(up) < 5) return next();
      if (scene.polarity.hanging) return press('jump', false), walk(Math.sign(dx));
      if (!player.grounded) {
        walk(Math.sign(dx));
        return press('jump', player.body.velocity.y < 0);
      }
      if (brawl(it) || !stand(it, goal[3] * T, 0, 12)) return;
      walk(Math.sign(dx));
      press('jump', frame % 10 < 8);
    },

    /** Deja una llave de reparto como se pide: [columna, fila, 'reparto', arriba o abajo]. */
    reparto(it) {
      const { goal, scene, pulse, press, next } = it;
      const lever = scene.children.list.filter((child) => child.active && child.frame?.name?.startsWith?.('prop/breaker/')).find(({ x }) => Math.abs(x - goal[0] * T) < 4);
      if (lever.frame.name.endsWith(goal[3] ? '/1' : '/0')) return press('attack', false), next();
      if (brawl(it)) return;
      if (stand(it, goal[0] * T - 16, 1)) pulse('attack', 40);
    },

    /** Cruza una reja con el Impulso: [columna del otro lado, fila, 'fase', columna de la reja]. */
    fase(it) {
      const { player, goal, walk, press, frame, dx, next } = it;
      if (player.grounded && Math.abs(dx) < 16) return press('dash', false), next();
      const fence = (goal[3] + 0.5) * T;
      const side = Math.sign(goal[0] * T - fence);
      if ((player.x - fence) * side > 0) {
        // Del otro lado puede haber un hueco.
        const edge = player.grounded && !it.room.isSolid(player.x + side * 10, player.y + 4);
        press('jump', player.grounded ? edge && frame % 8 < 6 : player.body.velocity.y < 0 || (!player.airJumpUsed && frame % 4 < 2));
        return press('dash', false), walk(Math.sign(dx));
      }
      if (!stand(it, fence - side * 34, side)) return press('dash', false);
      press('dash', frame % 20 < 6);
      void walk;
    },

    /** Enciende el primer nodo de un circuito: [columna, fila, 'nodo', suceso]. */
    nodo(it) {
      const { goal, pulse, press, next, follow } = it;
      if (state.has(goal[3])) {
        press('spark', false);
        follow.waited = (follow.waited ?? 0) + 1;
        return follow.waited > 50 ? next() : undefined;
      }
      if (!brawl(it) && stand(it, goal[0] * T)) pulse('spark', 60);
    },

    /** Disparo cargado a una terminal: [columna, fila, 'arco', suceso, lado, fila de la terminal si pide saltar]. */
    arco(it) {
      const { player, goal, press, next, follow, frame } = it;
      if (state.has(goal[3])) {
        press('shoot', false);
        press('jump', false);
        follow.waited = (follow.waited ?? 0) + 1;
        return follow.waited > 50 ? next() : undefined;
      }
      const high = goal[5] ? goal[5] * T + 16 : undefined;
      if (player.grounded && !stand(it, goal[0] * T, goal[4] ?? 1)) return press('shoot', false), (follow.held = 0);
      follow.held = (follow.held ?? 0) + 1;
      if (follow.held < 110) return press('shoot', follow.held > 4);
      if (high === undefined) return press('shoot', false), follow.held > 170 && (follow.held = 0);
      // La terminal está arriba: salta y suelta a su altura.
      press('jump', player.grounded ? frame % 8 < 6 : player.body.velocity.y < 0 || (!player.airJumpUsed && player.y > high && frame % 4 < 2));
      if (!player.grounded && player.y <= high) press('shoot', false), (follow.held = 0);
    },

    /** Espera a que se corte un arco y lo cruza: [columna del otro lado, fila, 'apaga', columna del arco]. */
    apaga(it) {
      const { player, goal, scene, walk, press, dx, next } = it;
      const { pulse } = scene;
      if (player.grounded && Math.abs(dx) < 16) return next();
      const wire = goal[3] * T;
      const side = Math.sign(goal[0] * T - wire);
      if ((player.x - wire) * side > 12) return press('jump', false), walk(Math.sign(dx));
      const when = scene.room.def.arcs.find(([x]) => x === goal[3])[3];
      const at = (ms) => ((pulse.clock + ms) % pulse.ms < pulse.ms * pulse.share) === (when === 'lit');
      if (Math.abs(player.x - wire) < 24 && !at(0)) return walk(side);
      if (!stand(it, wire - side * 26, side)) return;
      if (!at(60) && !at(420)) walk(side);
    },

    /** Salta y se deja llevar por un empujón de costado: [columna, fila, 'empuje', columna del borde]. */
    empuje(it) {
      const { player, goal, walk, press, frame, dx, up, next } = it;
      if (player.grounded && Math.abs(up) < 5 && dx < 30) return next();
      walk(1);
      if (player.grounded) return press('jump', player.x > goal[3] * T && frame % 8 < 6);
      press('jump', !player.airJumpUsed && player.body.velocity.y > 40 ? frame % 4 < 2 : true);
    },

    /** Se deja caer por el borde hasta la fila pedida: [columna, fila, 'cae']. */
    cae(it) {
      const { player, dx, up, walk, press, next } = it;
      if (player.grounded && Math.abs(up) < 5) return next();
      press('jump', false);
      walk(Math.abs(dx) > 4 ? Math.sign(dx) : 0);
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
  const waves = (it) => {
    const { player, scene, press, frame } = it;
    const wave = scene.combat.hazards.list.find(({ sprite }) => ['fx/wave', 'fx/livewire'].includes(sprite.anims?.currentAnim?.key) && Math.abs(sprite.x - player.x) < 58);
    if (wave || !player.grounded) press('jump', player.grounded ? frame % 6 < 4 : true);
    return Boolean(wave);
  };
  const shootAt = (it, boss) => {
    const { player, walk, press, pulse } = it;
    const dx = boss.x - player.x;
    if (player.y - boss.y > 70) {
      walk(Math.abs(dx) > 20 ? Math.sign(dx) : 0);
      press('up', true);
      return pulse('shoot', 14);
    }
    if (Math.sign(dx) !== player.facing) return walk(Math.sign(dx));
    walk(0);
    pulse('shoot', 14);
  };

  const FIGHTS = {
    /** Sale del distrito que se apaga y golpea cuando abre el pecho. */
    'boss.switcher': (it, boss) => {
      const { player, walk, press, frame } = it;
      waves(it);
      const zone = boss.outages.find(({ x }) => player.x > x - 10 && player.x < x + 162);
      if (zone) {
        const out = player.x - zone.x < 76 && zone.x > 40 ? -1 : 1;
        walk(out);
        return press('jump', player.grounded ? zone.live || frame % 30 < 6 : player.body.velocity.y < 0);
      }
      strikes(it, boss.x, 58);
    },
    /** Se para del lado que la manda contra la bobina contraria. */
    'boss.volta': (it, boss) => {
      const { player, walk, press, frame } = it;
      if (boss.stuck) return strikes(it, boss.x, 34);
      if (Math.abs(boss.x - player.x) < 46 && Math.abs(boss.y - player.y) < 40) strikes(it, boss.x, 34);
      else shootAt(it, boss);
      const coming = Math.abs(boss.body.velocity.x) > 400 && Math.abs(boss.x - player.x) < 130;
      if (coming || !player.grounded) press('jump', player.grounded ? frame % 6 < 5 : player.body.velocity.y < 0);
      void walk;
    },
    /** Levanta una antena abierta todavía y se aparta. */
    'boss.thunder': (it) => {
      const { player, scene, walk, press, pulse } = it;
      const clamps = scene.children.list.filter((child) => child.active && child.frame?.name === 'prop/clamp/1');
      const target = clamps.sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
      if (!target) return;
      const rod = rods(scene).find(({ x }) => Math.abs(x - target.x) < 6);
      const others = rods(scene).filter((item) => item !== rod && item.frame.name.endsWith('/1'));
      const away = target.x > 320 ? -1 : 1;
      if (rod.frame.name.endsWith('/1')) {
        // Otra antena más cerca se llevaría el rayo.
        press('attack', false);
        void others;
        return void stand(it, target.x + away * 46);
      }
      if (stand(it, target.x + away * 24, -away)) pulse('attack', 40);
      void walk;
    },
    /** Cruza las paredes de luz, apaga las arañas y, a oscuras, golpea y se aparta. */
    'boss.kade': (it, boss) => {
      const { player, scene, press, frame, walk, pulse } = it;
      const wall = scene.combat.hazards.list.find(({ sprite }) => sprite.frame?.name?.startsWith?.('prop/phasebar') && (player.x - sprite.x) * Math.sign(player.x - boss.x) > 0 && Math.abs(sprite.x - player.x) < 52);
      if (wall) {
        const side = Math.sign(wall.sprite.x - player.x);
        if (player.facing !== side) return walk(side);
        walk(side);
        return press('dash', frame % 8 < 4);
      }
      waves(it);
      if (boss.phase === 2 && boss.lamps.lit > 1) {
        const lamp = [7, 15.5, 24.5, 33].map((column) => column * T).find((x, i) => scene.children.list.filter((child) => child.active && child.frame?.name?.startsWith?.('prop/chandelier/')).sort((a, b) => a.x - b.x)[i]?.frame.name.endsWith('/1'));
        if (lamp !== undefined) {
          if (Math.abs(lamp - player.x) > 20) return walk(Math.sign(lamp - player.x));
          walk(0);
          press('up', true);
          return pulse('shoot', 14);
        }
      }
      strikes(it, boss.x, 40);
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

  const errand = window.botErrand;
  window.botErrand = (id) => {
    if (!state.has('ch7.done')) return errand(id);
    const go = (room, spawn) => window.ferralia.game.scene.getScene('game').travel({ room, spawn, by: 'fade' });
    if (id === 'lantern' && state.has('C8-01') && !state.has('C8-02')) return go('roofs', 'left'), 'mi_ward';
    if (id === 'roofs') return 'roofs_cabin';
    if (id === 'mi_square') return state.has('C8-05') ? 'mi_square' : state.has('C8-03') ? 'noon_ward' : 'noon_in';
    if (id === 'mi_ward') return state.has('C8-04') ? 'noon_out' : 'mi_ward';
    if (id === 'mi_yard') return state.can('phase') ? 'yard_cage' : 'mi_yard';
    if (id === 'bo_volta') return state.has('volta.dead') ? 'volta_up' : null;
    return errand(id);
  };
}
