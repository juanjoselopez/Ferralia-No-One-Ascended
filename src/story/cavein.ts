/** La salida de la Veta: quedar atrapado bajo una viga y, después, correr cuesta arriba con la montaña detrás. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import { HOVER_PX } from '../entities/eco';
import { Gloom } from '../systems/gloom';
import { around } from '../systems/hazards';
import { input } from '../systems/input';
import { overrun } from '../systems/pursuit';
import type { Story } from './index';
import { intoShadow } from './passing';
import { stride } from './walking';

// -------------------------------------------------------------- la viga

/** Columnas del derrumbe de atrás, de la viga y del de adelante. */
const BEAM = { back: 18, column: 27, front: 35.4, row: 19, high: 50 } as const;
/** Lo que hay que aguantar solo y con ayuda, y cuánto se hunde la viga en cada tramo. */
const HOLD = { aloneMs: 3200, togetherMs: 11_500, slipMs: 700, sagPx: 13, sinkPx: 9 } as const;

const beam: Story = (game) => {
  game.fx.motes(0xe8b24c, true, 7);
  if (state.has('C6-beam-end')) return game.travel({ room: 'ba_run', spawn: 'left', by: 'fade' });
  game.when(BEAM.column - 1, () => void trapped(game));
};

/** Polvo que se levanta donde algo cayó. */
function dust(game: GameScene, x: number, y: number, scale = 1): void {
  const cloud = game.add.sprite(x, y + 2, ATLAS, 'fx/dustcloud/0').setOrigin(0.5, 1).setDepth(DEPTH.front).setScale(scale).setAlpha(0.9).play('fx/dustcloud');
  cloud.once('animationcomplete', () => cloud.destroy());
}

/** Una pared de piedras que cae y cierra el túnel. */
function cave(game: GameScene, column: number): Phaser.GameObjects.Container {
  const [x, floor] = [column * TILE, BEAM.row * TILE];
  // Montones encimados hasta el techo, cada uno al revés que el de abajo.
  const heaps = [0, 1, 2].map((i) => game.add.image((i % 2) * 10 - 5, -i * 66, ATLAS, 'prop/rubblewall').setOrigin(0.5, 1).setScale(i ? 1.15 : 1.3).setFlipX(i % 2 === 1));
  const wall = game.add.container(x, floor - 230, heaps.reverse()).setDepth(DEPTH.front - 1);
  game.tweens.add({ targets: wall, y: floor + 4, duration: 300, ease: 'Quad.in', onComplete: () => {
    audio.sfx('boom');
    audio.sfx('rubble');
    game.fx.shake(10, 520);
    for (const dx of [-46, 0, 46]) dust(game, x + dx, floor, 1.4);
  } });
  return wall;
}

