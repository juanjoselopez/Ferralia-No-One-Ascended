/** Arma lo que las salas declaran como datos: secretos, compuertas de Chispa, boyas, vapor, aire caliente y balsas. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ROOK } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { GEARS_PER_LIFE, state } from '../core/state';
import type { PickupDef, SparkDoorDef } from '../core/types';
import { collectionEntry } from '../data/collection';
import type { GameScene } from '../scenes/game';
import { addGate, addNode } from './devices';

export function buildFixtures(game: GameScene): void {
  const { pickups = [], sparkDoors = [], buoys = [], vents = [], drafts = [], rafts = [] } = game.room.def;
  pickups.filter(({ id }) => !state.data.pickups.includes(id)).forEach((pickup) => addPickup(game, pickup));
  sparkDoors.forEach((door) => addSparkDoor(game, door));
  buoys.forEach(([x, y]) => addBuoy(game, x, y));
  vents.forEach(([x, floor, top]) => addVent(game, x, floor, top));
  drafts.forEach(([x, floor, top]) => addDraft(game, x, floor, top));
  rafts.forEach(([from, to, y]) => addRaft(game, from, to, y));
}

function addPickup(game: GameScene, def: PickupDef): void {
  const x = def.x * TILE;
  const y = def.y * TILE;
  const entry = collectionEntry(def.id);
  const image = game.add.image(x, y - 14, ATLAS, def.kind === 'gear' ? 'item/gear/0' : (entry?.frame ?? 'item/relic/0')).setDepth(DEPTH.item);
  const glow = game.fx.glow(x, y - 14, 0.5, true);
  game.tweens.add({ targets: image, y: y - 19, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  void game.until(() => Math.hypot(game.player.x - x, game.player.y - y) < 20).then(async () => {
    image.destroy();
    glow.destroy();
    audio.sfx('pickup');
    const { extraLife } = state.collect(def.id, def.kind);
    state.keep();
    game.eco?.celebrate();
    if (def.kind === 'relic' && entry) {
      game.player.frozen = true;
      await game.ui.showRelic(entry.text);
      game.player.frozen = false;
    } else if (entry) {
      game.ui.notice('ui.found', entry.name);
    } else if (extraLife) {
      state.healFully();
      game.player.frozen = true;
      await game.ui.abilityCard('ui.life', 'ui.life.text', 'ui.gears');
      game.player.frozen = false;
    } else {
      game.ui.toast('ui.gear', ` ${state.gears % GEARS_PER_LIFE}/${GEARS_PER_LIFE}`);
    }
    if (def.talk) await game.talk(def.talk);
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

/** Vapor a presión: sube a Rook mientras esté dentro y lo sostiene al llegar arriba. */
const STEAM_RISE = 150;
const STEAM_HALF_PX = 15;

function addVent(game: GameScene, column: number, floor: number, top: number): void {
  const x = column * TILE;
  const [low, high] = [floor * TILE, top * TILE];
  game.add.image(x, low + 1, ATLAS, 'prop/vent').setOrigin(0.5, 1).setDepth(DEPTH.front);
  for (let y = low - 32; y > high - 20; y -= 60) game.add.sprite(x, y, ATLAS, 'fx/steam/0').setDepth(DEPTH.fx).setAlpha(0.42).play('fx/steam');
  listen(game, 'update', () => {
    const { player } = game;
    if (player.frozen || player.dashing || Math.abs(player.x - x) > STEAM_HALF_PX || player.y > low + 4 || player.y < high - 12) return;
    // Cerca del borde superior la fuerza se apaga y Rook queda flotando.
    player.body.setVelocityY(player.y > high + 6 ? Math.min(player.body.velocity.y, -STEAM_RISE) : Math.min(player.body.velocity.y, 0) - 22);
    player.airDashUsed = false;
  });
}

const DRAFT_HALF_PX = 30;

/** Aire caliente del Yermo: no empuja a quien cae, pero hincha el Manto. */
function addDraft(game: GameScene, column: number, floor: number, top: number): void {
  const x = column * TILE;
  const [low, high] = [floor * TILE, top * TILE];
  for (let y = low - 32; y > high - 20; y -= 70) game.add.sprite(x, y, ATLAS, 'fx/steam/0').setDepth(DEPTH.fx).setAlpha(0.2).setScale(1.3, 1).setTint(0xffe8b0).play('fx/steam');
  listen(game, 'update', () => {
    const { player } = game;
    if (!player.gliding || player.frozen || player.dashing || Math.abs(player.x - x) > DRAFT_HALF_PX || player.y > low + 4) return;
    // Al llegar arriba, el aire se enfría y solo sostiene.
    player.body.setVelocityY(player.y > high + 8 ? -ROOK.draftRise : -18);
    player.airDashUsed = false;
  });
}

const RAFT_SPEED = 62;

function addRaft(game: GameScene, from: number, to: number, y: number): void {
  const raft = game.physics.add.image(from * TILE, y * TILE, ATLAS, 'prop/raft').setOrigin(0.5, 0).setDepth(DEPTH.front);
  raft.body.setAllowGravity(false).setImmovable(true).setSize(76, 10).setOffset(2, 3);
  raft.body.checkCollision.down = raft.body.checkCollision.left = raft.body.checkCollision.right = false;
  raft.setVelocityX(RAFT_SPEED);
  game.rafts.push(raft);
  game.physics.add.collider(game.player, raft, undefined, () => game.player.body.velocity.y >= 0 && !game.player.dropping);
  listen(game, 'update', () => {
    if (raft.x > to * TILE) raft.setVelocityX(-RAFT_SPEED);
    else if (raft.x < from * TILE) raft.setVelocityX(RAFT_SPEED);
  });
}
