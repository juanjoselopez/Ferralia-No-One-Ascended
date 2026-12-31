/** Sucesos del Campo de Espejos, la Zanja y el Pozo Guardado. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Breaker, LOST_FLOOR } from '../entities/bosses/breaker';
import { Mirrormaster } from '../entities/bosses/master';
import { LastOrder, ORDER_X } from '../entities/bosses/order';
import { lacking } from '../rush/run';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { addMemory } from './devices';
import type { Story } from './index';
import { forceMemory } from './station';
import { talkOnce, teach } from './undercity';

const dust = (game: GameScene): void => game.fx.motes(0xfff4d0, false, 6);
const grit = (game: GameScene): void => game.fx.motes(0x9ab8a0, false, 4);

// -------------------------------------------------------------- espejos

const rim: Story = (game) => {
  dust(game);
  talkOnce(game, 24, 'C2-rim');
};

const field: Story = (game) => {
  dust(game);
  talkOnce(game, 12, 'C2-field');
};

const relay: Story = (game) => {
  dust(game);
  talkOnce(game, 10, 'C2-relay');
  if (state.has('relay.open')) return;
  void game.until(() => game.player.x > 71 * TILE && game.player.grounded).then(async () => {
    game.optics?.settle('relay.open');
    await game.wait(900);
    if (game.miri) await game.talk('C2-relay-2');
  });
};

const control: Story = (game) => {
  dust(game);
  addMemory(game, 42, 19, 'C2-memory-2');
  forceMemory(game, 41, 'C2-memory-2');
  if (state.has('C2-control')) return;
  game.when(24, () => void discover());

  async function discover(): Promise<void> {
    const { player, miri, ui } = game;
    player.frozen = true;
    ui.letterbox(true);
    if (miri) {
      await miri.runTo(29 * TILE);
      miri.face(-1);
    }
    await game.wait(500);
    await ui.talk('C2-control');
    state.set('C2-control');
    state.keep();
    ui.letterbox(false);
    player.frozen = false;
    if (miri) miri.mode = 'follow';
  }
};

const lens: Story = (game) => {
  dust(game);
  if (state.has('master.dead')) return audio.music('mirrors');
  const boss = addBoss(game, new Mirrormaster(game, 26 * TILE, 19 * TILE));
  void bossFight(game, { boss, flag: 'master.dead', subtitle: 'boss.master.sub', intro: 'C2-master', hint: 'hint.master', xp: BOSS_XP.minor, after: 'mirrors' }).then(() => game.talk('C2-master-end'));
};

const focus: Story = (game) => {
  dust(game);
  if (!state.can('charge')) {
    const crystal = game.add.image(18 * TILE, 17 * TILE, ATLAS, 'item/charge/0').setScale(2).setDepth(DEPTH.item);
    const glow = game.fx.glow(crystal.x, crystal.y, 1);
    game.tweens.add({ targets: crystal, y: crystal.y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    game.when(17, () => void take());

    async function take(): Promise<void> {
      await game.talk('C2-focus');
      crystal.destroy();
      glow.destroy();
      await teach(game, 'charge');
      game.ui.hint('hint.charge', 7000);
    }
  }
  if (state.has('mirrors.done')) return;
  game.when(38, () => void part());

  async function part(): Promise<void> {
    const { miri } = game;
    if (miri) await miri.runTo(game.player.x + 34);
    miri?.face(-1);
    await game.talk('C2-mirrors-end');
    state.set('mirrors.done');
    state.keep();
    if (!miri) return;
    await miri.leapTo(miri.x + 60, -60, 900);
    miri.destroy();
    delete game.miri;
  }
};

// ---------------------------------------------------------------- zanja

const mouth: Story = (game) => {
  grit(game);
  if (state.has('C2-trench-1')) return;
  void game.wait(700).then(() => {
    state.set('C2-trench-1');
    return game.talk('C2-trench-1');
  });
};

const bunks: Story = (game) => {
  grit(game);
  talkOnce(game, 80, 'C2-bunks');
};

const sap: Story = (game) => {
  grit(game);
  talkOnce(game, 90, 'C2-sap');
};

const signal: Story = (game) => {
  grit(game);
  const husk = game.add.sprite(47 * TILE, 14.6 * TILE, ATLAS, 'broken/fly/0').setDepth(DEPTH.npc).setTint(0x8a9a98);
  if (state.can('recall')) return;
  game.when(51, () => void learn());

  async function learn(): Promise<void> {
    const { player, ui, eco } = game;
    player.frozen = true;
    ui.letterbox(true);
    await game.wait(400);
    game.fx.spark(husk.x, husk.y);
    eco?.play('eco/spark').chain('eco/idle');
    // La gente aparece mientras Eco habla: se ve antes de entender qué es.
    const vision = game.wait(200).then(() => game.recall.show());
    await Promise.all([ui.talk('C2-recall'), vision]);
    ui.letterbox(false);
    await teach(game, 'recall');
    game.ui.hint('hint.recall', 8000);
    void game.until(() => game.recall.active && game.player.x < 30 * TILE && game.player.grounded).then(() => {
      if (game.once('C2-recall-2')) return game.talk('C2-recall-2');
      return undefined;
    });
  }
};

const gallery: Story = (game) => {
  grit(game);
  addMemory(game, 56, 24, 'C2-memory-3');
  forceMemory(game, 55, 'C2-memory-3');
};

const doors: Story = (game) => {
  grit(game);
  talkOnce(game, 48, 'C2-doors');
  talkOnce(game, 32, 'C2-doors-2');
};

const command: Story = (game) => {
  grit(game);
  if (state.has('order.dead')) return audio.music('trench');
  const boss = addBoss(game, new LastOrder(game, ORDER_X, 19 * TILE));
  void run();

  async function run(): Promise<void> {
    await bossFight(game, { boss, flag: 'order.dead', subtitle: 'boss.order.sub', intro: 'C2-order', hint: 'hint.order', xp: BOSS_XP.minor, after: 'trench' });
    await game.wait(500);
    await game.talk('C2-trench');
    state.set('C2-trench');
    await game.talk('C2-counter');
    await teach(game, 'counter');
  }
};

// ----------------------------------------------------------------- pozo

const sunken: Story = (game) => {
  dust(game);
  talkOnce(game, 10, 'C2-sunken');
};

const well: Story = (game) => {
  dust(game);
  if (state.has('breaker.dead')) return audio.music('glass');
  const phase = state.has('breaker.3') ? 3 : state.has('breaker.2') ? 2 : 1;
  const boss = addBoss(game, new Breaker(game, 24 * TILE, 19 * TILE, phase));
  if (phase === 3) game.room.setSolid(LOST_FLOOR, false);
  boss.onPhase = (next) => void turn(next);
  void run();

  async function turn(next: number): Promise<void> {
    state.set(`breaker.${next}`);
    state.keep();
    // Sin el Recuerdo no habría dónde pararse: en el boss rush, el suelo aguanta.
    if (next === 3 && !lacking('recall')) await collapse();
    await game.talk(next === 2 ? 'C2-04-two' : 'C2-04-three');
    game.ui.hint(next === 2 ? 'hint.breaker2' : 'hint.breaker3', 9000);
  }

  /** El suelo cae; Rook alcanza a quedar en un borde. */
  async function collapse(): Promise<void> {
    const { player } = game;
    player.frozen = true;
    const edge = (player.x < 20 * TILE ? 3.5 : 35.5) * TILE;
    player.body.reset(edge, 19 * TILE);
    player.safe.x = edge;
    player.safe.y = 19 * TILE;
    for (let i = 0; i < 9; i++) {
      game.fx.boom((7 + i * 3) * TILE, 20 * TILE, 1.3);
      audio.sfx('boom');
      game.fx.shake(8, 160);
      game.room.setSolid([LOST_FLOOR[0] + i * 3, LOST_FLOOR[1], 3, LOST_FLOOR[3]], false);
      await game.wait(90);
    }
    player.frozen = false;
  }

  async function run(): Promise<void> {
    await bossFight(game, {
      boss, flag: 'breaker.dead', subtitle: 'boss.breaker.sub', intro: 'C2-04', hint: phase === 3 ? 'hint.breaker3' : phase === 2 ? 'hint.breaker2' : 'hint.breaker', xp: BOSS_XP.major, after: 'glass',
    });
    game.player.frozen = true;
    game.room.setSolid(LOST_FLOOR, true);
    if (game.player.y > 19 * TILE) game.player.body.reset(game.player.x, 19 * TILE);
    state.set('charge.core');
    await game.ui.abilityCard('ability.charge', 'ui.core', 'ui.ability');
    await game.talk('C2-04-end');
  }
};

