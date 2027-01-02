/**
 * Fotografía exacta de una partida: dónde está Rook, qué lleva, qué hace cada enemigo y cómo va cada mecanismo.
 * `capture` la toma y `restore` vuelve a armar esa situación.
 */
import * as Phaser from 'phaser';
import { carry, carrying } from '../core/carry';
import { settings, state } from '../core/state';
import type { EnemyKind } from '../core/types';
import type { GameScene, Arrival } from '../scenes/game';

type Loose = Record<string, unknown>;

interface Body {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
}

interface FoeShot extends Body {
  /** Tipo de enemigo; los jefes se nombran por su título. */
  kind: string;
  boss: boolean;
  hp: number;
  animation: string;
  /** Turno en que estaba: modo, tiempos y contadores propios. */
  inner: Loose;
}

export interface Snapshot {
  arrival: Arrival;
  save: typeof state.data;
  lang: string;
  player: Body & { animation: string; frozen: boolean; grounded: boolean };
  miri?: { x: number; y: number; mode: string };
  foes: FoeShot[];
  pools: Loose[];
  basins: Loose[];
  falls: Loose[];
  flood?: Loose;
  /** Rook llevaba un balde lleno. */
  bucket: boolean;
  rafts: [x: number, y: number][];
  mirrors: number[];
  /** Conversación abierta en ese momento, tal como se leía. */
  dialogue?: string;
  locked: boolean;
  fps: number;
}

/** Campos internos de un enemigo que definen qué está por hacer. */
const INNER = ['mode', 'time', 'clock', 'fired', 'turn', 'stunned', 'trail', 'home', 'rest', 'warn', 'swell', 'lost'] as const;
const POOL = ['clock', 'solid', 'surface'] as const;
const BASIN = ['surface', 'goal'] as const;
const FLOOD = ['clock', 'held'] as const;

const peek = (source: object, keys: readonly string[]): Loose =>
  Object.fromEntries(keys.map((key) => [key, (source as Loose)[key]] as const).filter(([, value]) => ['number', 'string', 'boolean'].includes(typeof value)));

const round = (value: number): number => Math.round(value * 100) / 100;

const bodyOf = (actor: Phaser.Physics.Arcade.Sprite & { facing: 1 | -1 }): Body => ({
  x: round(actor.x), y: round(actor.y), vx: round(actor.body?.velocity.x ?? 0), vy: round(actor.body?.velocity.y ?? 0), facing: actor.facing,
});

export const gameScene = (game: Phaser.Game): GameScene => game.scene.getScene('game') as GameScene;

/** Hay una sala en marcha, aunque esté en pausa. */
export function playing(game: Phaser.Game): boolean {
  return (game.scene.isActive('game') || game.scene.isPaused('game')) && Boolean(gameScene(game).player?.body);
}

export function capture(game: Phaser.Game): Snapshot {
  const scene = gameScene(game);
  const { player, miri, combat, molten, optics } = scene;
  const box = (game.scene.getScene('ui') as unknown as { dialogue?: { open: boolean; full: string } }).dialogue;
  const said = box?.open ? box.full : '';
  return {
    arrival: { ...(scene as unknown as { arrival: Arrival }).arrival },
    save: structuredClone(state.data),
    lang: settings.lang,
    player: { ...bodyOf(player), animation: player.anims.currentAnim?.key ?? '', frozen: player.frozen, grounded: player.grounded },
    ...(miri && { miri: { x: round(miri.x), y: round(miri.y), mode: miri.mode } }),
    foes: combat.enemies.filter((foe) => foe.active).map((foe) => ({
      ...bodyOf(foe), kind: foe.kind ?? String((foe as unknown as Loose)['title'] ?? foe.texture.key), boss: foe.scripted, hp: foe.hp,
      animation: foe.anims.currentAnim?.key ?? '', inner: peek(foe, INNER),
    })),
    pools: molten?.pools.map((pool) => peek(pool, POOL)) ?? [],
    basins: scene.water?.basins.map((basin) => peek(basin, BASIN)) ?? [],
    falls: scene.water?.falls.map((fall) => peek(fall, ['left'])) ?? [],
    ...(scene.flood && { flood: peek(scene.flood, FLOOD) }),
    bucket: carrying(game),
    rafts: scene.rafts.map((raft) => [round(raft.x), round(raft.y)]),
    mirrors: optics?.tilts ?? [],
    ...(said && { dialogue: said }),
    locked: scene.locked,
    fps: Math.round(game.loop.actualFps),
  };
}

