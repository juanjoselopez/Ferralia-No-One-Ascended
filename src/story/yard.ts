/** Patio de tanques: la puerta tapiada, la mecha de gas y el Faro que le presta su lente a Eco. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS, FONT } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { Walker } from '../entities/enemies/fiery';
import { t } from '../i18n';
import type { GameScene } from '../scenes/game';
import type { Story } from './index';
import { soot } from './spill';
import { talkOnce, teach } from './undercity';

const gate: Story = (game) => {
  soot(game);
  // Mabel tapó el cartel cuando dejó de poder sostenerlo.
  if (!state.has('mabel.dead')) game.add.bitmapText(34.6 * TILE, 19 * TILE - 136, FONT, t('sign.years'), 20).setOrigin(0.5).setTint(0x2e3a4a).setDepth(DEPTH.prop + 1);
  if (state.has('leak.dead') && !state.has('C5-09')) return reunion(game);
  if (state.has('C5-04')) talkOnce(game, 31, 'C5-05');
};

/** Miri llegó hasta la puerta. Pasó seis horas con una lámpara en cada mano. */
function reunion(game: GameScene): void {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  player.body.reset(39 * TILE, 19 * TILE);
  player.face(-1);
  const miri = game.things.addPerson('miri', 35.4, 19);
  const lamps = [-13, 13].map((dx) => game.add.image(miri.x + dx, 19 * TILE - 8, ATLAS, 'item/lamp/0').setDepth(DEPTH.npc + 1));
  lamps.forEach((lamp) => game.fx.glow(lamp.x, lamp.y, 0.7));
  audio.music('song');
  ui.letterbox(true);
  void game.wait(1300).then(async () => {
    await ui.talk('C5-09');
    state.set('C5-09');
    state.healFully();
    state.save({ room: 'o_gate', spawn: 'wing' });
    ui.letterbox(false);
    game.travel({ room: 'o_gate', spawn: 'wing', by: 'fade' });
  });
}

const rows: Story = (game) => soot(game);
const pipes: Story = (game) => soot(game);

const CHUTE = { column: 79, everyMs: 2600 } as const;

/** Del ducto sale otra bomba andante cada vez que falta: siempre hay con qué romper los tablones. */
const valves: Story = (game) => {
  soot(game);
  if (state.has('valves.second')) return;
  let bomb: Walker | undefined;
  let wait = 600;
  listen(game, 'update', () => {
    if (state.has('valves.second') || game.player.frozen || bomb?.active) return;
    if (game.player.x < 58 * TILE) return;
    wait -= game.game.loop.delta;
    if (wait > 0) return;
    wait = CHUTE.everyMs;
    bomb = game.spawn('walker', CHUTE.column, 17) as Walker;
    audio.sfx('door');
    game.fx.puff(bomb.x, bomb.y - 14, 1);
  });
};

const sootRoom: Story = (game) => {
  soot(game);
  talkOnce(game, 11, 'C5-soot');
};

const beacon: Story = (game) => {
  if (state.has('C5-06')) return;
  audio.music('none');
  game.when(34, () => void arrive());

  async function arrive(): Promise<void> {
    const { player, ui, eco } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await game.wait(500);
    audio.sfx('eco');
    await ui.talk('C5-06');
    await game.wait(900);
    await ui.talk('C5-06-lens');
    // La lente baja despacio hasta el ojo de Eco.
    const lens = game.add.image(40 * TILE, 19 * TILE - 78, ATLAS, 'item/focus/0').setDepth(DEPTH.light);
    game.fx.glow(lens.x, lens.y, 0.6, true);
    if (eco) await new Promise<void>((resolve) => {
      game.tweens.add({ targets: lens, x: eco.x, y: eco.y, duration: 1500, ease: 'Sine.inOut', onComplete: () => resolve() });
    });
    lens.destroy();
    ui.letterbox(false);
    await teach(game, 'lamp');
    game.lamp.set(true);
    audio.sfx('lampOn');
    game.fx.whiteout(160);
    await game.talk('C5-06-after');
    state.set('C5-06');
    state.healFully();
    state.save({ room: 'o_beacon', spawn: 'left' });
    game.locked = false;
    audio.music('chamber');
    ui.hint('hint.focus', 9000);
  }
};

export const yardStories: Record<string, Story> = { o_gate: gate, o_rows: rows, o_pipes: pipes, o_valves: valves, o_soot: sootRoom, o_beacon: beacon };