/** Rook queda bajo la viga, sin luz ni salida. Miri llega del otro lado de las piedras. */
async function trapped(game: GameScene): Promise<void> {
  const { player, ui } = game;
  const [x, floor] = [BEAM.column * TILE, BEAM.row * TILE];
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  // El gato ya estaba tirado ahí, como cualquier herramienta de una mina.
  const jack = game.add.image(30.6 * TILE, floor + 1, ATLAS, 'prop/jack').setOrigin(0.5, 1).setDepth(DEPTH.prop + 6);
  audio.sfx('quake');
  game.fx.shake(5, 700);
  await game.wait(700);
  player.face(-1);
  cave(game, BEAM.back);
  await game.wait(1100);
  player.face(1);
  const front = cave(game, BEAM.front);
  await game.wait(420);
  audio.sfx('rubble');
  const girder = game.add.image(x, 5 * TILE, ATLAS, 'prop/girder').setOrigin(0.5, 1).setDepth(DEPTH.front);
  game.tweens.add({ targets: girder, y: floor - BEAM.high, duration: 260, ease: 'Quad.in' });
  await player.walkTo(x);
  player.face(1);
  player.pose('rook/hold');
  audio.sfx('boom');
  game.fx.shake(9, 420);
  dust(game, x, floor, 1.2);
  // La oscuridad entra de a poco: solo queda el brillo de Eco.
  game.gloom ??= new Gloom(game, 'deep');
  const { gloom } = game;
  gloom.level = 0;
  gloom.lights.push({ x, y: floor - 52, r: 66, on: true, strength: 0.75 });
  game.tweens.add({ targets: gloom, level: 1, duration: 1500 });
  audio.music('none');
  await game.wait(1500);
  const say = async (id: string): Promise<void> => {
    if (state.has(id)) return;
    state.set(id);
    await game.talk(id);
    player.frozen = true;
    player.pose('rook/hold');
  };
  if (game.eco) game.eco.lift = 30;
  await say('C6-beam');
  state.keep();
  ui.letterbox(false);
  const strain = new Strain(game, girder, x, floor);
  ui.hint('hint.girder', 12_000);
  await strain.hold(HOLD.aloneMs);
  for (let i = 0; i < 3; i++) {
    audio.sfx('knock', { pan: 0.7, gain: 1 });
    await game.wait(360);
  }
  await say('C6-beam-knock');
  // La lámpara de Miri asoma por la rendija.
  const crack = game.fx.glow((BEAM.front - 1.4) * TILE, floor - 30, 0.9);
  gloom.lights.push({ x: (BEAM.front - 1.8) * TILE, y: floor - 28, r: 74, on: true, strength: 0.85 });
  audio.sfx('lampOn');
  await game.wait(500);
  await say('C6-beam-hold');
  audio.music('song');
  const chat = ui.bark('C6-beam-wait');
  ui.hint('hint.girder', 12_000);
  await strain.hold(HOLD.togetherMs);
  await chat;
  await free(game, { girder, jack, front, crack, gloom });
}

/** Aguantar: mientras se mantiene arriba, el tiempo avanza; si se afloja, la viga baja un poco, pero nunca del todo. */
class Strain {
  private sag = 0;
  private sunk = 0;
  private readonly bar: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene, private readonly girder: Phaser.GameObjects.Image, private readonly x: number, private readonly floor: number) {
    this.bar = game.add.graphics().setDepth(DEPTH.light + 1);
  }

  async hold(needMs: number): Promise<void> {
    const { game, girder, x, floor, bar } = this;
    let done = 0;
    let groan = 0;
    await game.until(() => {
      const dt = game.game.loop.delta;
      const firm = input.down('up') || input.down('jump');
      this.sag = Math.max(0, Math.min(1, this.sag + (firm ? -dt : dt) / HOLD.slipMs));
      if (firm) done += dt;
      const k = Math.min(1, done / needMs);
      const drop = this.sunk + k * HOLD.sinkPx * 0.5 + this.sag * HOLD.sagPx;
      girder.setY(floor - BEAM.high + drop + Math.sin(game.time.now / 40) * (0.4 + this.sag * 1.6));
      groan -= dt;
      if (groan < 0) {
        groan = 900 + Math.random() * 900;
        audio.sfx(Math.random() < 0.5 ? 'creak' : 'rubble', { pan: (Math.random() - 0.5) * 1.4, gain: 0.7 });
        game.fx.shake(2, 200);
        dust(game, x + (Math.random() - 0.5) * 200, floor, 0.6);
      }
      if (Math.random() < dt / 170) game.fx.puff(x + (Math.random() - 0.5) * 170, floor - BEAM.high - 8, 0.6);
      bar.clear().fillStyle(0x15101e, 0.85).fillRect(x - 26, floor - 86, 52, 6).fillStyle(firm ? 0xffd070 : 0xc8584a).fillRect(x - 25, floor - 85, 50 * k, 4);
      return done > needMs;
    });
    this.sunk += HOLD.sinkPx * 0.5;
    bar.clear();
  }
}

interface Trap {
  girder: Phaser.GameObjects.Image;
  jack: Phaser.GameObjects.Image;
  front: Phaser.GameObjects.Container;
  crack: Phaser.GameObjects.Image;
  gloom: Gloom;
}

