/** El Tendido y Mediodía: una cabina que se queda a mitad de camino, un pueblo sin noche y alguien que no puede soltar la pala. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { NIGHT_FLAG } from '../core/world';
import type { GameScene } from '../scenes/game';
import { stage } from './headcount';
import type { Story } from './index';
import { powerless, takingTurns } from './nightfall';
import { talkOnce } from './undercity';

const FLOOR = 19;

// --------------------------------------------------------- el Tendido

/** Lluvia de costado y, cada tanto, un resplandor detrás de las nubes. */
export function weather(game: GameScene, heavy = true): void {
  const { width, height } = game.cameras.main;
  const g = game.add.graphics().setScrollFactor(0).setDepth(DEPTH.front);
  const drops = Array.from({ length: heavy ? 46 : 20 }, (_, i) => ({ x: (i * 97) % (width + 60), y: (i * 53) % height, speed: 330 + (i % 5) * 46 }));
  const flare = game.add.rectangle(0, 0, width, height, 0xc8dcff, 1).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.backdrop + 1).setAlpha(0);
  game.time.addEvent({ delay: 5300, loop: true, callback: () => game.tweens.add({ targets: flare, alpha: { from: 0.34, to: 0 }, duration: 520, repeat: 1 }) });
  listen(game, 'update', () => {
    const dt = game.game.loop.delta / 1000;
    g.clear().lineStyle(1, 0xa8c4e8, 0.42);
    for (const drop of drops) {
      drop.y += drop.speed * dt;
      drop.x -= drop.speed * 0.34 * dt;
      if (drop.y > height) [drop.x, drop.y] = [Math.random() * (width + 80), -14];
      g.lineBetween(drop.x, drop.y, drop.x - 4, drop.y + 11);
    }
  });
}

const dock: Story = (game) => {
  weather(game);
  const { things, ui } = game;
  const cabin = game.add.image(6.5 * TILE, 22 * TILE + 1, ATLAS, 'prop/cabin').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4);
  if (state.has('C8-02')) return;
  stage(game, 11.4, -1, 22);
  const { player } = game;
  things.addPerson('miri', 8.4, 22).setDepth(DEPTH.npc);
  cabin.setAngle(-2);
  audio.sfx('thunder');
  game.fx.shake(6, 420);
  void game.wait(1500).then(async () => {
    await ui.talk('C8-02');
    // Una de las bolsas tiene orejas.
    const pip = things.addPerson('pip', 14.6, 22, true).setScale(0.8, 0.3);
    game.fx.puff(pip.x, pip.y - 14, 1);
    audio.sfx('grip');
    game.tweens.add({ targets: pip, scaleX: 1, scaleY: 1, duration: 340, ease: 'Back.out' });
    player.face(1);
    await game.wait(500);
    await ui.talk('C8-02-pip');
    state.set('C8-02');
    state.healFully();
    state.save({ room: 'te_dock', spawn: 'beacon' });
    ui.letterbox(false);
    await game.wait(300);
    game.locked = false;
    player.frozen = false;
  });
};

const lines: Story = (game) => weather(game);

const storm: Story = (game) => {
  weather(game);
  talkOnce(game, 9, 'C8-storm');
};

const hill: Story = (game) => {
  weather(game, false);
  game.fx.glow(75 * TILE, 15 * TILE, 3);
};

// ----------------------------------------------------------- Mediodía

