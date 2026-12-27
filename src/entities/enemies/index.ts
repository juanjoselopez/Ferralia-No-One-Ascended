/** Fábrica de enemigos: un tipo nuevo se suma con una línea. */
import { ELEMENT_OF } from '../../config/ailments';
import { Absent, Dropper, Queued } from './absent';
import { Burner, Torch, Walker } from './fiery';
import { Dangler, EchoBat, Listener } from './geode';
import { Golem, Mole, Prospector } from './quarry';
import { Lamper, Tar } from './refinery';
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
import { Aseptic, Reagent, Vine } from './lab';
import { Sprayer, Twin, Vial } from './verdin';
import { Jumper, Polar, Shifter } from './current';
import { Rodman, Spool, Toll } from './volt';
import { Bramble, Pruner, Soot, Spore } from './woods';
import { Abacus, Folder, Marker, Stamper, Taker, Weevil } from './ledger';
import { Captain, Marine } from './navy';
import { Angler, DeepSuit, Porter, Signal, Warder, Wire } from './sunken';
import { Cooker, Duster, Footman, Gilded, Sitter, Swan } from './household';
import { Barnacle, Claw, Plated, Riveter } from './yard';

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
  tar: (game, x, y) => new Tar(game, x, y),
  burner: (game, x, y) => new Burner(game, x, y),
  lamper: (game, x, y) => new Lamper(game, x, y),
  walker: (game, x, y) => new Walker(game, x, y),
  mole: (game, x, y) => new Mole(game, x, y),
  golem: (game, x, y) => new Golem(game, x, y),
  prospector: (game, x, y) => new Prospector(game, x, y),
  echobat: (game, x, y) => new EchoBat(game, x, y),
  dangler: (game, x, y) => new Dangler(game, x, y),
  listener: (game, x, y) => new Listener(game, x, y),
  vial: (game, x, y) => new Vial(game, x, y),
  twin: (game, x, y) => new Twin(game, x, y),
  sprayer: (game, x, y) => new Sprayer(game, x, y),
  vine: (game, x, y) => new Vine(game, x, y),
  aseptic: (game, x, y) => new Aseptic(game, x, y),
  reagent: (game, x, y) => new Reagent(game, x, y),
  rodman: (game, x, y) => new Rodman(game, x, y),
  polar: (game, x, y) => new Polar(game, x, y),
  jumper: (game, x, y) => new Jumper(game, x, y),
  shifter: (game, x, y) => new Shifter(game, x, y),
  toll: (game, x, y) => new Toll(game, x, y),
  spool: (game, x, y) => new Spool(game, x, y),
  torch: (game, x, y) => new Torch(game, x, y),
  absent: (game, x, y) => new Absent(game, x, y),
  dropper: (game, x, y) => new Dropper(game, x, y),
  queue: (game, x, y) => new Queued(game, x, y),
  barnacle: (game, x, y) => new Barnacle(game, x, y),
  riveter: (game, x, y) => new Riveter(game, x, y),
  captain: (game, x, y) => new Captain(game, x, y),
  marine: (game, x, y) => new Marine(game, x, y),
  plated: (game, x, y) => new Plated(game, x, y),
  claw: (game, x, y) => new Claw(game, x, y),
  marker: (game, x, y) => new Marker(game, x, y),
  taker: (game, x, y) => new Taker(game, x, y),
  abacus: (game, x, y) => new Abacus(game, x, y),
  stamper: (game, x, y) => new Stamper(game, x, y),
  weevil: (game, x, y) => new Weevil(game, x, y),
  folder: (game, x, y) => new Folder(game, x, y),
  wire: (game, x, y) => new Wire(game, x, y),
  diver: (game, x, y) => new DeepSuit(game, x, y),
  angler: (game, x, y) => new Angler(game, x, y),
  warder: (game, x, y) => new Warder(game, x, y),
  signal: (game, x, y) => new Signal(game, x, y),
  porter: (game, x, y) => new Porter(game, x, y),
  footman: (game, x, y) => new Footman(game, x, y),
  duster: (game, x, y) => new Duster(game, x, y),
  swan: (game, x, y) => new Swan(game, x, y),
  sitter: (game, x, y) => new Sitter(game, x, y),
  cooker: (game, x, y) => new Cooker(game, x, y),
  gilded: (game, x, y) => new Gilded(game, x, y),
};

export function spawnEnemy(game: GameScene, kind: EnemyKind, x: number, y: number): Enemy {
  const enemy = FACTORIES[kind](game, x, y);
  enemy.kind = kind;
  enemy.element = ELEMENT_OF[kind];
  return enemy;
}
