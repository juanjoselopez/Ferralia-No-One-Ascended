/** La Grada: el primer pueblo contento del viaje, una sopa que se enfría y una tribuna que después no sabe qué mirar. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { stage } from './headcount';
import type { Story } from './index';
import { comeOut } from './passing';
import { spray } from './shore';
import { walk } from './walking';

const GROUND = 21;
const FLOOR = 19;

/** Deja de contar lo que ya pasó y devuelve el control en la misma sala. */
export function release(game: GameScene): void {
  game.ui.letterbox(false);
  game.locked = false;
  game.player.frozen = false;
  // La escena la hizo caminar hasta su lugar: ahora vuelve a acompañar.
  if (game.miri?.mode === 'stay') game.miri.mode = 'follow';
}

/** Quita de la sala a quienes la escena va a colocar en otro lado. */
export const clear = (game: GameScene, ...ids: string[]): void => ids.forEach((id) => game.things.npcs.get(id)?.destroy());

// ------------------------------------------------------------- la Grada

/** La bandera que eligieron los niños, en el mástil del medio. */
const FLAGS = ['flag.fish', 'flag.tap', 'flag.hands'] as const;

function kidsFlag(game: GameScene): void {
  const chosen = FLAGS.findIndex((flag) => state.has(flag));
  if (chosen >= 0) game.add.image(66 * TILE, GROUND * TILE + 1, ATLAS, `prop/kidflag/${chosen}`).setOrigin(0.08, 1).setDepth(DEPTH.prop + 1);
}

/** El primer pueblo contento del viaje. */
async function tomorrow(game: GameScene): Promise<void> {
  const { player, miri, ui, things } = game;
  await game.until(() => player.x > 25 * TILE && player.grounded && !player.frozen);
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  await Promise.all([player.walkTo(29 * TILE), miri?.runTo(26.8 * TILE)]);
  miri?.face(1);
  player.face(1);
  await game.wait(300);
  await ui.talk('C9-06');
  things.npcs.get('brakk')?.setFlipX(true);
  state.set('C9-06');
  state.healFully();
  state.save({ room: 'gr_stand', spawn: 'beacon' });
  release(game);
}

/** Desde la puerta del comedor. Inés sale por su propio pie, para que no entren. */
async function byHerself(game: GameScene): Promise<void> {
  stage(game, 38.6, -1, GROUND);
  const { things, ui, cameras: { main }, fx } = game;
  clear(game, 'yara', 'worker', 'brakk');
  things.addPerson('miri', 40.4, GROUND, true);
  const guards = [18, 14.6].map((x) => things.addPerson('tallyman', x, GROUND));
  fx.glow(16.4 * TILE, (GROUND - 3) * TILE, 1.2);
  audio.music('none');
  main.stopFollow().centerOn(27 * TILE, 13 * TILE);
  const ines = things.addPerson('ines', 35, GROUND, true).setVisible(false);
  await game.wait(900);
  await comeOut(game, [ines], 36.4);
  await game.wait(300);
  await walk(game, ines, 'ines', 20.4, 4200);
  await game.wait(700);
  // La máscara queda en el suelo, como quien devuelve un plato.
  const mask = game.add.image(19.2 * TILE, (GROUND - 2.2) * TILE, ATLAS, 'prop/bonemask').setDepth(DEPTH.npc + 1);
  await game.wait(900);
  game.tweens.add({ targets: mask, y: GROUND * TILE - 5, duration: 900, ease: 'Sine.inOut' });
  await game.wait(1300);
  await ui.talk('C9-ines-out');
  guards.forEach((guard, i) => void walk(game, guard, 'tallyman', 2 - i * 3, 3400));
  void walk(game, ines, 'ines', 4, 4200);
  await game.wait(2600);
  state.set('C9-ines-out');
  state.healFully();
  state.save({ room: 'gr_stand', spawn: 'beacon' });
  ui.letterbox(false);
  game.travel({ room: 'gr_stand', spawn: 'beacon', by: 'fade' });
}

/** La mañana siguiente, sin botadura. */
async function whatDoYouKnow(game: GameScene): Promise<void> {
  stage(game, 40, 1, GROUND);
  const { things, ui } = game;
  clear(game, 'yara', 'worker', 'brakk', 'neighbor', 'traveler');
  things.addPerson('miri', 37.4, GROUND);
  things.addPerson('yara', 42.6, GROUND, true);
  things.addPerson('remache', 47, GROUND, true).play('remache/talk');
  things.addPerson('brakk', 51.4, GROUND, true);
  things.addPerson('worker', 34.4, GROUND);
  things.addPerson('marga', 30.6, GROUND);
  await game.wait(3200);
  await ui.talk('C9-15');
  await game.wait(900);
  state.set('C9-15');
  state.healFully();
  state.save({ room: 'lantern', spawn: 'beacon' });
  ui.letterbox(false);
  await ui.interlude('room.lantern', 'time.days');
  game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
}

