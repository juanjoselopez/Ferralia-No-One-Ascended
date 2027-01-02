/**
 * Escena de juego: arma una sala y coordina a sus habitantes.
 * No contiene historia; los sucesos de cada sala viven en src/story.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { playlog } from '../core/playlog';
import { neededFor, stock, toneOf } from '../core/scenery';
import { state } from '../core/state';
import { cleanWater, lingers, miriVisits, tuneOf } from '../core/world';
import { type Ability, overlaps, type EnemyKind, type ExitDef, type Rect } from '../core/types';
import { TAUGHT } from '../data/passes';
import { getRoom } from '../data/rooms';
import { t, type TextKey } from '../i18n';
import type { Actor } from '../entities/actor';
import type { Anchor } from '../entities/hook';
import { Boss } from '../entities/boss';
import { Eco } from '../entities/eco';
import type { Enemy } from '../entities/enemy';
import { spawnEnemy } from '../entities/enemies';
import { Miri } from '../entities/miri';
import { Player } from '../entities/player';
import { addVisor } from '../entities/visor';
import { STORIES } from '../story';
import { buildFixtures } from '../story/fixtures';
import { buildGifts } from '../story/gifts';
import { buildReturns } from '../story/returns';
import { buildGrid } from '../story/grid';
import { buildMachinery } from '../story/machinery';
import { buildAirworks } from '../story/airworks';
import { buildRefinery, type WallLamp } from '../story/refinery';
import { buildPlates } from '../story/plates';
import { buildTimber } from '../story/timber';
import { buildCrystals, type Chime } from '../story/crystals';
import { buildQuarry, type LooseRock } from '../story/quarry';
import { buildThickets } from '../story/thickets';
import { buildLaboratory } from '../story/laboratory';
import { buildLedger } from '../story/ledger';
import { buildShipyard } from '../story/shipyard';
import { buildSunken } from '../story/sunken';
import { buildAurelia } from '../story/aurelia';
import { buildWaterworks } from '../story/waterworks';
import { Afk } from '../systems/afk';
import { Ailments } from '../systems/ailments';
import { Air } from '../systems/air';
import { Combat } from '../systems/combat';
import { Embargo } from '../systems/embargo';
import type { Catch } from '../systems/parcels';
import { Compass } from '../systems/compass';
import { SawDisc } from '../systems/disc';
import { Effects } from '../systems/effects';
import type { Ally } from '../rush/ally';
import { loseDuel } from '../rush/duel';
import { rush } from '../rush/run';
import { Embers } from '../systems/embers';
import { input } from '../systems/input';
import { Footing } from '../systems/footing';
import { Gas } from '../systems/gas';
import { adjust } from '../systems/gaze';
import { Gloom, shadeOf } from '../systems/gloom';
import { ExitGates } from '../systems/exitGates';
import { Hatches } from '../systems/hatches';
import { Interactions } from '../systems/interactions';
import { Lamp } from '../systems/lamp';
import { Mines } from '../systems/mines';
import { Molten } from '../systems/molten';
import { QuestTracker } from '../systems/progress';
import { Noise } from '../systems/noise';
import { Optics } from '../systems/optics';
import { PhaseDash } from '../systems/phase';
import { Polarity } from '../systems/polarity';
import { Pulse } from '../systems/pulse';
import { RecallField } from '../systems/recall';
import { addFlood, drawMud, type Flood } from '../systems/river';
import { missingFor, renew, safeSpot, type Spot } from '../systems/rescue';
import { Room } from '../systems/room';
import { Signs } from '../systems/signs';
import { isOpen, leadsTo } from '../systems/route';
import { Seismic } from '../systems/seismic';
import { Spills } from '../systems/spills';
import { Storm } from '../systems/storm';
import { Sun } from '../systems/sun';
import { Tarfire } from '../systems/tarfire';
import { Volts } from '../systems/volts';
import { Water } from '../systems/water';
import { Deep } from '../systems/deep';
import { Shares } from '../systems/shares';
import { Threshold } from '../systems/threshold';
import type { UiScene } from './ui';

/** Cómo se cruza de una sala a otra. */
export type Passage = 'left' | 'right' | 'up' | 'down' | 'door' | 'fade' | 'wave';

export interface Arrival {
  room: string;
  spawn: string;
  by?: Passage;
  /** Sala de la que se viene. */
  from?: string;
  /** Poder que falta para estar donde se estaba: por eso se vuelve aquí. */
  missing?: Ability;
}

