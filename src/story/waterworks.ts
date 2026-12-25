/** Lo que abren los poderes de la represa: techos agrietados, muros que piden una mina, fugas escondidas y viento. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { LatchDef, TileStrip } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Blow, Hittable } from '../systems/combat';

export const LEAKS = 4;

export function buildWaterworks(game: GameScene): void {
  const { lids = [], cracks = [], leaks = [], gale } = game.room.def;
  lids.forEach(({ id, strip }) => addLid(game, id, strip));
  cracks.forEach((crack) => addCrack(game, crack));
  leaks.forEach(({ id, x, y }) => addLeak(game, id, x * TILE, y * TILE));
  if (gale) addGale(game, gale);
}

/** Pieza maciza que solo se rompe con cierto golpe, una vez y para siempre. */
export function addBreakable(game: GameScene, id: string, blow: Blow, frame: string, spots: readonly (readonly [x: number, y: number])[], [w, h]: readonly [number, number]): void {
  if (state.has(id)) return;
  const pieces = spots.map(([x, y]) => {
    const piece = game.physics.add.staticImage(x, y, ATLAS, frame).setOrigin(0).setDepth(DEPTH.tiles + 1).refreshBody();
    game.addBarrier(piece as unknown as Phaser.Physics.Arcade.Image);
    return piece;
  });
  const [x, y] = spots[0] ?? [0, 0];
  const target: Hittable = { rect: { x: x - 2, y: y - 2, w: w + 4, h: h + 4 }, onHit: (_charged, kind) => {
    if (kind !== blow) return audio.sfx('clank');
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    state.set(id);
    state.keep();
    audio.sfx('boom');
    game.fx.shake(5, 220);
    pieces.forEach((piece) => {
      game.fx.puff(piece.x + piece.width / 2, piece.y + piece.height / 2, 1.6);
      piece.destroy();
    });
  } };
  game.combat.hittables.push(target);
}

function addLid(game: GameScene, id: string, [x, y, w]: TileStrip): void {
  const spots = Array.from({ length: Math.round(w / 3) }, (_, i) => [(x + i * 3) * TILE, y * TILE] as const);
  addBreakable(game, id, 'rise', 'prop/lid', spots, [w * TILE, TILE]);
}

function addCrack(game: GameScene, { id, column, floor }: LatchDef): void {
  addBreakable(game, id, 'mine', 'prop/crack', [[column * TILE, (floor - 4) * TILE]], [TILE, 4 * TILE]);
}

export const leaksOpen = (): number => state.data.flags.filter((flag) => /^leak\.\d$/.test(flag)).length;

/** Llave de paso escondida. La primera se comenta; las demás solo se cuentan. */
function addLeak(game: GameScene, id: string, x: number, y: number): void {
  const image = game.add.image(x, y + 1, ATLAS, state.has(id) ? 'prop/leak/1' : 'prop/leak/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
  if (state.has(id)) return;
  const spot = game.things.add({ x, y, range: 20, label: 'ui.open', run: async () => {
    game.things.remove(spot);
    if (game.once('C3-leak')) await game.talk('C3-leak');
    state.set(id);
    state.keep();
    image.setFrame('prop/leak/1');
    audio.sfx('splash');
    game.fx.puff(x, y - 10, 1);
    game.eco?.celebrate();
    if (leaksOpen() >= LEAKS) state.set('leaks.open');
    game.ui.toast('ui.leak', ` ${leaksOpen()}/${LEAKS}`);
  } });
}

const GUST_MS = 5200;
/** Reparo junto a cada puerta, en px. */
const SHELTER = 7 * TILE;

/** Ráfagas largas en lo alto de la represa: empujan más en el aire que en el suelo. */
function addGale(game: GameScene, force: number): void {
  let clock = 0;
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    clock += game.game.loop.delta;
    const k = Math.max(0, Math.sin((clock / GUST_MS) * Math.PI * 2));
    // Junto a las puertas hay reparo: quieto en la entrada, el viento lo sacaría de la sala.
    const { x, grounded } = game.player;
    const sheltered = grounded && Math.min(x, game.room.widthPx - x) < SHELTER;
    if (k > 0.15 && !sheltered) game.player.wind += force * k * (grounded ? 0.45 : 1);
    if (Math.random() < k * 0.35) {
      const { worldView } = game.cameras.main;
      const streak = game.add.rectangle(force > 0 ? worldView.x : worldView.right, worldView.y + Math.random() * worldView.height, 40, 1, 0xffffff, 0.5).setDepth(DEPTH.front);
      game.tweens.add({ targets: streak, x: streak.x + Math.sign(force) * (worldView.width + 60), duration: 700, onComplete: () => streak.destroy() });
    }
  });
}
