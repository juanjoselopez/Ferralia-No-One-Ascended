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
    const { player, room, combat } = scene;
    const ground = (dx, dy = 4) => room.isSolid(player.x + dx, player.y + dy) || room.isPlatform(player.x + dx, player.y + dy);
    const foe = combat.enemies
      .filter((enemy) => enemy.active && Math.abs(enemy.x - player.x) < 120 && Math.abs(enemy.y - player.y) < 100)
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
    const target = scene.locked && combat.enemies.find((enemy) => enemy.active);
    if (target) return walk(Math.sign(target.x - player.x));

    walk(1);
    const wall = room.isSolid(player.x + 16, player.y - 6);
    const gap = player.grounded && !ground(12) && !room.isSolid(player.x + 12, player.y + 40);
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

  function fight(scene, boss) {
    const { player, combat } = scene;
    const dx = boss.x - player.x;
    const animation = boss.anims.currentAnim?.key ?? '';
    const fire = combat.hazards.find((hazard) => hazard.sprite.anims?.currentAnim?.key === 'fx/fire');
    ['jump', 'attack', 'shoot', 'dash', 'up', 'left', 'right'].forEach((action) => press(action, false));
    if (boss.phase === 'artillery') {
      const marks = combat.hazards.filter((hazard) => hazard.extra);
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
    const boss = scene.combat.enemies.find((enemy) => enemy.phase);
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
  window.bot = { log, stop: () => (game.events.off('poststep', step), release()) };
}