/** Rearma la situación. La partida guardada no se toca mientras dure. */
export async function restore(game: Phaser.Game, shot: Snapshot): Promise<void> {
  state.sandbox = true;
  state.data = structuredClone(shot.save);
  for (const key of ['title', 'credits', 'game', 'ui']) game.scene.stop(key);
  const scene = gameScene(game);
  const ready = new Promise<void>((resolve) => void scene.events.once(Phaser.Scenes.Events.CREATE, () => resolve()));
  game.scene.start('ui');
  game.scene.start('game', { room: shot.arrival.room, spawn: shot.arrival.spawn });
  await ready;
  placeWorld(scene, shot);
  placeFoes(scene, shot);
  placePlayer(scene, shot);
}

function placePlayer({ player, miri }: GameScene, shot: Snapshot): void {
  player.body.reset(shot.player.x, shot.player.y);
  player.body.setVelocity(shot.player.vx, shot.player.vy);
  player.face(shot.player.facing);
  if (miri && shot.miri) miri.body.reset(shot.miri.x, shot.miri.y);
}

function placeWorld(scene: GameScene, shot: Snapshot): void {
  scene.molten?.pools.forEach((pool, i) => pool.resume(shot.pools[i] ?? {}));
  scene.optics?.aim(shot.mirrors);
  scene.water?.basins.forEach((basin, i) => basin.resume(shot.basins?.[i] ?? {}));
  scene.water?.falls.forEach((fall, i) => fall.resume(shot.falls?.[i] ?? {}));
  if (shot.flood) scene.flood?.resume(shot.flood);
  carry(scene, shot.bucket);
  scene.rafts.forEach((raft, i) => {
    const at = shot.rafts[i];
    if (at) raft.body?.reset(...at);
  });
}

function placeFoes(scene: GameScene, shot: Snapshot): void {
  const { combat } = scene;
  const pending = shot.foes.filter((foe) => !foe.boss);
  for (const enemy of [...combat.enemies]) {
    if (enemy.scripted) {
      placeBoss(scene, enemy, shot);
      continue;
    }
    const at = pending.findIndex((foe) => foe.kind === enemy.kind);
    const [foe] = at < 0 ? [] : pending.splice(at, 1);
    if (foe) settle(enemy, foe);
    else {
      combat.retire(enemy);
      enemy.destroy();
    }
  }
  // Quienes entraron después de armar la sala: refuerzos y emboscadas.
  for (const foe of pending) if (/^[a-z]+$/.test(foe.kind)) settle(scene.spawn(foe.kind as EnemyKind, 0, 0), foe);
}

function settle(enemy: GameScene['combat']['enemies'][number], foe: FoeShot): void {
  enemy.body.reset(foe.x, foe.y);
  enemy.body.setVelocity(foe.vx, foe.vy);
  enemy.face(foe.facing);
  enemy.hp = foe.hp;
  Object.assign(enemy, foe.inner);
}

/** Un jefe recién se acomoda cuando empieza a pelear: antes está presentándose. */
function placeBoss(scene: GameScene, enemy: GameScene['combat']['enemies'][number], shot: Snapshot): void {
  const foe = shot.foes.find((item) => item.boss);
  if (!foe) return;
  void scene.until(() => !scene.player.frozen && scene.locked).then(() => {
    enemy.hp = foe.hp;
    placePlayer(scene, shot);
  });
}
