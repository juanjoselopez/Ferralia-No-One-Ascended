/** Sucesos del Subsuelo, capítulo 1. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { Ability } from '../core/types';
import { ABILITY_TEXT } from '../data/abilities';
import { PIP_MAIL } from '../data/rooms/undercity';
import { BOSS_XP } from '../data/skills';
import { King } from '../entities/bosses/king';
import { Rattigan } from '../entities/bosses/rattigan';
import { Stagnant } from '../entities/bosses/stagnant';
import { Weaver } from '../entities/bosses/weaver';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { afterDoor } from './brokendoor';
import { eveOfHeights } from './heights';
import { breach } from './cut';
import type { Gate } from './devices';
import { reveal } from './endings';
import { returnToPins, riverArrives } from './epilogue';
import { nameSign } from './headcount';
import { quietGirl } from './marsh';
import { otherSide, party, sevenGaps } from './launch';
import { candle, eightSharp } from './nightfall';
import { fortyQuestions } from './still';
import { lastNight } from './posts';
import { nightOne } from './store';
import type { Story } from './index';
import { lightLeftOn, nightPlan } from './nightshift';
import { jarSprout, sproutOnRadio } from './manor';
import { packedBag } from './stumps';
import { countSeven } from './tower';
import { readPlate } from './waste';

/** Conversación que ocurre una sola vez al cruzar una columna. */
export function talkOnce(game: GameScene, column: number, id: string): void {
  if (state.has(id)) return;
  game.when(column, () => {
    state.set(id);
    void game.talk(id);
  });
}

export async function teach(game: GameScene, ability: Ability): Promise<void> {
  state.learn(ability);
  game.player.frozen = true;
  const { name, text, heading } = ABILITY_TEXT[ability];
  await game.ui.abilityCard(name, text, heading);
  state.keep();
  game.player.frozen = false;
}

export const drips = (game: GameScene): void => game.fx.motes(0x9ac070, false, 5);

const gate: Story = (game) => {
  drips(game);
  if (!state.has('C1-01')) {
    state.save({ room: 'u_gate', spawn: 'top' });
    void game.wait(700).then(async () => {
      state.set('C1-01');
      await game.talk('C1-01');
      game.player.frozen = true;
      audio.sfx('splash');
      game.fx.shake(3, 400);
      await game.wait(700);
      await game.talk('C1-01-water');
    });
  }
};

const canal: Story = (game) => {
  drips(game);
  if (riverArrives(game)) return;
  // Moss espera en la orilla para su primer baño.
  if (state.has('C3-moss-1') && !state.has('C3-moss-2')) game.things.addNpc({ id: 'moss', x: 23, y: 19, talk: 'C3-moss-2' });
  talkOnce(game, 88, 'C1-02');
};

const sump: Story = (game) => {
  drips(game);
  if (state.has('stagnant.dead')) return audio.music('sewer');
  const boss = addBoss(game, new Stagnant(game, 11 * TILE, 19 * TILE));
  void bossFight(game, { boss, flag: 'stagnant.dead', subtitle: 'boss.stagnant.sub', intro: 'C1-02-sump', hint: 'hint.stagnant', xp: BOSS_XP.minor }).then(() => game.talk('C1-02-sump-end'));
};

