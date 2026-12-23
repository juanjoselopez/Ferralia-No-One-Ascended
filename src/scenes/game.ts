/**
 * Escena de juego: arma una sala y coordina a sus habitantes.
 * No contiene historia; los sucesos de cada sala viven en src/story.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { overlaps, type EnemyKind, type ExitDef, type Rect } from '../core/types';
import { getRoom } from '../data/rooms';
import type { Actor } from '../entities/actor';
import { type Enemy, spawnEnemy } from '../entities/enemy';
import { Miri } from '../entities/miri';
import { Player } from '../entities/player';
import { STORIES } from '../story';
import { Combat } from '../systems/combat';
import { Effects } from '../systems/effects';
import { input } from '../systems/input';
import { Interactions } from '../systems/interactions';
import { Room } from '../systems/room';
import type { UiScene } from './ui';

export interface Arrival {
  room: string;
  spawn: string;
}

interface Zone {
  x: number;
  run: () => void;
}

const FADE_MS = 200;
const LOOK_AHEAD_PX = 46;

export class GameScene extends Phaser.Scene {
  room!: Room;
  player!: Player;
  miri?: Miri;
  fx!: Effects;
  combat!: Combat;
  things!: Interactions;
  /** Impide salir de la sala durante peleas y escenas. */
  locked = false;
  private zones: Zone[] = [];
  private heals: Phaser.GameObjects.Image[] = [];
  private watchers: { done: () => boolean; resolve: () => void }[] = [];
  private leaving = false;
  private look = 0;

  constructor() {
    super('game');
  }

  get ui(): UiScene {
    return this.scene.get('ui') as UiScene;
  }

  create(arrival: Arrival): void {
    const def = getRoom(arrival.room);
    this.zones = [];
    this.heals = [];
    this.watchers = [];
    this.leaving = false;
    this.locked = false;
    this.look = 0;
    delete this.miri;

    this.fx = new Effects(this);
    this.combat = new Combat(this);
    this.room = new Room(this, def, this.fx);
    const [x, y] = def.spawns[arrival.spawn] ?? Object.values(def.spawns)[0] ?? [2, 2];
    this.player = new Player(this, x * TILE, y * TILE);
    if (arrival.spawn === 'right') this.player.face(-1);
    this.physics.world.setBounds(0, -200, this.room.widthPx, this.room.heightPx + 400);
    this.player.setCollideWorldBounds(true);
    this.collide(this.player);

    this.things = new Interactions(this);
    for (const [kind, ex, ey] of def.enemies ?? []) this.spawn(kind, ex, ey);

    const camera = this.cameras.main;
    camera.setBounds(0, 0, this.room.widthPx, this.room.heightPx).setRoundPixels(true);
    camera.startFollow(this.player, true, 0.14, 0.16, 0, 34);
    camera.fadeIn(FADE_MS, 13, 10, 24);

    audio.music(def.music);
    if (def.map[2]) state.visit(def.id);
    if (def.autosave) state.save({ room: def.id, spawn: arrival.spawn });
    this.ui.enterRoom(def);
    STORIES[def.id]?.(this);
  }

  override update(_time: number, delta: number): void {
    const dt = Math.min(delta, 40);
    if (this.combat.frozen(dt)) return;
    this.player.tick(dt);
    this.miri?.tick(dt);
    this.combat.tick(dt);
    this.things.tick();
    this.checkFalls();
    this.checkZones();
    this.checkHeals();
    this.checkExits();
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
    this.physics.add.collider(actor, this.room.platformLayer, undefined, () => !(actor instanceof Player && actor.dropping));
  }

  spawn(kind: EnemyKind, x: number, y: number): Enemy {
    const enemy = this.combat.add(spawnEnemy(this, kind, x * TILE, y * TILE));
    this.collide(enemy);
    return enemy;
  }

  addMiri(x: number, y: number): Miri {
    const miri = new Miri(this, x * TILE, y * TILE);
    this.collide(miri);
    this.miri = miri;
    return miri;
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
    if (!spiked && player.y < this.room.heightPx + 50) return;
    player.hurt(1, player.x + 1);
    if (state.data.hp <= 0) return;
    this.cameras.main.fadeIn(260, 13, 10, 24);
    player.returnToSafety();
  }

  private checkZones(): void {
    if (this.player.frozen) return;
    const zone = this.zones.find((candidate) => this.player.x >= candidate.x && this.player.grounded);
    if (!zone) return;
    this.zones.splice(this.zones.indexOf(zone), 1);
    zone.run();
  }

  private checkExits(): void {
    if (this.locked || this.player.frozen) return;
    const box = this.player.hitbox();
    const exit = this.room.def.exits.find((candidate) => overlaps(box, tileRect(candidate)));
    if (!exit || (exit.door && !(input.pressed('interact') && this.player.grounded))) return;
    this.travel({ room: exit.to, spawn: exit.spawn });
  }

  travel(arrival: Arrival, fadeMs = FADE_MS): void {
    if (this.leaving) return;
    this.leaving = true;
    this.player.frozen = true;
    this.cameras.main.fadeOut(fadeMs, 13, 10, 24);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => this.scene.restart(arrival));
  }

  onDeath(): void {
    this.player.frozen = true;
    this.locked = true;
    this.fx.boom(this.player.x, this.player.y - 20, 1.4);
    this.player.setVisible(false);
    this.time.delayedCall(700, () => this.respawn());
  }

  respawn(): void {
    state.healFully();
    this.travel(state.data.checkpoint, 420);
  }

  // ---------------------------------------------- herramientas de historia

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

  /** Ejecuta algo cuando Rook pasa de cierta columna. */
  when(column: number, run: () => void): void {
    this.zones.push({ x: column * TILE, run });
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
