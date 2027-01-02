/** Arma lo que las salas declaran como datos: secretos, compuertas de Chispa, boyas, vapor, aire caliente y balsas. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ROOK } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { GEARS_PER_LIFE, state } from '../core/state';
import type { LightDef, PickupDef, SparkDoorDef, TileStrip } from '../core/types';
import { collectionEntry } from '../data/collection';
import type { GameScene } from '../scenes/game';
import { CORE_XP } from '../data/skills';
import { gainXp, questTally } from '../systems/progress';
import { addGate, addNode, addPane } from './devices';

/** Experiencia de un núcleo Hacedor, para cada arma. */

export function buildFixtures(game: GameScene): void {
  const { pickups = [], sparkDoors = [], buoys = [], vents = [], drafts = [], rafts = [], panes = [], brittle = [], light } = game.room.def;
  pickups.filter(({ id, needs }) => !state.data.pickups.includes(id) && (!needs || state.has(needs))).forEach((pickup) => addPickup(game, pickup));
  sparkDoors.forEach((door) => addSparkDoor(game, door));
  buoys.forEach(([x, y]) => addBuoy(game, x, y));
  vents.forEach(([x, floor, top]) => addVent(game, x, floor, top));
  drafts.forEach(([x, floor, top]) => addDraft(game, x, floor, top));
  panes.forEach(({ id, column, floor }) => addPane(game, id, column, floor));
  // En La Linde lo que se hunde bajo los pies son nenúfares.
  const thin = game.room.def.theme === 'marsh' ? 'prop/lilypad' : 'prop/brittle';
  brittle.forEach((strip) => platformStrip(game, thin, strip).forEach((piece) => addBrittle(game, piece)));
  if (light?.asked) addConsole(game, light.asked, light.cells);
  rafts.forEach(([from, to, y]) => addRaft(game, from, to, y));
}

export type Plank = Phaser.Types.Physics.Arcade.ImageWithStaticBody;

/** Tramos de tres baldosas que solo sostienen desde arriba. */
export function platformStrip(game: GameScene, frame: string, [x, y, w]: TileStrip): Plank[] {
  return Array.from({ length: Math.round(w / 3) }, (_, i) => {
    const plank = game.physics.add.staticImage((x + i * 3) * TILE, y * TILE - 1, ATLAS, frame).setOrigin(0).setDepth(DEPTH.tiles + 1).refreshBody();
    plank.body.checkCollision.down = plank.body.checkCollision.left = plank.body.checkCollision.right = false;
    game.physics.add.collider(game.player, plank, undefined, () => !game.player.dropping);
    return plank;
  });
}

const BRITTLE = { crackMs: 520, backMs: 2600 } as const;

/** Aguanta un paso: cruje, cae y vuelve. */
function addBrittle(game: GameScene, plank: Plank): void {
  let time = 0;
  let broken = false;
  const { x, y } = plank;
  listen(game, 'update', () => {
    const { player } = game;
    const on = player.grounded && Math.abs(player.y - y - 1) < 4 && player.x > x - 6 && player.x < x + 54;
    if (!time && !on) return;
    time += game.game.loop.delta;
    if (!broken) {
      plank.setPosition(x + (Math.floor(time / 50) % 2 ? 1 : -1), y);
      if (time < BRITTLE.crackMs) return;
      broken = true;
      plank.body.enable = false;
      plank.setVisible(false);
      audio.sfx('hit');
      game.fx.puff(x + 24, y + 6, 1);
    } else if (time > BRITTLE.backMs) {
      broken = false;
      time = 0;
      plank.setPosition(x, y).setVisible(true);
      plank.body.enable = true;
    }
  });
}

/** Consola desde la que se le pide a Miri que gire un espejo lejano. */
function addConsole(game: GameScene, asked: NonNullable<LightDef['asked']>, cells: LightDef['cells']): void {
  const [x, y] = [asked.x * TILE, asked.y * TILE];
  game.add.image(x, y + 1, ATLAS, 'prop/console').setOrigin(0.5, 1).setDepth(DEPTH.prop + 5);
  let busy = false;
  // Cuando la compuerta ya no depende del espejo, la consola no tiene nada que hacer.
  const ready = () => !busy && cells.some(({ id }) => !state.has(id));
  game.things.add({ x, y, range: 26, label: game.miri ? 'ui.askMiri' : 'ui.use', ready, run: () => {
    busy = true;
    const { miri } = game;
    if (miri) void miri.runTo(x).then(() => (miri.mode = busy ? 'lever' : 'follow'));
    void game.optics?.ask(asked.ms).then(() => {
      busy = false;
      if (miri) miri.mode = 'follow';
    });
  } });
}

