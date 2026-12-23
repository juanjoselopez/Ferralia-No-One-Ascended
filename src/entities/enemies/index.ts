/** Fábrica de enemigos: un tipo nuevo se suma con una línea. */
import type { EnemyKind } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import type { Enemy } from '../enemy';
import { Diver, Rat, ShieldDrone, Tallyman } from './cogsend';
import { Blob, Collector, Crawler, Meter } from './undercity';

type Factory = (game: GameScene, x: number, y: number) => Enemy;

const FACTORIES: Record<EnemyKind, Factory> = {
  rat: (game, x, y) => new Rat(game, x, y),
  bat: (game, x, y) => new Diver(game, x, y, 'bat', 2),
  scout: (game, x, y) => new Diver(game, x, y, 'scout', 3),
  shield: (game, x, y) => new ShieldDrone(game, x, y),
  tallyman: (game, x, y) => new Tallyman(game, x, y),
  blob: (game, x, y) => new Blob(game, x, y),
  crawler: (game, x, y) => new Crawler(game, x, y),
  meter: (game, x, y) => new Meter(game, x, y),
  collector: (game, x, y) => new Collector(game, x, y),
};

export function spawnEnemy(game: GameScene, kind: EnemyKind, x: number, y: number): Enemy {
  const enemy = FACTORIES[kind](game, x, y);
  enemy.kind = kind;
  return enemy;
}