/** El gato sube, las piedras ceden y Rook sale caminando hacia la luz. Todo a la vista, sin cortes. */
async function free(game: GameScene, { girder, jack, front, crack, gloom }: Trap): Promise<void> {
  const { player } = game;
  const floor = BEAM.row * TILE;
  const x = girder.x;
  const lever = game.add.rectangle(front.x - 20, floor - 26, 30, 3, 0xc8d0dc).setDepth(DEPTH.front);
  audio.sfx('clank');
  game.tweens.add({ targets: lever, x: jack.x + 8, y: floor - 40, angle: 40, duration: 420, ease: 'Quad.out' });
  await game.wait(520);
  for (let i = 1; i <= 3; i++) {
    audio.sfx('clank');
    game.tweens.add({ targets: jack, scaleY: 1 + i * 0.45, duration: 200, ease: 'Back.out' });
    game.tweens.add({ targets: girder, y: floor - BEAM.high - i * 16, duration: 220, ease: 'Back.out' });
    await game.wait(300);
  }
  player.pose('rook/idle');
  if (game.eco) game.eco.lift = HOVER_PX;
  game.ui.letterbox(true);
  await game.wait(450);
  // Las piedras del frente caen hacia afuera y entra la luz.
  audio.sfx('boom');
  game.fx.shake(9, 480);
  for (let i = 0; i < 6; i++) {
    const rock = game.add.image(front.x + (Math.random() - 0.5) * 60, floor - 20 - i * 22, ATLAS, `fx/boulder/${i % 4}`).setDepth(DEPTH.front);
    game.tweens.add({ targets: rock, x: rock.x + 60 + Math.random() * 90, y: floor - 8, angle: 260, duration: 420 + i * 40, ease: 'Quad.in', onComplete: () => game.tweens.add({ targets: rock, alpha: 0, delay: 900, duration: 500, onComplete: () => rock.destroy() }) });
  }
  for (const dx of [-40, 0, 40]) dust(game, front.x + dx, floor, 1.5);
  front.destroy();
  crack.destroy();
  game.tweens.add({ targets: gloom, level: 0.35, duration: 900 });
  const miri = game.things.addPerson('miri', BEAM.front + 7, BEAM.row, true);
  for (const dx of [-13, 13]) game.fx.glow(miri.x + dx, floor - 8, 0.8);
  gloom.lights.push({ x: miri.x, y: floor - 20, r: 150, on: true });
  await game.wait(800);
  await player.walkTo((BEAM.front + 4.4) * TILE);
  player.face(1);
  audio.sfx('boom');
  game.tweens.add({ targets: girder, y: floor + 4, duration: 240, ease: 'Quad.in' });
  jack.setVisible(false);
  lever.setVisible(false);
  for (const dx of [-50, 0, 50]) dust(game, x + dx, floor, 1.3);
  game.fx.shake(8, 420);
  await game.wait(1100);
  audio.music('song');
  await game.talk('C6-beam-end');
  state.set('C6-beam-end');
  state.healFully();
  state.save({ room: 'ba_run', spawn: 'left' });
  game.ui.letterbox(false);
  void stride(game, miri, 'miri', miri.x + 160, 1100);
  game.travel({ room: 'ba_run', spawn: 'left', by: 'right' });
}

// -------------------------------------------------------- cuesta arriba

/** El frente se apura a medida que suben; quien se detiene sale golpeado, pero no pierde el camino. */
const SLIDE = { startPx: -120, speed: 100, rush: 26, waitMs: 2200, retreatPx: 220, leashPx: 340, goal: 229, mouth: 234 } as const;
/** Piedras que se sueltan adelante: dónde caen, cuánto antes se desprenden y cuánto avisan. */
const FALLS = [24, 31, 41, 51, 74, 80, 91, 97, 108, 119, 131, 142, 148, 157, 172, 182, 193, 201, 209, 217, 223] as const;
const FALL = { aheadPx: 104, warnMs: 640, speed: 430, radius: 13 } as const;
/** Lo que se dice corriendo, y desde qué columna. */
const WORDS: readonly (readonly [column: number, talk: string])[] = [[12, 'C6-run-1'], [59, 'C6-run-2'], [106, 'C6-run-3'], [157, 'C6-run-4'], [204, 'C6-run-5']];

