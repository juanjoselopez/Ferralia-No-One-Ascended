/** Sucesos de Puerto Salvia: los baldes de Celia, la bomba del gremio, la Tasadora y la foto. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { LIGHT_FLAG } from '../core/world';
import { BOSS_XP } from '../data/skills';
import { Ines } from '../entities/bosses/ines';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { reveal } from './endings';
import { afterRiver, returnToPins } from './epilogue';
import { loudPier } from './headcount';
import { walk } from './headcount';
import { furtherOn } from './launch';
import { darkCart } from './marsh';
import type { Story } from './index';
import { mooredDredge } from './stumps';
import { talkOnce } from './undercity';

/** Con la bomba andando, los faroles alumbran de verdad. */
export function streetlights(game: GameScene): void {
  game.fx.motes(0x9ab8e0, false, 4);
  if (!state.has(LIGHT_FLAG)) return;
  for (const { frame, x, y } of game.room.def.props ?? []) if (frame === 'prop/lamp/off') game.fx.glow(x * TILE, y * TILE - 64, 1.1);
}

// ----------------------------------------------------------------- baldes

const HOUSES = [
  { id: 'bucket.1', talk: 'C3-house-1', x: 12.9, y: 46 },
  { id: 'bucket.2', talk: 'C3-house-2', x: 12.9, y: 30 },
  { id: 'bucket.3', talk: 'C3-house-3', x: 11.9, y: 14 },
] as const;
/** El modo desarrollador guarda este mismo dato. */
const CARRY = 'bucket';

const delivered = (): boolean => HOUSES.every(({ id }) => state.has(id));

/** El balde viaja sobre la cabeza y se derrama con cualquier brusquedad. */
function carryBucket(game: GameScene): void {
  const { player } = game;
  const image = game.add.image(0, 0, ATLAS, 'prop/bucket').setOrigin(0.5, 1).setDepth(DEPTH.player + 2).setVisible(false);
  const carrying = () => game.registry.get(CARRY) === true;
  const spill = () => {
    if (!carrying()) return;
    game.registry.set(CARRY, false);
    audio.sfx('splash');
    game.fx.puff(player.x, player.y - 40, 1.4);
    game.ui.toast('ui.spilled');
  };
  player.onHurt = spill;
  listen(game, 'postupdate', () => {
    if (player.dashing || player.roll.active) spill();
    image.setVisible(carrying()).setPosition(Math.round(player.x), Math.round(player.y - 34));
  });
}

/** Los baldes llenos esperan junto a Celia. */
function bucketStand(game: GameScene): void {
  if (delivered()) return;
  game.things.add({ x: 42.4 * TILE, y: 22 * TILE, range: 14, label: 'ui.take', run: () => {
    if (!state.has('C3-celia-1') || game.registry.get(CARRY)) return;
    game.registry.set(CARRY, true);
    audio.sfx('pickup');
    game.ui.toast('ui.bucket');
    game.ui.hint('hint.bucket', 6000);
  } });
}

function door(game: GameScene, { id, talk, x, y }: (typeof HOUSES)[number]): void {
  if (state.has(id)) return;
  const spot = game.things.add({ x: x * TILE, y: y * TILE, range: 18, label: 'ui.deliver', run: async () => {
    if (!game.registry.get(CARRY)) return game.ui.toast('ui.needbucket');
    game.things.remove(spot);
    game.registry.set(CARRY, false);
    state.set(id);
    if (delivered()) state.set('buckets.all');
    await game.talk(talk);
    state.keep();
  } });
}

// ------------------------------------------------------------------ salas

const quay: Story = (game) => {
  streetlights(game);
  mooredDredge(game);
  darkCart(game);
  furtherOn(game);
  talkOnce(game, 9, 'C3-quay');
};

const square: Story = (game) => {
  streetlights(game);
  if (afterRiver(game) || returnToPins(game) || loudPier(game)) return;
  carryBucket(game);
  bucketStand(game);
  if (state.has('ines.dead') && !state.has('C3-05')) void photo(game);
};