/** Series que se cierran solas con la última pieza, sin volver a hablar con nadie. */
const SERIES = [{ prefix: 'bottle.', fact: 'count.bottle.6', talk: 'C9-bottles-end' }, { prefix: 'late.', fact: 'count.late.6', talk: 'C10-late-all' }] as const;

/** Lo que se dice con la primera pieza de una serie. */
const FIRST = [{ prefix: 'tag11.', talk: 'C11-tags-1' }] as const;

export function addPickup(game: GameScene, def: PickupDef): void {
  const x = def.x * TILE;
  const y = def.y * TILE;
  const entry = collectionEntry(def.id);
  const image = game.add.image(x, y - 14, ATLAS, def.kind === 'gear' ? 'item/gear/0' : def.kind === 'core' ? 'item/core/0' : (entry?.frame ?? 'item/relic/0')).setDepth(DEPTH.item);
  const glow = game.fx.glow(x, y - 14, 0.5, true);
  game.tweens.add({ targets: image, y: y - 19, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  void game.until(() => Math.hypot(game.player.x - x, game.player.y - y) < 20).then(async () => {
    image.destroy();
    glow.destroy();
    audio.sfx('pickup');
    const { extraLife } = state.collect(def.id, def.kind);
    state.keep();
    game.eco?.celebrate();
    if (def.kind === 'core') {
      game.ui.notice('ui.found', 'item.core');
      game.ui.toast('skills.xp', ` +${CORE_XP}`);
      for (const weapon of state.weapons) gainXp(game, weapon, CORE_XP);
    } else if (def.kind === 'relic' && entry) {
      game.player.frozen = true;
      await game.ui.showRelic(entry.text);
      game.player.frozen = false;
    } else if (entry) {
      game.ui.notice('ui.found', entry.name, questTally(def.id));
    } else if (extraLife) {
      state.healFully();
      game.player.frozen = true;
      await game.ui.abilityCard('ui.life', 'ui.life.text', 'ui.gears');
      game.player.frozen = false;
    } else {
      game.ui.toast('ui.gear', ` ${state.gears % GEARS_PER_LIFE}/${GEARS_PER_LIFE}`);
    }
    if (def.talk) await game.talk(def.talk);
    const first = FIRST.find(({ prefix }) => def.id.startsWith(prefix));
    if (first && game.once(first.talk)) await game.talk(first.talk);
    const last = SERIES.find(({ prefix, fact }) => def.id.startsWith(prefix) && state.done(fact));
    if (last && game.once(last.talk)) await game.talk(last.talk);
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
    player.airDashUsed = player.airJumpUsed = false;
  });
}

const DRAFT_HALF_PX = 30;
/** Cuánto más arriba de su tope alcanza a sostener. Sin este límite, el planeo seguiría subiendo por encima de otras repisas. */
const DRAFT_CAP_PX = 40;

/** Aire caliente del Yermo: no empuja a quien cae, pero hincha el Manto. */
function addDraft(game: GameScene, column: number, floor: number, top: number): void {
  const x = column * TILE;
  const [low, high] = [floor * TILE, top * TILE];
  for (let y = low - 32; y > high - 20; y -= 70) game.add.sprite(x, y, ATLAS, 'fx/steam/0').setDepth(DEPTH.fx).setAlpha(0.2).setScale(1.3, 1).setTint(0xffe8b0).play('fx/steam');
  listen(game, 'update', () => {
    const { player } = game;
    if (!player.gliding || player.frozen || player.dashing || Math.abs(player.x - x) > DRAFT_HALF_PX || player.y > low + 4 || player.y < high - DRAFT_CAP_PX) return;
    // Al llegar arriba, el aire se enfría y solo sostiene.
    player.body.setVelocityY(player.y > high + 8 ? -ROOK.draftRise : -18);
    player.airDashUsed = player.airJumpUsed = false;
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
