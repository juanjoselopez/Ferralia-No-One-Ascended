/**
 * El viaje en la Draga, de Puerto Salvia a Tala Mayor. El barco se queda en el centro de la pantalla y todo lo demás corre hacia atrás:
 * el muelle del que zarpa, los planos del fondo, los tocones del lago y la espuma. Rook y Miri suben y bajan con la cubierta.
 * También trae la llegada: la Draga entra al muelle de la Tala con los dos a bordo.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { settings } from '../core/state';
import type { GameScene } from '../scenes/game';

/** Dónde va el barco, en px. `x` es su centro; `deck`, la tabla que pisan; `rows` son las medidas de su dibujo (tools/art/ship.py). */
const BOAT = { x: 310, deck: 17 * TILE, surface: 18.6 * TILE, rows: { deck: 130, height: 220 } } as const;
/** Piezas del dibujo, contadas desde su centro y su cubierta. */
const PART = { wheel: [-176, 34], chimney: [-29, -98], bow: 222, stern: -226 } as const;
/** El vaivén: cuántos px sube y baja, y cada cuánto. En calma, apenas. */
const SWELL = { px: 2, calmPx: 1, ms: 620 } as const;
/** Velocidad del agua y del paisaje, en px por segundo, y lo que tarda en tomarla. */
const PACE = { water: 150, land: 180, rampMs: 3200 } as const;
/** El muelle se ve quieto este rato antes de zarpar. */
const CAST_OFF_MS = 900;
/** Cada cuánto suena el motor y sale una bocanada de humo, y grados por segundo de la rueda. */
const ENGINE = { chugMs: 430, smokeMs: 340, spin: 190 } as const;
/** Lo que se cruza por el camino, siempre en el mismo orden, y cada cuánto. */
const PASSING = { frames: ['prop/stump/1', 'prop/buoy/0', 'prop/stump/0', 'prop/stump/2'], everyMs: 1900, y: 19.6 * TILE } as const;
/** El muelle de Puerto Salvia: dibujo, x, y de la base. Las tablas quedan a la altura de la cubierta. */
const PIER_TOP = BOAT.deck - 6;
const PIER: readonly (readonly [frame: string, x: number, y: number])[] = [
  ['prop/salvialit/0', -10, PIER_TOP], ['prop/salvialit/1', 92, PIER_TOP], ['prop/salvialit/2', 300, PIER_TOP], ['prop/lamp/on', 200, PIER_TOP], ['prop/lamp/on', 372, PIER_TOP],
  ['prop/pierend', -76, PIER_TOP + 107], ['prop/pierend', 162, PIER_TOP + 107], ['prop/pierend', 400, PIER_TOP + 107],
];
const FOAM = 0xe8fbff;

/** Alguien a bordo: se mueve con la cubierta, no con la física de la sala. */
type Rider = Phaser.GameObjects.Sprite;

export class Voyage {
  /** De 0, amarrada, a 1, a toda marcha. */
  private pace = 0;
  private way = 0;
  private readonly boat: Phaser.GameObjects.Image;
  private readonly wheel: Phaser.GameObjects.Image;
  private readonly cargo: Phaser.GameObjects.Image[];
  private scenery: Phaser.GameObjects.Image[];
  private readonly foam: Phaser.GameObjects.Graphics;
  private readonly next = { chug: 0, smoke: 0, passing: 0, item: 0 };

  constructor(private readonly game: GameScene, private readonly riders: readonly Rider[]) {
    const { deck, height } = BOAT.rows;
    this.boat = this.put('prop/bigdredge', BOAT.x, BOAT.deck, DEPTH.prop).setOrigin(0.5, deck / height);
    this.wheel = this.put('dredge/wheel/0', BOAT.x + PART.wheel[0], BOAT.deck + PART.wheel[1], DEPTH.prop + 2).setOrigin(0.5);
    this.cargo = [this.put('prop/crate', 268, BOAT.deck, DEPTH.prop + 2), this.put('prop/barrel', 446, BOAT.deck, DEPTH.prop + 2)];
    this.scenery = PIER.map(([frame, x, y]) => this.put(frame, x, y, DEPTH.prop - 1));
    this.foam = game.add.graphics().setDepth(DEPTH.front);
    for (const rider of riders) if (rider.body) (rider.body as Phaser.Physics.Arcade.Body).setEnable(false);
    listen(game, Phaser.Scenes.Events.UPDATE, () => this.tick(Math.min(40, game.game.loop.delta)));
  }

  /** Suelta amarras. Termina cuando el pueblo ya quedó atrás. */
  async castOff(): Promise<void> {
    const { game } = this;
    await game.wait(CAST_OFF_MS);
    audio.sfx('horn');
    await game.wait(500);
    game.tweens.add({ targets: this, pace: 1, duration: PACE.rampMs, ease: 'Sine.inOut' });
    game.room.backdrop.sail(PACE.land, PACE.rampMs);
    await game.wait(PACE.rampMs);
  }

  private put(frame: string, x: number, y: number, depth: number): Phaser.GameObjects.Image {
    const image = this.game.add.image(Math.round(x), Math.round(y), ATLAS, frame).setOrigin(0.5, 1).setDepth(depth);
    this.game.room.decorate(image);
    return image;
  }

