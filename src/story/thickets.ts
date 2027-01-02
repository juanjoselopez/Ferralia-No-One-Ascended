/** Enredaderas secas que cierran el paso: arden con cualquier fuego y se quedan en cenizas. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { LatchDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import type { Blow, Hittable } from '../systems/combat';

const OPENERS: ReadonlySet<Blow | undefined> = new Set<Blow>(['fire', 'mine', 'cut']);
const HEIGHT = 4 * TILE;
const BURN_MS = 720;

export function buildThickets(game: GameScene): void {
  game.room.def.thickets?.forEach((thicket) => addThicket(game, thicket));
}

function addThicket(game: GameScene, { id, column, floor }: LatchDef): void {
  if (state.has(id)) return;
  const [x, y] = [(column + 0.5) * TILE, floor * TILE];
  const wall = game.physics.add.staticImage(x, y - HEIGHT / 2, ATLAS, 'prop/thicket').setDepth(DEPTH.tiles + 1);
  wall.setSize(TILE, HEIGHT).refreshBody().body.setSize(TILE, HEIGHT);
  game.addBarrier(wall as unknown as Phaser.Physics.Arcade.Image);
  const target: Hittable = { rect: { x: x - TILE, y: y - HEIGHT, w: TILE * 2, h: HEIGHT }, onHit: (_charged, blow) => {
    if (OPENERS.has(blow)) return burn();
    audio.sfx('knock');
    game.ui.hint('hint.thicket', 4000);
  } };
  game.combat.hittables.push(target);
  // Con el chip de Brasa, la Chispa también alcanza.
  game.eco?.conductors.push({ x, y: y - HEIGHT / 2, chip: 'ember', ready: () => state.can('ember') && !state.has(id), energize: burn });

  function burn(): void {
    if (state.has(id)) return;
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    state.set(id);
    state.keep();
    audio.sfx('flare');
    const light = { x, y: y - HEIGHT / 2, r: 110, on: true };
    game.gloom?.lights.push(light);
    const flames = [0, 18, 36].map((up, i) => game.add.sprite(x + (i % 2 ? 4 : -4), y - up, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setScale(1.5).play({ key: 'fx/flame', startFrame: i }));
    game.tweens.add({ targets: wall, alpha: 0, duration: BURN_MS, onComplete: () => {
      wall.destroy();
      flames.forEach((flame) => flame.destroy());
      light.on = false;
      for (const up of [8, 30, 52]) game.fx.puff(x, y - up, 1.2);
    } });
  }
}
