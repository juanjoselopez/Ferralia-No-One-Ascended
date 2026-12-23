/** Sucesos de las salas 9 a 12: GARM-7, el Impulso y el final del prólogo. */
import { audio } from '../audio/engine';
import { DEPTH, TILE, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { Garm, type GarmPhase } from '../entities/garm';
import type { GameScene } from '../scenes/game';
import { addBeam, addGate, dropGate } from './devices';
import type { Story } from './index';

function addGarm(game: GameScene, x: number, phase: GarmPhase): Garm {
  const garm = new Garm(game, x, phase);
  game.combat.add(garm);
  game.collide(garm);
  return garm;
}

/** Espera a que GARM-7 agote la vida de su fase. */
const phaseEnd = (garm: Garm): Promise<void> => new Promise((resolve) => {
  garm.onPhaseEnd = resolve;
});

const dock: Story = (game) => {
  game.locked = true;
  const miri = game.addMiri(1.8, 19, true);
  miri.mode = 'stay';
  const garm = addGarm(game, VIEW_W - 110, 'hunt');
  void fight();

  async function fight(): Promise<void> {
    game.player.frozen = true;
    await game.wait(1000);
    dropGate(game, 0, 19);
    await miri.leapTo(7 * TILE, 15 * TILE);
    if (game.once('P-09')) {
      audio.sfx('roar');
      garm.loop('garm/howl');
      game.fx.shake(6, 900);
      await game.wait(1100);
      garm.loop('garm/idle');
      await game.talk('P-09');
    }
    game.player.frozen = true;
    await game.ui.bossIntro('boss.garm', 'boss.garm.sub');
    game.ui.trackBoss(garm);
    game.player.frozen = false;

    // Si ya se alcanzó la segunda fase, el reintento empieza ahí.
    if (!state.has('garm.artillery')) {
      garm.begin();
      await phaseEnd(garm);
      state.set('garm.artillery');
      await game.wait(500);
    }
    await garm.climb();
    if (game.once('P-09-core')) await game.talk('P-09-core');
    garm.refill('artillery');
    game.ui.hint('hint.shootup', 6000);
    garm.begin();
    await phaseEnd(garm);
    await breakFloor();
  }

  async function breakFloor(): Promise<void> {
    game.player.frozen = true;
    game.ui.trackBoss(null);
    audio.music('none');
    await game.wait(400);
    const side = game.player.x < VIEW_W / 2 ? 1 : -1;
    await garm.slam(Math.min(VIEW_W - 90, Math.max(90, game.player.x + side * 70)));
    audio.sfx('boom');
    game.fx.shake(14, 900);
    game.fx.whiteout(200);
    for (let i = 0; i < 7; i++) game.time.delayedCall(i * 90, () => game.fx.boom(game.player.x + (i - 3) * 22, 19 * TILE + 4, 1.2));
    game.add.image(game.player.x, 19 * TILE, ATLAS, 'prop/hole').setOrigin(0.5, 0).setDepth(DEPTH.tiles + 1);
    game.player.pose('rook/fall');
    game.player.body.setEnable(false);
    game.player.setDepth(DEPTH.front);
    game.tweens.add({ targets: game.player, y: game.room.heightPx + 90, duration: 1000, ease: 'Quad.in' });
    await game.wait(750);
    await game.ui.talk('P-09-fall');
    state.set('garm.fell');
    state.healFully();
    game.travel({ room: 'chamber', spawn: 'fall', by: 'down' });
  }
};

const chamber: Story = (game) => {
  game.fx.motes(0xb8fff0, false, 7);
  addBeam(game, 48, 6, 19);
  addBeam(game, 75, 6, 19);
  addBeam(game, 98, 6, 19);
  const x = 38 * TILE;
  const glow = game.fx.glow(x, 19 * TILE - 38, 1.1, true);
  if (state.has('P-10') === false) {
    game.when(0, () => {
      state.set('P-10');
      state.save({ room: 'chamber', spawn: 'fall' });
      game.fx.shake(6, 200);
      void game.wait(500).then(() => game.talk('P-10'));
    });
  }
  if (state.can('dash')) {
    glow.setVisible(false);
    return;
  }
  const pod = game.things.add({
    x, y: 19 * TILE, range: 30, label: 'ui.look',
    run: async () => {
      game.things.remove(pod);
      game.player.frozen = true;
      game.player.pose('rook/shoot');
      game.tweens.add({ targets: glow, scale: 3, alpha: 0.9, duration: 900 });
      audio.sfx('ability');
      await game.wait(1000);
      game.fx.whiteout(400);
      glow.setVisible(false);
      await game.talk('P-10-pod');
      state.learn('dash');
      game.player.frozen = true;
      await game.ui.abilityCard('ability.dash', 'ability.dash.text');
      state.save({ room: 'chamber', spawn: 'fall' });
      audio.sfx('roar');
      game.fx.shake(4, 700);
      await game.wait(700);
      await game.talk('P-10-calm');
      game.ui.hint('hint.dash', 7000);
    },
  });
};

/** Pozo de evacuación: el camino de regreso al andén. */
const shaft: Story = (game) => {
  game.fx.motes(0xb8fff0, false, 8);
  state.save({ room: 'shaft', spawn: 'left' });
  addBeam(game, 30, 39, 42);
  const x = 35 * TILE;
  game.fx.glow(x, 7 * TILE, 1.3);
  if (!state.has('P-10-exit')) {
    game.when(5, () => {
      state.set('P-10-exit');
      void game.talk('P-10-exit');
    });
  }
  // GARM-7 se oye arriba: recuerda por qué hay que subir.
  game.time.addEvent({
    delay: 11_000, loop: true, callback: () => {
      audio.sfx('roar');
      game.fx.shake(3, 600);
    },
  });
};

const dockfire: Story = (game) => {
  const hole = game.add.image(6 * TILE, 19 * TILE, ATLAS, 'prop/hole').setOrigin(0.5, 0).setDepth(DEPTH.tiles + 1);
  if (!state.has('garm.dead')) climbOut();

  game.fx.motes(0xffa050, true, 34);
  // Fuego de fondo, apagado y pequeño para no confundirlo con el que hace daño.
  const fires = [2.5, 13, 27, 37.5].map((column) => {
    const flame = game.add.sprite(column * TILE, 19 * TILE + 3, ATLAS, 'fx/fire/0').setOrigin(0.5, 1).setScale(0.55).setDepth(DEPTH.prop + 6);
    flame.play({ key: 'fx/fire', startFrame: Math.floor(column) % 4 }).setAlpha(0.7).setTint(0xb08080);
    return game.fx.glow(flame.x, flame.y - 30, 1.5);
  });
  game.tweens.add({ targets: fires, alpha: 0.3, duration: 260, yoyo: true, repeat: -1 });
  const miri = game.addMiri(33, 15);
  miri.mode = 'lever';
  miri.face(-1);
  if (state.has('garm.dead')) {
    miri.mode = 'follow';
    return;
  }
  const exitGate = addGate(game, 39, 19);
  game.locked = true;
  const garm = addGarm(game, 24 * TILE, 'fury');
  garm.face(1);
  void fight();

  async function fight(): Promise<void> {
    game.player.frozen = true;
    await game.wait(1300);
    if (game.once('P-11')) await game.talk('P-11');
    game.player.frozen = true;
    garm.face(-1);
    garm.loop('garm/howl');
    audio.sfx('roar');
    await game.wait(700);
    game.ui.trackBoss(garm);
    game.player.frozen = false;
    game.ui.hint('hint.dash', 5000);
    garm.begin();
    await phaseEnd(garm);
    await fall();
  }

  async function fall(): Promise<void> {
    game.player.frozen = true;
    game.ui.trackBoss(null);
    audio.music('none');
    garm.collapse();
    for (let i = 0; i < 6; i++) {
      game.fx.boom(garm.x + (i % 3 - 1) * 34, garm.y - 20 - (i % 2) * 26, 1.3);
      audio.sfx('boom');
      game.fx.shake(6, 160);
      await game.wait(230);
    }
    await game.wait(700);
    await miri.leapTo(garm.x + 64, 19 * TILE);
    miri.mode = 'stay';
    miri.face(-1);
    await game.talk('P-11-end');
    state.set('garm.dead');
    state.healFully();
    game.locked = false;
    exitGate.open();
    miri.mode = 'follow';
    audio.music('miri');
  }

  /** Rook salta fuera del mismo boquete por donde cayó. */
  function climbOut(): void {
    const { player } = game;
    const floor = player.y;
    player.frozen = true;
    player.body.setEnable(false);
    player.setDepth(DEPTH.tiles - 1).setPosition(hole.x, floor + 60);
    game.tweens.chain({
      targets: player,
      tweens: [
        { y: floor - 56, delay: 380, duration: 330, ease: 'Quad.out', onStart: () => {
          player.pose('rook/jump');
          audio.sfx('jump');
          game.fx.puff(hole.x, floor, 1.2);
        }, onComplete: () => player.setDepth(DEPTH.player) },
        { y: floor, x: hole.x + 34, duration: 260, ease: 'Quad.in', onStart: () => player.pose('rook/fall') },
      ],
      onComplete: () => {
        player.body.setEnable(true);
        player.body.reset(player.x, floor);
      },
    });
  }
};

const abyss: Story = (game) => {
  game.fx.motes(0xffc0a0, false, 8);
  const miri = game.addMiri(1.5, 19, true);
  audio.music('miri');
  state.save({ room: 'abyss', spawn: 'left' });
  game.when(74, () => void ending());

  async function ending(): Promise<void> {
    game.player.frozen = true;
    game.locked = true;
    if (Math.abs(miri.x - game.player.x) > 160 || !miri.grounded) await miri.leapTo(game.player.x - 40, 19 * TILE);
    await miri.runTo(game.player.x + 30);
    game.player.face(1);
    game.player.pose('rook/idle');
    miri.face(-1);
    game.ui.letterbox(true);
    await game.wait(700);
    await game.ui.talk('P-12');
    miri.face(1);
    await game.wait(1500);
    await game.ui.titleCard();
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  }
};

/** Escena posterior: Varro miente y Aldric le cree. */
const study: Story = (game) => {
  game.locked = true;
  game.player.frozen = true;
  game.player.setVisible(false);
  game.player.body.setEnable(false);
  game.ui.letterbox(true);
  game.cameras.main.stopFollow().setScroll(0, 8);
  game.add.rectangle(0, 0, VIEW_W, 19 * TILE, 0x2c2244).setOrigin(0).setDepth(DEPTH.prop - 1);
  game.fx.glow(14 * TILE, 15 * TILE, 1.8);
  const varro = game.things.addPerson('varro', 18, 19, true);
  void play();

  async function play(): Promise<void> {
    await game.wait(1400);
    await game.ui.talk('P-13');
    const aldric = game.things.addPerson('aldric', 41, 19, true);
    varro.setFlipX(false);
    await new Promise<void>((resolve) => {
      game.tweens.add({ targets: aldric, x: 24 * TILE, duration: 2400, onComplete: () => resolve() });
    });
    await game.ui.talk('P-13-lie');
    await game.wait(900);
    game.add.image(varro.x + 12, varro.y - 22, ATLAS, 'fx/chalk/0').setDepth(DEPTH.front);
    audio.sfx('clank');
    await game.wait(1500);
    state.set('prologue.done');
    game.ui.letterbox(false);
    game.scene.stop('ui');
    game.scene.start('credits');
  }
};

export const ruinStories: Record<string, Story> = { dock, chamber, shaft, dockfire, abyss, study };
