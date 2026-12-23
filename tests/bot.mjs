/**
 * Jugador automático. Corre dentro de la página y decide en cada cuadro con las mismas
 * acciones que un jugador: moverse, saltar, golpear, disparar e impulsarse.
 */
export function installBot({ immortal }) {
  const { game, state, input } = window.ferralia;
  const held = new Map();
  const log = { hurts: 0, rooms: [] };
  let frame = 0;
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

  function travel(scene) {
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
    if (room.def.id === 'chamber' && !state.can('dash') && player.x > 37 * 16) {
      walk(0);
      return pulse('interact', 20);
    }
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
    const beam = room.def.id === 'chamber' && [48, 75, 98].some((column) => column * 16 - player.x > 12 && column * 16 - player.x < 44);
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
    if (ui.dialogue.open || ui.card) {
      release();
      return pulse('interact', 8);
    }
    press('interact', false);
    if (scene.player.frozen) return release();
    const boss = scene.combat.enemies.find((enemy) => enemy.phase);
    if (boss) fight(scene, boss);
    else travel(scene);
  };
  game.events.on('poststep', step);
  window.bot = { log, stop: () => (game.events.off('poststep', step), release()) };
}