/** Lo que se armó con lo que no debía salir. */
function roofs(game: GameScene): void {
  if (!state.has('C9-15')) return;
  for (const [frame, x] of [['prop/hullroof/0', 24], ['prop/hullroof/1', 83.6]] as const) game.add.image(x * TILE, GROUND * TILE + 1, ATLAS, frame).setOrigin(0.5, 1).setDepth(DEPTH.prop - 1);
}

const stand: Story = (game) => {
  spray(game);
  if (state.has('harrow.dead') && !state.has('C9-15')) return void whatDoYouKnow(game);
  if (state.has('C9-ines') && !state.has('C9-ines-out')) return void byHerself(game);
  roofs(game);
  kidsFlag(game);
  if (!state.has('C9-06')) return void tomorrow(game);
  if (state.has('C9-yara-3') || !state.done('count.drawing.8')) return;
  // La bandera se iza en cuanto Yara tiene respuesta.
  void game.until(() => state.has('C9-yara-3') && !game.player.frozen).then(() => {
    kidsFlag(game);
    audio.sfx('gust');
    state.keep();
  });
};

// ------------------------------------------------- el comedor y la sopa

const mess: Story = (game) => {
  if (state.has('C9-ines')) return;
  const { things, player, ui } = game;
  const table = (['traveler', 'neighbor', 'worker'] as const).map((id, i) => things.addPerson(id, [23, 28.6, 20.2][i] ?? 20, FLOOR, i === 1));
  const ines = things.addPerson('ines', 40.4, FLOOR, true).play('ines/sit');
  game.when(29, () => void (async () => {
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    const { miri } = game;
    await Promise.all([player.walkTo(35.4 * TILE), miri?.runTo(33.2 * TILE)]);
    player.face(1);
    miri?.face(1);
    await game.wait(300);
    await ui.talk('C9-ines');
    // La raya, del lado de afuera. En la otra mesa dejan de cantar.
    audio.music('none');
    await game.wait(700);
    audio.sfx('chalk');
    game.cameras.main.pan(16 * TILE, 12 * TILE, 900, 'Sine.easeInOut');
    table.forEach((person) => person.setFlipX(true));
    await game.wait(1900);
    game.cameras.main.pan(player.x, 12 * TILE, 900, 'Sine.easeInOut');
    await game.wait(1000);
    await ui.talk('C9-ines-cold');
    state.collect('item.names', 'item');
    audio.sfx('pickup');
    ines.play('ines/idle');
    await walk(game, ines, 'ines', 24, 2600);
    state.set('C9-ines');
    state.keep();
    ui.letterbox(false);
    game.travel({ room: 'gr_stand', spawn: 'mess', by: 'fade' });
  })());
};

// --------------------------------------------------- la pileta de Nilo

/** Cuánto hay que quedarse sin hacer nada, y qué se considera nada. */
const FLOAT = { ms: 4000, x: 8, y: 22 } as const;

const pool: Story = (game) => {
  const { player, things } = game;
  if (state.has('C9-nilo-3')) return void afloat(game, things.npcs.get('nilo'));
  if (state.has('C9-float')) return;
  let still = 0;
  listen(game, 'update', () => {
    if (state.has('C9-float') || !state.has('C9-nilo-1') || player.frozen) return;
    const { x, y } = player.body.velocity;
    still = player.wade.medium === 'water' && Math.abs(x) < FLOAT.x && Math.abs(y) < FLOAT.y ? still + game.game.loop.delta : 0;
    if (still < FLOAT.ms) return;
    state.set('C9-float');
    void game.talk('C9-float').then(() => state.keep());
  });
};

/** Nilo, en el agua, cerca del borde para poder conversar. */
function afloat(game: GameScene, nilo?: Phaser.GameObjects.Sprite): void {
  nilo?.setPosition(24.6 * TILE, 21.2 * TILE).play('nilo/sit').setDepth(DEPTH.prop + 1);
  if (nilo) game.tweens.add({ targets: nilo, y: nilo.y + 3, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
}

export const standStories: Record<string, Story> = { gr_stand: stand, gr_mess: mess, gr_pool: pool };