  private tick(dt: number): void {
    const { now } = this.game.time;
    const moved = (this.pace * PACE.water * dt) / 1000;
    this.way += moved;
    const lift = Math.round(Math.sin(now / SWELL.ms) * (settings.calm ? SWELL.calmPx : SWELL.px));
    this.boat.y = BOAT.deck + lift;
    this.wheel.setY(BOAT.deck + PART.wheel[1] + lift).setAngle(this.wheel.angle + (this.pace * ENGINE.spin * dt) / 1000);
    for (const piece of this.cargo) piece.y = BOAT.deck + lift + 1;
    for (const rider of this.riders) rider.y = BOAT.deck + lift;
    for (const piece of this.scenery) piece.x -= moved;
    this.scenery = this.scenery.filter((piece) => piece.x > -piece.width || void piece.destroy());
    this.run(now);
    this.drawFoam(now);
  }

  /** El motor: suena, echa humo y deja pasar lo que se cruza. */
  private run(now: number): void {
    const { next, pace } = this;
    if (now > next.chug) {
      next.chug = now + ENGINE.chugMs * (2 - pace);
      audio.sfx('chug');
    }
    if (now > next.smoke) {
      next.smoke = now + ENGINE.smokeMs * (2 - pace);
      this.puff();
    }
    if (pace < 1 || now < next.passing) return;
    next.passing = now + PASSING.everyMs;
    const frame = PASSING.frames[next.item++ % PASSING.frames.length] ?? PASSING.frames[0];
    this.scenery.push(this.put(frame, VIEW_W + 70, PASSING.y, DEPTH.prop - 1));
  }

  /** El humo se queda donde salió: con el barco en marcha, se va hacia la popa. */
  private puff(): void {
    const smoke = this.game.add.image(BOAT.x + PART.chimney[0], this.boat.y + PART.chimney[1], ATLAS, 'fx/puff/0').setDepth(DEPTH.prop - 1).setTint(0xccd4e8).setAlpha(0.9).setScale(0.8);
    this.game.tweens.add({ targets: smoke, x: smoke.x - 20 - this.pace * 190, y: smoke.y - 52 + this.pace * 20, scale: 2.4, alpha: 0, duration: 2600, ease: 'Sine.out', onComplete: () => smoke.destroy() });
  }

  /** Espuma: la que abre la proa, la que corre pegada al casco hasta perderse detrás, y las gotas de la rueda. */
  private drawFoam(now: number): void {
    const { foam, pace, way } = this;
    foam.clear();
    if (pace < 0.05) return;
    const bow = BOAT.x + PART.bow;
    const top = Math.round(BOAT.surface);
    // La ola de la proa: alta donde corta el agua, y cae hacia atrás.
    for (let i = 0; i < 22; i++) {
      const rise = (1 - i / 22) ** 2 * (9 + Math.sin(now / 150 + i * 0.9) * 2.5) * pace;
      foam.fillStyle(FOAM, 0.95).fillRect(bow - i * 3, Math.round(top - rise), 3, Math.round(rise * 0.6) + 2);
    }
    const long = bow + 40;
    for (let i = 0; i < 34; i++) {
      const back = (way * 1.15 + i * 41) % long;
      const astern = back > PART.bow - PART.stern;
      foam.fillStyle(FOAM, (astern ? 0.8 : 0.55) * pace * (1 - (back / long) * 0.5)).fillRect(Math.round(bow - back), top + 1 + (i % 3) * (astern ? 5 : 3), 8 + (i % 4) * 5, 2);
    }
    for (let i = 0; i < 9; i++) {
      const k = (now / 620 + i / 9) % 1;
      const x = this.wheel.x - 26 - k * 46 - (i % 3) * 5;
      foam.fillStyle(FOAM, pace * (1 - k)).fillRect(Math.round(x), Math.round(top - Math.sin(k * Math.PI) * (12 + (i % 4) * 6)), 2, 2);
    }
  }
}

/** La Draga chica del muelle de la Tala: cuánto entra desde afuera, y dónde viajan Rook y Miri, contado desde el pie de su dibujo. */
const DOCK = { from: -210, ms: 3200, rook: [66, -57], miri: [-16, -50], ashore: 12.4 * TILE, behind: 10 * TILE } as const;

/** Llega al muelle con los dos a bordo, y bajan por su cuenta. */
export async function dock(game: GameScene): Promise<void> {
  const { player, miri } = game;
  const boat = game.children.list.find((child): child is Phaser.GameObjects.Image => (child as Phaser.GameObjects.Image).frame?.name === 'dredge/idle/0');
  if (!boat || !miri) return;
  const riders = [[player, DOCK.rook], [miri, DOCK.miri]] as const;
  player.frozen = true;
  player.pose('rook/idle');
  miri.posed = 'idle';
  riders.forEach(([rider]) => rider.body.setEnable(false).setVelocity(0, 0));
  player.face(1);
  miri.face(1);
  const berth = boat.x;
  const { y } = boat;
  const sway = (): void => {
    boat.y = y + Math.round(Math.sin(game.time.now / SWELL.ms) * 1);
    for (const [rider, [dx, dy]] of riders) rider.setPosition(boat.x + dx, boat.y + dy);
  };
  boat.x += DOCK.from;
  sway();
  const engine = game.time.addEvent({ delay: ENGINE.chugMs, loop: true, callback: () => audio.sfx('chug') });
  await new Promise<void>((resolve) => game.tweens.add({ targets: boat, x: berth, duration: DOCK.ms, ease: 'Sine.out', onUpdate: sway, onComplete: () => resolve() }));
  engine.remove();
  boat.y = y;
  audio.sfx('creak');
  await game.wait(350);
  // Rook baja del borde al muelle de un paso; Miri, que va más atrás, de un salto.
  player.body.setEnable(true).reset(player.x, player.y);
  await game.wait(200);
  await player.walkTo(DOCK.ashore);
  miri.posed = '';
  await miri.leapTo(DOCK.behind, game.footing.restBelow(DOCK.behind, player.y - 8));
}
