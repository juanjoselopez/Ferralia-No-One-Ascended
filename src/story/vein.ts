/** La Veta: una máquina que tapa todos los ruidos y una jefa que no lo dice. La viga y el derrumbe están en cavein.ts. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Basalto } from '../entities/bosses/basalto';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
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
  // Cuelga y cruje hasta que cae. En el suelo es solo una losa.
  let hanging = true;
  listen(game, 'update', () => {
    if (!hanging) return;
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
    const lit = lamp.aims(x, y - 40) || lamp.aims(slab.x, slab.y + 40);
    held = lit ? held + game.game.loop.delta : Math.max(0, held - game.game.loop.delta);
    lamp.warm(x, y - 40, held / WARN.ms);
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
  hanging = false;
  slab.setAngle(0);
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

export const veinStories: Record<string, Story> = { ba_lift: lift, ba_belt: plain, ba_veins: plain, ba_hang: plain, ba_office: office };
