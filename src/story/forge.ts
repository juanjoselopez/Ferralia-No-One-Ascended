/** Sucesos de los Hornos y las Cadenas, hasta la deuda con Brakk. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { COLD_FLAG } from '../core/world';
import type { EnemyKind } from '../core/types';
import { BOSS_XP } from '../data/skills';
import { Brakk } from '../entities/bosses/brakk';
import { Colada } from '../entities/bosses/colada';
import type { GameScene } from '../scenes/game';
import { addBoss, bossFight } from './bosses';
import { addShutter } from './devices';
import { reveal } from './endings';
import { walk } from './headcount';
import type { Story } from './index';
import { descend, goDown } from './passing';
import { talkOnce, teach } from './undercity';

/** Brasas en el aire; con la fábrica caída, solo ceniza y otra música. */
export function embers(game: GameScene): void {
  const cold = state.has(COLD_FLAG);
  game.fx.motes(cold ? 0x8a8a98 : 0xff9a4a, !cold, cold ? 4 : 9);
  if (cold) audio.music('chamber');
}

interface Ambush {
  flag: string;
  /** Columnas de las dos compuertas. */
  between: readonly [left: number, right: number];
  floor: number;
  foes: readonly (readonly [kind: EnemyKind, x: number, y: number])[];
}

/** Al entrar en el tramo se cierran las compuertas; se abren cuando no queda nadie. */
export function ambush(game: GameScene, { flag, between: [left, right], floor, foes }: Ambush): void {
  if (state.has(flag)) return;
  const doors = [left, right].map((column) => addShutter(game, column, floor));
  doors.forEach((door) => door.set(true, true));
  const inside = () => game.player.x > (left + 3) * TILE && game.player.x < (right - 2) * TILE && !game.player.frozen;
  void game.until(inside).then(async () => {
    doors.forEach((door) => door.set(false));
    audio.sfx('warn');
    game.fx.shake(4, 220);
    const spawned = foes.map(([kind, x, y]) => game.spawn(kind, x, y));
    descend(game, spawned);
    // Un yunque es parte del lugar: no cuenta como guardia.
    await game.until(() => spawned.every((foe) => !foe.active || foe.kind === 'anvil'));
    state.set(flag);
    state.keep();
    await game.wait(300);
    doors.forEach((door) => door.set(true));
  });
}

const gate: Story = (game) => {
  embers(game);
  if (state.has(COLD_FLAG)) return;
  const line = [['bruno', 16], ['worker', 20], ['neighbor', 23.5], ['worker', 27]] as const;
  line.forEach(([id, x]) => game.things.addPerson(id, x, 19));
  if (state.has('C2-07')) return;
  state.save({ room: 'f_gate', spawn: 'left' });
  game.when(12.5, () => void enter());

  async function enter(): Promise<void> {
    await game.talk('C2-07');
    state.set('C2-07');
    game.player.frozen = true;
    await game.ui.titleCard('chapter.2', 'chapter.2b.sub', 3);
    game.player.frozen = false;
    state.keep();
  }
};

const dorm: Story = (game) => {
  game.fx.motes(0xffc890, true, 4);
  if (state.has(COLD_FLAG)) audio.music('chamber');
  else talkOnce(game, 9, 'C2-dorm');
};

const first: Story = (game) => {
  embers(game);
  if (state.has(COLD_FLAG)) talkOnce(game, 10, 'C2-cold');
  else talkOnce(game, 12, 'C2-first');
};

const valves: Story = (game) => {
  embers(game);
  if (!state.has(COLD_FLAG)) talkOnce(game, 7, 'C2-valves');
};

const pit: Story = (game) => {
  embers(game);
  ['prop/mold', 'prop/rubble'].forEach((frame, i) => game.add.image((i ? 35 : 5) * TILE, 19 * TILE + 1, ATLAS, frame).setOrigin(0.5, 1).setDepth(DEPTH.prop));
  if (state.has('colada.dead')) return audio.music(state.has(COLD_FLAG) ? 'chamber' : 'forge');
  const boss = addBoss(game, new Colada(game, 20 * TILE, 19 * TILE));
  void bossFight(game, { boss, flag: 'colada.dead', subtitle: 'boss.colada.sub', intro: 'C2-08', hint: 'hint.colada', xp: BOSS_XP.minor, after: 'forge' }).then(() => game.talk('C2-08-end'));
};

const ashes: Story = (game) => {
  embers(game);
  if (state.can('ember')) return;
  const chip = game.add.image(15.5 * TILE, 17 * TILE, ATLAS, 'item/ember/0').setScale(2).setDepth(DEPTH.item);
  const glow = game.fx.glow(chip.x, chip.y, 1);
  game.tweens.add({ targets: chip, y: chip.y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  game.when(14.8, () => void take());

  async function take(): Promise<void> {
    await game.talk('C2-ember');
    chip.destroy();
    glow.destroy();
    await teach(game, 'ember');
    game.ui.hint('hint.ember', 8000);
  }
};

const hooks: Story = (game) => {
  embers(game);
  talkOnce(game, 8, 'C2-hooks');
};

const press: Story = (game) => {
  embers(game);
  ambush(game, { flag: 'press.clear', between: [47, 77], floor: 19, foes: [['welder', 70, 19], ['slag', 54, 19]] });
};

const lift: Story = (game) => {
  embers(game);
  talkOnce(game, 7, 'C2-lift');
};

/** La escotilla que baja a los Dormitorios. */
const HATCH_AT = 34;

const bridge: Story = (game) => {
  embers(game);
  if (state.has('brakk.dead')) return audio.music(state.has(COLD_FLAG) ? 'chamber' : 'forge');
  const boss = addBoss(game, new Brakk(game, 28 * TILE, 19 * TILE));
  boss.onHalf = () => {
    if (game.once('C2-09-half')) void game.talk('C2-09-half');
  };
  void run();

  async function run(): Promise<void> {
    if (!state.has('brakk.beaten')) await bossFight(game, { boss, flag: 'brakk.beaten', subtitle: 'boss.brakk.sub', intro: 'C2-09', hint: 'hint.brakk', xp: BOSS_XP.major, quiet: true, after: 'forge' });
    else boss.destroy();
    const { player } = game;
    const brakk = game.things.addPerson('brakk', 24, 19, player.x < 24 * TILE);
    player.frozen = true;
    brakk.play('brakk/tired');
    player.face(brakk.x - player.x);
    await reveal(game);
    await game.talk('C2-09-end');
    await teach(game, 'boots');
    state.set('brakk.dead');
    state.keep();
    game.ui.hint('hint.boots', 8000);
    // Baja a buscar a los suyos.
    void walk(game, brakk, 'brakk-free', HATCH_AT, 2600).then(() => goDown(game, brakk)).then(() => brakk.destroy());
    // Con la puerta abierta, la escotilla que baja a los Dormitorios se puede usar.
    game.things.add({ x: HATCH_AT * TILE, y: 19 * TILE, range: 16, label: 'ui.descend', run: () => undefined });
  }
};

export const forgeStories: Record<string, Story> = {
  f_gate: gate, f_yard: embers, f_dorm: dorm, f_first: first, f_valves: valves, f_bellows: embers, f_sluice: embers, f_pit: pit, f_embers: ashes,
  f_hooks: hooks, f_reverse: embers, f_press: press, f_lift: lift, f_bridge: bridge,
};
