/** Capítulo 11.1, Buenos días: la esclusa se abre, una cuna vacía, un traje prestado y una ciudad entera detrás de una puerta. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { tuneOf } from '../core/world';
import type { GameScene } from '../scenes/game';
import { addPickup } from './fixtures';
import type { Story } from './index';
import { sinkingStories } from './sinking';
import { release } from './stands';
import { talkOnce, teach } from './undercity';

const FLOOR = 19;
/** Eco apagado: el mismo dibujo, sin luz. */
const ASLEEP = 0x7a88a0;
/** Dónde está la cuna vacía, en px: fila de abajo, quinta columna. */
const CRADLE = { x: 661, y: 287, column: 41.2 } as const;

/** Rook lo lleva debajo del brazo hasta que despierte. Devuelve cómo soltarlo. */
export function carryEco(game: GameScene): () => void {
  const { player } = game;
  const load = game.add.image(0, 0, ATLAS, 'eco/idle/0').setTint(ASLEEP).setDepth(DEPTH.player + 1);
  const place = (): void => {
    load.setPosition(player.x + player.facing * 9, player.y - 15 + (Math.abs(player.body.velocity.x) > 12 ? Math.sin(game.time.now / 70) : 0)).setFlipX(player.facing < 0).setAngle(player.facing * 14).setVisible(player.visible);
  };
  place();
  listen(game, 'postupdate', () => load.active && place());
  return () => load.destroy();
}

/** La puerta que pedía esperar deja de pedirlo. */
const lock: Story = (game) => {
  if (!state.has('ch10.done')) return sinkingStories.fo_lock?.(game);
  const { player, ui } = game;
  game.fx.glow(30 * TILE, 8 * TILE, 1.7);
  if (state.has('C11-01')) return state.has('C11-eco') ? undefined : void carryEco(game);
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  player.pose('rook/kneel');
  const drip = game.time.addEvent({ delay: 3000, loop: true, callback: () => audio.sfx('drip') });
  const lying = game.add.image(17.4 * TILE, FLOOR * TILE + 2, ATLAS, 'eco/idle/0').setOrigin(0.5, 1).setAngle(16).setTint(ASLEEP).setDepth(DEPTH.npc);
  void game.wait(1400).then(async () => {
    await ui.titleCard('chapter.11', 'chapter.11a.sub', 3);
    await player.walkTo(18 * TILE);
    player.pose('rook/kneel');
    await game.wait(500);
    audio.sfx('grip');
    lying.destroy();
    carryEco(game);
    player.pose('rook/idle');
    await game.wait(600);
    await player.walkTo(33 * TILE);
    drip.remove();
    // El cartel cambia de color: alguien, o algo, contestó.
    const sign = game.fx.glow(36 * TILE, 13.6 * TILE, 0.9, true);
    audio.sfx('ping');
    await game.wait(700);
    await ui.talk('C11-01');
    audio.sfx('gate');
    game.fx.shake(3, 500);
    await game.wait(700);
    sign.destroy();
    state.set('C11-01');
    state.keep();
    ui.letterbox(false);
    game.travel({ room: 'sc_hall', spawn: 'left', by: 'door' });
  });
};

const hall: Story = (game) => {
  if (!state.has('C11-eco')) carryEco(game);
};

// ------------------------------------------------------- treinta cunas

const classroom: Story = (game) => {
  if (state.has('C11-eco')) return rollCall(game);
  const drop = carryEco(game);
  talkOnce(game, 32, 'C11-cradles');
  const spot = game.things.add({ x: CRADLE.column * TILE, y: FLOOR * TILE, range: 26, label: 'ui.cradle', run: () => {
    game.things.remove(spot);
    void wake(game, drop);
  } });
};

async function wake(game: GameScene, drop: () => void): Promise<void> {
  const { player, ui, cameras: { main } } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  audio.music('none');
  await player.walkTo((CRADLE.column - 2.4) * TILE);
  player.face(1);
  player.pose('rook/hold');
  await game.wait(300);
  drop();
  const nest = game.add.sprite(player.x + 12, player.y - 20, ATLAS, 'eco/idle/0').setTint(ASLEEP).setDepth(DEPTH.npc);
  await new Promise<void>((resolve) => game.tweens.add({ targets: nest, x: CRADLE.x, y: CRADLE.y, duration: 900, ease: 'Sine.inOut', onComplete: () => resolve() }));
  audio.sfx('clank');
  player.pose('rook/idle');
  await ui.talk('C11-cradle');
  main.stopFollow().pan(CRADLE.x, main.midPoint.y, 1400, 'Sine.easeInOut');
  await game.wait(2000);
  // Una luz muy chica en el fondo del ojo.
  const spark = game.fx.glow(CRADLE.x, CRADLE.y, 0.2, true);
  game.tweens.add({ targets: spark, scale: 0.9, duration: 1500, ease: 'Sine.in' });
  audio.sfx('ping');
  await game.wait(1500);
  nest.clearTint().play('eco/idle');
  audio.sfx('eco');
  await game.wait(500);
  state.set('C11-eco');
  audio.music(tuneOf(game.room.def));
  await ui.talk('C11-eco');
  spark.destroy();
  game.tweens.add({ targets: nest, x: player.x + 26, y: player.y - 46, duration: 1100, ease: 'Sine.inOut' });
  await game.wait(1150);
  nest.destroy();
  game.wakeEco(player.x + 26, player.y - 46);
  main.startFollow(player, true, 0.14, 0.16, 0, 34);
  state.healFully();
  state.save({ room: 'sc_class', spawn: 'left' });
  release(game);
}

