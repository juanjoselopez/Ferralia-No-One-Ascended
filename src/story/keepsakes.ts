/** Lo que se repite en El Saldo: estantes que devuelven poderes, y tres máscaras con un nombre debajo. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state, type Seizable } from '../core/state';
import type { GameScene } from '../scenes/game';

/** Le devuelve a Rook lo que estaba en un estante, y se nota. */
export function giveBack(game: GameScene, things: readonly Seizable[]): void {
  const { player, fx, ui } = game;
  state.restore(things);
  audio.sfx('ability');
  fx.levelUp(player);
  ui.toast('ui.recovered');
  state.healFully();
  state.keep();
}

/** Un estante con lo que le quitaron. `once` corre una sola vez, después de vaciarlo. */
export function powerShelf(game: GameScene, column: number, floor: number, flag: string, things: readonly Seizable[], once?: () => Promise<void> | void): void {
  const [x, y] = [column * TILE, floor * TILE];
  const image = game.add.image(x, y + 1, ATLAS, `prop/powershelf/${state.has(flag) ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
  if (state.has(flag)) return;
  const glow = game.fx.glow(x, y - 30, 1.1);
  const spot = game.things.add({ x, y, range: 30, label: 'ui.use', run: async () => {
    game.things.remove(spot);
    const { player } = game;
    player.frozen = true;
    player.face(x - player.x);
    image.setFrame('prop/powershelf/1');
    glow.destroy();
    audio.sfx('grip');
    await game.wait(300);
    state.set(flag);
    giveBack(game, things);
    await game.wait(700);
    await once?.();
    player.frozen = false;
  } });
}

// ------------------------------------------------------------ tres máscaras

interface Keeper {
  /** Con la máscara puesta y sin ella. */
  masked: string;
  bare: string;
  /** Altura de los pies en su cuadro. */
  feet: number;
  /** Objeto que trae su nombre. */
  item: string;
  /** Con la máscara, sin ella, y lo que dice otro día. */
  talks: { name: string; bare: string; later: string; told: string };
}

export const KEEPERS = {
  agua: { masked: 'agua/beach', bare: 'agua/bare', feet: 66, item: 'token.pail', talks: { name: 'C10-tank-name', bare: 'C10-tank-bare', later: 'C10-water-later', told: 'C10-water-told' } },
  grano: { masked: 'grano/idle', bare: 'grano/bare', feet: 92, item: 'token.spoon', talks: { name: 'C10-grain-name', bare: 'C10-grain-bare', later: 'C10-grain-later', told: 'C10-grain-told' } },
  aire: { masked: 'aire/fallen', bare: 'aire/bare', feet: 58, item: 'token.kite', talks: { name: 'C10-air-name', bare: 'C10-air-bare', later: 'C10-air-later', told: 'C10-air-told' } },
} as const satisfies Record<string, Keeper>;

export type KeeperId = keyof typeof KEEPERS;

/** Coloca a quien cuidaba algo, como haya quedado. */
export function addKeeper(game: GameScene, id: KeeperId, column: number, floor: number): Phaser.GameObjects.Sprite {
  const { masked, bare, feet, talks } = KEEPERS[id];
  const pose = state.has(talks.name) ? bare : masked;
  const sprite = game.add.sprite(column * TILE, floor * TILE, ATLAS, `${pose}/0`).setDepth(DEPTH.npc);
  return sprite.setOrigin(0.5, feet / sprite.height).setFlipX(true).play(pose);
}

/** Dice el nombre. La máscara queda en el suelo. */
export async function tellName(game: GameScene, id: KeeperId, sprite: Phaser.GameObjects.Sprite): Promise<void> {
  const { bare, talks } = KEEPERS[id];
  // Nadie se va en medio de esto.
  const { player } = game;
  player.frozen = true;
  await game.wait(500);
  await game.talk(talks.name);
  player.frozen = true;
  await game.wait(700);
  sprite.play(bare);
  const mask = game.add.image(sprite.x - 26, sprite.y - 30, ATLAS, 'fx/mask/0').setDepth(DEPTH.npc + 1);
  game.tweens.add({ targets: mask, y: sprite.y - 3, angle: 24, duration: 420, ease: 'Bounce.out' });
  audio.sfx('clank');
  await game.wait(900);
  await game.talk(talks.bare);
  state.set(talks.name);
  state.keep();
  // La escena que lo llamó decide cuándo devolver el control.
  player.frozen = game.locked;
  const told = Object.values(KEEPERS).filter(({ talks: { name } }) => state.has(name)).length;
  if (told === Object.keys(KEEPERS).length && state.can('spark') && game.once('C10-names-end')) await game.talk('C10-names-end');
}

/** Después de la pelea sigue ahí. Si Rook encuentra su objeto más tarde, todavía se lo puede decir. */
export function visitKeeper(game: GameScene, id: KeeperId, column: number, floor: number): void {
  const sprite = addKeeper(game, id, column, floor);
  const { item, talks } = KEEPERS[id];
  game.things.add({ x: sprite.x, y: sprite.y, range: 34, label: 'ui.talk', run: async () => {
    if (state.has(talks.name)) return game.talk(talks.told);
    if (!state.done(item)) return game.talk(talks.later);
    await tellName(game, id, sprite);
  } });
}
