/**
 * Lo que el jugador automático necesita saber del capítulo 10: la cadena, los bultos, las balanzas, el Canje, la tiza y sus jefes.
 * Se instala después de bot-hull.mjs y antes que el bot.
 */
export function installLedger() {
  const { state } = window.ferralia;
  const T = 16;
  const ACTIONS = ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark', 'arm', 'gun'];
  const clear = (press) => ACTIONS.forEach((action) => press(action, false));
  const parcels = (scene) => scene.catches.filter((thing) => thing.moveTo);

  const firm = ({ room, player, scene }, x) => room.isSolid(x, player.y + 4) || room.isPlatform(x, player.y + 4)
    || [...scene.barriers, ...scene.rafts].some((item) => item.active && item.body?.enable && x > item.body.left && x < item.body.right && Math.abs(item.body.top - player.y) < 6)
    || parcels(scene).some((item) => Math.abs(item.x - x) < 16 && Math.abs(item.y - 16 - player.y) < 6);
  const blocked = ({ room, player, scene }, side) => {
    const x = player.x + side * 17;
    return room.isSolid(x, player.y - 6) || parcels(scene).some((item) => Math.abs(item.x - x) < 16 && Math.abs(item.y - (player.y - 16)) < 18);
  };

  /** Va a una columna del suelo que pisa, saltando lo que haya en el medio. Devuelve true al llegar. */
  function stand(it, x, side = 0, by = 7) {
    const { player, walk, press, frame } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > by || !player.grounded) {
      walk(Math.abs(dx) > 4 ? Math.sign(dx) : 0);
      const hop = player.grounded && Math.abs(dx) > by && (blocked(it, Math.sign(dx)) || !firm(it, player.x + Math.sign(dx) * 10));
      press('jump', player.grounded ? hop && frame % 8 < 6 : player.body.velocity.y < 0);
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

  const goalFeet = ({ goal }) => goal[1] * T;

  /** Un toque de cadena, o la orden sostenida. */
  const chain = ({ press, frame }, hold) => {
    press('up', true);
    const beat = frame % (hold ? 70 : 46);
    press('dash', beat > 3 && beat < (hold ? 40 : 9));
  };

  Object.assign(window.botModes, {
    /** Tira de una argolla: [columna, fila, 'tira', suceso, lado]. */
    tira(it) {
      const { goal, press, next } = it;
      if (state.has(goal[3])) return press('up', false), press('dash', false), next();
      if (brawl(it)) return;
      if (stand(it, goal[0] * T, goal[4])) chain(it, false);
    },

    /** Arrastra un bulto hasta una columna: [columna donde espera, fila, 'arrastra', cuál, columna del bulto, tolerancia]. */
    arrastra(it) {
      const { goal, scene, press, next, player } = it;
      const parcel = parcels(scene)[goal[3]];
      if (Math.abs(parcel.x - goal[4] * T) < (goal[5] ?? 1.2) * T && Math.abs(parcel.body.body.velocity.x) < 4) return press('up', false), press('dash', false), next();
      if (brawl(it)) return;
      if (stand(it, goal[0] * T, Math.sign(parcel.x - goal[0] * T))) chain(it, false);
      void player;
    },

    /** Cambia de lugar con un bulto: [columna, fila, 'canje', cuál, lado al que tiene que quedar]. */
    canje(it) {
      const { goal, scene, press, next, player } = it;
      const parcel = parcels(scene)[goal[3]];
      const side = goal[4];
      if ((player.x - goal[0] * T) * side > 3 * T) return press('up', false), press('dash', false), next();
      if (brawl(it)) return;
      if (stand(it, goal[0] * T, Math.sign(parcel.x - goal[0] * T))) chain(it, true);
    },

    /** Se para en un plato hasta que cuadre: [columna, fila, 'balanza', suceso]. */
    balanza(it) {
      const { goal, press, next, player, walk, frame } = it;
      if (state.has(goal[3])) return press('jump', false), next();
      if (brawl(it)) return;
      const dx = goal[0] * T - player.x;
      if (Math.abs(dx) < 10) return walk(0), press('jump', false);
      walk(Math.sign(dx));
      press('jump', player.grounded ? blocked(it, Math.sign(dx)) && frame % 8 < 6 : player.body.velocity.y < 0);
    },

    /** Dispara hacia arriba a una rueda: [columna, fila, 'dispara', estanque, nivel]. */
    dispara(it) {
      const { goal, scene, press, pulse, next } = it;
      if (Math.abs(scene.water.basins[goal[3]].goal - goal[4] * T) < 3) return press('up', false), press('shoot', false), next();
      if (stand(it, goal[0] * T)) press('up', true), pulse('shoot', 24);
      else press('up', false);
    },

    /** Nada o camina hasta una orilla: [columna, fila, 'nada']. */
    nada(it) {
      const { player, dx, up, walk, press, frame, next } = it;
      if (player.grounded && player.wade.medium !== 'water' && Math.abs(dx) < 14 && Math.abs(up) < 5) return next();
      walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
      const wall = blocked(it, Math.sign(dx));
      press('jump', player.wade.medium === 'water' ? frame % 14 < 8 && (up > 10 || wall) : player.grounded ? (up > 8 && Math.abs(dx) < 90) || wall : player.body.velocity.y < 0);
    },

    /** Cruza un foso de grano sin quedarse adentro: [columna, fila, 'orilla']. */
    orilla(it) {
      const { player, dx, up, walk, press, frame, next } = it;
      if (player.grounded && Math.abs(dx) < 40 && Math.abs(up) < 5) return next();
      walk(Math.sign(dx));
      const deep = player.wade.medium === 'mud' || player.y > goalFeet(it) + 60;
      press('jump', player.body.velocity.y < -20 ? true : player.grounded || deep ? frame % 12 < 8 : !player.airJumpUsed && player.body.velocity.y > -20 && frame % 4 < 2);
    },

    /** Usa lo que haya en el lugar: [columna, fila, 'usa', suceso]. */
    usa(it) {
      const { goal, pulse, press, next } = it;
      if (state.has(goal[3])) return press('interact', false), next();
      if (stand(it, goal[0] * T)) pulse('interact', 20);
    },

    /** Borra una puerta de tiza con una ráfaga: [columna, fila, 'borra', suceso, lado]. */
    borra(it) {
      const { goal, pulse, press, next } = it;
      if (state.has(goal[3])) return press('spark', false), next();
      state.data.chip = 'wind';
      if (stand(it, goal[0] * T, goal[4])) pulse('spark', 50);
    },
  });

  // -------------------------------------------------------------- jefes

  const strikes = (it, x, reachPx = 40) => {
    const { player, walk, pulse } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > reachPx) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    else walk(0);
    if (Math.abs(dx) < reachPx + 14) pulse('attack', 16);
  };
  const hops = (it, by = 58) => {
    const { player, scene, press, frame } = it;
    const low = scene.combat.hazards.list.find(({ sprite }) => Math.abs(sprite.x - player.x) < by && sprite.y > player.y - 40 && sprite.y < player.y + 8);
    if (low || !player.grounded) press('jump', player.grounded ? frame % 6 < 5 : player.body.velocity.y < 0);
    return Boolean(low);
  };

  const FIGHTS = {
    /** Espera en la orilla y le pega cuando queda en seco; abajo, corre detrás. */
    'boss.water': (it, boss) => {
      const { player, walk, press, frame } = it;
      const [left, right] = [8 * T, 32 * T];
      const swimming = player.wade.medium === 'water';
      const dry = boss.mode !== 'wet';
      if (dry && Math.abs(boss.y - player.y) < 26) return hops(it), strikes(it, boss.x, 46);
      if (swimming || (player.x > left && player.x < right && player.y > 13 * T)) {
        const shore = player.x < 20 * T ? left - 24 : right + 24;
        walk(Math.sign(shore - player.x));
        return press('jump', frame % 14 < 8);
      }
      const shore = dry ? boss.x : player.x < 20 * T ? left - 26 : right + 26;
      if (dry) {
        walk(Math.sign(shore - player.x));
        return press('jump', player.grounded ? blocked(it, Math.sign(shore - player.x)) || !firm(it, player.x + Math.sign(shore - player.x) * 12) : player.body.velocity.y < 0);
      }
      // Lo saca con la cadena.
      if (Math.abs(shore - player.x) > 8) return walk(Math.sign(shore - player.x));
      if (Math.sign(boss.x - player.x) !== player.facing) return walk(Math.sign(boss.x - player.x));
      walk(0);
      chain(it, false);
      if (hops(it, 70)) press('dash', false);
    },
    'boss.grain': (it, boss) => {
      hops(it, 46);
      strikes(it, boss.x, 48);
    },
    /** Lo baja con el Canje y le pega en el suelo. */
    'boss.air': (it, boss) => {
      const { player, walk, press, pulse } = it;
      if (boss.down || boss.y > player.y - 44) return hops(it, 40), strikes(it, boss.x, 36);
      hops(it, 50);
      const dx = boss.x - player.x;
      if (Math.abs(dx) > 9 * T) return walk(Math.sign(dx));
      if (Math.sign(dx) !== player.facing) return walk(Math.sign(dx));
      walk(0);
      if (state.can('swap')) chain(it, true);
      else pulse('shoot', 20);
      void press;
    },
    'boss.auditor': (it, boss) => {
      hops(it, 50);
      strikes(it, boss.x, 38);
    },
  };
  const older = window.botFights;
  window.botFights = (it, boss) => {
    const master = it.scene.combat.enemies.find((enemy) => FIGHTS[enemy.title]);
    if (!master) return older(it, boss);
    clear(it.press);
    FIGHTS[master.title]({ ...it, room: it.scene.room, combat: it.scene.combat, scene: it.scene }, master);
    return true;
  };

  // ------------------------------------------------------------ encargos

  const errand = window.botErrand;
  window.botErrand = (id) => {
    if (!state.has('ch9.done')) return errand(id);
    return id === 'lantern' ? 'tenth_door' : undefined;
  };
}
