/** Fábrica de enemigos: un tipo nuevo se suma con una línea. */
import type { EnemyKind } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import type { Enemy } from '../enemy';
import { Diver, Rat, ShieldDrone, Tallyman } from './cogsend';
import { Eel, EmptySuit, Jelly, ValveTurtle } from './dam';
import { Anvil, Bellows, Slag, Welder } from './forge';
import { Roller, Scorpion, Vulture } from './glass';
import { Feller, LogWorm, LooseSaw } from './mill';
import { Helio, Mirrorer, Moth } from './mirrors';
import { KeySoldier, Lamprey, NetDrone } from './tide';
import { BrokenEcho, Sapper, Sentry } from './trench';
import { Blob, Collector, Crawler, Meter } from './undercity';
import { Bramble, Pruner, Soot, Spore } from './woods';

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
  scorpion: (game, x, y) => new Scorpion(game, x, y),
  roller: (game, x, y) => new Roller(game, x, y),
  vulture: (game, x, y) => new Vulture(game, x, y),
  mirrorer: (game, x, y) => new Mirrorer(game, x, y),
  moth: (game, x, y) => new Moth(game, x, y),
  helio: (game, x, y) => new Helio(game, x, y),
  sapper: (game, x, y) => new Sapper(game, x, y),
  sentry: (game, x, y) => new Sentry(game, x, y),
  broken: (game, x, y) => new BrokenEcho(game, x, y),
  slag: (game, x, y) => new Slag(game, x, y),
  bellows: (game, x, y) => new Bellows(game, x, y),
  anvil: (game, x, y) => new Anvil(game, x, y),
  welder: (game, x, y) => new Welder(game, x, y),
  lamprey: (game, x, y) => new Lamprey(game, x, y),
  net: (game, x, y) => new NetDrone(game, x, y),
  soldier: (game, x, y) => new KeySoldier(game, x, y),
  eel: (game, x, y) => new Eel(game, x, y),
  jelly: (game, x, y) => new Jelly(game, x, y),
  turtle: (game, x, y) => new ValveTurtle(game, x, y),
  suit: (game, x, y) => new EmptySuit(game, x, y),
  saw: (game, x, y) => new LooseSaw(game, x, y),
  feller: (game, x, y) => new Feller(game, x, y),
  logworm: (game, x, y) => new LogWorm(game, x, y),
  spore: (game, x, y) => new Spore(game, x, y),
  bramble: (game, x, y) => new Bramble(game, x, y),
  soot: (game, x, y) => new Soot(game, x, y),
  pruner: (game, x, y) => new Pruner(game, x, y),
};

export function spawnEnemy(game: GameScene, kind: EnemyKind, x: number, y: number): Enemy {
  const enemy = FACTORIES[kind](game, x, y);
  enemy.kind = kind;
  return enemy;
}
