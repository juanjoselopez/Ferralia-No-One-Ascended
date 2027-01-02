/**
 * Lo que el jugador automático necesita saber del capítulo 7: llaves de líquidos, burbujas, balsas, espuma vieja y sus jefes.
 * Se instala después de bot-quarry.mjs y antes que el bot.
 */
export function installVerdin() {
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

  const images = (scene, prefix) => scene.children.list.filter((child) => child.active && child.frame?.name?.startsWith?.(prefix));

  Object.assign(window.botModes, {
    /** Abre una llave a golpes: [columna, fila, 'llave']. */
    llave(it) {
      const { goal, scene, pulse, press, next, follow } = it;
      const tap = images(scene, 'prop/brewvalve/').find(({ x, y }) => Math.abs(x - goal[0] * T) < 3 && Math.abs(y - goal[1] * T) < 4);
      if (tap.frame.name.endsWith('/1')) {
        press('attack', false);
        follow.waited = (follow.waited ?? 0) + 1;
        return follow.waited > 40 ? next() : undefined;
      }
      if (stand(it, goal[0] * T - 16, 1)) pulse('attack', 40);
    },

    /** Espera lo que haga falta a que algo se abra: [columna, fila, 'aguarda', suceso]. */
    aguarda(it) {
      if (state.has(it.goal[3])) return it.next();
      if (!brawl(it)) stand(it, it.goal[0] * T);
    },

    /** Sube en una burbuja o una balsa: [columna, fila, 'flota', columna de la pileta, orilla]. */
    flota(it) {
      const { player, scene, goal, walk, press, frame, dx, up, next, route, follow } = it;
      const shore = route[follow.step - 1][1] * T;
      // Dentro de la pileta: primero sale a la orilla.
      if (player.y > shore + 6) {
        const side = Math.sign(goal[4] * T - player.x);
        walk(side);
        return press('jump', player.grounded ? frame % 8 < 6 : player.aerial.grip ? frame % 6 < 3 : !player.airJumpUsed && player.body.velocity.y > -30 ? frame % 4 < 2 : player.body.velocity.y < 0);
      }
      if (player.grounded && Math.abs(dx) < 26 && Math.abs(up) < 5) return next();
      const decks = [...images(scene, 'fx/lift'), ...images(scene, 'fx/foamraft')].filter((deck) => deck.body && Math.abs(deck.x - goal[3] * T) < 90);
      const mine = decks.find((deck) => player.grounded && Math.abs(deck.x - player.x) < 40 && Math.abs(player.y - deck.y) < 22);
      if (mine) {
        // Cerca de la cornisa, salta hacia ella.
        const near = up < 44 || mine.alpha < 0.6;
        walk(near ? Math.sign(dx) : Math.abs(mine.x - player.x) > 5 ? Math.sign(mine.x - player.x) : 0);
        return press('jump', near && frame % 8 < 6);
      }
      if (!player.grounded) {
        const deck = decks.filter(({ y }) => y > player.y - 10).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
        const aim = up < 40 || !deck ? dx : deck.x - player.x;
        walk(Math.abs(aim) > 5 ? Math.sign(aim) : 0);
        return press('jump', up < 40 ? (!player.airJumpUsed && player.body.velocity.y > -30 ? frame % 4 < 2 : player.body.velocity.y < 0) : player.body.velocity.y < 0);
      }
      if (brawl(it)) return;
      const bank = goal[4] * T;
      if (!stand(it, bank)) return;
      // Si no sale nada, alguien cerró la llave: vuelve a abrirla.
      follow.waited = decks.length ? 0 : (follow.waited ?? 0) + 1;
      if (follow.waited > 420 && route[follow.step - 1][2] === 'llave') return void Object.assign(follow, { step: follow.step - 1, waited: 0 });
      const ready = decks.some((deck) => player.y - deck.y > -14 && player.y - deck.y < 44 && Math.abs(deck.x - player.x) < 130);
      if (ready) {
        walk(Math.sign(goal[3] * T - player.x));
        press('jump', frame % 8 < 6);
      }
    },

    /** Cruza saltando de hoja en hoja: [columna, fila, 'cruza', columnas]. Si cae, retoma desde donde quede. */
    cruza(it) {
      const { player, goal, walk, press, frame, dx, up, next, follow } = it;
      if (player.grounded && Math.abs(dx) < 20 && Math.abs(up) < 5) return next();
      if (player.grounded) follow.leaf = goal[3].find((column) => column * T > player.x + 28) ?? goal[0];
      const ahead = (follow.leaf ?? goal[0]) * T - player.x;
      walk(Math.abs(ahead) > 5 ? Math.sign(ahead) : 0);
      if (player.grounded) return press('jump', ahead < 126 && frame % 8 < 6);
      press('jump', player.body.velocity.y < 0 || (!player.airJumpUsed && ahead > 40 && player.body.velocity.y > 60 && frame % 4 < 2));
    },

    /** Devuelve un rayo con la Guardia: [columna, fila, 'refleja', suceso, lado]. */
    refleja(it) {
      const { goal, player, scene, press, next } = it;
      if (state.has(goal[3])) return press('attack', false), next();
      if (!stand(it, goal[0] * T, goal[4] ?? 1)) return press('attack', false);
      press('attack', scene.combat.hazards.list.some(({ sprite }) => Math.abs(sprite.x - player.x) < 46 && Math.abs(sprite.y - player.y + 18) < 26));
    },

    /** Vuela espuma vieja con una carga: [columna, fila, 'espuma', suceso, lado]. */
    espuma(it) {
      window.botModes.sismo(it);
    },
  });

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
    const wave = scene.combat.hazards.list.find(({ sprite }) => sprite.anims?.currentAnim?.key === 'fx/wave' && Math.abs(sprite.x - player.x) < 58);
    if (wave || !player.grounded) press('jump', player.grounded ? frame % 6 < 4 : true);
    return Boolean(wave);
  };
  const hopTo = (it, x, y) => {
    const { player, walk, press, frame } = it;
    const dx = x - player.x;
    walk(Math.abs(dx) > 6 ? Math.sign(dx) : 0);
    const up = player.y - y;
    press('jump', player.grounded ? frame % 8 < 6 && up > 8 : !player.airJumpUsed && player.body.velocity.y > -30 && up > -6 ? frame % 4 < 2 : player.body.velocity.y < 0);
  };

  const FIGHTS = {
    /** Cuando se acostumbra a la llave, le dispara; cuando se acostumbra al guantelete, vuelve a la llave. */
    'boss.culture': (it, boss) => {
      waves(it);
      const { player, walk, pulse } = it;
      if (boss.habit !== state.melee) return strikes(it, boss.x, 54);
      const dx = boss.x - player.x;
      if (Math.abs(dx) < 90) return walk(player.x < 6 * T ? 1 : player.x > 34 * T ? -1 : -Math.sign(dx));
      if (Math.sign(dx) !== player.facing) return walk(Math.sign(dx));
      walk(0);
      pulse('shoot', 14);
    },
    /** En la segunda mitad salta de espuma en espuma hasta donde esté. */
    'boss.fango': (it, boss) => {
      const { player, frame, press } = it;
      waves(it);
      if (boss.half && player.y > boss.y + 20 && player.grounded) return hopTo(it, boss.x, boss.y);
      if (boss.half && Math.abs(boss.x - player.x) > 60) return hopTo(it, boss.x, boss.y - 20), press('jump', player.grounded ? frame % 8 < 6 : !player.airJumpUsed && player.body.velocity.y > -30 ? frame % 4 < 2 : player.body.velocity.y < 0);
      strikes(it, boss.x, 40);
    },
    /** Cambia de arma apenas la copia terminó de armarse, y golpea mientras se deshace. */
    'boss.nine': (it, boss) => {
      const { press, frame } = it;
      waves(it);
      if (!boss.open && boss.cool <= 0) press('gun', frame % 20 < 4);
      strikes(it, boss.x, 34);
    },
    /** Abajo la golpea; enroscada, le dispara hacia arriba; en la subida, sigue los escalones. */
    'boss.lucanne': (it, boss) => {
      const { player, walk, press, pulse, frame } = it;
      waves(it);
      if (boss.stage === 3) {
        const next = boss.steps.map((step) => step.deck).filter((deck) => deck.y + 4 < player.y - 8).sort((a, b) => b.y - a.y)[0];
        const level = boss.tide?.level ?? Infinity;
        if (next && (player.y - boss.y > 60 || level - player.y < 90)) return hopTo(it, next.x, next.y);
        if (Math.sign(boss.x - player.x) !== player.facing) return walk(Math.sign(boss.x - player.x));
        walk(0);
        press('up', player.y - boss.y > 60);
        return pulse('shoot', 14);
      }
      if (boss.grounded) return strikes(it, boss.x, 56);
      const dx = boss.x - player.x;
      if (Math.abs(dx) > 26) return walk(Math.sign(dx));
      walk(0);
      press('up', true);
      pulse('shoot', 14);
      void frame;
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
    if (!state.has('ch6.done')) return errand(id);
    // Con Promedio despierto se vuelve a la Linterna por la red de Faros.
    if (id === 'pr_square' && state.has('C7-11')) return window.ferralia.game.scene.getScene('game').travel({ room: 'lantern', spawn: 'beacon', by: 'fade' }), 'pr_square';
    if (id === 's_quay' && state.has('C7-01')) return 'quay_cart';
    if (id === 'pr_square') return state.has('C7-04') ? 'pr_square' : 'square_ward';
    if (id === 'pr_ward') return state.has('C7-04') ? 'ward_out' : 'ward_in';
    return errand(id);
  };
}