interface Zone {
  x: number;
  /** Hacia qué lado hay que cruzar la columna. */
  side: 1 | -1;
  /** Si está, solo cuenta con Rook parado a esa altura: en la misma columna puede haber una repisa. */
  y?: number;
  run: () => void;
}

/** Espacio libre de enemigos alrededor de la entrada, en baldosas. */
const DOOR_CLEARANCE = { columns: 7, rows: 4 } as const;
/** Distancia que Rook camina solo al entrar a una sala. */
const WALK_IN_PX = 44;
/** Cada cuánto se repite, junto a una salida, qué poder falta. */
const BARRED_MS = 2600;
const LOOK_AHEAD_PX = 46;

export class GameScene extends Phaser.Scene {
  room!: Room;
  player!: Player;
  miri?: Miri;
  eco?: Eco;
  /** Miri, cuando pelea en el boss rush. */
  ally?: Ally;
  fx!: Effects;
  combat!: Combat;
  things!: Interactions;
  private signs!: Signs;
  private hatches!: Hatches;
  private exitGates!: ExitGates;
  /** Solo en salas a pleno sol. */
  sun?: Sun;
  /** Solo donde hay rayos y espejos. */
  optics?: Optics;
  /** Solo en salas con metal fundido. */
  molten?: Molten;
  /** Solo donde hay agua limpia o cascadas. */
  water?: Water;
  /** Solo en el Archivo Hundido: todo es agua, salvo donde hay luz. */
  deep?: Deep;
  /** Las cargas de la casa Vantorre: solo donde hay tomas o con el Reparto aprendido. */
  shares?: Shares;
  /** Solo en el Cauce. */
  flood?: Flood;
  /** Llamas que deja la Lanza. */
  embers!: Embers;
  /** Solo donde hay charcos de petróleo. */
  tarfire?: Tarfire;
  mines!: Mines;
  /** Ácido, burbujas y espuma en el suelo. */
  spills!: Spills;
  disc!: SawDisc;
  /** Quemadura, veneno, ropa mojada, miedo y aturdimiento. */
  ailments!: Ailments;
  /** Solo donde hay humo. */
  air?: Air;
  /** El Foco de Eco. */
  lamp!: Lamp;
  /** Solo en salas oscuras. */
  gloom?: Gloom;
  gas!: Gas;
  noise!: Noise;
  seismic!: Seismic;
  readonly chimes: Chime[] = [];
  /** Techo suelto, y a quién le interesa dónde cae. */
  readonly rocks: LooseRock[] = [];
  readonly rubble: ((x: number, y: number) => void)[] = [];
  readonly lamps: WallLamp[] = [];
  /** Argollas, ramas y cosas de las que se puede tirar. */
  readonly anchors: Anchor[] = [];
  /** Bultos y argollas de palanca que alcanza la cadena. */
  readonly catches: Catch[] = [];
  /** A quién le interesa que Rook haya cambiado de lugar. */
  readonly onSwap: (() => void)[] = [];
  /** Lo que borra una ráfaga: cada uno mira si el lugar es el suyo. */
  readonly wipes: ((area: Rect) => boolean)[] = [];
  /** Marcas de tiza sobre Rook. */
  embargo!: Embargo;
  /** Ritmo de la corriente; sin él, todo está siempre encendido. */
  pulse!: Pulse;
  volts!: Volts;
  phase!: PhaseDash;
  /** Solo donde caen rayos. */
  storm?: Storm;
  /** Solo donde hay imanes. */
  polarity?: Polarity;
  /** Suelos que no son baldosas: sostienen a Rook y a quien va con él. */
  footing!: Footing;
  recall!: RecallField;
  compass!: Compass;
  private afk!: Afk;
  /** Lo que se mueve bajo los pies. */
  readonly rafts: Phaser.Physics.Arcade.Image[] = [];
  /** Compuertas cerradas: frenan a todos, no solo a Rook. */
  readonly barriers: Phaser.Physics.Arcade.Image[] = [];
  /** Impide salir de la sala durante peleas y escenas. */
  locked = false;
  /** Lo que ocurre no puede terminar con Rook: hay que aguantar, no ganar. */
  spare = false;
  /** Rook cayó: esta sala ya no sigue. */
  fallen = false;
  private threshold!: Threshold;
  private zones: Zone[] = [];
  private heals: Phaser.GameObjects.Image[] = [];
  private watchers: { done: () => boolean; resolve: () => void }[] = [];
  private arrival!: Arrival;
  private leaving = false;
  private barredUntil = 0;
  private look = 0;
  private quests!: QuestTracker;

