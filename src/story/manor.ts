/** Casa Cardo y el final del capítulo 4: la cúpula, la última corta y lo que pasa el día doce. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Cardo, type Stage } from '../entities/bosses/cardo';
import type { GameScene } from '../scenes/game';
import type { Hittable } from '../systems/combat';
import { addBoss, bossFight } from './bosses';
import { reveal } from './endings';
import type { Story } from './index';
import { setDown } from './passing';
import { sawdust } from './stumps';
import { talkOnce, teach } from './undercity';

const varnish = (game: GameScene): void => game.fx.motes(0xf8e0a8, false, 4);

const hall: Story = (game) => {
  varnish(game);
  talkOnce(game, 10, 'C4-manor');
};

const plain: Story = (game) => varnish(game);

const orangery: Story = (game) => {
  varnish(game);
  talkOnce(game, 26, 'C4-orangery');
};

// ----------------------------------------------------------------- la cúpula

const SHARD = { everyMs: 560, warnMs: 640, fall: 300, lastMs: 3000 } as const;

/** Vidrios que caen donde Rook está por pasar. El Viento los aparta. */
function rainGlass(game: GameScene, active: () => boolean): void {
  let wait = 900;
  listen(game, 'update', () => {
    if (!active() || game.player.frozen) return;
    wait -= game.game.loop.delta;
    if (wait > 0) return;
    wait = SHARD.everyMs + Math.random() * 300;
    const x = Math.max(2 * TILE, Math.min(38 * TILE, game.player.x + (Math.random() - 0.5) * 190));
    const mark = game.add.image(x, 19 * TILE - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setAlpha(0.7);
    const sprite = game.add.sprite(x, 2 * TILE, ATLAS, 'fx/star/0').setDepth(DEPTH.fx).setTint(0xc8f0ff).setScale(1.8, 2.6).setVisible(false);
    let time = 0;
    game.combat.hazards.list.push({ sprite, extra: mark, light: true, tick: (dt) => {
      time += dt;
      if (time < SHARD.warnMs) return true;
      sprite.setVisible(true).setAngle(sprite.angle + dt * 0.5);
      sprite.y += (SHARD.fall * dt) / 1000;
      if (game.combat.hazards.strike({ x: sprite.x - 6, y: sprite.y - 8, w: 12, h: 16 }, sprite.x)) return false;
      if (sprite.y < 19 * TILE - 6) return time < SHARD.lastMs;
      game.fx.spark(sprite.x, sprite.y);
      audio.sfx('clank');
      return false;
    } });
  });
}

/** Miles de semillas que suben y se van. */
function releaseSeeds(game: GameScene): void {
  game.add.particles(20 * TILE, 13 * TILE, ATLAS, {
    frame: ['fx/leaf/0', 'fx/leaf/1', 'fx/dot/0'], x: { min: -70, max: 70 }, y: { min: -50, max: 40 }, speedY: { min: -150, max: -50 }, speedX: { min: -60, max: 130 }, rotate: { min: 0, max: 360 }, alpha: { start: 1, end: 0 }, lifespan: 4200, frequency: 14,
  }).setDepth(DEPTH.fx);
}

const dome: Story = (game) => {
  const { player } = game;
  const tree = game.add.image(20 * TILE, 19 * TILE + 1, ATLAS, 'prop/lasttree').setOrigin(0.5, 1).setDepth(DEPTH.prop);
  const glass = game.add.image(20 * TILE, 19 * TILE + 1, ATLAS, 'prop/dome/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 1).setAlpha(0.8);
  if (state.has('cardo.dead')) {
    glass.setFrame('prop/dome/2');
    tree.setFrame('prop/lasttree/free');
    return audio.music('stumps');
  }
  varnish(game);
  let stage: Stage = state.has('cardo.3') ? 3 : state.has('cardo.2') ? 2 : 1;
  const show = (now: Stage) => glass.setFrame(now === 3 ? 'prop/dome/1' : 'prop/dome/0');
  show(stage);
  rainGlass(game, () => stage === 3 && boss.active && boss.hp > 0);
  const boss = addBoss(game, new Cardo(game, 31 * TILE, 19 * TILE, stage));
  boss.onStage = (next) => {
    stage = next;
    state.set(`cardo.${next}`);
    state.keep();
    void (async () => {
      if (next === 3) {
        audio.sfx('boom');
        game.fx.shake(7, 400);
        show(3);
        for (let i = 0; i < 6; i++) game.fx.boom((15 + i * 2) * TILE, (8 + (i % 3) * 3) * TILE, 1.2);
      }
      const talk = next === 2 ? 'C4-cardo-two' : 'C4-cardo-three';
      if (game.once(talk)) await game.talk(talk);
      game.ui.hint(next === 2 ? 'hint.cardo2' : 'hint.cardo3', 9000);
      boss.resume();
    })();
  };
  boss.onGust = (count) => {
    game.fx.shake(4 + count, 400);
    game.tweens.add({ targets: tree, angle: { from: count % 2 ? 4 : -4, to: 0 }, duration: 900, ease: 'Elastic.out' });
    for (let i = 0; i < 4; i++) game.fx.puff((16 + i * 2.6) * TILE, 8 * TILE, 1.4);
  };
  void (async () => {
    await bossFight(game, { boss, flag: 'cardo.dead', music: 'boss', subtitle: stage === 1 ? 'boss.cardo.sub' : stage === 2 ? 'boss.cardo2.sub' : 'boss.cardo3.sub', intro: 'C4-cardo', hint: stage === 1 ? 'hint.cardo' : stage === 2 ? 'hint.cardo2' : 'hint.cardo3', xp: BOSS_XP.major, quiet: true, after: 'none' });
    player.frozen = true;
    game.locked = true;
    const cardo = game.things.addPerson('cardo', 24, 19, true);
    cardo.setOrigin(0.5, 80 / cardo.height).play('cardo/tired');
    player.face(cardo.x - player.x);
    await reveal(game);
    // Ya nadie la sostiene: la cúpula cede, y las semillas salen.
    glass.setFrame('prop/dome/2');
    audio.sfx('boom');
    audio.sfx('gust');
    game.fx.shake(8, 500);
    releaseSeeds(game);
    tree.setFrame('prop/lasttree/free');
    await game.wait(1500);
    audio.music('song');
    await game.talk('C4-cardo-end');
    await teach(game, 'disc');
    state.healFully();
    state.save({ room: 'm_run', spawn: 'left' });
    game.travel({ room: 'm_run', spawn: 'left', by: 'fade' });
  })();
};

// ------------------------------------------------------------ la última corta

const RIDE = { speed: 158, drift: 84, start: 17, end: 233, row: 19, scale: 1.5 } as const;
/** Va casi a la par del tronco: se asoma por el borde izquierdo y alcanza a quien se detiene. Da un respiro a quien cuelga del Garfio. */
const AVALANCHE = { startPx: -260, speed: 150, swingSpeed: 70, waitMs: 1500, retreatPx: 210, leashPx: 300, endPx: 229 * TILE } as const;
/** Saltando sobre el tronco se conserva su marcha. */
const CARRY_PX = 110;
const ROPE_COLUMN = 242;

/** Un tronco por el canal y la avalancha detrás. Al final, la soga que sostiene todo. */
const run: Story = (game) => {
  if (state.has('mill.fallen')) return game.travel({ room: 'n_square', spawn: 'beacon', by: 'fade' });
  sawdust(game);
  game.locked = true;
  const { player } = game;
  const log = game.physics.add.image(RIDE.start * TILE, RIDE.row * TILE, ATLAS, 'prop/logbridge').setOrigin(0.5, 0).setDepth(DEPTH.front - 1).setScale(RIDE.scale, 1);
  log.body.setAllowGravity(false).setImmovable(true).setSize(70, 12).setOffset(1, 2);
  log.body.checkCollision.down = log.body.checkCollision.left = log.body.checkCollision.right = false;
  game.rafts.push(log);
  game.physics.add.collider(player, log, undefined, () => player.body.velocity.y >= -1 && !player.dropping);
  let riding = false;
  let front: number = AVALANCHE.startPx;
  let wait: number = AVALANCHE.waitMs;
  const pile = [0, 1, 2, 3, 4, 5, 6].map((i) => game.add.image(0, 0, ATLAS, 'prop/log').setDepth(DEPTH.front + 1).setScale(1.7 + (i % 3) * 0.3));
  listen(game, 'update', () => {
    const on = player.body.touching.down && Math.abs(player.x - log.x) < log.displayWidth / 2 + 6 && Math.abs(player.y - log.y) < 8;
    riding ||= on;
    const arrived = log.x > RIDE.end * TILE;
    const hopping = riding && !on && !player.grounded && !player.hook.active && !player.hook.flung && player.wade.medium === 'air' && Math.abs(player.x - log.x) < CARRY_PX;
    log.setVelocityX(player.frozen || !riding || arrived ? 0 : on || hopping ? RIDE.speed : RIDE.drift);
    if (player.frozen) return;
    if (hopping && !arrived) player.wind += RIDE.speed;
    const dt = game.game.loop.delta;
    if (riding) wait -= dt;
    if (wait < 0) front = Math.min(AVALANCHE.endPx, Math.max(front + ((player.hook.active || player.hook.flung ? AVALANCHE.swingSpeed : AVALANCHE.speed) * dt) / 1000, player.x - AVALANCHE.leashPx));
    pile.forEach((image, i) => {
      image.setPosition(front - 14 - (i % 3) * 30, 20 * TILE - 20 - Math.floor(i / 2) * 40 + Math.sin(game.time.now / 90 + i) * 5);
      image.angle += dt * 0.35;
    });
    if (wait < 0 && Math.random() < dt / 140) game.fx.puff(front + 10, 19 * TILE, 1.4);
    if (wait < 0 && Math.random() < dt / 900) game.fx.shake(3, 200);
    if (player.x < front + 20 && player.hurt(1, front - 40, false)) front = player.x - AVALANCHE.retreatPx;
  });
  void game.wait(700).then(async () => {
    if (!state.has('C4-run')) {
      await game.talk('C4-run');
      state.set('C4-run');
    }
    game.ui.hint('hint.run', 6000);
  });
  addWedge(game);
};

/** Cómo está dibujada la pila (`pile`, en tools/art/grove.py) y cómo se viene abajo. */
const PILE = { rows: [[4, 50], [3, 32], [2, 14]], left: 17, step: 25, shift: 13, half: 55, high: 62, runPx: 380, slope: 0.72, radius: 16, runMs: 1700, gapMs: 210 } as const;

/** Sin la soga, los troncos ruedan de a uno hacia el Aserradero: primero los de arriba. */
async function topples(game: GameScene, pile: Phaser.GameObjects.Image): Promise<void> {
  const { x, y, scaleX: scale } = pile;
  const spots = PILE.rows.flatMap(([count, ly], row) => Array.from({ length: count }, (_, k) => [PILE.left + row * PILE.shift + k * PILE.step, ly] as const));
  const logs = spots.map(([lx, ly]) => game.add.image(x + (lx - PILE.half) * scale, y - (PILE.high - ly) * scale, ATLAS, 'prop/log').setDepth(DEPTH.prop + 2));
  pile.destroy();
  const floor = y - PILE.radius;
  const order = [...logs].sort((a, b) => a.y - b.y || b.x - a.x);
  for (const [i, log] of order.entries()) {
    const from = { x: log.x, y: log.y };
    audio.sfx(i % 2 ? 'roll' : 'boom');
    game.fx.shake(3 + i, 340);
    game.tweens.addCounter({ from: 0, to: 1, duration: PILE.runMs, onUpdate: (tween) => {
      const gone = (tween.getValue() ?? 1) ** 2 * PILE.runPx;
      log.setPosition(from.x + gone, Math.min(floor, from.y + gone * PILE.slope)).setAngle((gone / PILE.radius) * 57.3);
    }, onComplete: () => log.destroy() });
    for (const k of [0, 1]) game.fx.puff(from.x + 40 + k * 46, y - 6, 1.8);
    await game.wait(PILE.gapMs);
  }
  await game.wait(700);
}

/** La soga que traba el acopio: solo la corta el Disco. */
function addWedge(game: GameScene): void {
  const [x, y] = [ROPE_COLUMN * TILE, 15.4 * TILE];
  const rope: Phaser.GameObjects.Image = game.add.image(x, y, ATLAS, 'prop/rope').setDepth(DEPTH.prop + 5).setScale(1.3);
  const pile = game.add.image(x + 60, 19 * TILE + 1, ATLAS, 'prop/logpile').setOrigin(0.5, 1).setDepth(DEPTH.prop + 1).setScale(1.4);
  void game.until(() => game.player.x > 236.5 * TILE).then(() => game.ui.hint('hint.rope', 12_000));
  const target: Hittable = { rect: { x: x - 9, y: y - 40, w: 18, h: 80 }, onHit: (_charged, blow) => {
    if (blow !== 'cut') return audio.sfx('clank');
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    void finish();
  } };
  game.combat.hittables.push(target);

  async function finish(): Promise<void> {
    const { player, ui } = game;
    player.frozen = true;
    audio.sfx('slashHeavy');
    game.tweens.add({ targets: rope, y: rope.y + 460, angle: 12, duration: 620, ease: 'Quad.in' });
    audio.music('none');
    ui.letterbox(true);
    await game.wait(900);
    await topples(game, pile);
    await game.ui.closeCurtain('fade');
    await game.wait(900);
    state.set('mill.fallen');
    state.set('C4-run-end');
    state.healFully();
    state.save({ room: 'n_square', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'n_square', spawn: 'beacon', by: 'fade' });
  }
}

/** El brote se queda en la mesa desde esa noche, pase lo que pase después en la sala. */
export function sproutOnTable(game: GameScene): void {
  if (state.has('C4-end')) game.add.image(43.6 * TILE, 19 * TILE - 26, ATLAS, 'prop/potsprout').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
}

/** La Linterna, de noche: un tarro con un brote. Devuelve true si la escena ocurre ahora. */
export function jarSprout(game: GameScene): boolean {
  if (!state.has('C4-after')) return false;
  if (state.has('C4-end')) return false;
  const { player, ui } = game;
  player.frozen = true;
  player.body.reset(44 * TILE, 19 * TILE);
  player.face(1);
  const miri = game.things.addPerson('miri', 47.5, 19, true);
  game.things.addPerson('barnaby', 38, 17, true);
  audio.music('song');
  void game.wait(1300).then(async () => {
    ui.letterbox(true);
    await ui.talk('C4-end');
    setDown(game, game.add.image(43.6 * TILE, 19 * TILE - 26, ATLAS, 'prop/potsprout').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6));
    miri.setFlipX(true);
    await game.wait(1600);
    state.set('C4-end');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
  return true;
}

export const manorStories: Record<string, Story> = { v_hall: hall, v_gallery: plain, v_stairs: plain, v_orangery: orangery, v_dome: dome, m_run: run };
