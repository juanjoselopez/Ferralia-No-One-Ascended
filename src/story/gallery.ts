/** Sucesos de las Galerías y del Pueblo hundido: el agua que faltaba, el Desagüe, y lo que se oye en el fondo. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { RIVER_FLAG } from '../core/world';
import { BOSS_XP } from '../data/skills';
import { Drain } from '../entities/bosses/drain';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { addMemory } from './devices';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';

/** Burbujas que suben. */
export const bubbles = (game: GameScene): void => game.fx.motes(0xbfeaf4, true, 5);

/** Escena con alguien que solo está ahí la primera vez. */
function encounter(game: GameScene, talk: string, column: number, cast: readonly (readonly [id: string, x: number, y: number, left?: boolean])[], after?: () => Promise<void> | void): void {
  if (state.has(talk)) return;
  const people = cast.map(([id, x, y, left]) => game.things.addPerson(id, x, y, left));
  game.when(column, () => {
    state.set(talk);
    const first = people[0];
    if (first) game.player.face(first.x - game.player.x);
    void game.talk(talk).then(async () => {
      state.keep();
      await after?.();
    });
  });
}

const intake: Story = (game) => {
  bubbles(game);
  if (state.has(RIVER_FLAG)) talkOnce(game, 8, 'C3-ruin');
  encounter(game, 'C3-intake', 8, [['miri', 12, 20, true]], () => game.ui.hint('hint.swim', 7000));
};

const guard: Story = (game) => {
  bubbles(game);
  encounter(game, 'C3-gully-1', 18, [['gully', 28, 19, true], ['miri', 14.5, 19]]);
};

const drainRoom: Story = (game) => {
  bubbles(game);
  const basin = game.water?.basins[0];
  if (state.has('drain.dead') || !basin) return audio.music('gallery');
  const boss = addBoss(game, new Drain(game, 20 * TILE, 21 * TILE, basin));
  // Las compuertas de la arena van a la altura de las orillas.
  void bossFight(game, { boss, flag: 'drain.dead', subtitle: 'boss.drain.sub', intro: 'C3-drain', hint: 'hint.drain', xp: BOSS_XP.major, after: 'gallery', floor: 15 }).then(() => game.talk('C3-drain-end'));
};

const frost: Story = (game) => {
  bubbles(game);
  if (state.can('frost')) return;
  const chip = game.add.image(21 * TILE, 31 * TILE, ATLAS, 'item/frost/0').setScale(2).setDepth(DEPTH.item);
  const glow = game.fx.glow(chip.x, chip.y, 1, true);
  game.tweens.add({ targets: chip, y: chip.y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  void game.until(() => Math.abs(game.player.x - chip.x) < 18 && game.player.grounded && game.player.y > 32 * TILE).then(async () => {
    await game.talk('C3-frost');
    chip.destroy();
    glow.destroy();
    await teach(game, 'frost');
    game.ui.hint('hint.frost', 8000);
  });
};

const town: Story = (game) => {
  bubbles(game);
  encounter(game, 'C3-town', 27, [['miri', 33, 20, true]]);
};

const street: Story = (game) => {
  bubbles(game);
  talkOnce(game, 39, 'C3-diver');
};

const school: Story = (game) => {
  bubbles(game);
  addMemory(game, 51, 22, 'C3-memory-1');
};

const homes: Story = (game) => {
  bubbles(game);
  addMemory(game, 33, 24, 'C3-memory-2');
};

/** La terminal entera de la plaza: desde aquí el Recuerdo también se oye. */
const plaza: Story = (game) => {
  bubbles(game);
  const x = 61 * TILE;
  game.add.image(x, 22 * TILE + 1, ATLAS, 'prop/terminal').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
  if (state.can('sound')) return;
  const glow = game.fx.glow(x, 20 * TILE, 1, true);
  const spot = game.things.add({ x, y: 22 * TILE, range: 24, label: 'ui.recall', run: async () => {
    game.things.remove(spot);
    audio.sfx('eco');
    await game.talk('C3-sound');
    await teach(game, 'sound');
    state.set('sound.got');
    state.keep();
    glow.destroy();
    game.ui.hint('hint.recall', 7000);
  } });
};

/** La casa de la rueda: el Recuerdo muestra a quien la giró. */
const wheelhouse: Story = (game) => {
  bubbles(game);
  addMemory(game, 46, 24, 'C3-memory-3');
  const figure = game.add.sprite(28.6 * TILE, 24 * TILE, ATLAS, 'prop/runner/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).setAlpha(0);
  const wheel = game.add.image(31 * TILE, 24 * TILE - 46, ATLAS, 'prop/bigwheel').setDepth(DEPTH.prop + 1).setAlpha(0);
  let shown = 0;
  listen(game, 'update', () => {
    const on = game.recall.active;
    shown = on ? shown + game.game.loop.delta : 0;
    figure.setAlpha(on ? Math.min(0.8, shown / 500) : Math.max(0, figure.alpha - 0.03));
    wheel.setAlpha(figure.alpha * 0.7);
    // Gira, se cansa y se sienta.
    if (shown > 0 && shown < 2600) wheel.rotation += game.game.loop.delta / 900;
    figure.setScale(1, shown > 2800 ? 0.66 : 1);
  });
  if (!state.has('C3-recall-wheel')) game.when(26, () => game.ui.hint('hint.recall', 7000));
};

export const galleryStories: Record<string, Story> = {
  w_intake: intake, w_glass: bubbles, w_levels: bubbles, w_guard: guard, w_ducts: bubbles, w_stacks: bubbles, w_drain: drainRoom, w_frost: frost,
  d_gate: town, d_street: street, d_school: school, d_square: plaza, d_homes: homes, d_wheel: wheelhouse,
};
