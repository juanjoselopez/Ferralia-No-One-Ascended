/**
 * Lo que el jugador automático necesita saber del capítulo 12: sacar y poner cargas, los ventiladores, la mochila de Miri,
 * los cuatro guardianes, Varro, MERIDIAN, el pasillo y la decisión. Se instala al final, antes que el bot.
 */
export function installAurelia({ choice = 'dawn' } = {}) {
  const { state, input } = window.ferralia;
  const T = 16;
  const FLOOR = 19 * T;
  const ACTIONS = ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark', 'interact'];

  const firm = ({ room, player, scene }, x) => room.isSolid(x, player.y + 4) || room.isPlatform(x, player.y + 4)
    || [...scene.barriers, ...scene.rafts].some((item) => item.active && item.body?.enable && x > item.body.left && x < item.body.right && Math.abs(item.body.top - player.y) < 6);

  /** Va a una columna del suelo que pisa. Devuelve true al llegar. */
  function stand(it, x, by = 9) {
    const { player, room, walk, press, frame } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > by || !player.grounded) {
      walk(Math.abs(dx) > 4 ? Math.sign(dx) : 0);
      const wall = room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6);
      const edge = player.grounded && !firm(it, player.x + Math.sign(dx) * 10);
      // Sobre el metal caliente usa también el segundo salto.
      const over = room.def.id === 'ck_ovens' && !player.grounded && player.body.velocity.y > 60 && !player.airJumpUsed && ![0, 1, 2, 3].some((k) => room.isSolid(player.x, player.y + 4 + k * 16));
      press('jump', player.grounded ? (wall || edge) && frame % 8 < 6 : player.body.velocity.y < 0 || (over && frame % 4 < 2));
      return false;
    }
    press('jump', false);
    walk(0);
    return true;
  }

  function brawl({ player, combat, walk, press, pulse, follow }) {
    if (state.guest) return false;
    const near = combat.enemies.find((enemy) => enemy.active && !enemy.scripted && Math.abs(enemy.x - player.x) < 50 && Math.abs(enemy.y - player.y) < 30);
    follow.tussle = near ? (follow.tussle ?? 0) + 1 : 0;
    if (!near || !player.grounded || follow.tussle % 400 > 300) return false;
    const side = Math.sign(near.x - player.x) || 1;
    walk(side !== player.facing ? side : 0);
    press('jump', false);
    press('down', false);
    pulse('attack', 16);
    return true;
  }

  /** El botón de usar, una vez cada tanto. */
  const hand = ({ frame }) => input.touch('interact', frame % 24 > 10 && frame % 24 < 16);
  /** Lo que busca está más abajo y pisa una repisa que se atraviesa: se deja caer. */
  const sink = ({ player, room, walk, press, frame, up }) => {
    if (up > -24 || !player.grounded || room.isSolid(player.x, player.y + 4) || !room.isPlatform(player.x, player.y + 4)) return false;
    walk(0);
    press('down', true);
    press('jump', frame % 10 < 5);
    return true;
  };
  const rest = () => input.touch('interact', false);

  Object.assign(window.botModes, {
    /** Saca la carga de una toma: [columna, fila, 'toma', cuál]. */
    toma(it) {
      const { scene, goal, next, up, player, follow } = it;
      if (scene.shares.held) return rest(it), next();
      if (brawl(it)) return;
      if (player.grounded && up > 24) return void (follow.step = Math.max(0, follow.step - 1));
      if (sink(it)) return;
      if (stand(it, scene.shares.sockets[goal[3]].x) && Math.abs(up) < 24) hand(it);
      else rest(it);
    },
    /** La pone en otra: [columna, fila, 'pon', cuál]. */
    pon(it) {
      const { scene, goal, next, up, player, follow } = it;
      if (scene.shares.sockets[goal[3]].on) return rest(it), next();
      if (player.grounded && up > 24) return void (follow.step = Math.max(0, follow.step - 1));
      if (sink(it)) return;
      if (stand(it, scene.shares.sockets[goal[3]].x) && Math.abs(up) < 24) hand(it);
      else rest(it);
    },
    /** Con la mochila: salta dos veces y mantiene. [columna, fila, 'asciende']. */
    asciende(it) {
      const { player, dx, up, walk, press, frame, next, follow, route, goal } = it;
      if (player.grounded && Math.abs(dx) < 20 && Math.abs(up) < 5) return next();
      if (player.grounded && up < -40) {
        const back = route.slice(0, follow.step).findLastIndex(([, row]) => Math.abs(row * T - player.y) < 5);
        if (back >= 0) return void Object.assign(follow, { step: back, waited: 0 });
      }
      // «asciende» sube derecho y recién arriba se corre; «surca» va en diagonal.
      walk(Math.abs(dx) > 5 && (goal[2] === 'surca' || up < 2) ? Math.sign(dx) : 0);
      if (player.grounded) return press('jump', frame % 8 < 6);
      const { velocity } = player.body;
      press('jump', velocity.y < -30 || (player.airJumpUsed ? up > -10 : frame % 4 < 2));
    },
    /** Salta hasta el aire de un ventilador que empieza más arriba, y sube con él: [columna, fila, 'soplo']. */
    soplo(it) {
      const { player, dx, up, walk, press, frame, next } = it;
      if (up < 0) return next();
      walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
      press('jump', player.grounded ? frame % 8 < 6 : player.body.velocity.y < -30 || (!player.airJumpUsed && frame % 4 < 2));
    },
    /** Cruza una sala golpeando lo que suene: [columna, fila, 'ruido']. */
    ruido(it) {
      const { walk, pulse, frame, player, dx, next } = it;
      if (Math.abs(dx) < 16) return next();
      walk(frame % 60 < 34 ? Math.sign(dx) : 0);
      void player;
      pulse('attack', 18);
    },
  });

  window.botModes.surca = window.botModes.asciende;

  // --------------------------------------------------------------- jefes

  const approach = (it, x, gap = 42) => {
    const { player, walk } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > gap) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    else walk(0);
    return Math.abs(dx) <= gap;
  };
  const dodge = (it) => {
    const { scene, player, press } = it;
    const danger = scene.combat.hazards.list.some(({ sprite }) => sprite?.active && Math.abs(sprite.x - player.x) < 54 && Math.abs(sprite.y - player.y) < 60);
    press('jump', danger || (!player.grounded && player.body.velocity.y < 0));
  };
  /** Lleva una carga de una toma a otra. Devuelve true mientras le falte. */
  const carry = (it, from, to) => {
    const { shares } = it.scene;
    const target = shares.held ? to : from;
    if (!target) return false;
    if (stand(it, target.x)) hand(it);
    else rest(it);
    return true;
  };

  const FIGHTS = {
    'boss.hedge'(it, boss) {
      const { sockets, held } = it.scene.shares;
      const wells = sockets.slice(0, 2);
      const spare = sockets.slice(2);
      const on = wells.find((well) => well.on);
      if (on || held) return carry(it, on, spare.find((lamp) => !lamp.on));
      if (approach(it, boss.x, 60)) it.pulse('attack', 16);
      dodge(it);
    },
    'boss.index'(it, boss) {
      const near = approach(it, boss.x + (it.player.x < boss.x ? -44 : 44), 14);
      if (near && Math.sign(boss.x - it.player.x) !== it.player.facing) it.walk(Math.sign(boss.x - it.player.x));
      const open = boss.anims.currentAnim?.key === 'index/open';
      if (near && (open ? !boss.rows.length : boss.cards < 2)) it.pulse('attack', 16);
      if (boss.rows.length) it.press('jump', it.frame % 40 < 20);
    },
    'boss.china'(it, boss) {
      const [oven, cooler] = it.scene.shares.sockets;
      if (boss.cracked > 0) {
        if (approach(it, boss.x)) it.pulse('attack', 16);
        return;
      }
      if (boss.soft) return carry(it, oven.on ? oven : undefined, cooler);
      return carry(it, cooler.on ? cooler : undefined, oven);
    },
    'boss.board'(it, boss) {
      const { sockets, held } = it.scene.shares;
      if (boss.unlit > 200) {
        if (approach(it, boss.x)) it.pulse('attack', 16);
        return;
      }
      if (held) return carry(it, undefined, sockets.filter(({ on }) => !on).sort((a, b) => Math.abs(a.x - it.player.x) - Math.abs(b.x - it.player.x))[0]);
      const chair = sockets[boss.seat];
      const later = sockets[boss.upNext];
      if (later?.on && boss.wait > 900) return carry(it, later, undefined);
      if (chair?.on) return carry(it, chair, undefined);
      if (approach(it, boss.x)) it.pulse('attack', 16);
    },
    'boss.varro'(it, boss) {
      const { player, pulse, frame } = it;
      const goal = boss.label && boss.phase === 1 ? boss.label.image : boss;
      const near = approach(it, goal.x, 36);
      if (boss.phase === 0 && boss.marks_ >= 3) {
        if (frame % 40 < 20) return pulse('shoot', 10);
      }
      if (near) pulse('attack', 16);
      dodge(it);
      void player;
    },
    'boss.meridian'(it, boss) {
      const { scene, player, press, pulse, frame } = it;
      const { shares } = scene;
      const cells = shares.sockets;
      const nearest = (list) => [...list].sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
      const dark = nearest(cells.filter(({ on }) => !on));
      if (boss.phase === 2) {
        if (shares.held) return carry(it, undefined, dark);
        const drop = nearest(boss.drops);
        if (drop) stand(it, drop.x, 8);
        return;
      }
      if (boss.phase === 0 && boss.exposed <= 0) {
        if (shares.held) return carry(it, undefined, dark);
        rest(it);
        const drop = nearest(boss.drops);
        if (drop) return void stand(it, drop.x, 8);
        // Le tira desde un tramo con luz.
        const lit = nearest(cells.filter(({ on }) => on));
        if (lit && !stand(it, lit.x + 14, 26)) return;
        if (Math.sign(boss.x - player.x) !== player.facing) return void it.walk(Math.sign(boss.x - player.x));
        return void pulse(Math.abs(boss.x - player.x) < 60 ? 'attack' : 'shoot', 12);
      }
      if (Math.abs(boss.x - player.x) > 26) it.walk(Math.sign(boss.x - player.x));
      const high = player.y - boss.y;
      if (player.grounded) press('jump', high > 40 && frame % 12 < 8);
      else press('jump', player.body.velocity.y < 0 || (!player.airJumpUsed && high > 20 && frame % 4 < 2));
      press('up', high > 24);
      pulse('attack', 14);
    },
  };

  const older = window.botFights;
  window.botFights = (it, boss) => {
    const fight = FIGHTS[boss.title];
    if (!fight) return older?.(it, boss);
    ACTIONS.forEach((action) => it.press(action, false));
    fight(it, boss);
    return true;
  };

  // --------------------------------------------------- las tres charlas y la decisión

  const tick = window.botTick;
  let beat = 0;
  window.botTick = (it) => {
    const { scene, player, walk, press } = it;
    const id = scene.room.def.id;
    beat++;
    /** Va hasta algo y lo usa. */
    const use = (column, by = 14) => {
      const dx = column * T - player.x;
      walk(Math.abs(dx) > by ? Math.sign(dx) : 0);
      press('jump', player.grounded ? scene.room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6) && beat % 8 < 6 : player.body.velocity.y < 0);
      input.touch('interact', Math.abs(dx) <= by && beat % 24 < 5);
      return true;
    };
    if (id === 'ds_office' && state.has('C12-05') && player.frozen) {
      input.touch(choice === 'dawn' ? 'down' : 'shoot', choice === 'dawn' ? beat % 60 < 6 : beat % 130 < 100);
      return true;
    }
    if (player.frozen) return tick?.(it);
    // Del vestíbulo sale a la puerta que toque: no hay orden obligado.
    if (id === 've_hall' && state.has('C12-share')) {
      const [door] = [['hedge.dead', 11], ['index.dead', 29], ['china.dead', 73], ['board.dead', 93]].find(([flag]) => !state.has(flag)) ?? [];
      const at = { 'hedge.dead': 11, 'index.dead': 29, 'china.dead': 73, 'board.dead': 93 }[door];
      if (at) return use(at, 8);
      if (state.has('C12-open') && player.y < 26 * T) return use(52, 8);
      return false;
    }
    if (id === 'os_hall' && state.has('C12-dark-end')) return use(148);
    if (id === 'fa_lantern' && !state.has('C12-rust-lamp')) return use(37);
    if (id === 'fa_radio') return use(45);
    if (id === 'fb_lantern') return use(34.6);
    if (id === 'sn_cloak' && !state.can('pack')) return use(46);
    if (/^f[ab]_/.test(id)) return walk(id === 'fb_plaza' && player.x > 56 * T ? 0 : 1), press('jump', player.grounded && scene.room.isSolid(player.x + 16, player.y - 6) && beat % 8 < 6), true;
    return tick?.(it);
  };
}
