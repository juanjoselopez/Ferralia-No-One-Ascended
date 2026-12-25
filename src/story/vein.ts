/** La Veta: una máquina que tapa todos los ruidos, una jefa que no lo dice y una viga que alguien tiene que sostener. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Basalto } from '../entities/bosses/basalto';
import type { GameScene } from '../scenes/game';
import { input } from '../systems/input';
import { addBoss, bossFight } from './bosses';
import { dropGate } from './devices';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';

const embers = (game: GameScene): void => game.fx.motes(0xe8b24c, true, 7);

const TREMOR = { everyMs: 7600, rocks: 2 } as const;

/** La Quebrantadora sacude todo cada tanto, y siempre se suelta algo cerca. Con ella apagada, no. */
function tremors(game: GameScene): void {
  embers(game);
  if (state.has('basalto.dead')) return audio.music('shaft');
  let wait: number = TREMOR.everyMs * 0.6;
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    wait -= game.game.loop.delta;
    if (wait > 0) return;
    wait = TREMOR.everyMs;
    audio.sfx('quake');
    game.fx.shake(4, 600);
    [...game.rocks].filter((rock) => rock.hanging).sort((a, b) => Math.abs(a.x - game.player.x) - Math.abs(b.x - game.player.x)).slice(0, TREMOR.rocks).forEach((rock, i) => rock.loosen(i * 180));
  });
}

const lift: Story = (game) => {
  tremors(game);
  talkOnce(game, 24, 'C6-11');
};

const plain: Story = (game) => tremors(game);

// -------------------------------------------------------------- Basalto

const office: Story = (game) => {
  embers(game);
  if (state.has('basalto.dead')) return audio.music('chamber');
  void (async () => {
    const boss = addBoss(game, new Basalto(game, 29 * TILE, 19 * TILE));
    boss.onCut = (next) => void (async () => {
      game.combat.hazards.clear();
      audio.sfx('quake');
      game.fx.shake(6, 600);
      const talk = next === 2 ? 'C6-basalto-two' : 'C6-basalto-three';
      if (game.once(talk)) await game.talk(talk);
      game.ui.hint(next === 2 ? 'hint.basalto2' : 'hint.basalto3', 9000);
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'basalto.beaten', music: 'boss', subtitle: 'boss.basalto.sub', intro: 'C6-basalto', hint: 'hint.basalto', xp: BOSS_XP.major, quiet: true, after: 'none' });
    await warn(game);
  })();
};

const WARN = { ms: 900, column: 24, dropMs: 2600 } as const;

