/** Mecanismos del Archivo Hundido: mamparos que piden luz, tambores, placas, redes, altavoces, y lo que solo abre el Cañón. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { overlaps, type IrisDef, type LatchDef, type NetDef, type PadDef, type Rect } from '../core/types';
import type { GameScene } from '../scenes/game';
import { Cask } from '../systems/casks';
import type { Blow, Hittable } from '../systems/combat';
import { addIris } from '../systems/iris';
import { Siren } from '../systems/sirens';
import { addAntenna } from './nights';

export function buildSunken(game: GameScene): void {
  const { irises = [], casks = [], pads = [], grounds = [], nets = [], vaults = [], sirens = [], antennas = [] } = game.room.def;
  irises.forEach((def) => addGateway(game, def));
  vaults.filter(({ id }) => !state.has(id)).forEach((def) => addVault(game, def));
  nets.filter(({ id }) => !state.has(id)).forEach((def) => addLid(game, def, 'prop/seanet', 'spin', 'hint.spiral'));
  const hatches = grounds.filter(({ id }) => !state.has(id)).map((def) => ({ def, open: addLid(game, def, 'prop/casklid', 'cask', 'hint.cask') }));
  const plates = pads.map((def) => addPad(game, def));
  antennas.forEach((def) => addAntenna(game, def));
  // Los tambores van al final: así chocan también con lo que se acaba de poner.
  const cargo = casks.map(({ x, y }, i) => new Cask(game, x, y, i));
  const towers = sirens.map((def, i) => new Siren(game, def, i));
  if (!cargo.length && !towers.length) return;
  const waves = game.add.graphics().setDepth(DEPTH.front);
  const crash = (landing: Rect): boolean => {
    const hatch = hatches.find(({ def: { id, strip: [x, y, w] } }) => !state.has(id) && overlaps(landing, { x: x * TILE, y: y * TILE - 4, w: w * TILE, h: TILE }));
    hatch?.open();
    return hatch !== undefined;
  };
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    const dt = Math.min(40, game.game.loop.delta);
    waves.clear();
    cargo.forEach((cask) => cask.tick(dt, crash));
    plates.forEach((press) => press(cargo));
    towers.forEach((tower) => tower.tick(dt, waves));
  });
}

/** Se abre para siempre cuando todas sus farolas dan luz a la vez. */
function addGateway(game: GameScene, { id, column, floor, lamps }: IrisDef): void {
  const ready = () => lamps.every((lamp) => state.has(lamp));
  const gate = addIris(game, column, floor);
  if (state.has(id) || ready()) {
    state.set(id);
    return gate.set(true, true);
  }
  void game.until(ready).then(async () => {
    await game.wait(620);
    state.set(id);
    state.keep();
    gate.set(true);
    game.fx.shake(3, 320);
  });
}

/** Tapa hecha de piezas de una baldosa. Devuelve cómo se abre. */
function addLid(game: GameScene, { id, strip: [x, y, w] }: NetDef, frame: string, opener: Blow, hint: 'hint.spiral' | 'hint.cask'): () => void {
  const pieces = Array.from({ length: w }, (_, i) => {
    const piece = game.physics.add.staticImage((x + i + 0.5) * TILE, (y + 0.5) * TILE, ATLAS, frame).setDepth(DEPTH.tiles + 1);
    piece.setFlipX(i % 2 > 0).body.setSize(TILE, TILE);
    game.addBarrier(piece as unknown as Phaser.Physics.Arcade.Image);
    return piece;
  });
  const open = (): void => {
    if (state.has(id)) return;
    state.set(id);
    state.keep();
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    audio.sfx(opener === 'spin' ? 'crack' : 'boom');
    game.fx.shake(3, 220);
    pieces.forEach((piece, i) => {
      piece.body.enable = false;
      game.tweens.add({ targets: piece, y: piece.y + 40 + (i % 3) * 14, angle: (i % 2 ? 1 : -1) * (30 + i * 9), alpha: 0, duration: 520 + (i % 3) * 90, ease: 'Quad.in', onComplete: () => piece.destroy() });
    });
  };
  const target: Hittable = { rect: { x: x * TILE, y: y * TILE - 3, w: w * TILE, h: TILE + 6 }, onHit: (_charged, blow) => {
    if (blow === opener || blow === 'cannon') return open();
    audio.sfx('knock');
    if (opener !== 'spin' || state.can('spiral')) game.ui.hint(hint, 4500);
  } };
  game.combat.hittables.push(target);
  return open;
}

/** Placa de hierro: el peso de un tambor abre su mamparo para siempre. */
function addPad(game: GameScene, { id, x, y, gate: [column, floor] }: PadDef): (cargo: readonly Cask[]) => void {
  const [px, py] = [x * TILE, y * TILE];
  const plate = game.add.image(px, py + 1, ATLAS, `prop/pad/${state.has(id) ? 1 : 0}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + 3);
  const gate = addIris(game, column, floor);
  if (state.has(id)) gate.set(true, true);
  return (cargo) => {
    if (state.has(id) || !cargo.some((cask) => cask.resting && Math.abs(cask.x - px) < 30 && Math.abs(cask.feet - py) < 12)) return;
    state.set(id);
    state.keep();
    plate.setFrame('prop/pad/1');
    audio.sfx('stamp');
    game.time.delayedCall(260, () => gate.set(true));
  };
}

/** Mamparo sellado por los Hacedores. Está en el mundo desde el principio, y nada más le hace una marca. */
function addVault(game: GameScene, { id, column, floor }: LatchDef): void {
  const [x, y] = [(column + 0.5) * TILE, (floor - 2) * TILE];
  const wall = game.physics.add.staticImage(x, y, ATLAS, 'prop/vault').setDepth(DEPTH.prop + 5);
  wall.body.setSize(TILE, 4 * TILE);
  game.addBarrier(wall as unknown as Phaser.Physics.Arcade.Image);
  const target: Hittable = { rect: { x: x - 12, y: y - 32, w: 24, h: 64 }, onHit: (_charged, blow) => {
    if (blow !== 'cannon') {
      audio.sfx('clank');
      return game.ui.hint('hint.cannonwall', 4500);
    }
    game.combat.hittables.splice(game.combat.hittables.indexOf(target), 1);
    state.set(id);
    state.keep();
    wall.body.enable = false;
    for (let i = 0; i < 5; i++) game.fx.boom(x, y - 28 + i * 14, 1);
    game.tweens.add({ targets: wall, alpha: 0, scaleX: 0.2, duration: 420, onComplete: () => wall.destroy() });
  } };
  game.combat.hittables.push(target);
}
