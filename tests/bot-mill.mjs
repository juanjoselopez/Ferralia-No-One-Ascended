/**
 * Lo que el jugador automático necesita saber del capítulo 4: Garfio, Viento, Disco, contrapesos y sus jefes.
 * Corre dentro de la página, antes que el bot, y le deja sus modos en `window.botModes` y sus peleas en `window.botFights`.
 */
export function installMill() {
  const { state } = window.ferralia;
  const T = 16;
  const wind = () => (state.data.chip = 'wind');
  const near = (a, b, by) => Math.abs(a - b) < by;
  /** Ya está donde el paso pedía. */
  const landed = ({ player, dx, up }, by = 40) => player.grounded && Math.abs(dx) < by && Math.abs(up) < 4;

  /** Suelo adelante, para saber cuándo saltar. */
  const ahead = ({ player, room }, way, by = 10) => room.isSolid(player.x + way * by, player.y + 4) || room.isPlatform(player.x + way * by, player.y + 4);

  /** En el aire, rumbo a un punto: segundo salto cuando empieza a caer y falta altura o distancia. */
  function glide(it, x, y) {
    const { player, walk, press, frame } = it;
    const dx = x - player.x;
    const up = player.y - y;
    walk(Math.abs(dx) > 6 ? Math.sign(dx) : 0);
    const need = up > -10 || Math.abs(dx) > 90;
    press('jump', !player.airJumpUsed && player.body.velocity.y > -30 && need ? frame % 4 < 2 : player.body.velocity.y < 0);
    press('up', false);
    press('dash', state.can('dash') && player.airJumpUsed && Math.abs(dx) > 70 && player.body.velocity.y > 20 && frame % 4 < 2);
  }

  /**
   * Todos los capítulos suman sus modos al mismo objeto. Un nombre repetido pisaba al del capítulo anterior
   * y dejaba al bot trabado muy lejos de ahí; ahora se avisa al instalarlo.
   */
  window.botModes = new Proxy({}, {
    set(modes, name, run) {
      if (name in modes) throw new Error(`El bot ya tiene un modo «${String(name)}»: elige otro nombre`);
      modes[name] = run;
      return true;
    },
  });
  Object.assign(window.botModes, {
    /** Se columpia de las argollas nombradas y aterriza en [columna, fila]. */
    gancho(it) {
      const { player, room, follow, goal, walk, press, next, frame, dx, up } = it;
      const list = goal[3].map((i) => room.def.rings[i]);
      follow.ring ??= 0;
      // Lleva mucho dando vueltas: suelta todo, cae y empieza de nuevo.
      if (it.idle > 800 && it.idle % 900 < 140) return ['up', 'dash', 'jump', 'left', 'right'].forEach((action) => press(action, false));
      const done = () => ((follow.ring = undefined), (follow.hung = 0), next());
      if (landed(it) && (follow.ring > 0 || Math.abs(dx) < 10)) return done();
      const ring = list[follow.ring];
      // Puede engancharse a una que no estaba en la lista.
      const target = ring ? { x: ring[0] * T, y: ring[1] * T } : player.hook.swinging ? player.hook.anchor : undefined;
      const after = list[follow.ring + 1];
      const [toX, toY] = after ? [after[0] * T, after[1] * T + 70] : [goal[0] * T, goal[1] * T];
      const way = Math.sign(toX - (target?.x ?? player.x)) || 1;
      if (player.hook.swinging) {
        follow.hung = (follow.hung ?? 0) + 1;
        const { x: vx, y: vy } = player.body.velocity;
        const off = (player.x - target.x) * way;
        press('up', true);
        press('dash', true);
        press('jump', false);
        // Se empuja a favor del vaivén: así gana altura.
        walk(Math.abs(vx) > 12 ? Math.sign(vx) : way);
        // Soltarse y saltar otra vez da siete baldosas más, con un poco de margen.
        const high = player.y - toY < 104;
        const ripe = off > 26 && (vx * way > 70 || off > 44) && vy < -40 && (high || follow.hung > 300);
        if (ripe || follow.hung > 420) {
          press('jump', true);
          follow.ring++;
          follow.hung = 0;
        }
        return;
      }
      follow.hung = 0;
      if (player.grounded) {
        // Se cayó: vuelve a la primera argolla desde donde esté.
        if (follow.ring > 0) follow.ring = 0;
        const first = list[0];
        // Cayó más de un piso: retoma desde el último paso a esa altura.
        if (player.y - first[1] * T > 250) {
          const same = it.route?.slice(0, follow.step).findLastIndex(([, r]) => near(r * T, player.y, 4)) ?? -1;
          if (same >= 0) return void Object.assign(follow, { step: same, ring: undefined, hung: 0 });
        }
        const gap = first[0] * T - player.x;
        const reach = Math.hypot(gap, player.y - 30 - first[1] * T - 50) < 150;
        press('dash', false);
        if (Math.abs(gap) > 26 && !(reach && !ahead(it, Math.sign(gap), 14))) walk(Math.sign(gap));
        else walk(0);
        const wall = room.isSolid(player.x + Math.sign(gap) * 16, player.y - 6);
        press('up', false);
        return press('jump', frame % 6 !== 0 && (reach || wall || !ahead(it, Math.sign(gap))));
      }
      if (!target) return glide(it, goal[0] * T, goal[1] * T);
      const far = Math.hypot(target.x - player.x, target.y - player.y + 30);
      if (far < 165 && target.y < player.y - 40 && player.body.velocity.y > -260) {
        walk(Math.sign(target.x - player.x));
        press('jump', false);
        press('up', true);
        return press('dash', frame % 6 < 3);
      }
      glide(it, target.x - way * 40, target.y + 90);
    },

    /** Rebota en un hongo y cae en [columna, fila]. */
    hongo(it) {
      const { player, room, follow, goal, walk, press, next, frame, dx } = it;
      const [x, y, power] = room.def.caps[goal[3]];
      if (landed(it)) return ((follow.sprung = false), next());
      if (player.body.velocity.y < -(power ?? 500) * 0.7) follow.sprung = true;
      if (player.grounded) {
        follow.sprung = false;
        // Cayó por debajo del hongo: vuelve al anterior.
        if (player.y > y * T + 60) return void (follow.step = Math.max(1, it.route.slice(0, follow.step).findLastIndex(([, r]) => near(r * T, player.y, 4)) + 1));
        const gap = x * T - player.x;
        walk(Math.abs(gap) > 5 ? Math.sign(gap) : 0);
        const wall = room.isSolid(player.x + Math.sign(gap) * 16, player.y - 6);
        return press('jump', frame % 6 !== 0 && (Math.abs(gap) < 34 || wall || !ahead(it, Math.sign(gap))));
      }
      if (!follow.sprung) {
        walk(Math.abs(x * T - player.x) > 5 ? Math.sign(x * T - player.x) : 0);
        return press('jump', player.y > y * T - 30 && player.body.velocity.y < 0);
      }
      // Sube derecho hasta pasar el borde y recién ahí se va de lado.
      if (player.y > goal[1] * T - 6 && player.body.velocity.y < -60) return walk(0), press('jump', true);
      glide(it, goal[0] * T, goal[1] * T);
      void dx;
    },

    /** Sopla hasta que pase lo nombrado. */
    sopla(it) {
      const { player, goal, walk, press, pulse, next, dx } = it;
      wind();
      if (state.has(goal[3])) return press('spark', false), next();
      if (Math.abs(dx) > 8 || !player.grounded) return walk(Math.sign(dx)), press('jump', player.grounded ? it.room.isSolid(player.x + Math.sign(dx) * 16, player.y - 6) && it.frame % 4 !== 0 : player.body.velocity.y < 0);
      walk(0);
      press('jump', false);
      pulse('spark', 40);
    },

    /** Sube a una bandeja, la sopla y salta en la otra orilla (o a la siguiente bandeja). */
    bandeja(it) {
      const { player, scene, goal, walk, press, pulse, next } = it;
      wind();
      const tray = scene.rafts[goal[3]];
      const def = it.room.def.hangers[goal[3]];
      const away = near(tray.x, (def.x + def.push) * T, 10);
      const on = player.grounded && near(player.x, tray.x, 34) && near(player.y, tray.y, 6);
      if (landed(it, 30)) return next();
      if (on) {
        press('jump', false);
        press('spark', false);
        const edge = goal[0] * T - player.x;
        if (away || Math.abs(edge) < 90) {
          walk(1);
          return press('jump', player.x > tray.x + 14);
        }
        if (!near(player.x, tray.x, 9)) return walk(Math.sign(tray.x - player.x));
        // El viento sale hacia donde mira Rook.
        if (player.facing !== Math.sign(def.push)) return walk(Math.sign(def.push));
        walk(0);
        if (near(tray.x, def.x * T, 6)) pulse('spark', 60);
        return;
      }
      press('spark', false);
      if (player.grounded) {
        const ready = near(tray.x, def.x * T, 8) && tray.x - player.x < 130;
        const shore = !ahead(it, 1, 12);
        walk(shore && !ready ? 0 : 1);
        return press('jump', ready && shore);
      }
      const past = player.x > tray.x + 20 && away;
      glide(it, past ? goal[0] * T : tray.x, past ? goal[1] * T : tray.y);
    },

    /** Dos saltos y el Manto abierto hasta pisar [columna, fila]. */
    vuela(it) {
      const { player, follow, walk, press, next, dx, up, frame } = it;
      if (landed(it, 60) && follow.aloft) return ((follow.aloft = false), next());
      walk(Math.abs(dx) > 5 ? Math.sign(dx) : 0);
      if (player.grounded) {
        // Toma carrera hasta el borde.
        follow.aloft = true;
        return press('jump', !ahead(it, Math.sign(dx), 12) && frame % 6 !== 0);
      }
      if (!player.airJumpUsed) return press('jump', player.body.velocity.y < -30 || frame % 4 < 2);
      press('jump', Math.abs(dx) > 20 || up < 0);
    },

    /** Pisa un platillo; basta con tocarlo para seguir. */
    pesa(it) {
      const { player, scene, goal, press, next, frame, walk } = it;
      const pan = scene.rafts[goal[3]];
      const gap = pan.x - player.x;
      if (player.grounded && Math.abs(gap) < 24 && near(player.y, pan.y, 8)) return next();
      if (player.grounded) {
        walk(Math.abs(gap) > 6 ? Math.sign(gap) : 0);
        return press('jump', frame % 6 !== 0 && Math.abs(gap) < 190 && player.y - pan.y > 8);
      }
      glide(it, pan.x, pan.y);
    },

    /** Dispara hacia arriba hasta accionar algo. */
    dispara(it) {
      const { player, goal, walk, press, pulse, next, dx } = it;
      if (state.has(goal[3])) return press('up', false), press('shoot', false), next();
      if (Math.abs(dx) > 6) return walk(Math.sign(dx));
      walk(0);
      press('up', true);
      void player;
      pulse('shoot', 14);
    },

    /** Espera a que ocurra algo. */
    espera(it) {
      if (state.has(it.goal[3])) return it.next();
      it.walk(Math.abs(it.dx) > 10 ? Math.sign(it.dx) : 0);
      it.press('jump', false);
    },

    /** Cruza un canal sobre un tronco que va y viene. */
    tronco(it) {
      const { player, scene, goal, walk, press, next, dx } = it;
      const log = scene.rafts[goal[3]];
      const gap = log.x - player.x;
      if (landed(it, 50)) return next();
      const on = player.grounded && Math.abs(gap) < 44 && near(player.y, log.y, 8);
      if (on) {
        const close = Math.abs(dx) < 142;
        walk(close ? Math.sign(dx) : Math.abs(gap) > 8 ? Math.sign(gap) : 0);
        return press('jump', close);
      }
      if (player.wade.afloat) {
        // Al agua: vuelve a la orilla de donde salió, o sigue si ya falta poco.
        walk(Math.abs(dx) < 90 ? Math.sign(dx) : -1);
        return press('jump', it.frame % 12 < 9);
      }
      if (player.grounded) {
        const shore = !ahead(it, 1, 14);
        const ready = gap > 0 && gap < 120;
        walk(!shore || ready ? 1 : 0);
        return press('jump', shore && ready);
      }
      glide(it, Math.abs(dx) < 150 ? goal[0] * T : log.x, Math.abs(dx) < 150 ? goal[1] * T : log.y);
    },

    /** La última corta: sobre el tronco, por encima de los muros y de vuelta al tronco. */
    carrera(it) {
      const { player, scene, follow, goal, walk, press, next } = it;
      if (player.x > goal[0] * T - 12 && player.grounded) return next();
      const log = scene.rafts[0];
      const wall = goal[3].find(([x]) => (x + 3) * T > player.x - 6);
      const gap = wall ? wall[0] * T - player.x : Infinity;
      const ring = wall?.[2];
      if (player.hook.swinging || (ring !== undefined && gap < 200 && gap > -50 && !player.wade.afloat)) {
        const over = [wall[0] + 7, 19, 'gancho', [ring]];
        if (follow.over !== wall) Object.assign(follow, { over: wall, ring: 0, hung: 0 });
        return window.botModes.gancho({ ...it, goal: over, dx: over[0] * T - player.x, up: player.y - 304, next: () => undefined });
      }
      const end = goal[0] * T - player.x;
      if (player.grounded || player.wade.afloat) {
        const off = log.x - player.x;
        const leave = end < 130 || (wall && ring === undefined && gap < 74);
        walk(leave ? 1 : Math.abs(off) > 14 ? Math.sign(off) : 0);
        return press('jump', it.frame % 8 < 6 && (leave || player.wade.afloat));
      }
      if (wall && gap > -50 && gap < 90) return glide(it, (wall[0] + 5) * T, (wall[1] - 1) * T);
      if (end < 150) return glide(it, goal[0] * T, goal[1] * T);
      glide(it, log.x, log.y);
    },

    /** Lanza el Disco hacia la derecha hasta cortar algo. */
    disco(it) {
      const { player, follow, goal, walk, press, next, dx } = it;
      if (state.has(goal[3])) return next();
      if (follow.throw) {
        follow.throw = (follow.throw + 1) % 50;
        press('dash', follow.throw < 5);
        return press('shoot', follow.throw > 6 && follow.throw < 11);
      }
      if (Math.abs(dx) > 6 || !player.grounded) return walk(Math.sign(dx));
      if (player.facing < 0) return walk(1);
      walk(0);
      follow.throw = 1;
    },
  });

  /** La cabaña tiene tres salidas: qué toca según lo ya vivido. */
  window.botErrand = (id) => {
    if (id === 'b_cabin') return state.has('C4-grave') ? 'cabin_down' : state.has('C4-cabin') ? 'cabin_east' : 'cabin_in';
    if (state.has('C4-01') && !state.has('C4-03') && id === 's_square') return 'square_quay';
    if (state.has('C4-01') && !state.has('C4-03') && id === 's_quay') return 'quay_pier';
    return id === 'b_inside' ? 'cabin_out' : null;
  };

  const clear = (press) => ['jump', 'attack', 'shoot', 'dash', 'up', 'down', 'left', 'right', 'spark'].forEach((action) => press(action, false));

  /** Se acerca y golpea; salta lo que venga por el suelo. */
  function brawl(it, x, y, reach = 44) {
    const { player, walk, press, pulse } = it;
    const dx = x - player.x;
    if (Math.abs(dx) > reach) walk(Math.sign(dx));
    else if (Math.sign(dx) !== player.facing) walk(Math.sign(dx));
    if (player.y - y > 50 && Math.abs(dx) < 60) press('jump', player.grounded ? it.frame % 6 !== 0 : player.body.velocity.y < 0);
    if (Math.abs(dx) < reach + 20) {
      press('up', player.y - y > 40);
      pulse('attack', 16);
    }
  }

  const climb = {};
  const FIGHTS = {
    /** El eslabón más cercano que asome. */
    'boss.carcoma': (it, boss) => {
      const parts = it.scene.combat.enemies.filter((enemy) => enemy.scripted && enemy.y < 300 && (enemy !== boss || it.scene.combat.enemies.filter((other) => other.scripted).length === 1));
      const prey = parts.sort((a, b) => Math.hypot(a.x - it.player.x, a.y - it.player.y) - Math.hypot(b.x - it.player.x, b.y - it.player.y))[0];
      if (prey) brawl(it, prey.x, prey.y);
    },
    /** Lo rodea: de frente se cubre. Si no hay piso, salta al borde. */
    'boss.hackett': (it, boss) => {
      const { player, room, walk, press, pulse, frame } = it;
      const dx = boss.x - player.x;
      const way = Math.sign(dx) || 1;
      // Cortaron la plataforma: se deja caer, y la sala lo devuelve al borde.
      if (player.y > 322) return;
      const stuck = boss.anims.currentAnim?.key === 'hackett/stuck';
      if (Math.abs(dx) > 46) {
        walk(way);
        void room;
        return press('jump', player.grounded ? frame % 90 < 14 : player.body.velocity.y < 0);
      }
      if (way !== player.facing) walk(way);
      if (stuck || frame % 200 < 150) pulse('attack', 16);
      else press('jump', true);
    },
    /** Capullos primero, colgado del Garfio o desde la repisa; abierta, a golpes. */
    'boss.mother': (it, boss) => {
      const { player, walk, press, pulse } = it;
      if (boss.opened) return brawl(it, boss.x, player.y, 60);
      const pod = [...boss.pods].sort((a, b) => Math.abs(a.image.x - player.x) - Math.abs(b.image.x - player.x))[0];
      if (!pod) return;
      const dx = pod.image.x - player.x;
      if (player.y < 160 && Math.abs(dx) < 60) {
        if (Math.sign(dx) !== player.facing) return walk(Math.sign(dx));
        if (Math.abs(dx) > 24) walk(Math.sign(dx));
        press('up', true);
        return pulse('attack', 16);
      }
      // Hasta la repisa se llega colgado de la argolla de ese lado.
      const left = pod.image.x < 320;
      const goal = [left ? 7 : 33, 9, 'gancho', [left ? 0 : 1]];
      if (climb.left !== left) Object.assign(climb, { left, ring: 0, hung: 0 });
      const gap = goal[0] * T - player.x;
      window.botModes.gancho({ ...it, goal, follow: climb, dx: gap, up: player.y - 144, next: () => undefined });
    },
    'boss.cardo': (it, boss) => {
      const { player, walk, press, pulse } = it;
      if (boss.stage === 3) {
        wind();
        const dx = 320 - player.x;
        if (Math.abs(dx) > 40) walk(Math.sign(dx));
        return pulse('spark', 60);
      }
      const disc = it.scene.combat.hazards.list.find(({ sprite }) => sprite.anims?.currentAnim?.key === 'fx/sawdisc' && Math.hypot(sprite.x - player.x, sprite.y - player.y + 20) < 60);
      if (disc) {
        if (Math.sign(disc.sprite.x - player.x) !== player.facing) walk(Math.sign(disc.sprite.x - player.x));
        return pulse('attack', 12);
      }
      brawl(it, boss.x, player.y);
      if (it.scene.combat.hittables.some(({ rect }) => Math.abs(rect.x + rect.w / 2 - player.x) < 46 && rect.w === 20)) pulse('attack', 14);
      press('up', false);
    },
  };
  window.botFights = (it, boss) => {
    const master = it.scene.combat.enemies.find((enemy) => FIGHTS[enemy.title]);
    if (!master) return false;
    clear(it.press);
    FIGHTS[master.title](it, master, boss);
    return true;
  };
}