  constructor() {
    super('game');
  }

  get ui(): UiScene {
    return this.scene.get('ui') as UiScene;
  }

  create(arrival: Arrival): void {
    this.arrival = arrival;
    const def = getRoom(arrival.room);
    this.barriers.length = 0;
    this.rafts.length = 0;
    this.anchors.length = 0;
    this.lamps.length = 0;
    this.chimes.length = 0;
    this.rocks.length = 0;
    this.rubble.length = 0;
    this.catches.length = 0;
    this.onSwap.length = 0;
    this.wipes.length = 0;
    this.zones = [];
    this.heals = [];
    this.watchers = [];
    this.leaving = false;
    this.barredUntil = 0;
    this.locked = this.spare = this.fallen = false;
    this.threshold = new Threshold(this, arrival.from);
    this.look = 0;
    delete this.miri;
    delete this.eco;
    delete this.ally;
    delete this.sun;
    delete this.optics;
    delete this.molten;
    delete this.water;
    delete this.deep;
    delete this.shares;
    state.guest = def.id.startsWith('mr_');
    delete this.flood;
    delete this.air;
    delete this.gloom;
    delete this.tarfire;
    delete this.storm;
    delete this.polarity;

    state.banned = def.ban && !state.has(def.ban.id) ? def.ban.powers : [];
    this.fx = new Effects(this);
    this.embargo = new Embargo(this);
    this.volts = new Volts(this);
    this.combat = new Combat(this);
    this.mines = new Mines(this);
    this.spills = new Spills(this);
    this.embers = new Embers(this);
    this.disc = new SawDisc(this);
    this.room = new Room(this, def, this.fx);
    this.noise = new Noise(this);
    this.seismic = new Seismic(this);
    this.phase = new PhaseDash(this);
    const [x, y] = def.spawns[arrival.spawn] ?? Object.values(def.spawns)[0] ?? [2, 2];
    this.player = new Player(this, x * TILE, y * TILE);
    addVisor(this, this.player);
    this.physics.world.setBounds(0, -200, this.room.widthPx, this.room.heightPx + 400);
    this.footing = new Footing(this);
    this.player.setCollideWorldBounds(true);
    this.collide(this.player);

    this.pulse = new Pulse(this, def);
    if (state.can('spark') && !def.cutscene && !state.ecoSleeps) this.eco = new Eco(this, this.player.x, this.player.y - 50);
    const shade = shadeOf(def);
    if (shade) this.gloom = new Gloom(this, shade);
    if (def.storm) this.storm = new Storm(this, def.storm.ms);
    if (def.magnets) this.polarity = new Polarity(this, def.magnets);
    this.lamp = new Lamp(this);
    this.ailments = new Ailments(this);
    this.gas = new Gas(this, def.gas ?? []);
    this.recall = new RecallField(this);
    if (def.light) this.optics = new Optics(this, def.light);
    if (def.sun) this.sun = new Sun(this);
    if (def.smoke) this.air = new Air(this, def.smoke);
    this.signs = new Signs(this);
    this.hatches = new Hatches(this);
    this.exitGates = new ExitGates(this, (missing) => this.bar(missing));
    this.things = new Interactions(this);
    this.quests = new QuestTracker(this);
    for (const [kind, ex, ey] of def.enemies ?? []) {
      // Nadie espera pegado a la puerta por la que entra Rook.
      const atDoor = Math.abs(ex - x) < DOOR_CLEARANCE.columns && Math.abs(ey - y) < DOOR_CLEARANCE.rows;
      if (lingers(kind) && !atDoor) this.spawn(kind, ex, ey);
    }

    const camera = this.cameras.main;
    camera.setBounds(0, 0, this.room.widthPx, this.room.heightPx).setRoundPixels(true);
    camera.startFollow(this.player, true, 0.14, 0.16, 0, 34);

    audio.music(tuneOf(def));
    if (def.map[2]) state.visit(def.id);
    renew(def.id);
    if (def.autosave) state.save({ room: def.id, spawn: arrival.spawn });
    this.ui.enterRoom(def, arrival.by);
    this.ui.openCurtain(arrival.by ?? 'fade');
    const { missing } = arrival;
    if (missing) this.time.delayedCall(1200, () => this.bar(missing));
    if (arrival.by === 'left' || arrival.by === 'right') this.player.walkIn(arrival.by === 'right' ? 1 : -1, WALK_IN_PX);
    camera.centerOn(this.player.x, this.player.y);
    if (!def.cutscene) adjust(this, toneOf(def.backdrop));
    if ((state.withMiri || miriVisits(def)) && !def.cutscene) this.bringMiri();
    if (def.molten) this.molten = new Molten(this, def.molten);
    const water = cleanWater(def);
    if (water.length || def.falls) this.water = new Water(this, water, def.falls);
    if (def.sea !== undefined) this.deep = new Deep(this, def.sea, def.globes ?? [], def.currents ?? []);
    const flood = addFlood(this);
    if (flood) this.flood = flood;
    drawMud(this);
    if (def.tar && def.mud) this.tarfire = new Tarfire(this, def.mud);
    buildFixtures(this);
    buildMachinery(this);
    buildWaterworks(this);
    buildTimber(this);
    buildAirworks(this);
    buildRefinery(this);
    buildPlates(this);
    buildCrystals(this);
    buildQuarry(this);
    buildThickets(this);
    buildLaboratory(this);
    buildGrid(this);
    buildShipyard(this);
    buildLedger(this);
    buildSunken(this);
    if (def.sockets || state.can('share') || rush.on) this.shares = new Shares(this, def.sockets ?? [], def.locks ?? [], def.handed, arrival.spawn === 'right');
    buildAurelia(this);
    if (!rush.on) {
      buildGifts(this);
      buildReturns(this);
    }
    this.compass = new Compass(this);
    this.afk = new Afk(this);
    // En el boss rush no se sale de la arena.
    this.locked = rush.on;
    STORIES[def.id]?.(this);
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta, 40);
    playlog.time(this.room.def.id, delta);
    if (this.combat.frozen(dt)) return;
    this.polarity?.tick(dt);
    this.player.tick(dt);
    this.phase.tick();
    this.miri?.tick(dt);
    this.eco?.tick(dt);
    this.ally?.tick(dt);
    this.lamp.tick(dt);
    this.ailments.tick(dt);
    this.embargo.tick(dt);
    this.combat.tick(dt);
    this.gas.tick(dt);
    this.noise.tick(dt);
    this.seismic.tick(dt);
    this.things.tick(dt);
    this.signs.tick();
    this.hatches.tick();
    this.exitGates.tick();
    this.sun?.tick(dt);
    this.optics?.tick(dt);
    this.molten?.tick(dt);
    this.water?.tick(dt);
    this.deep?.tick(dt);
    this.shares?.tick(dt);
    this.flood?.tick(dt);
    this.storm?.tick(dt);
    this.air?.tick(dt);
    this.mines.tick(dt);
    this.spills.tick(dt);
    this.embers.tick(dt);
    this.tarfire?.tick(dt);
    this.disc.tick(dt);
    this.recall.tick(dt);
    this.afk.tick(dt);
    this.checkFalls();
    this.checkZones();
    this.checkHeals();
    this.checkExits();
    this.quests.tick(dt);
    this.compass.tick(dt);
    this.watchers = this.watchers.filter((watcher) => {
      if (!watcher.done()) return true;
      watcher.resolve();
      return false;
    });
    // La cámara se adelanta un poco hacia donde mira Rook.
    this.look += (this.player.facing * LOOK_AHEAD_PX - this.look) * Math.min(1, dt / 420);
    this.cameras.main.setFollowOffset(-Math.round(this.look), 34);
  }

  // --------------------------------------------------------------- mundo

  collide(actor: Actor): void {
    this.physics.add.collider(actor, this.room.solidLayer);
    this.physics.add.collider(actor, this.room.platformLayer, undefined, () => !(actor instanceof Boss || (actor instanceof Player && actor.dropping)));
  }

  spawn(kind: EnemyKind, x: number, y: number): Enemy {
    return this.adopt(spawnEnemy(this, kind, x * TILE, y * TILE));
  }

  /** Suma a la sala un enemigo ya creado. */
  adopt(enemy: Enemy): Enemy {
    this.combat.add(enemy);
    this.collide(enemy);
    enemy.setCollideWorldBounds(enemy.bounded);
    this.barriers.forEach((barrier) => this.physics.add.collider(enemy, barrier));
    return enemy;
  }

  addMiri(x: number, y: number, arriving = false): Miri {
    const miri = new Miri(this, x * TILE, y * TILE);
    this.collide(miri);
    this.footing.bear(miri);
    this.miri = miri;
    if (arriving) miri.walkIn(x * TILE);
    return miri;
  }

  /** Miri llega por el mismo lado que Rook. */
  private bringMiri(): void {
    const { by } = this.arrival;
    const [column, row] = [this.player.x / TILE, this.player.y / TILE];
    const spawn = this.room.def.spawns[this.arrival.spawn];
    if (by === 'left') this.addMiri((spawn?.[0] ?? column) + 1.5, row, true);
    else if (by === 'right') this.addMiri((spawn?.[0] ?? column) - 1.5, row, true);
    else this.addMiri(column > 3 ? column - 1.2 : column + 1.2, row);
  }

  /** `stops` dice cuándo frena a Rook: una salida no frena a quien la cruza en una escena. */
  addBarrier(barrier: Phaser.Physics.Arcade.Image, stops?: () => boolean): void {
    this.barriers.push(barrier);
    this.footing.add(barrier);
    this.physics.add.collider(this.player, barrier, undefined, stops);
    this.physics.add.collider([...this.combat.enemies], barrier);
  }

  isFirmGround(x: number, y: number): boolean {
    return this.room.isSolid(x, y + 4) || this.room.isPlatform(x, y + 4);
  }

  onPlatform(actor: Actor): boolean {
    return this.room.isPlatform(actor.x, actor.y + 4) && !this.room.isSolid(actor.x, actor.y + 4);
  }

  dropHeal(x: number, y: number): void {
    const heal = this.add.image(x, y, ATLAS, 'item/heal/0').setDepth(DEPTH.item);
    this.tweens.add({ targets: heal, y: this.room.floorBelow(x, y) - 12, duration: 420, ease: 'Bounce.out' });
    this.heals.push(heal);
  }

  private checkHeals(): void {
    this.heals = this.heals.filter((heal) => {
      const box: Rect = { x: heal.x - 10, y: heal.y - 10, w: 20, h: 20 };
      if (!overlaps(box, this.player.hitbox()) || state.data.hp >= state.data.maxHp) return true;
      state.data.hp++;
      this.ailments.heal();
      audio.sfx('pickup');
      heal.destroy();
      return false;
    });
  }

  /** Caer a un pozo o a las púas quita vida y devuelve al último lugar firme. */
  private checkFalls(): void {
    const { player } = this;
    // En cinemáticas y al cambiar de sala, la caída es parte de la escena.
    if (this.leaving || player.frozen) return;
    const spiked = this.room.isSpike(player.x, player.y - 4);
    const deep = this.room.isLiquid(player.x, player.y - 8);
    // Con el Sello ácido se camina por el fondo, y las armas salen envenenadas.
    if (deep && state.can('seal')) this.spills.touch();
    const soaked = deep && !state.can('seal');
    if (soaked) audio.sfx('splash');
    const burnt = this.molten?.burns(player.x, player.y) ?? false;
    if (burnt) this.fx.boom(player.x, player.y - 8, 0.9);
    if (!spiked && !soaked && !burnt && player.y < this.room.heightPx + 50) return;
    player.hurt(1, player.x + 1, false, burnt ? 'fire' : soaked ? 'poison' : undefined);
    if (state.data.hp <= 0) return;
    player.returnToSafety();
  }

  private checkZones(): void {
    if (this.player.frozen || this.player.walking) return;
    const zone = this.zones.find(({ x, side, y }) => (this.player.x - x) * side >= 0 && this.player.grounded && (y === undefined || Math.abs(this.player.y - y) < TILE));
    if (!zone) return;
    this.zones.splice(this.zones.indexOf(zone), 1);
    zone.run();
  }

  private checkExits(): void {
    this.threshold.tick();
    if (this.locked || this.player.frozen || this.player.walking) return;
    const box = this.player.hitbox();
    const exit = this.room.def.exits.find((candidate) => overlaps(box, tileRect(candidate)) && isOpen(candidate));
    if (!exit || (exit.door && !(input.pressed('interact') && this.player.grounded)) || this.threshold.holds(exit)) return;
    const missing = missingFor({ room: leadsTo(exit), spawn: exit.spawn });
    if (missing) return this.bar(missing);
    const by = exit.by ?? (exit.door ? 'door' : box.x > this.room.widthPx / 2 ? 'right' : 'left');
    this.travel({ room: exit.to, spawn: exit.spawn, by });
  }

  /** Más allá no se puede seguir sin ese poder: lo dice, sin repetirlo a cada paso. */
  private bar(missing: Ability): void {
    if (this.time.now < this.barredUntil) return;
    this.barredUntil = this.time.now + BARRED_MS;
    audio.sfx('clank');
    const { [missing]: home } = TAUGHT;
    this.ui.hint('ui.barred', BARRED_MS * 2, t(`ability.${missing}` as TextKey) + (home ? ` · ${t(getRoom(home).name)}` : ''));
  }

  /** Cierra el telón y cambia de sala. Por los lados, Rook sale caminando de la pantalla. */
  travel(arrival: Arrival): void {
    if (this.leaving) return;
    this.leaving = true;
    const { becomes, prelude } = getRoom(arrival.room);
    if (becomes && state.has(becomes.flag)) arrival = { ...arrival, room: becomes.room };
    const by = arrival.by ?? 'fade';
    const before = prelude && !state.has(prelude.until) ? prelude : undefined;
    if (before) arrival = { room: before.room, spawn: before.spawn };
    this.player.frozen = true;
    if (by === 'left' || by === 'right') this.player.walkOut(by === 'right' ? 1 : -1);
    if (by === 'door' || by === 'up' || (by === 'down' && this.player.grounded)) {
      audio.sfx('door');
      this.tweens.add({ targets: this.player, alpha: 0, duration: 220 });
    }
    // El fondo de la próxima sala se lee mientras se cierra el telón.
    const ready = stock(this.textures, neededFor(getRoom(arrival.room).backdrop));
    void Promise.all([this.ui.closeCurtain(by), ready])
      .then(() => before && this.ui.interlude(getRoom(before.room).name, before.when))
      .then(() => this.scene.restart({ ...arrival, by: before ? 'fade' : by, from: this.room.def.id }));
  }

  onDeath(): void {
    if (this.fallen || (rush.on && rush.over)) return;
    this.fallen = true;
    if (!rush.on) playlog.death(this.room.def.id);
    state.keep();
    this.player.frozen = true;
    this.locked = true;
    this.fx.boom(this.player.x, this.player.y - 20, 1.4);
    this.player.setVisible(false);
    this.time.delayedCall(900, () => (rush.on ? void loseDuel(this) : this.ui.showDeath()));
  }

  /** Vuelve a entrar a esta misma sala, por donde se entró. Es la salida si algo dejó a alguien sin camino. */
  again(): void {
    this.travel({ ...this.arrival, by: 'fade' });
  }

  /** Mientras manda una escena, no se puede reiniciar la sala. */
  get busy(): boolean {
    return this.player.frozen || this.locked || this.fallen || this.leaving;
  }

  respawn(): void {
    state.healFully();
    this.travel({ ...safeSpot(state.data.checkpoint), by: 'fade' });
  }

  /** Vuelve al último Faro y sigue desde ahí. Es la salida cuando el punto de control quedó dentro de una pelea. */
  returnToBeacon({ room, spawn, missing }: Spot): void {
    state.healFully();
    state.save({ room, spawn });
    this.travel({ room, spawn, by: 'fade', ...(missing && { missing }) });
  }

  // ---------------------------------------------- herramientas de historia

  /** Eco vuelve sin cambiar de sala. */
  wakeEco(x: number, y: number): void {
    this.eco ??= new Eco(this, x, y);
  }

  /** Reproduce una conversación con Rook detenido. */
  async talk(id: string): Promise<void> {
    this.player.frozen = true;
    await this.ui.talk(id);
    this.player.frozen = false;
  }

  /** Devuelve true solo la primera vez que se pide cada suceso. */
  once(flag: string): boolean {
    if (state.has(flag)) return false;
    state.set(flag);
    return true;
  }

  /** Ejecuta algo cuando Rook cruza cierta columna, desde el lado por donde entró. Con `row`, solo si está en el suelo de esa fila. */
  when(column: number, run: () => void, row?: number): void {
    const spawn = this.room.def.spawns[this.arrival.spawn];
    this.zones.push({ ...(row !== undefined && { y: row * TILE }), x: column * TILE, side: (spawn?.[0] ?? 0) > column ? -1 : 1, run });
  }

  wait(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.time.delayedCall(ms, resolve);
    });
  }

  until(done: () => boolean): Promise<void> {
    return new Promise((resolve) => this.watchers.push({ done, resolve }));
  }
}

function tileRect({ rect: [x, y, w, h] }: ExitDef): Rect {
  return { x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE };
}
