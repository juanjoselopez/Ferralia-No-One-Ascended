/** Arma lo que las salas declaran como datos: secretos, compuertas de Chispa y boyas. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { GEARS_PER_LIFE, state } from '../core/state';
import type { PickupDef, SparkDoorDef } from '../core/types';
import type { GameScene } from '../scenes/game';
import { addGate, addNode } from './devices';

export function buildFixtures(game: GameScene): void {
  const { pickups = [], sparkDoors = [], buoys = [] } = game.room.def;
  pickups.filter(({ id }) => !state.data.pickups.includes(id)).forEach((pickup) => addPickup(game, pickup));
  sparkDoors.forEach((door) => addSparkDoor(game, door));
  buoys.forEach(([x, y]) => addBuoy(game, x, y));
}

function addPickup(game: GameScene, def: PickupDef): void {
  const x = def.x * TILE;
  const y = def.y * TILE;
  const image = game.add.image(x, y - 14, ATLAS, def.kind === 'gear' ? 'item/gear/0' : 'item/relic/0').setDepth(DEPTH.item);
  const glow = game.fx.glow(x, y - 14, 0.5, true);
  game.tweens.add({ targets: image, y: y - 19, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  void game.until(() => Math.hypot(game.player.x - x, game.player.y - y) < 20).then(async () => {
    image.destroy();
    glow.destroy();
    audio.sfx('pickup');
    const { extraLife } = state.collect(def.id, def.kind);
    state.keep();
    game.eco?.celebrate();
    if (def.kind === 'relic' && def.text) {
      game.player.frozen = true;
      await game.ui.showRelic(def.text);
      game.player.frozen = false;
    } else if (extraLife) {
      state.healFully();
      game.player.frozen = true;
      await game.ui.abilityCard('ui.life', 'ui.life.text', 'ui.gears');
      game.player.frozen = false;
    } else {
      game.ui.toast('ui.gear', ` ${state.gears % GEARS_PER_LIFE}/${GEARS_PER_LIFE}`);
    }
  });
}

function addSparkDoor(game: GameScene, { id, column, floor, node }: SparkDoorDef): void {
  const gate = addGate(game, column, floor);
  const opened = state.has(id);
  const wire = addNode(game, node[0], node[1], Infinity, () => {
    state.set(id);
    gate.open();
  });
  if (opened) wire.light();
}

function addBuoy(game: GameScene, x: number, y: number): void {
  const image = game.add.image(x * TILE, y * TILE, ATLAS, 'prop/buoy').setOrigin(0.5, 1).setDepth(DEPTH.front);
  game.tweens.add({ targets: image, angle: { from: -4, to: 4 }, duration: 1300 + (x % 3) * 200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  game.combat.buoys.push(image);
}