const run: Story = (game) => {
  if (state.has('vein.out')) return game.travel({ room: 'y_bell', spawn: 'stage', by: 'fade' });
  game.locked = true;
  game.fx.motes(0xc8a880, false, 14);
  addMouth(game);
  const wave = new Slide(game);
  const falls = FALLS.map((column) => ({ x: column * TILE, fallen: false }));
  const words = [...WORDS];
  listen(game, 'update', () => {
    const { player } = game;
    if (player.frozen) return;
    wave.tick(game.game.loop.delta);
    for (const fall of falls) {
      if (fall.fallen || player.x < fall.x - FALL.aheadPx) continue;
      fall.fallen = true;
      drop(game, fall.x);
    }
    const [next] = words;
    if (next && player.x > next[0] * TILE) {
      words.shift();
      if (game.once(next[1])) void game.ui.bark(next[1]);
    }
  });
  game.ui.hint('hint.uphill', 5000);
  void game.until(() => game.player.x > SLIDE.goal * TILE && game.player.grounded && !game.player.frozen).then(() => leave(game, wave));
};

/** La boca de la galería: se ve el cielo desde lejos. */
function addMouth(game: GameScene): void {
  const [x, y] = [SLIDE.mouth * TILE, BEAM.row * TILE];
  game.add.image(x, y + 4, ATLAS, 'prop/cavemouth').setOrigin(0.5, 1).setDepth(DEPTH.prop + 1);
  for (const scale of [2.6, 1.5]) game.fx.glow(x, y - 60, scale, true);
}

/** Avisa con polvo en el techo y una marca en el suelo; después cae y se rompe. */
function drop(game: GameScene, x: number): void {
  const { room, combat } = game;
  const floor = room.floorBelow(x, game.player.y - 40);
  let top = floor - 24;
  while (top > 0 && !room.isSolid(x, top)) top -= TILE;
  const mark = game.add.image(x, floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx);
  const sprite = game.add.sprite(x, top + 10, ATLAS, `fx/boulder/${1 + (Math.floor(x / TILE) % 3)}`).setDepth(DEPTH.front - 1);
  let clock = 0;
  audio.sfx('creak');
  combat.hazards.list.push({ sprite, extra: mark, tick: (dt) => {
    clock += dt;
    mark.setAlpha(Math.floor(clock / 80) % 2 ? 0.35 : 1);
    if (clock < FALL.warnMs) {
      sprite.setX(x + Math.sin(clock / 24) * 1.6);
      if (Math.random() < dt / 90) game.fx.puff(x + (Math.random() - 0.5) * 24, top + 14, 0.6);
      return true;
    }
    sprite.y += (FALL.speed * dt) / 1000;
    sprite.angle += dt * 0.2;
    combat.hazards.strike(around(sprite.x, sprite.y, FALL.radius), x + (game.player.x < x ? 8 : -8));
    if (sprite.y < floor - 12) return true;
    audio.sfx('rubble');
    game.fx.shake(3, 140);
    dust(game, x, floor, 0.9);
    return false;
  } });
}

/** El derrumbe: un frente de piedras que ruedan, con polvo por delante y oscuridad por detrás. */
class Slide {
  private front: number = SLIDE.startPx;
  private wait: number = SLIDE.waitMs;
  private rumble = 0;
  private haze = 0;
  private readonly rocks: { image: Phaser.GameObjects.Image; back: number; up: number; turn: number; phase: number }[];
  private readonly shade: Phaser.GameObjects.Rectangle;