/** Gritar no sirve. Termina cuando Rook encuentra otra manera de avisarle. */
async function warn(game: GameScene): Promise<void> {
  const { player, lamp } = game;
  const [x, y] = [WARN.column * TILE, 19 * TILE];
  player.frozen = true;
  game.locked = true;
  await game.ui.closeCurtain('fade');
  // De espaldas a Rook, recuperando el aliento.
  const boss = game.add.sprite(x, y + 2, ATLAS, 'basalto/fallen/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).play('basalto/fallen');
  const slab = game.add.image(x, 4 * TILE, ATLAS, 'prop/girder').setOrigin(0.5, 0).setDepth(DEPTH.front).setScale(0.7, 1.4);
  player.body.reset(12 * TILE, y);
  player.face(1);
  player.pose('rook/idle');
  game.ui.openCurtain('fade');
  let creak = 0;
  listen(game, 'update', () => {
    if (!slab.active) return;
    slab.setAngle(Math.sin(game.time.now / 90) * 1.6);
    creak -= game.game.loop.delta;
    if (creak > 0) return;
    creak = 900;
    audio.sfx('creak');
    game.fx.puff(x + (Math.random() - 0.5) * 90, 6 * TILE, 0.8);
  });
  await game.wait(1100);
  if (game.once('C6-basalto-fall')) await game.talk('C6-basalto-fall');
  player.frozen = false;
  game.ui.hint('hint.basalto4', 15_000);
  let held = 0;
  await game.until(() => {
    held = lamp.aims(x, y - 40) ? held + game.game.loop.delta : Math.max(0, held - game.game.loop.delta);
    return held > WARN.ms;
  });
  player.frozen = true;
  boss.play('basalto/idle').setFlipX(true);
  await game.wait(420);
  boss.play('basalto/run').setFlipX(true);
  const safe = 15.4 * TILE;
  if (player.x > safe - 3 * TILE) void player.walkTo(11 * TILE);
  game.tweens.add({ targets: boss, x: safe, duration: 620 });
  await game.wait(520);
  await new Promise<void>((resolve) => {
    game.tweens.add({ targets: slab, y: y - 34, duration: 420, ease: 'Quad.in', onComplete: () => resolve() });
  });
  audio.sfx('boom');
  game.fx.shake(10, 600);
  for (let i = 0; i < 7; i++) game.fx.puff(x + (i - 3) * 18, y - 10, 1.6);
  boss.play('basalto/idle').setFlipX(true);
  player.face(1);
  await game.wait(1400);
  audio.music('song');
  await game.talk('C6-basalto-end');
  await teach(game, 'hammer');
  player.frozen = true;
  boss.play('basalto/run').setFlipX(true);
  game.tweens.add({ targets: boss, x: -3 * TILE, duration: 2600 });
  await game.wait(1500);
  state.set('basalto.dead');
  state.healFully();
  state.keep();
  game.locked = false;
  player.frozen = false;
  audio.music('chamber');
}

// -------------------------------------------------------------- la viga

const BEAM = { column: 28, needMs: 5200, row: 19 } as const;
/** Dónde busca Miri antes de dar con la palanca. */
const SPOTS = [36, 31.5, 41, 34] as const;

const beam: Story = (game) => {
  embers(game);
  if (state.has('C6-beam-end')) return game.travel({ room: 'ba_run', spawn: 'left', by: 'fade' });
  game.when(BEAM.column - 1, () => void hold(game));
};

/** Rook sostiene; Miri piensa. Si se afloja, la viga baja un poco: nunca del todo. */
async function hold(game: GameScene): Promise<void> {
  const { player, ui } = game;
  const [x, floor] = [BEAM.column * TILE, BEAM.row * TILE];
  player.frozen = true;
  game.locked = true;
  audio.sfx('quake');
  game.fx.shake(9, 900);
  dropGate(game, 14, BEAM.row);
  const girder = game.add.image(x, 5 * TILE, ATLAS, 'prop/girder').setOrigin(0.5, 1).setDepth(DEPTH.front);
  const jack = game.add.image(34 * TILE, floor + 1, ATLAS, 'prop/jack').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  await game.wait(900);
  const miri = game.things.addPerson('miri', 47, BEAM.row, true).play('miri/run');
  game.tweens.add({ targets: miri, x: 33 * TILE, duration: 1500, onComplete: () => miri.play('miri/idle') });
  await game.wait(1600);
  player.face(1);
  if (game.once('C6-beam')) await game.talk('C6-beam');
  state.keep();
  player.frozen = true;
  audio.sfx('rubble');
  game.tweens.add({ targets: girder, y: floor - 50, duration: 260, ease: 'Quad.in' });
  await game.wait(270);
  audio.sfx('boom');
  game.fx.shake(8, 400);
  player.body.reset(x, floor);
  player.play('rook/hold');
  await game.wait(900);
  await game.talk('C6-beam-hold');
  player.frozen = true;
  player.play('rook/hold');
  ui.hint('hint.girder', 20_000);
  let [done, sag, spot]: [number, number, number] = [0, 0, 0];
  const bar = game.add.graphics().setDepth(DEPTH.light);
  await game.until(() => {
    const dt = game.game.loop.delta;
    const firm = input.down('up') || input.down('jump');
    sag = Math.max(0, Math.min(1, sag + (firm ? -dt : dt) / 700));
    if (firm) done += dt;
    girder.setY(floor - 50 + sag * 13 + Math.sin(game.time.now / 40) * (0.4 + sag));
    if (Math.random() < dt / 260) game.fx.puff(x + (Math.random() - 0.5) * 180, floor - 58, 0.6);
    const want = SPOTS[Math.min(SPOTS.length - 1, Math.floor((done / BEAM.needMs) * SPOTS.length))] ?? 34;
    if (want !== spot) {
      spot = want;
      miri.play('miri/run').setFlipX(want * TILE < miri.x);
      game.tweens.killTweensOf(miri);
      game.tweens.add({ targets: miri, x: want * TILE, duration: Math.abs(want * TILE - miri.x) * 6, onComplete: () => miri.play('miri/hack') });
    }
    bar.clear().fillStyle(0x15101e, 0.8).fillRect(x - 26, floor - 84, 52, 6).fillStyle(firm ? 0xffd070 : 0xc8584a).fillRect(x - 25, floor - 83, 50 * Math.min(1, done / BEAM.needMs), 4);
    return done > BEAM.needMs;
  });
  bar.destroy();
  audio.sfx('clank');
  game.tweens.add({ targets: jack, scaleY: 2.3, duration: 420, ease: 'Back.out' });
  game.tweens.add({ targets: girder, y: floor - 96, duration: 420, ease: 'Back.out' });
  await game.wait(600);
  await ui.closeCurtain('fade');
  player.body.reset(48 * TILE, floor);
  player.pose('rook/idle');
  player.face(1);
  game.tweens.killTweensOf(miri);
  miri.setPosition(50.2 * TILE, floor).setFlipX(true).play('miri/idle');
  audio.sfx('boom');
  await game.wait(500);
  ui.openCurtain('fade');
  audio.music('miri');
  await game.wait(900);
  await game.talk('C6-beam-end');
  state.set('C6-beam-end');
  state.healFully();
  state.save({ room: 'ba_run', spawn: 'left' });
  game.travel({ room: 'ba_run', spawn: 'left', by: 'fade' });
}

// -------------------------------------------------------- cuesta arriba

const SLIDE = { startPx: -120, speed: 104, waitMs: 2200, retreatPx: 220, leashPx: 340, goal: 232 } as const;

/** La montaña cae por detrás. Sube con ellos: solo hace daño si alguien se detiene. */
const run: Story = (game) => {
  if (state.has('vein.out')) return game.travel({ room: 'y_bell', spawn: 'stage', by: 'fade' });
  game.locked = true;
  game.fx.motes(0xc8a880, false, 14);
  let front: number = SLIDE.startPx;
  let wait: number = SLIDE.waitMs;
  let rumble = 0;
  const pile = Array.from({ length: 14 }, (_, i) => game.add.image(0, 0, ATLAS, i % 2 ? 'prop/oreheap' : `prop/looserock/${i % 3}`).setDepth(DEPTH.front + 1).setScale(i % 2 ? 1.6 : 2.2).setTint(0xb8a898));
  const shade = game.add.rectangle(0, 0, 10, game.room.heightPx, 0x120c10, 0.9).setOrigin(1, 0).setDepth(DEPTH.front);
  listen(game, 'update', () => {
    const { player } = game;
    const { delta } = game.game.loop;
    if (!player.frozen) {
      wait -= delta;
      rumble -= delta;
      if (wait < 0) front = Math.max(front + (SLIDE.speed * delta) / 1000, player.x - SLIDE.leashPx);
      if (rumble < 0) {
        rumble = 700 + Math.random() * 500;
        audio.sfx('rubble');
        game.fx.shake(3, 260);
      }
      if (player.x < front + 16 && player.hurt(1, front - 40, false)) front = player.x - SLIDE.retreatPx;
      if (wait < 0 && Math.random() < delta / 90) game.fx.puff(front + 12, player.y - Math.random() * 120, 1.5);
    }
    shade.setPosition(front - 20, 0).setDisplaySize(Math.max(1, front + 300), game.room.heightPx);
    pile.forEach((image, i) => {
      image.setPosition(front - 8 - (i % 3) * 16, player.y + 40 - i * 24 + Math.sin(game.time.now / 80 + i) * 5);
      image.angle += delta * (i % 2 ? 0.1 : 0.24);
    });
  });
  game.ui.hint('hint.uphill', 5000);
  void game.until(() => game.player.x > SLIDE.goal * TILE && !game.player.frozen).then(() => {
    game.player.frozen = true;
    state.set('vein.out');
    state.healFully();
    state.save({ room: 'y_bell', spawn: 'stage' });
    game.travel({ room: 'y_bell', spawn: 'stage', by: 'fade' });
  });
};

export const veinStories: Record<string, Story> = { ba_lift: lift, ba_belt: plain, ba_veins: plain, ba_hang: plain, ba_office: office, ba_beam: beam, ba_run: run };
