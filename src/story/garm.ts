/** Salas 9 y 11: la pelea contra GARM-7, antes y después de la caída. */
import { audio } from '../audio/engine';
import { DEPTH, TILE, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { Garm, type GarmPhase } from '../entities/garm';
import type { GameScene } from '../scenes/game';
import { BOSS_XP } from '../data/skills';
import { gainXp } from '../systems/progress';
import { addGate, dropGate } from './devices';
import type { Story } from './index';
import { closeDuel, openDuel } from '../rush/duel';
import { rush } from '../rush/run';
import { nightPlatform } from './nightshift';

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

/** El andén cuando ya no queda nadie a quien temer. */
function quietDock(game: GameScene): void {
  audio.music('dump');
  game.add.image(20 * TILE, 19 * TILE, ATLAS, 'prop/hole').setOrigin(0.5, 0).setDepth(DEPTH.tiles + 1);
  game.fx.motes(0xffa050, true, 5);
}

/** Boss rush: las tres fases seguidas en el andén. Nadie se cae por ningún agujero. */
async function duel(game: GameScene): Promise<void> {
  addGate(game, 39, 19);
  const garm = addGarm(game, VIEW_W - 110, 'hunt');
  game.player.frozen = true;
  await game.wait(450);
  dropGate(game, 0, 19);
  audio.music('boss');
  await openDuel(game);
  game.ui.trackBoss(garm);
  game.player.frozen = false;
  garm.begin();
  await phaseEnd(garm);
  await game.wait(400);
  await garm.climb();
  garm.refill('artillery');
  game.ui.hint('hint.shootup', 6000);
  garm.begin();
  await phaseEnd(garm);
  await game.wait(300);
  await garm.slam(Math.min(VIEW_W - 110, Math.max(110, garm.x)));
  audio.sfx('boom');
  game.fx.shake(10, 500);
  garm.body.setAllowGravity(true);
  await game.wait(500);
  garm.refill('fury');
  garm.begin();
  await phaseEnd(garm);
  if (game.fallen) return;
  rush.over = true;
  game.player.frozen = true;
  game.ui.trackBoss(null);
  audio.music('none');
  garm.collapse();
  for (let i = 0; i < 5; i++) {
    game.fx.boom(garm.x + (i % 3 - 1) * 34, garm.y - 20 - (i % 2) * 26, 1.3);
    audio.sfx('boom');
    game.fx.shake(6, 160);
    await game.wait(230);
  }
  state.set('garm.dead');
  await closeDuel(game);
}

const dock: Story = (game) => {
  if (rush.on) return void duel(game);
  if (state.has('garm.dead')) {
    quietDock(game);
    return nightPlatform(game);
  }
  game.locked = true;
  addGate(game, 39, 19);
  const miri = game.miri ?? game.addMiri(1.8, 19, true);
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

const dockfire: Story = (game) => {
  const hole = game.add.image(6 * TILE, 19 * TILE, ATLAS, 'prop/hole').setOrigin(0.5, 0).setDepth(DEPTH.tiles + 1);
  climbOut();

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
    await miri.leapTo(Math.min(garm.x + 64, 37 * TILE), 19 * TILE);
    miri.mode = 'stay';
    miri.face(-1);
    await game.talk('P-11-end');
    state.set('garm.dead');
    for (const weapon of state.weapons) gainXp(game, weapon, BOSS_XP.major);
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

export const garmStories: Record<string, Story> = { dock, dockfire };
