/** La Sentina, capítulo 10: despertar con cadenas, una voz del otro lado y toda el agua que faltaba. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { RETURNED } from '../data/seizures';
import { Agua } from '../entities/bosses/agua';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { stage } from './headcount';
import type { Story } from './index';
import { addKeeper, giveBack, KEEPERS, powerShelf, tellName, visitKeeper } from './keepsakes';
import { release } from './stands';
import { talkOnce, teach } from './undercity';
import { walk } from './walking';

const FLOOR = 19;

/** Gotas en el aire. */
const damp = (game: GameScene): void => game.fx.motes(0x7a9aa8, false, 5);

// -------------------------------------------------------------- la celda

/** Las dos cadenas, de las muñecas a la pared. Devuelve cómo sacarlas. */
function wallChains(game: GameScene): () => void {
  const g = game.add.graphics().setDepth(DEPTH.npc + 1);
  let held = true;
  listen(game, 'postupdate', () => {
    g.clear();
    if (!held) return;
    const { player } = game;
    for (const [side, row] of [[-7, 13.4], [7, 12.4]] as const) {
      const [x0, y0, x1, y1] = [1.1 * TILE, row * TILE, player.x + side, player.y - 15];
      const links = Math.round(Math.hypot(x1 - x0, y1 - y0) / 4);
      for (let i = 0; i <= links; i++) {
        const k = i / links;
        const [x, y] = [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * 12];
        g.fillStyle(0x1a1828).fillRect(x - 2, y - 2, 5, 4).fillStyle(i % 2 ? 0x8a92a0 : 0x5c6474).fillRect(x - 1, y - 1, 3, 2);
      }
    }
  });
  return () => (held = false);
}

async function wake(game: GameScene): Promise<void> {
  stage(game, 6.8, 1);
  const { player, ui, things } = game;
  player.pose('chained/sit');
  const loosen = wallChains(game);
  audio.music('none');
  await game.wait(2400);
  if (!state.has('C10-05')) {
    await ui.talk('C10-05');
    await game.wait(500);
    await ui.talk('C10-05-eco');
    state.set('C10-05');
    state.keep();
  }
  audio.music('bilge');
  if (!state.has('C10-06')) await question(game);
  await ui.talk('C10-07');
  // La madera está podrida desde antes que la cadena.
  player.pose('chained/kneel');
  await game.wait(500);
  for (const force of [3, 7]) {
    audio.sfx('chain');
    game.fx.shake(force, 200);
    await game.wait(480);
  }
  loosen();
  audio.sfx('crack');
  for (let i = 0; i < 4; i++) game.fx.puff(1.6 * TILE, (12.6 + i * 0.7) * TILE, 1.1);
  player.pose('chained/idle');
  await game.wait(700);
  await ui.talk('C10-07-pull');
  things.npcs.forEach((sprite) => sprite.destroy());
  ui.letterbox(false);
  await teach(game, 'shackle');
  state.set('C10-07');
  state.save({ room: 'bi_cell', spawn: 'start' });
  release(game);
}

/** El Contador entra primero. Detrás, la única máscara sin una raya. */
async function question(game: GameScene): Promise<void> {
  const { things, ui, player, fx } = game;
  audio.sfx('door');
  const counter = things.addPerson('tallyman', 45, FLOOR, true);
  const masked = things.addPerson('masked', 48, FLOOR, true);
  const tray = game.add.image(0, 0, ATLAS, 'prop/fulltray').setOrigin(0.5, 1).setDepth(DEPTH.npc + 2);
  let carried = true;
  listen(game, 'postupdate', () => carried && tray.active && tray.setPosition(counter.x - 12, counter.y - 14));
  // La cámara se abre hasta que entran los dos.
  game.cameras.main.stopFollow().pan(15 * TILE, game.cameras.main.midPoint.y, 1600, 'Sine.easeInOut');
  await Promise.all([walk(game, counter, 'tallyman', 24.4, 3000), walk(game, masked, 'masked', 20.6, 3900)]);
  await game.wait(500);
  await ui.talk('C10-06');
  await game.wait(500);
  await ui.talk('C10-06-turns');
  await game.wait(400);
  masked.play('masked/chalk');
  await game.wait(600);
  audio.sfx('chalk');
  fx.puff(player.x, player.y - 18, 0.8);
  const mark = game.add.image(player.x + 2, player.y - 20, ATLAS, 'fx/tally/0').setDepth(DEPTH.npc + 3).setScale(0.8);
  await game.wait(900);
  masked.play('masked/idle');
  await ui.talk('C10-06-mark');
  // La bandeja queda un poco lejos. La empuja con el pie hasta que ya no.
  void walk(game, masked, 'masked', 50, 4600);
  await walk(game, counter, 'tallyman', 19.4, 900);
  carried = false;
  tray.setPosition(18.6 * TILE, FLOOR * TILE + 1);
  audio.sfx('step');
  await game.wait(900);
  game.tweens.add({ targets: tray, x: 14 * TILE, duration: 500, ease: 'Quad.out' });
  audio.sfx('dig');
  await game.wait(800);
  await walk(game, counter, 'tallyman', 50, 3600);
  audio.sfx('door');
  mark.destroy();
  game.cameras.main.startFollow(player, true, 0.14, 0.16, 0, 34);
  state.set('C10-06');
  state.keep();
}