/** El sonido de un pueblo que por fin duerme. */
function snores(game: GameScene): void {
  if (!state.has('C8-13')) return;
  game.time.addEvent({ delay: 3400, loop: true, callback: () => audio.sfx('snore') });
  for (const [kind, x] of [[0, 34], [1, 47], [2, 59.6], [0, 74], [1, 89]] as const) game.add.image(x * TILE, FLOOR * TILE + 1, ATLAS, `prop/sleeper/${kind}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 5).setTint(0x8a94c0);
}

const square: Story = (game) => {
  const { things, ui, player } = game;
  if (state.has(NIGHT_FLAG)) return snores(game);
  if (powerless(game)) return;
  if (state.has('C8-03')) return;
  const cast = [things.addPerson('miri', 22.4, FLOOR), things.addPerson('pip', 20.6, FLOOR), things.addPerson('casimiro', 26, FLOOR, true)];
  game.when(17, () => void (async () => {
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(18.6 * TILE);
    player.face(1);
    cast[0]?.setFlipX(true);
    await game.wait(400);
    await ui.talk('C8-03');
    state.set('C8-03');
    state.healFully();
    state.save({ room: 'mi_square', spawn: 'beacon' });
    ui.letterbox(false);
    await game.wait(300);
    game.travel({ room: 'mi_square', spawn: 'beacon', by: 'fade' });
  })());
};

const WALL = { high: 0xe8dcc0, low: 0xb89a78, trim: 0xfff6e0 } as const;
const STONE = { high: 0x4a4256, low: 0x3a3346, trim: 0x6a5e78 } as const;

/** Paredes pintadas hasta la mitad: tapan el pueblo, que afuera sigue. */
export function painted(game: GameScene, top: number, [left, right]: readonly [number, number], tone: { high: number; low: number; trim: number }): void {
  const g = game.add.graphics().setDepth(DEPTH.prop - 10);
  const [x, w] = [left * TILE, (right - left) * TILE];
  g.fillStyle(tone.high).fillRect(x, top * TILE, w, (FLOOR - top) * TILE);
  g.fillStyle(tone.low).fillRect(x, FLOOR * TILE - 38, w, 38);
  g.fillStyle(tone.trim).fillRect(x, FLOOR * TILE - 40, w, 2);
}

/** Cada cama tiene a alguien. */
function patients(game: GameScene): void {
  [18, 24, 30, 36, 42].forEach((x, i) => {
    const image = game.add.image(x * TILE, 18.05 * TILE, ATLAS, `prop/sleeper/${i % 3}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 2).setScale(0.86);
    game.tweens.add({ targets: image, scaleY: 0.92, duration: 1500 + i * 170, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  });
}

const ward: Story = (game) => {
  painted(game, 7, [1, 55], WALL);
  patients(game);
  if (state.has('C8-04')) return;
  const { things, ui, player } = game;
  things.addPerson('salas', 14.4, FLOOR, true).play('salas/write');
  things.addPerson('miri', 6.4, FLOOR);
  things.addPerson('pip', 4.4, FLOOR);
  player.frozen = true;
  game.locked = true;
  void game.wait(700).then(async () => {
    ui.letterbox(true);
    await player.walkTo(10.4 * TILE);
    player.face(1);
    await ui.talk('C8-04');
    state.set('C8-04');
    state.healFully();
    state.keep();
    ui.letterbox(false);
    await game.wait(300);
    game.travel({ room: 'mi_boiler', spawn: 'door', by: 'down' });
  });
};

// ----------------------------------------------------------- la caldera