const nest: Story = (game) => {
  if (state.has('C1-03')) return audio.music('sewer');
  const cocoon = game.add.image(8 * TILE, 5 * TILE, ATLAS, 'prop/cocoon').setOrigin(0.5, 0).setDepth(DEPTH.npc);
  game.tweens.add({ targets: cocoon, angle: { from: -5, to: 5 }, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  void run();

  async function run(): Promise<void> {
    if (!state.has('weaver.dead')) {
      const boss = addBoss(game, new Weaver(game, 16 * TILE));
      await bossFight(game, { boss, flag: 'weaver.dead', subtitle: 'boss.weaver.sub', intro: 'C1-03-nest', hint: 'hint.wire', xp: BOSS_XP.minor });
    }
    audio.music('miri');
    game.player.frozen = true;
    game.tweens.killTweensOf(cocoon);
    await new Promise<void>((resolve) => {
      game.tweens.add({ targets: cocoon, y: 19 * TILE - 58, angle: 0, duration: 520, ease: 'Bounce.out', onComplete: () => resolve() });
    });
    game.fx.boom(cocoon.x, 19 * TILE - 24, 0.8);
    cocoon.destroy();
    const pip = game.things.addPerson('pip', 8, 19);
    pip.setFlipX(game.player.x < pip.x);
    game.player.face(pip.x - game.player.x);
    await game.wait(400);
    await game.talk('C1-03');
    await teach(game, 'dive');
    state.set('C1-03');
    state.keep();
    pip.destroy();
    game.things.addNpc({ id: 'pip', x: 8, y: 19, talk: 'C1-03-again', after: PIP_MAIL });
    audio.music('sewer');
  }
};

/** Rattigan en tres fases: máquina, coraza y a pie. Al reintentar se vuelve a la última alcanzada. */
const throne: Story = (game) => {
  if (state.has('rattigan.dead')) return audio.music('sewer');
  void run();

  async function run(): Promise<void> {
    let gates: readonly Gate[] | undefined;
    // Sale de entre los restos de su máquina, no de otro lado.
    let wreck = 14 * TILE;
    if (!state.has('rattigan.mech')) gates = await machine((x) => (wreck = Math.max(4 * TILE, Math.min(36 * TILE, x))));
    if (!state.has('rattigan.beaten')) await onFoot(gates, wreck);
    await surrender();
  }

  async function machine(falls: (x: number) => void): Promise<readonly Gate[]> {
    const boss = addBoss(game, new Rattigan(game, 12 * TILE, 19 * TILE));
    boss.onHalf = () => void armor(boss);
    const gates = await bossFight(game, { boss, flag: 'rattigan.mech', subtitle: 'boss.rattigan.sub', intro: 'C1-04', xp: BOSS_XP.minor, more: true });
    falls(boss.x);
    return gates;
  }

  async function armor(boss: Rattigan): Promise<void> {
    game.combat.hazards.clear();
    if (game.once('C1-04-half')) await game.talk('C1-04-half');
    boss.close();
    boss.approach();
    game.ui.hint('hint.armor', 8000);
  }

  async function onFoot(gates: readonly Gate[] | undefined, x: number): Promise<void> {
    const king = addBoss(game, new King(game, x));
    game.fx.puff(king.x, king.y - 10, 1.6);
    audio.music('boss');
    await bossFight(game, { boss: king, flag: 'rattigan.beaten', music: 'boss', subtitle: 'boss.rattigan2.sub', intro: 'C1-04-mech', hint: 'hint.king', xp: BOSS_XP.major, quiet: true, ...(gates && { gates }) });
  }

  async function surrender(): Promise<void> {
    const king = game.things.addPerson('rattigan', 24, 19, game.player.x < 24 * TILE);
    game.player.face(king.x - game.player.x);
    await reveal(game);
    await game.talk('C1-04-end');
    await teach(game, 'grip');
    state.set('rattigan.dead');
    state.keep();
    king.destroy();
    game.things.addNpc({ id: 'rattigan', x: 24, y: 19, talk: 'C1-04-after' });
  }
};

const climb: Story = (game) => {
  drips(game);
  game.fx.glow(5 * TILE, 38 * TILE, 1.2);
  if (state.has('shortcut.well')) return;
  void game.until(() => game.player.grounded && game.player.y <= 9 * TILE + 2).then(() => {
    state.set('shortcut.well');
    state.keep();
  });
};

/** Llegada al refugio: Miri se queda y Rook gana libertad para explorar solo con Eco. */
const lantern: Story = (game) => {
  afterDoor(game);
  sproutOnRadio(game);
  game.fx.motes(0xffe0a0, true, 5);
  if (eveOfHeights(game)) return;
  if (nightOne(game) || lastNight(game) || readPlate(game) || countSeven(game) || returnToPins(game) || packedBag(game) || jarSprout(game) || lightLeftOn(game) || nightPlan(game) || breach(game) || nameSign(game) || quietGirl(game) || fortyQuestions(game) || eightSharp(game) || candle(game) || sevenGaps(game) || party(game) || otherSide(game) || state.has('C1-06')) return;
  game.locked = true;
  const barnaby = game.things.addPerson('barnaby', 57, 19);
  game.when(62, () => void arrive());

  async function arrive(): Promise<void> {
    const { player, miri, ui } = game;
    player.frozen = true;
    player.face(-1);
    player.pose('rook/idle');
    barnaby.setFlipX(false);
    if (miri) {
      await miri.runTo(player.x + 28);
      miri.face(-1);
    }
    ui.letterbox(true);
    await game.wait(500);
    await ui.talk('C1-05');
    await ui.closeCurtain('fade');
    player.body.reset(43 * TILE, 19 * TILE);
    player.face(1);
    miri?.body.reset(47.5 * TILE, 19 * TILE);
    miri?.face(-1);
    barnaby.setPosition(38 * TILE, 17 * TILE);
    await game.wait(700);
    ui.openCurtain('fade');
    await game.wait(900);
    await ui.talk('C1-06');
    await game.wait(600);
    await ui.talk('C1-06-theory');
    for (const flag of ['C1-06', 'miri.base', 'ch1.done']) state.set(flag);
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    await ui.titleCard('chapter.1.end', 'chapter.1.end.sub', 3);
    ui.letterbox(false);
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  }
};

export const undercityStories: Record<string, Story> = {
  u_gate: gate, u_canal: canal, u_sump: sump, u_junction: drips, u_nest: nest, u_pipes: drips, u_works: drips, u_throne: throne, u_climb: climb, lantern,
};