const cell: Story = (game) => {
  damp(game);
  if (!state.has('C10-07')) return void wake(game);
  talkOnce(game, 31, 'C10-07-door');
};

const fila: Story = (game) => {
  damp(game);
  if (state.has('water.dead') || !game.once('C10-row')) return;
  game.ui.hint('hint.chained', 5000);
  game.when(44, () => game.ui.hint('hint.unmask', 7000));
};

// ---------------------------------------------------------- agua negra

/** El agua le saca la tiza al guantelete. */
const sump: Story = (game) => {
  damp(game);
  if (state.has('C10-wash')) return;
  void game.until(() => Boolean(game.water?.at(game.player.x, game.player.y - 16)) && !game.player.frozen).then(async () => {
    const { player, fx } = game;
    for (let i = 0; i < 6; i++) fx.puff(player.x + (i - 2.5) * 6, player.y - 26 - (i % 2) * 8, 0.8);
    state.set('C10-wash');
    giveBack(game, RETURNED.wash);
    await game.talk('C10-wash');
    state.save({ room: 'bi_sump', spawn: 'left' });
  });
};

const shelf: Story = (game) => {
  damp(game);
  powerShelf(game, 24, FLOOR, 'C10-shelf-1', RETURNED.one, () => game.ui.talk('C10-shelf-1'));
};

// ---------------------------------------------------------------- Agua

const RIM = 12;
const BED = 20;

const tank: Story = (game) => {
  if (state.has('C10-water-end')) return visitKeeper(game, 'agua', 34.8, RIM);
  if (state.has('water.dead')) return void firstSeal(game);
  void (async () => {
    const boss = addBoss(game, new Agua(game, 20 * TILE, 15 * TILE, [8, 32], RIM, BED));
    boss.onHalf = () => void (async () => {
      if (!game.once('C10-tank-half')) return boss.resume();
      await game.talk('C10-tank-half');
      game.ui.hint('hint.agua2', 7000);
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'water.dead', subtitle: 'boss.water.sub', intro: 'C10-tank', hint: 'hint.agua', xp: BOSS_XP.minor, music: 'mask', floor: RIM, quiet: true, after: 'none' });
    await firstSeal(game);
  })();
};

const SHORE = 34.8;

/** Sube con el agua, nadando, y sale a la orilla de un salto. */
async function swimsUp(game: GameScene, keeper: Phaser.GameObjects.Sprite): Promise<void> {
  const basin = game.water?.basins[0];
  if (!basin) return keeper.destroy();
  const bed = keeper.y;
  // Con la máscara en el suelo nada igual, pero se le ve la cara.
  keeper.setFlipX(false).play('agua/swim');
  const float = (): void => void (keeper.y = Math.min(bed, basin.surface + 14));
  listen(game, 'update', () => keeper.active && keeper.anims.currentAnim?.key === 'agua/swim' && float());
  await new Promise<void>((resolve) => {
    game.tweens.add({ targets: keeper, x: (SHORE - 3.4) * TILE, duration: 5200, ease: 'Sine.inOut', onComplete: () => resolve() });
  });
  await game.until(() => !basin.moving);
  keeper.play('agua/leap');
  audio.sfx('splash');
  const from = { x: keeper.x, y: keeper.y };
  await new Promise<void>((resolve) => {
    game.tweens.addCounter({ from: 0, to: 1, duration: 520, onUpdate: (tween) => {
      const t = tween.getValue() ?? 1;
      keeper.setPosition(from.x + (SHORE * TILE - from.x) * t, from.y + (RIM * TILE - from.y) * t - Math.sin(t * Math.PI) * 26);
    }, onComplete: () => resolve() });
  });
  keeper.destroy();
}

/** Se oye que abajo empieza a caer agua limpia. */
async function firstSeal(game: GameScene): Promise<void> {
  const { ui } = game;
  await ui.closeCurtain('fade');
  // El tanque quedó vacío: el agua ya está bajando.
  stage(game, 15.6, 1, BED);
  game.water?.basins[0]?.setLevel(BED + 0.6, true);
  const keeper = addKeeper(game, 'agua', 22.4, BED);
  await game.wait(700);
  ui.openCurtain('fade');
  await game.wait(1100);
  await ui.talk('C10-tank-end');
  audio.sfx('splash');
  await game.wait(600);
  if (state.done(KEEPERS.agua.item)) await tellName(game, 'agua', keeper);
  state.set('C10-water-end');
  state.healFully();
  state.save({ room: 'bi_tank', spawn: 'right' });
  audio.music('bilge');
  // El tanque se vuelve a llenar, y el agua sube a Rook hasta la orilla.
  game.water?.basins[0]?.setLevel(RIM + 1);
  void swimsUp(game, keeper).then(() => visitKeeper(game, 'agua', SHORE, RIM));
  release(game);
}

export const bilgeStories: Record<string, Story> = { bi_cell: cell, bi_row: fila, bi_sump: sump, bi_shelf: shelf, bi_tank: tank };