/** Con las treinta chapas, la lista se puede pasar entera. */
function rollCall(game: GameScene): void {
  if (state.has('C11-tags-end')) return hangTags(game);
  if (!state.done('count.tag11.30')) return;
  const spot = game.things.add({ x: CRADLE.column * TILE, y: FLOOR * TILE, range: 30, label: 'ui.cradle', run: async () => {
    game.things.remove(spot);
    const { player, ui } = game;
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    audio.music('none');
    await ui.closeCurtain('fade');
    hangTags(game);
    player.body.reset(33 * TILE, FLOOR * TILE);
    player.face(-1);
    ui.openCurtain('fade');
    await game.wait(1200);
    audio.music(tuneOf(game.room.def));
    await ui.talk('C11-tags-end');
    state.set('C11-tags-end');
    state.keep();
    release(game);
  } });
}

/** Las treinta chapas, colgadas de un hilo a lo largo del aula. */
function hangTags(game: GameScene): void {
  const [left, right, top, sag] = [13 * TILE, 31 * TILE, 11.4 * TILE, 14];
  const height = (k: number): number => top + Math.sin(k * Math.PI) * sag;
  const cord = game.add.graphics().setDepth(DEPTH.prop + 1).lineStyle(2, 0x3a2c34).beginPath().moveTo(left, top);
  for (let k = 0; k <= 1; k += 0.05) cord.lineTo(left + (right - left) * k, height(k));
  cord.lineTo(right, top).strokePath();
  for (const x of [left, right]) cord.fillStyle(0x8a8494).fillCircle(x, top, 3);
  for (let i = 0; i < 30; i++) {
    const k = (i + 0.7) / 30.4;
    const tag = game.add.image(left + (right - left) * k, height(k) - 1, ATLAS, 'item/classtag/0').setOrigin(0.5, 0).setScale(0.8).setDepth(DEPTH.prop + 2);
    game.tweens.add({ targets: tag, angle: { from: -4, to: 4 }, duration: 1500 + (i % 5) * 130, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }
}

// ------------------------------------------------------------- el traje

const exitRoom: Story = (game) => {
  if (state.has('C11-suit')) return;
  const { things, ui, player } = game;
  const suit = game.add.image(22.6 * TILE, 18.6 * TILE, ATLAS, 'prop/hungsuit').setOrigin(0.5, 1).setDepth(DEPTH.prop + 2);
  const glow = game.fx.glow(suit.x, suit.y - 30, 0.7, true);
  const spot = things.add({ x: 24 * TILE, y: FLOOR * TILE, range: 34, label: 'ui.wear', run: async () => {
    things.remove(spot);
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(25.4 * TILE);
    player.face(-1);
    await ui.talk('C11-suit');
    audio.sfx('grip');
    suit.destroy();
    glow.destroy();
    game.fx.levelUp(player);
    state.set('C11-suit');
    ui.letterbox(false);
    await teach(game, 'suit');
    release(game);
    audio.sfx('gate');
  } });
};

/** La primera vez que se ve la ciudad. La cámara tarda en recorrerla, porque es grande. */
const street: Story = (game) => {
  if (!game.once('C11-street')) return;
  const { player, ui, cameras: { main } } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  void game.wait(900).then(async () => {
    const { x, y } = main.midPoint;
    main.stopFollow().pan(58 * TILE, 18 * TILE, 5200, 'Sine.easeInOut');
    await game.wait(5400);
    await ui.talk('C11-street');
    main.pan(x, y, 2600, 'Sine.easeInOut');
    await game.wait(2700);
    main.startFollow(player, true, 0.14, 0.16, 0, 34);
    state.keep();
    release(game);
  });
};

/** Una calle donde no vive nadie. Encenderla no sirve para nada, y por eso se puede elegir. */
const lamps: Story = (game) => {
  talkOnce(game, 14, 'C11-lamps-1');
  if (state.has('C11-lamps-2')) return;
  const { player, ui } = game;
  const lit = (): number => Array.from({ length: 10 }, (_, i) => `feralia.${i + 1}`).filter((flag) => state.has(flag)).length;
  let shown = lit();
  listen(game, 'update', () => {
    const now = lit();
    if (now === shown) return;
    shown = now;
    ui.toast('ui.lamps11', ` ${now}/10`);
  });
  void game.until(() => lit() === 10).then(async () => {
    await game.wait(900);
    audio.music('chamber');
    player.frozen = true;
    ui.letterbox(true);
    await game.wait(1600);
    await ui.talk('C11-lamps-2');
    state.set('C11-lamps-2');
    state.keep();
    ui.letterbox(false);
    player.frozen = false;
    const prize = game.room.def.pickups?.find(({ needs }) => needs === 'C11-lamps-2');
    if (prize) addPickup(game, prize);
  });
};

export const morningStories: Record<string, Story> = { fo_lock: lock, sc_hall: hall, sc_class: classroom, sc_exit: exitRoom, av_street: street, av_lamps: lamps };