  constructor(private readonly game: GameScene) {
    this.shade = game.add.rectangle(0, 0, 10, game.room.heightPx, 0x120c10, 0.94).setOrigin(1, 0).setDepth(DEPTH.front);
    // Las más grandes van abajo; arriba saltan las chicas.
    this.rocks = Array.from({ length: 26 }, (_, i) => {
      const size = i < 9 ? 3 : i < 17 ? 2 : i % 2;
      return {
        image: game.add.image(0, 0, ATLAS, `fx/boulder/${size}`).setDepth(DEPTH.front + 1).setScale(i < 9 ? 1.5 : 1.2),
        back: (i % 4) * 15, up: i < 9 ? i * 22 : 20 + ((i * 37) % 190), turn: 0.12 + (i % 5) * 0.05, phase: i * 1.7,
      };
    });
  }

  tick(delta: number): void {
    const { game } = this;
    const { player } = game;
    this.wait -= delta;
    this.rumble -= delta;
    this.haze -= delta;
    const speed = SLIDE.speed + SLIDE.rush * Math.min(1, player.x / (SLIDE.goal * TILE));
    if (this.wait < 0) this.front = Math.max(this.front + (speed * delta) / 1000, player.x - SLIDE.leashPx);
    if (this.rumble < 0) {
      this.rumble = 620 + Math.random() * 460;
      audio.sfx('rubble', { pan: -0.8, gain: 1 });
      game.fx.shake(3, 260);
    }
    if (this.haze < 0 && this.wait < 0) {
      this.haze = 170;
      dust(game, this.front + 26 + Math.random() * 20, game.room.floorBelow(Math.max(20, this.front + 30), player.y - 30), 0.9 + Math.random() * 0.8);
    }
    if (player.x < this.front + 16 && overrun(player, this.front - 40)) this.front = player.x - SLIDE.retreatPx;
    this.draw(delta);
  }

  /** Se cierra sobre la salida. */
  close(): void {
    this.front = this.game.player.x - 40;
    this.draw(16);
  }

  private draw(delta: number): void {
    const { game, front } = this;
    const base = game.player.y + 26;
    this.shade.setPosition(front - 16, 0).setDisplaySize(Math.max(1, front + 300), game.room.heightPx);
    for (const rock of this.rocks) {
      const hop = Math.abs(Math.sin(game.time.now / 170 + rock.phase)) * 9;
      rock.image.setPosition(front - rock.back, base - rock.up - hop);
      rock.image.angle += delta * rock.turn;
    }
  }
}

/** Llegan a la boca, salen a la luz y la montaña la tapa. */
async function leave(game: GameScene, wave: Slide): Promise<void> {
  const { player, miri } = game;
  player.frozen = true;
  game.combat.hazards.clear();
  state.set('vein.out');
  if (miri) void miri.runTo(SLIDE.mouth * TILE + 6);
  await player.walkTo(SLIDE.mouth * TILE);
  miri?.body.setEnable(false);
  await Promise.all((miri ? [player, miri] : [player]).map((figure) => intoShadow(game, figure)));
  audio.sfx('boom');
  game.fx.shake(12, 900);
  wave.close();
  for (let i = 0; i < 5; i++) {
    const x = (SLIDE.mouth - 4 + i * 2) * TILE;
    const rock = game.add.image(x, 7 * TILE, ATLAS, `fx/boulder/${2 + (i % 2)}`).setDepth(DEPTH.front + 2).setScale(1.6);
    game.tweens.add({ targets: rock, y: BEAM.row * TILE - 16 - (i % 2) * 26, angle: 200, duration: 380 + i * 60, ease: 'Quad.in', onComplete: () => dust(game, x, BEAM.row * TILE, 1.6) });
  }
  await game.wait(1300);
  state.healFully();
  state.save({ room: 'y_bell', spawn: 'stage' });
  game.travel({ room: 'y_bell', spawn: 'stage', by: 'fade' });
}

export const caveinStories: Record<string, Story> = { ba_beam: beam, ba_run: run };