/** De madrugada llega Miri, con la foto. Cierra la primera parte. */
async function photo(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  audio.music('miri');
  const miri = game.things.addPerson('miri', player.x / TILE + 22, 22, true);
  player.face(1);
  await game.wait(500);
  await walk(game, miri, 'miri', player.x / TILE + 3, 2300);
  await game.wait(300);
  await ui.talk('C3-05');
  state.collect('item.photo', 'item');
  state.set('C3-05');
  state.healFully();
  state.save({ room: 's_square', spawn: 'beacon' });
  await ui.titleCard('chapter.3', 'chapter.3b.sub', 3);
  miri.destroy();
  ui.letterbox(false);
  game.travel({ room: 's_square', spawn: 'beacon', by: 'fade' });
}

/** La bomba del gremio arranca y la ciudad se enciende. */
const pump: Story = (game) => {
  const image = game.add.image(28 * TILE, 19 * TILE + 1, ATLAS, state.has(LIGHT_FLAG) ? 'prop/guildpump/1' : 'prop/guildpump/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 2);
  if (state.has(LIGHT_FLAG)) return void game.fx.glow(image.x, image.y - 40, 1.6);
  void game.until(() => state.has(LIGHT_FLAG) && !game.player.frozen).then(() => {
    image.setFrame('prop/guildpump/1');
    audio.sfx('gate');
    game.fx.shake(4, 500);
    game.fx.glow(image.x, image.y - 40, 1.6);
    game.fx.whiteout(220);
    game.ui.toast('ui.sparklight');
    state.keep();
  });
};

const stairs: Story = (game) => {
  streetlights(game);
  carryBucket(game);
  HOUSES.forEach((house) => door(game, house));
};

/** Inés cuenta casas en un tejado y se va antes de que nadie la detenga. */
const roofs: Story = (game) => {
  streetlights(game);
  if (state.has('C3-ines-1')) return;
  const ines = game.things.addPerson('ines', 48, 16);
  ines.play('ines/write');
  void game.until(() => game.player.x > 41.6 * TILE && game.player.grounded && !game.player.frozen).then(async () => {
    game.player.face(1);
    await game.talk('C3-ines-1');
    state.set('C3-ines-1');
    ines.play('ines/jump').setFlipX(false);
    audio.sfx('jump');
    game.tweens.add({ targets: ines, x: ines.x + 260, duration: 900 });
    game.tweens.add({ targets: ines, y: ines.y - 120, duration: 450, yoyo: true, ease: 'Quad.out', onComplete: () => ines.destroy() });
  });
};

const tower: Story = (game) => {
  streetlights(game);
  if (state.has('ines.dead')) return audio.music('harbor');
  const boss = addBoss(game, new Ines(game, 29 * TILE, 19 * TILE));
  boss.onHalf = () => {
    if (game.once('C3-04-half')) void game.talk('C3-04-half');
  };
  void bossFight(game, { boss, flag: 'ines.dead', subtitle: 'boss.ines.sub', intro: 'C3-04', hint: 'hint.ines', xp: BOSS_XP.major, quiet: true, after: 'harbor' }).then(async () => {
    const { player } = game;
    const at = player.x > 20 * TILE ? player.x / TILE - 4 : player.x / TILE + 4;
    const ines: Phaser.GameObjects.Sprite = game.things.addPerson('ines', at, 19, at * TILE > player.x);
    ines.play('ines/tired');
    player.frozen = true;
    player.face(ines.x - player.x);
    await reveal(game);
    await game.talk('C3-04-end');
    player.frozen = true;
    // Tira una de humo. Cuando el humo la tapa, ya no está.
    audio.sfx('boom');
    for (let i = 0; i < 9; i++) game.fx.puff(ines.x + ((i % 3) - 1) * 13, ines.y - 8 - Math.floor(i / 3) * 16, 2.2);
    await game.wait(110);
    ines.destroy();
    await game.wait(700);
    player.frozen = false;
    state.collect('item.ledger', 'item');
    state.keep();
    game.ui.notice('ui.found', 'item.ledger');
  });
};

export const salviaStories: Record<string, Story> = { s_quay: quay, s_square: square, s_pump: pump, s_stairs: stairs, s_roofs: roofs, s_tower: tower };