/** La caldera del hospital. Se enciende y se apaga con la historia. */
export function addBoiler(game: GameScene): { set(lit: boolean): void } {
  const image = game.add.sprite(26 * TILE, FLOOR * TILE + 1, ATLAS, 'prop/handboiler/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
  const glow = game.fx.glow(25.4 * TILE, 16.6 * TILE, 1.8);
  return { set: (lit) => {
    glow.setVisible(lit);
    if (lit) image.play('prop/handboiler');
    else image.stop().setFrame('prop/handboiler/cold');
  } };
}

/** Eco, enchufado al tablero con el ojo apagado. */
export function pluggedEco(game: GameScene): Phaser.GameObjects.Image {
  const [x, y] = [28.7 * TILE, 13.4 * TILE];
  const cable = game.add.graphics().setDepth(DEPTH.prop + 6).lineStyle(2, 0x2a2438);
  new Phaser.Curves.QuadraticBezier(new Phaser.Math.Vector2(x + 6, y + 4), new Phaser.Math.Vector2(x + 16, y + 26), new Phaser.Math.Vector2(31 * TILE - 8, 14 * TILE)).draw(cable, 16);
  return game.add.image(x, y, ATLAS, 'eco/idle/0').setDepth(DEPTH.prop + 7).setTint(0x4a5270);
}

const basement: Story = (game) => {
  painted(game, 8, [1, 39], STONE);
  const boiler = addBoiler(game);
  boiler.set(!(state.has('volta.dead') && !state.has('C8-lend')));
  const { things } = game;
  if (state.ecoSleeps) pluggedEco(game);
  things.npcs.get('nela')?.play(state.has('C8-13') ? 'nela/idle' : 'nela/shovel');
  if (takingTurns(game, boiler) || lends(game, boiler) || state.has('C8-05')) return;
  void meets(game);
};

/** Pip encuentra a quien buscaba. */
async function meets(game: GameScene): Promise<void> {
  const { things, ui, player } = game;
  const nela = things.addPerson('nela', 21, FLOOR).play('nela/shovel');
  things.addPerson('miri', 9.4, FLOOR);
  things.addPerson('pip', 7.4, FLOOR);
  player.frozen = true;
  game.locked = true;
  await game.wait(900);
  ui.letterbox(true);
  await player.walkTo(13.4 * TILE);
  player.face(1);
  await ui.talk('C8-05');
  // Se le cae la pala: es la primera vez que deja de palear.
  audio.sfx('clank');
  nela.play('nela/idle').setFlipX(true);
  await game.wait(900);
  await ui.talk('C8-05-pip');
  await ui.closeCurtain('fade');
  nela.play('nela/shovel').setFlipX(false);
  things.npcs.get('pip')?.setPosition(24.4 * TILE, FLOOR * TILE).setFlipX(true);
  await game.wait(900);
  ui.openCurtain('fade');
  await game.wait(900);
  await ui.talk('C8-05-board');
  state.set('C8-05');
  state.healFully();
  state.save({ room: 'mi_square', spawn: 'beacon' });
  ui.letterbox(false);
  await game.wait(300);
  game.travel({ room: 'mi_boiler', spawn: 'door', by: 'fade' });
}

/** Cuatro minutos de batería y una caldera que tarda diez. Eco hace la cuenta antes que nadie. */
function lends(game: GameScene, boiler: { set(lit: boolean): void }): boolean {
  if (!state.has('volta.dead') || state.has('C8-lend')) return false;
  const { things, ui, player } = game;
  for (const id of ['nela', 'pip', 'miri']) things.npcs.get(id)?.destroy();
  boiler.set(false);
  stage(game, 22, 1);
  const nela = things.addPerson('nela', 25.4, FLOOR).play('nela/shovel');
  things.addPerson('miri', 19.4, FLOOR);
  things.addPerson('pip', 16.8, FLOOR);
  const veil = game.add.rectangle(0, 0, game.cameras.main.width, game.cameras.main.height, 0x14080c, 0.42).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.front + 1);
  const blink = game.tweens.add({ targets: veil, alpha: { from: 0.7, to: 1 }, duration: 420, yoyo: true, repeat: -1 });
  audio.music('dread');
  void game.wait(1200).then(async () => {
    await ui.talk('C8-07');
    // Eco baja hasta el tablero.
    const { eco } = game;
    delete game.eco;
    if (eco) {
      eco.play('eco/idle');
      await new Promise<void>((resolve) => {
        game.tweens.add({ targets: eco, x: 28.7 * TILE, y: 13.4 * TILE, duration: 1500, ease: 'Sine.inOut', onComplete: () => resolve() });
      });
      eco.setVisible(false);
    }
    audio.music('none');
    audio.sfx('pulseOn');
    pluggedEco(game);
    blink.stop();
    game.tweens.add({ targets: veil, alpha: 0, duration: 900 });
    nela.play('nela/idle');
    await game.wait(1900);
    player.pose('rook/idle');
    await ui.talk('C8-07-off');
    state.set('C8-lend');
    state.healFully();
    state.save({ room: 'mi_square', spawn: 'beacon' });
    ui.letterbox(false);
    await game.wait(300);
    game.travel({ room: 'mi_square', spawn: 'ward', by: 'fade' });
  });
  return true;
}

const yard: Story = (game) => {
  if (state.has(NIGHT_FLAG)) return snores(game);
  if (!state.can('phase')) talkOnce(game, 38, 'C8-fence');
};

export const tendidoStories: Record<string, Story> = { te_dock: dock, te_lines: lines, te_storm: storm, te_climb: lines, te_gate: hill, mi_square: square, mi_ward: ward, mi_boiler: basement, mi_yard: yard };
