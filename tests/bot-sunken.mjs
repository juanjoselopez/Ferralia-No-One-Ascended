/**
 * Lo que el jugador automático necesita saber del capítulo 11: nadar por donde haya lugar, encender, dejar caer tambores,
 * abrir redes, y sus cinco jefes. Se instala al final, antes que el bot. Maneja él solo todas las salas de abajo.
 */
export function installSunken() {
  const { state, input } = window.ferralia;
  const T = 16;
  const ROOMS = /^(fo_lock|sc_|av_|rf_|pz_|as_|re_|si_|ar_)/;
  const ACTIONS = ['left', 'right', 'up', 'down', 'jump', 'attack', 'shoot', 'dash', 'spark', 'interact', 'shift'];
  const held = new Map();
  const press = (action, on) => {
    if (held.get(action) === Boolean(on)) return;
    held.set(action, Boolean(on));
    input.touch(action, Boolean(on));
  };
  const clear = () => ACTIONS.forEach((action) => press(action, false));
  let frame = 0;
  const pulse = (action, every = 12) => press(action, frame % every < every / 2);

  /** Qué hacer en cada sala, en orden. */
  const PLANS = {
    fo_lock: [['ir', 34, 18], ['usa', 35, 18, 'never']], sc_hall: [['ir', 75.6, 18]], sc_class: [['usa', 41.2, 18, 'C11-eco'], ['ir', 59.6, 18]], sc_play: [['ir', 91.6, 18]], sc_exit: [['usa', 24, 18, 'C11-suit'], ['ir', 49.6, 18]],
    av_street: [['luz', 'lit.street.1'], ['luz', 'lit.street.2'], ['luz', 'lit.street.3'], ['ir', 111.6, 35]],
    av_shops: [['luz', 'lit.shops'], ['ir', 60, 20], ['ir', 99.6, 17]],
    av_bridge: [['boya', 1, 74], ['luz', 'lit.bridge'], ['ir', 115.6, 31]],
    av_metro: [['luz', 'lit.metro'], ['ir', 23, 0]], av_tower: [['luz', 'lit.tower'], ['ir', 22, 83]],
    av_lamps: [...Array.from({ length: 10 }, (_, i) => ['luz', `feralia.${i + 1}`]), ['ir', 9, 0]],
    rf_queue: [['luz', 'lit.queue'], ['ir', 111.6, 17]], rf_beacon: [['ir', 47.6, 18]], rf_bunks: [['luz', 'lit.bunks.1'], ['luz', 'lit.bunks.2'], ['ir', 83.6, 39]], rf_mural: [['ir', 63.6, 18]], rf_sentinel: [['ir', 39.6, 18]],
    pz_steps: [['luz', 'lit.steps'], ['ir', 95.6, 39]], pz_fountain: [['luz', 'lit.fountain'], ['ir', 107.6, 39]], pz_choir: [['ir', 39.6, 18]],
    as_gate: [['paso', 1, 41, 30], ['paso', 2, 65, 16], ['tambor', 0, 'pad.gate'], ['luz', 'lit.gate'], ['ir', 103.6, 31]], as_seats: [['luz', 'lit.seats.1'], ['luz', 'lit.seats.2'], ['luz', 'lit.seats.3'], ['ir', 111.6, 41]],
    as_clock: [['luz', 'lit.clock'], ['ir', 71.6, 23]], as_tags: [['tambor', 0, 'pad.lost'], ['ir', 0.4, 31]], as_diver: [['ir', 63.6, 21]],
    re_pipes: [['luz', 'lit.pipes'], ['tambor', 0, 'pad.pipes'], ['ir', 107.6, 41]], re_press: [['luz', 'lit.press'], ['ir', 99.6, 18]], re_square: [['ir', 63.6, 21]], re_cerberus: [['ir', 39.6, 18]],
    si_shaft: [['red', 28, 'net.shaft.1'], ['red', 20, 'net.shaft.2'], ['red', 36, 'net.shaft.3'], ['luz', 'lit.shaft'], ['ir', 55.6, 14]],
    si_inventory: [['tambor', 1, 'pad.inventory'], ['luz', 'lit.inventory'], ['red', 82, 'net.inventory'], ['ir', 103.6, 18]], si_last: [['ir', 39.6, 18]],
    ar_hall: [['ir', 75.6, 18]], ar_sibyl: [['ir', 51.6, 25]],
  };

  // ----------------------------------------------------------- por dónde

  /** Un cuadro vale si entra Rook: dos baldosas de alto y nada cerrado encima. */
  function charter(scene) {
    const { room, barriers, deep } = scene;
    const walls = barriers.filter((item) => item.active !== false && item.body?.enable).map(({ body }) => body);
    const w = Math.round(room.widthPx / T);
    const h = Math.round(room.heightPx / T);
    const taken = new Int8Array(w * h);
    const dry = new Int8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const [px, py] = [x * T + 8, y * T + 8];
      taken[y * w + x] = room.isSolid(px, py) || walls.some((b) => px + 7 > b.left && px - 7 < b.right && py + 7 > b.top && py - 7 < b.bottom) ? 1 : 0;
      dry[y * w + x] = deep && deep.wet(px, py) ? 0 : 1;
    }
    return { w, h, dry, open: (x, y) => x >= 0 && y >= 0 && x < w && y < h && !taken[y * w + x] && (y === 0 || !taken[(y - 1) * w + x]) };
  }

  const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  /** Dijkstra con cubetas: subir por el aire cuesta, y nadar contra la corriente también. */
  function route(scene, from, to) {
    const chart = charter(scene);
    const { w, h, dry, open } = chart;
    const start = from[1] * w + from[0];
    const goal = to[1] * w + to[0];
    const best = new Float32Array(w * h).fill(1e9);
    const back = new Int32Array(w * h).fill(-1);
    const buckets = [[start]];
    best[start] = 0;
    for (let cost = 0; cost < buckets.length; cost++) for (const at of buckets[cost] ?? []) {
      if (best[at] < cost) continue;
      if (at === goal) {
        const path = [];
        for (let k = at; k !== start && k >= 0; k = back[k]) path.push([k % w, Math.floor(k / w)]);
        return path.reverse();
      }
      const [x, y] = [at % w, Math.floor(at / w)];
      for (const [dx, dy] of NEAR) {
        const [nx, ny] = [x + dx, y + dy];
        if (!open(nx, ny) || (dx && dy && (!open(x + dx, y) || !open(x, y + dy)))) continue;
        const next = ny * w + nx;
        const flow = scene.deep?.flow(nx * T + 8, ny * T + 8) ?? { x: 0, y: 0 };
        const against = flow.x * dx < 0 || flow.y * dy < 0;
        const step = cost + (dx && dy ? 3 : 2) + (dry[next] && dy < 0 ? 9 : 0) + (dry[next] ? (open(nx - 1, ny) && open(nx + 1, ny) ? 1 : 6) : 0) + (against ? (state.can('fins') ? 6 : 16) : 0);
        if (step >= best[next]) continue;
        best[next] = step;
        back[next] = at;
        (buckets[step] ??= []).push(next);
      }
    }
    return undefined;
  }

  const cellOf = (x, y) => [Math.floor(x / T), Math.floor((y - 3) / T)];
  const plan = { room: '', step: 0, path: undefined, at: 0, still: 0, x: 0, y: 0, jolt: 0 };

  /** Va hacia un cuadro. Devuelve 'llegó', 'va' o 'no hay paso'. */
  function go(scene, column, row, near = 10) {
    const { player } = scene;
    const [tx, ty] = [column * T, row * T + 15];
    const [fx, fy] = [tx - player.x, ty - player.y];
    if (Math.abs(fx) < near && Math.abs(fy) < near + 8) return 'llegó';
    const from = cellOf(player.x, player.y);
    const to = [Math.floor(column), Math.floor(row)];
    if (!plan.path || frame - plan.at > 14) {
      plan.path = route(scene, from, to);
      plan.at = frame;
    }
    const { path } = plan;
    if (!path) return 'no hay paso';
    while (path.length > 1 && Math.hypot(path[0][0] * T + 8 - player.x, path[0][1] * T + 15 - player.y) < 14) path.shift();
    let [nx, ny] = path[Math.min(path.length - 1, 1)] ?? to;
    if (!player.swim.active && scene.deep) {
      // En el aire apunta al borde del agua, si queda más arriba.
      const edge = path.find(([x, y]) => scene.deep.wet(x * T + 8, y * T - 6, true));
      if (edge && edge[1] * T + 15 < player.y - 8) [nx, ny] = edge;
    }
    const [dx, dy] = path.length > 1 ? [nx * T + 8 - player.x, ny * T + 15 - player.y] : [fx, fy];
    steer(scene, dx, dy);
    return 'va';
  }

  function steer(scene, dx, dy) {
    const { player, room } = scene;
    if (plan.jolt > 0) {
      plan.jolt--;
      press(plan.jolt % 40 < 20 ? 'left' : 'right', true);
      return pulse('jump', 16);
    }
    press('left', dx < -4);
    press('right', dx > 4);
    if (player.swim.active) {
      press('up', dy < -4);
      press('down', dy > 4);
      const flow = scene.deep?.flow(player.x, player.y - 20) ?? { x: 0, y: 0 };
      if (flow.x * dx < 0 || flow.y * dy < 0) pulse(state.can('fins') ? 'dash' : 'jump', 20);
      return;
    }
    const ahead = room.isSolid(player.x + Math.sign(dx) * 14, player.y - 6);
    const gap = player.grounded && Math.abs(dx) > 6 && dy < 6 && !room.isSolid(player.x + Math.sign(dx) * 12, player.y + 6) && !room.isPlatform(player.x + Math.sign(dx) * 12, player.y + 6);
    const rises = dy < -10;
    if (player.grounded) press('jump', (rises || ahead || gap) && frame % 8 < 6);
    else if (player.body.velocity.y < -30) press('jump', true);
    else press('jump', rises && !player.airJumpUsed && frame % 4 < 2);
  }

  /** Golpea a lo que estorbe, sin perder el rumbo. */
  function brush(scene) {
    const { player, combat } = scene;
    const foe = combat.enemies.find((enemy) => !enemy.scripted && Math.hypot(enemy.x - player.x, enemy.y - player.y) < 58);
    if (foe) pulse('attack', 14);
  }

  const globe = (scene, key) => (typeof key === 'number' ? scene.deep.globes[key] : scene.deep.globes.find(({ def }) => def.id === key));

  function strike(scene, target) {
    const { player } = scene;
    const side = plan.side ?? (player.x < target.x ? -1 : 1);
    plan.side = side;
    const [dx, dy] = [target.x - player.x, target.y + 16 - player.y];
    if (Math.abs(dx) < 34 && Math.abs(dy) < 26) {
      if (Math.sign(dx) !== player.facing) press(dx > 0 ? 'right' : 'left', true);
      return pulse('attack', 16);
    }
    const spots = [[side * 24, 14], [-side * 24, 14], [0, 26], [side * 20, 30]].map(([ox, oy]) => [(target.x + ox) / T, (target.y + oy) / T - 0.9]);
    for (const [x, y] of spots) if (go(scene, x, y, 6) !== 'no hay paso') return;
  }

  const DO = {
    ir: (scene, [, x, y]) => go(scene, x, y) === 'llegó',
    luz(scene, [, key]) {
      if (typeof key === 'string' && state.has(key)) return true;
      const lamp = globe(scene, key);
      if (!lamp) return true;
      if (lamp.on && typeof key === 'number') return true;
      strike(scene, lamp);
      return false;
    },
    /** Una farola que se cansa abre la puerta: la enciende y cruza. */
    paso(scene, [, key, x, y]) {
      const { player } = scene;
      const lamp = globe(scene, key);
      if (player.x > (lamp.def.door[0] + 1.4) * T) return true;
      if (!lamp.on || lamp.fading) return strike(scene, lamp), false;
      return go(scene, x, y) === 'llegó';
    },
    /** Sube a la boya y rema hasta una columna. */
    boya(scene, [, key, x]) {
      const { player } = scene;
      const buoy = globe(scene, key);
      if (buoy.x > x * T && player.x > x * T) return true;
      const aboard = !player.swim.active && Math.abs(player.x - buoy.x) < 20 && Math.abs(player.y - buoy.y + 11) < 8;
      if (!aboard) return go(scene, buoy.x / T, (buoy.y - 34) / T, 8), false;
      if (player.facing < 0) return press('right', frame % 6 < 2), false;
      return pulse('attack', 24), false;
    },
    /** Apunta el Foco a un tambor para que caiga. */
    tambor(scene, [, index, flag]) {
      if (state.has(flag)) return scene.lamp.set(false), true;
      const pad = scene.room.def.pads.find(({ id }) => id === flag);
      void index;
      const body = scene.children.list.filter((item) => item.frame?.name.startsWith('prop/cask/') && item.y < pad.y * T).sort((a, b) => Math.abs(a.x - pad.x * T) - Math.abs(b.x - pad.x * T))[0];
      if (!body) return false;
      const { player } = scene;
      // Primero lo pone encima de la placa; después lo hace caer.
      const off = pad.x * T - body.x;
      if (Math.abs(off) > 20 && scene.deep.wet(body.x, body.y)) {
        scene.lamp.set(false);
        const at = body.x - Math.sign(off) * 26;
        if (Math.hypot(at - player.x, body.y + 14 - player.y) < 16) {
          if (Math.sign(off) !== player.facing) press(off > 0 ? 'right' : 'left', true);
          return pulse('attack', 40), false;
        }
        return go(scene, at / T, (body.y + 12) / T - 0.9, 8), false;
      }
      const side = player.x < body.x ? -1 : 1;
      const at = body.x + side * 84;
      if ((Math.abs(at - player.x) > 26 || Math.abs(body.y + 26 - player.y) > 60) && !plan.aiming) return go(scene, at / T, Math.max(4, body.y / T + 1.6)), false;
      plan.aiming = true;
      if (Math.sign(body.x - player.x) !== player.facing) press(side < 0 ? 'right' : 'left', true);
      scene.lamp.set(true);
      const dy = body.y - (player.y - 40);
      press('down', dy > 26);
      press('up', dy < -26);
      return false;
    },
    red(scene, [, x, flag]) {
      if (state.has(flag)) return true;
      const net = scene.room.def.nets.find(({ id }) => id === flag);
      const { player } = scene;
      const under = net.strip[1] + 3.4;
      if (Math.abs(player.x - x * T) < 20 && player.y > net.strip[1] * T && player.y < (under + 2) * T) {
        press('up', true);
        return pulse('jump', 20), false;
      }
      return go(scene, x, under, 12), false;
    },
    usa(scene, [, x, y, flag]) {
      if (state.has(flag)) return true;
      if (go(scene, x, y, 9) === 'llegó') pulse('interact', 20);
      return false;
    },
  };

  // --------------------------------------------------------------- jefes

  const swimTo = (scene, x, y) => {
    const { player } = scene;
    const [dx, dy] = [x - player.x, y - player.y];
    if (player.swim.active) {
      press('left', dx < -8);
      press('right', dx > 8);
      press('up', dy < -10);
      press('down', dy > 10);
    } else {
      press('left', dx < -8);
      press('right', dx > 8);
      press('jump', dy < -40 && (player.grounded || player.body.velocity.y < 0) && frame % 24 < 20);
    }
    return Math.hypot(dx, dy);
  };
  const face = (player, x) => {
    if (Math.sign(x - player.x) !== player.facing) press(x > player.x ? 'right' : 'left', true);
  };

  const FIGHTS = {
    'boss.sentinel'(scene, boss) {
      const { player } = scene;
      // En seco casi no se mueve: enciende lo que ella apaga.
      const dark = scene.deep.globes.find((lamp) => !lamp.on);
      if (dark && frame % 400 < 200) return strike(scene, dark);
      const side = player.x < boss.x ? -1 : 1;
      if (swimTo(scene, boss.x + side * 44, boss.y - 6) < 40 || Math.abs(player.x - boss.x) < 60) {
        face(player, boss.x);
        pulse('attack', 16);
      }
    },
    'boss.choir'(scene, boss) {
      const { player } = scene;
      const tower = [...(boss.towers ?? [])].filter((item) => !item.mute && !item.quiet).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
      const x = tower?.x ?? boss.x;
      const side = player.x < x ? -1 : 1;
      if (swimTo(scene, x + side * 26, 19 * T - 4) < 40) {
        face(player, x);
        pulse('attack', 14);
      }
    },
    'boss.diver'(scene, boss) {
      const { player } = scene;
      if (player.held) return pulse('attack', 8);
      if (boss.carrying) return void swimTo(scene, boss.x, boss.y + 4);
      if (!boss.tag) return void swimTo(scene, boss.x > 32 * T ? 12 * T : 52 * T, 14 * T);
      const danger = Math.hypot(boss.x - player.x, boss.y - player.y) < 90;
      swimTo(scene, boss.tag.x, boss.tag.y + 14);
      if (danger && state.can('fins')) pulse('dash', 34);
    },
    'boss.cerberus'(scene, boss) {
      const { player } = scene;
      if (boss.phase) {
        const near = swimTo(scene, boss.x, boss.y + 34);
        if (near < 60) {
          press('up', true);
          pulse('attack', 16);
          if (state.can('fins')) pulse('dash', 40);
        }
        return;
      }
      // Quieto, a oscuras y en silencio: golpea y espera.
      const side = player.x < boss.x ? -1 : 1;
      const gap = Math.abs(player.x - boss.x);
      if (gap > 78) return void swimTo(scene, boss.x + side * 70, player.y);
      face(player, boss.x);
      if (frame % 120 < 52) pulse('attack', 18);
    },
    'boss.argument'(scene, boss) {
      const { player, deep } = scene;
      if (boss.phase === 2) {
        const home = boss.round.at % 2 === 0 ? 0 : 1;
        // Se corre cuando la mira le toca a esa punta.
        const edge = home ? 8 : -1;
        const key = boss.keys[home] + (boss.marks_.includes(edge) ? (home ? -96 : 96) : 0);
        if (Math.abs(key - player.x) > 12) {
          press(key > player.x ? 'right' : 'left', true);
          const [x] = [player.x + Math.sign(key - player.x) * 14];
          if (player.grounded && !scene.room.isSolid(x, player.y + 6)) press('jump', true);
          else if (!player.grounded) press('jump', player.body.velocity.y < 0);
        }
        return;
      }
      if (boss.phase === 1) {
        // Rompe una farola y se queda en su agua.
        const dark = deep.globes.find((lamp) => !lamp.def.hidden && !lamp.on);
        if (!dark) {
          const lamp = deep.globes.filter(({ def }) => !def.hidden).sort((a, b) => Math.abs(a.x - player.x) - Math.abs(b.x - player.x))[0];
          return strike(scene, lamp);
        }
        if (boss.exposed) {
          swimTo(scene, boss.x + (player.x < boss.x ? -50 : 50), boss.y - 30);
          face(player, boss.x);
          return pulse('attack', 14);
        }
        return void swimTo(scene, dark.x, 17 * T);
      }
      if (boss.exposed) {
        swimTo(scene, boss.x + (player.x < boss.x ? -40 : 40), boss.y - 50);
        face(player, boss.x);
        return pulse('attack', 14);
      }
      // Se corre de los casilleros marcados.
      const cell = Math.floor((player.x / T - 4) / 4);
      const bad = (c) => boss.marks_.includes(c) || boss.ground.cells[c] === 'hole';
      const safe = [0, 1, 2, 3, 4, 5, 6, 7].filter((c) => !bad(c)).sort((a, b) => Math.abs(a - cell) - Math.abs(b - cell))[0] ?? cell;
      const x = (4 + safe * 4 + 2) * T;
      if (Math.abs(x - player.x) > 10) {
        press(x > player.x ? 'right' : 'left', true);
        if (player.grounded && !scene.room.isSolid(player.x + Math.sign(x - player.x) * 14, player.y + 6)) press('jump', true);
        else if (!player.grounded) press('jump', player.body.velocity.y < 0);
      }
    },
  };

  // --------------------------------------------------------------- mando

  const older = window.botTick;
  window.botTick = (it) => {
    const { scene } = it;
    const { player, room } = scene;
    if (!ROOMS.test(room.def.id) || state.has('ch11.done')) return older?.(it);
    frame++;
    clear();
    if (player.frozen && !player.held) return true;
    const boss = scene.combat.enemies.find((enemy) => FIGHTS[enemy.title]);
    if (boss) {
      FIGHTS[boss.title](scene, boss);
      return true;
    }
    const steps = PLANS[room.def.id] ?? [];
    if (plan.room !== room) Object.assign(plan, { room, step: 0, path: undefined, aiming: false, side: undefined });
    if (Math.hypot(player.x - plan.x, player.y - plan.y) > 20) Object.assign(plan, { x: player.x, y: player.y, still: 0 });
    else if (++plan.still > 420) Object.assign(plan, { still: 0, jolt: 50, path: undefined, aiming: false, side: plan.side ? -plan.side : undefined });
    const step = steps[plan.step];
    if (step && DO[step[0]](scene, step)) Object.assign(plan, { step: plan.step + 1, path: undefined, aiming: false, side: undefined });
    brush(scene);
    return true;
  };
  window.sunkenPlan = plan;
}