/** La tubería, y después el corte a la Linterna y al estudio de Varro. */
const gate: Story = (game) => {
  dust(game);
  talkOnce(game, 62, 'C2-gate');
  if (state.has('C2-well')) return;
  game.when(26, () => void find());

  async function find(): Promise<void> {
    await game.talk('C2-well');
    state.set('C2-well');
    state.save({ room: 'g_gate', spawn: 'beacon' });
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  }
};

/** Suceso de la Linterna: Miri lee la placa. Devuelve true si la escena ocurre ahora. */
export function readPlate(game: GameScene): boolean {
  if (!state.has('C2-well') || state.has('C2-05')) return false;
  void game.wait(700).then(async () => {
    const { player, ui } = game;
    player.frozen = true;
    await player.walkTo(43.5 * TILE);
    player.face(1);
    ui.letterbox(true);
    await ui.talk('C2-05');
    state.set('C2-05');
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
  game.player.frozen = true;
  return true;
}

/** Varro se entera, y la historia vuelve a la puerta de Crisol. */
export function reportToVarro(game: GameScene): boolean {
  if (!state.has('C2-05')) return false;
  game.things.addPerson('varro', 22, 19, true);
  game.things.addPerson('tallyman', 14, 19);
  void game.wait(1200).then(async () => {
    await game.ui.talk('C2-06');
    state.set('C2-06');
    await game.wait(300);
    for (let i = 0; i < 5; i++) {
      audio.sfx('clank');
      await game.wait(160);
    }
    game.ui.letterbox(false);
    game.travel({ room: 'g_gate', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

export const wasteStories: Record<string, Story> = {
  g_rim: rim, g_field: field, g_relay: relay, g_tower: dust, g_control: control, g_lens: lens, g_focus: focus,
  g_mouth: mouth, g_bunks: bunks, g_sap: sap, g_signal: signal, g_gallery: gallery, g_doors: doors, g_command: command,
  g_sunken: sunken, g_well: well, g_gate: gate,
};
