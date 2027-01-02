/** Alcanza, capítulo 12.2: la víspera, el tramo de Miri, Varro, MERIDIAN, el pasillo a oscuras y la decisión. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import type { SfxId } from '../audio/sfx';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Meridian } from '../entities/bosses/meridian';
import { Varro } from '../entities/bosses/varro';
import type { TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import type { Hittable } from '../systems/combat';
import { input } from '../systems/input';
import type { Socket } from '../systems/shares';
import { Verdict } from '../ui/verdict';
import { addBoss, bossFight } from './bosses';
import type { Gate } from './devices';
import { reveal } from './endings';
import { closeUp, stage } from './headcount';
import type { Story } from './index';
import { release } from './stands';
import { talkOnce } from './undercity';
import { walk } from './walking';

const FLOOR = 19;
const put = (game: GameScene, frame: string, x: number, y = FLOOR, depth = 2): Phaser.GameObjects.Image => game.add.image(x * TILE, y * TILE + 1, ATLAS, `prop/${frame}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + depth);

// ---------------------------------------------------------- la víspera

/** Noche dos: Barnaby dibuja, Inés reconoce la letra y Pip ya les escribió a todos. Devuelve true si la escena ocurre ahora. */
export function eveOfHeights(game: GameScene): boolean {
  if (!state.has('ch11.done') || state.has('C12-eve-2')) return false;
  const { things, player, ui } = game;
  stage(game, 41, -1);
  const barnaby = things.npcs.get('barnaby')?.setPosition(36.4 * TILE, 17 * TILE);
  barnaby?.play('barnaby/sit').setFlipX(false);
  // Pip entra por la derecha: por la izquierda está la tarima.
  const pip = things.npcs.get('pip')?.setPosition(62 * TILE, 19 * TILE).setFlipX(true);
  const ines = things.npcs.get('ines')?.setPosition(39.2 * TILE, 17 * TILE).setFlipX(true);
  void game.wait(1200).then(async () => {
    await ui.interlude('room.lantern', 'time.night2');
    ui.openCurtain('fade');
    await game.wait(900);
    await ui.talk('C12-eve-1', (line) => line === 4 && ines?.play('ines/idle'));
    state.set('C12-eve-1');
    await game.wait(500);
    if (pip) await walk(game, pip, 'pip', 43.6, 2300);
    pip?.setFlipX(true);
    player.face(1);
    await ui.talk('C12-eve-2');
    state.set('C12-eve-2');
    state.healFully();
    state.save({ room: 'lantern', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

// ----------------------------------------------------- el tramo de Miri

/** Ruidos que suben por las cañerías: la pelea que se acaba de jugar, oída desde el otro lado. */
function plumbing(game: GameScene): void {
  const sounds: readonly SfxId[] = ['clank', 'boom', 'glint', 'knock', 'rubble', 'clank'];
  let next = 2600;
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    next -= Math.min(40, game.game.loop.delta);
    if (next > 0) return;
    next = 3200 + Math.random() * 4200;
    audio.sfx(sounds[Math.floor(Math.random() * sounds.length)] ?? 'clank');
    game.fx.shake(1, 160);
  });
}

const bedroom: Story = (game) => {
  plumbing(game);
  if (state.has('C12-mr-1')) return;
  const { player, ui } = game;
  player.frozen = true;
  ui.letterbox(true);
  void game.wait(1500).then(async () => {
    audio.sfx('boom');
    game.fx.shake(2, 300);
    await game.wait(900);
    await ui.talk('C12-mr-1');
    state.set('C12-mr-1');
    ui.letterbox(false);
    player.frozen = false;
  });
};

const chute: Story = (game) => {
  plumbing(game);
  talkOnce(game, 6, 'C12-mr-2');
  void game.until(() => game.player.y > 34 * TILE && game.player.grounded).then(() => {
    if (game.once('C12-mr-3')) void game.talk('C12-mr-3');
  });
};

const walls: Story = (game) => {
  plumbing(game);
  talkOnce(game, 14, 'C12-mr-4');
};

/** Podría irse. */
const mail: Story = (game) => {
  const { player, ui, cameras: { main } } = game;
  game.when(38, () => void (async () => {
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(42 * TILE);
    const glow = game.fx.glow(44 * TILE, 15 * TILE, 1.6);
    game.gloom?.lights.push({ x: 46 * TILE, y: 15 * TILE, r: 150, on: true });
    await ui.talk('C12-mr-5', (line) => {
      if (line === 2) main.pan(52 * TILE, main.midPoint.y, 900, 'Sine.easeInOut');
    });
    glow.destroy();
    await ui.closeCurtain('fade');
    audio.sfx('door');
    await game.wait(700);
    await ui.talk('C12-mr-6');
    audio.sfx('clank');
    for (const flag of ['C12-mr-5', 'C12-mr-6']) state.set(flag);
    state.healFully();
    state.save({ room: 've_hall', spawn: 'beacon' });
    ui.letterbox(false);
    game.travel({ room: 've_hall', spawn: 'beacon', by: 'fade' });
  })());
};

// -------------------------------------------------------------- Varro

/** Sigue sumando. No le da. */
function counting(game: GameScene): void {
  put(game, 'sumdesk', 24.6, FLOOR, 5);
  game.add.sprite(24.6 * TILE, FLOOR * TILE, ATLAS, 'varro12/sit/0').setOrigin(0.5, 74 / 76).setDepth(DEPTH.npc).play('varro12/sit');
}

const office: Story = (game) => {
  if (!state.has('C12-02-end')) return void accounts(game);
  // En la víspera el sillón está vacío: los de Brakk ya se lo llevaron.
  if (state.has('C12-04')) return void put(game, 'sumdesk', 24.6, FLOOR, 5);
  counting(game);
  drawer(game);
};

async function accounts(game: GameScene): Promise<void> {
  const { ui, player } = game;
  let gates: readonly Gate[] | undefined;
  const held = (): { gates?: readonly Gate[] } => (gates ? { gates } : {});
  const next = { more: true, quiet: true, stays: (still: { destroy: () => void }): void => still.destroy(), music: 'varro', xp: 0 } as const;
  if (!state.has('varro.counted')) gates = await bossFight(game, { ...next, boss: addBoss(game, new Varro(game, 28 * TILE, 0)), flag: 'varro.counted', subtitle: 'boss.varro.sub', intro: 'C12-02', hint: 'hint.varro1' });
  if (!state.has('varro.seized')) {
    const boss = addBoss(game, new Varro(game, 28 * TILE, 1));
    player.frozen = true;
    await game.wait(500);
    if (game.once('C12-02-two')) await game.talk('C12-02-two');
    gates = await bossFight(game, { ...next, boss, flag: 'varro.seized', subtitle: 'boss.varro.two', hint: 'hint.varro2', ...held() });
  }
  const boss = addBoss(game, new Varro(game, 28 * TILE, 2));
  player.frozen = true;
  await game.wait(500);
  if (game.once('C12-02-three')) await game.talk('C12-02-three');
  const SUMS = ['C12-sum-1', 'C12-sum-2', 'C12-sum-3', 'C12-sum-4'] as const;
  let said = 0;
  boss.onSum = (n) => {
    if (n % 2 === 1 && said < 8) void ui.bark(SUMS[said++ % SUMS.length] ?? SUMS[0]);
  };
  await bossFight(game, { boss, flag: 'varro.dead', subtitle: 'boss.varro.three', hint: 'hint.varro3', xp: BOSS_XP.major, music: 'varro', after: 'none', quiet: true, ...held() });
  stage(game, 17, 1);
  counting(game);
  await reveal(game);
  await game.wait(700);
  await ui.talk('C12-02-end');
  state.set('C12-02-end');
  state.save({ room: 'sv_office', spawn: 'left' });
  release(game);
  audio.music('senate');
  drawer(game);
}

/** Cartas atadas con cinta azul. Una no era para Miri. */
function drawer(game: GameScene): void {
  if (state.data.pickups.includes('item.elia')) return;
  const spot = game.things.add({ x: 31 * TILE, y: FLOOR * TILE, range: 24, label: 'ui.look', run: async () => {
    game.things.remove(spot);
    await game.talk('C12-drawer');
    state.set('C12-drawer');
    state.collect('item.elia', 'item');
    state.keep();
  } });
}

// ----------------------------------------------------------- MERIDIAN

const core: Story = (game) => {
  if (state.has('C12-03-end')) return void game.add.image(20 * TILE, 12 * TILE, ATLAS, 'meridian/off/0').setDepth(DEPTH.prop + 4);
  void certainty(game);
};

async function certainty(game: GameScene): Promise<void> {
  const { ui, player, shares } = game;
  if (!shares) return;
  let gates: readonly Gate[] | undefined;
  const held = (): { gates?: readonly Gate[] } => (gates ? { gates } : {});
  const next = { more: true, quiet: true, stays: (still: { destroy: () => void }): void => still.destroy(), music: 'meridian', xp: 0 } as const;
  const cells: Socket[] = Array.from({ length: 8 }, (_, i) => shares.add({ x: Meridian.center(i) / TILE, y: FLOOR, on: ![1, 4, 6].includes(i), look: 'door' }));
  if (!state.has('meridian.1')) {
    const boss = addBoss(game, new Meridian(game, 0, cells));
    cells.forEach((cell) => (cell.onChange = () => boss.settle()));
    if (!state.has('C12-03')) {
      player.frozen = true;
      game.locked = true;
      await game.wait(1100);
      await game.talk('C12-03');
      state.set('C12-03');
      // Solo lo dice si de verdad lo sabe.
      const { shells } = state;
      if (shells !== undefined && state.knows('cannon')) await game.talk(shells ? 'C12-cannon-1' : 'C12-cannon-0');
    }
    gates = await bossFight(game, { ...next, boss, flag: 'meridian.1', subtitle: 'boss.meridian.sub', hint: 'hint.meridian1' });
  }
  shares.lose();
  cells.forEach((cell) => {
    delete cell.onChange;
    cell.set(true);
    cell.sealed = true;
  });
  if (!state.has('meridian.2')) {
    const boss = addBoss(game, new Meridian(game, 1, cells));
    player.frozen = true;
    await game.wait(500);
    if (game.once('C12-03-two')) await game.talk('C12-03-two');
    gates = await bossFight(game, { ...next, boss, flag: 'meridian.2', subtitle: 'boss.meridian.two', hint: 'hint.meridian2', ...held() });
  }
  cells.forEach((cell) => cell.set(false));
  cells.forEach((cell) => (cell.sealed = false));
  const boss = addBoss(game, new Meridian(game, 2, cells));
  player.frozen = true;
  await game.wait(500);
  if (game.once('C12-03-three')) {
    await game.talk('C12-03-three');
    await game.talk('C12-03-eco');
    state.set('C12-03-eco');
  }
  cells.forEach((cell) => (cell.onChange = (on) => {
    if (!on) return;
    cell.sealed = true;
    boss.answered();
  }));
  boss.onCall = (n) => void ui.bark(`C12-roll-${n + 1}`);
  await bossFight(game, { boss, flag: 'meridian.dead', subtitle: 'boss.meridian.three', hint: 'hint.meridian3', xp: BOSS_XP.major, music: 'doubt', after: 'none', quiet: true, ...held() });
  shares.lose();
  await blackout(game, cells);
}

/** Las ocho puertas se llevan la luz, y la casa se apaga entera. */
async function blackout(game: GameScene, cells: readonly Socket[]): Promise<void> {
  const { ui } = game;
  stage(game, 14, 1);
  const sphere = game.add.image(20 * TILE, 12 * TILE, ATLAS, 'meridian/doubt/0').setDepth(DEPTH.prop + 4);
  await reveal(game);
  const night = game.add.rectangle(0, 0, 640, 368, 0x05040c, 1).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.prop + 3).setAlpha(0);
  for (const cell of cells) {
    cell.set(false);
    audio.sfx('lampOff');
    night.setAlpha(Math.min(0.86, night.alpha + 0.11));
    await game.wait(260);
  }
  sphere.setFrame('meridian/off/0');
  const ember = game.fx.glow(sphere.x, sphere.y, 0.7);
  await game.wait(900);
  await ui.talk('C12-03-end');
  game.tweens.add({ targets: ember, alpha: 0.35, duration: 1400 });
  state.set('C12-03-end');
  state.healFully();
  await game.wait(900);
  state.save({ room: 'os_hall', spawn: 'left' });
  ui.letterbox(false);
  game.travel({ room: 'os_hall', spawn: 'left', by: 'fade' });
}

// ------------------------------------------------ el pasillo a oscuras

/** Cosas que hacen ruido: cuál, dónde y cómo suena. */
const NOISY: readonly (readonly [frame: string, sfx: SfxId])[] = [['jar12', 'glint'], ['armor', 'clank'], ['lid12', 'bell'], ['gong12', 'townbell'], ['jar12', 'crack'], ['armor', 'rubble']];
const HALL = { from: 10, to: 142, every: 6.4, door: 149 } as const;

/** Rook camina haciendo ruido a propósito. Desde el fondo contestan. */
const darkness: Story = (game) => {
  const { ui, player, combat, gloom } = game;
  state.banned = ['lamp', 'sound', 'drylight'];
  let [noise, near] = [0, 0];
  if (state.has('C12-dark-end')) near = 3;
  for (let i = 0, x: number = HALL.from; x < HALL.to; i++, x += HALL.every) {
    const [frame, sfx] = NOISY[i % NOISY.length] ?? NOISY[0] ?? ['jar12', 'glint'];
    const thing = put(game, frame, x, FLOOR, 5);
    const target: Hittable = { rect: { x: x * TILE - 14, y: FLOOR * TILE - 52, w: 28, h: 52 }, onHit: () => {
      audio.sfx(sfx);
      noise++;
      gloom?.flash(thing.x, thing.y - 24, 190, 700);
      game.fx.puff(thing.x, thing.y - 8, 0.8);
      game.tweens.add({ targets: thing, angle: { from: i % 2 ? 11 : -11, to: 0 }, duration: 620, ease: 'Bounce.out' });
    } };
    combat.hittables.push(target);
  }
  const knocks = async (loud: number): Promise<void> => {
    for (let i = 0; i < 2; i++) {
      audio.sfx('knock');
      if (loud > 1) game.fx.shake(1, 80);
      gloom?.flash(HALL.door * TILE, 16 * TILE, 60 + loud * 40, 300);
      await game.wait(230);
    }
  };
  const answers = async (step: 1 | 2 | 3): Promise<void> => {
    await game.wait(900);
    await knocks(step);
    if (step < 3) await ui.bark(`C12-dark-${step}`);
    if (step < 3) return;
    state.set('C12-dark-end');
    state.keep();
    open();
  };
  const open = (): void => void game.things.add({ x: HALL.door * TILE, y: FLOOR * TILE, range: 26, label: 'ui.open12', run: () => game.travel({ room: 'os_room', spawn: 'left', by: 'fade' }) });
  put(game, 'door12/4', HALL.door, FLOOR, 4);
  if (near === 3) return open();
  listen(game, 'update', () => {
    if (player.frozen || near === 3) return;
    const need = [3, 6, 9][near] ?? 9;
    const far = [30, 74, 118][near] ?? 118;
    if (noise < need || player.x < far * TILE) return;
    near++;
    void answers(near as 1 | 2 | 3);
  });
  if (game.once('C12-dark')) void game.wait(900).then(() => game.talk('C12-dark')).then(() => ui.hint('hint.loud', 7000));
  else ui.hint('hint.loud', 6000);
};

/** «Eso es una palanca.» */
const found: Story = (game) => {
  const { player, things, ui } = game;
  stage(game, 3, 1);
  const miri = things.addPerson('miri', 15, FLOOR, true).play('miri/lever');
  game.gloom?.lights.push({ x: 13 * TILE, y: 16 * TILE, r: 170, on: true });
  audio.sfx('boom');
  game.fx.shake(6, 260);
  void game.wait(900).then(async () => {
    await player.walkTo(8 * TILE);
    await ui.talk('C12-04', (line) => {
      if (line !== 2) return;
      audio.music('miri');
      closeUp(game, 10.6, FLOOR);
      // El abrazo es de las dos partes. Con la otra apariencia, Miri queda adelante para que no la tape.
      const wide = state.data.bronya === true;
      void walk(game, miri, 'miri', 9.35, 420).then(() => {
        audio.sfx('grip');
        miri.play('miri/hug');
        player.pose('rook/hug');
        if (wide) miri.setDepth(DEPTH.player + 1);
      });
    });
    await game.wait(state.data.bond >= 60 ? 2600 : 1200);
    await ui.talk('C12-04-breath');
    await game.wait(1100);
    miri.play('miri/idle').setDepth(DEPTH.npc);
    player.pose('rook/idle');
    await walk(game, miri, 'miri', 10.4, 500);
    miri.setFlipX(true);
    await ui.talk('C12-04-town');
    await game.wait(600);
    // Al suelo, contra la cama.
    player.pose('rook/sit');
    miri.play('miri/sit');
    await game.wait(900);
    await ui.talk('C12-04-night');
    await game.wait(500);
    await ui.talk('C12-04-room');
    await game.wait(500);
    await ui.talk('C12-04-mail');
    await game.wait(900);
    await ui.talk('C12-04-radio');
    await game.wait(900);
    player.pose('rook/idle');
    miri.play('miri/idle');
    await walk(game, miri, 'miri', 9.6, 350);
    miri.setFlipX(true);
    await game.wait(300);
    miri.play('miri/sign');
    await ui.talk('C12-04-sign');
    miri.play('miri/idle');
    if (state.has('C12-perpetua-3')) await ui.talk('C12-04-key');
    if (state.knows('pack')) await ui.talk('C12-04-pack');
    await game.wait(400);
    await ui.talk('C12-04-go');
    for (const flag of ['C12-04', 'C12-home']) state.set(flag);
    state.addBond(4);
    state.healFully();
    state.save({ room: 've_hall', spawn: 'beacon' });
    audio.music('none');
    ui.letterbox(false);
    game.travel({ room: 'ds_office', spawn: 'left', by: 'fade' });
  });
};

// --------------------------------------------------------- la decisión

/** El arma vieja va en la mano: Bronya apunta sin su fogonazo. */
const aiming = (): string => (state.data.bronya ? 'rook/aim' : 'rook/shoot');
const HOLD_MS = 1100;
/** Sin nadie que apure: después de un rato, Aldric dice algo, una sola vez. */
const QUIET_MS = 12000;

/** El arma está en la mano. La pregunta y las dos teclas quedan en pantalla hasta que alguien elige. No hay reloj ni música. */
function ask(game: GameScene, question: TextKey, quiet = false): Promise<'shoot' | 'lower' | 'quiet'> {
  const verdict = new Verdict(game.ui, question);
  let held = 0;
  let still = 0;
  // Quien venía apretando el botón para pasar el diálogo no decide sin querer.
  let ready = false;
  return new Promise((resolve) => {
    const close = (): void => {
      game.events.off('update', step);
      game.events.off('shutdown', close);
      verdict.destroy();
    };
    const step = (): void => {
      const dt = Math.min(40, game.game.loop.delta);
      ready ||= !input.down('shoot') && !input.down('down');
      held = ready && input.down('shoot') ? held + dt : Math.max(0, held - dt * 3);
      still = held > 0 ? 0 : still + dt;
      verdict.held(held / HOLD_MS);
      const answer = ready && input.pressed('down') ? 'lower' : held >= HOLD_MS ? 'shoot' : quiet && still >= QUIET_MS ? 'quiet' : undefined;
      if (!answer) return;
      close();
      resolve(answer);
    };
    game.events.on('update', step);
    game.events.once('shutdown', close);
  });
}

/** Bajar el arma alcanza con una vez. Para disparar hay que insistir: Miri está en el medio, y no se corre sola. */
async function decide(game: GameScene, miri: Phaser.GameObjects.Sprite): Promise<'rust' | 'dawn'> {
  const { player, ui } = game;
  const pleas = [
    async (): Promise<void> => {
      await ui.talk('C12-05-hold-1');
      if (!state.has('C12-lid')) return;
      miri.play('miri/sign');
      await ui.talk('C12-05-hold-lid');
      miri.play('miri/idle');
    },
    () => ui.talk('C12-05-hold-2', (line) => {
      if (line === 2) void walk(game, miri, 'miri', 29.2, 1500).then(() => miri.setFlipX(true));
    }),
  ];
  let quiet = true;
  for (let told = 0; ; ) {
    const answer = await ask(game, told ? 'verdict.still' : 'verdict.shoot', quiet);
    if (answer === 'lower') return 'dawn';
    if (answer === 'quiet') {
      quiet = false;
      await ui.talk('C12-05-quiet');
    } else {
      const plea = pleas[told++];
      if (!plea) return 'rust';
      quiet = false;
      await plea();
    }
    player.pose(aiming());
    await game.wait(300);
  }
}

const last: Story = (game) => {
  const { player, things, ui, cameras: { main } } = game;
  audio.music('none');
  stage(game, 4, 1);
  const miri = things.addPerson('miri', 2.4, FLOOR);
  const aldric = things.addPerson('aldric', 31, FLOOR, true);
  main.stopFollow().centerOn(20 * TILE, 11 * TILE);
  void game.wait(1300).then(async () => {
    void walk(game, miri, 'miri', 15, 2300);
    await player.walkTo(12 * TILE);
    await game.wait(700);
    await ui.talk('C12-05');
    await game.wait(500);
    // Lo último que vieron los Hacedores, sobre la pared del hombre que quería ser como ellos.
    const wall = new Shadowplay(game);
    await wall.play();
    await ui.talk('C12-05-b');
    await ui.talk('C12-05-cold');
    await ui.talk('C12-05-mother');
    if (state.data.pickups.includes('item.elia')) {
      await ui.talk('C12-05-letter');
      state.set('C12-05-letter');
    }
    if (state.done('count.envelope.4')) await ui.talk('C12-05-reports');
    if (state.has('C12-lid')) await ui.talk('C12-05-lid');
    wall.end();
    await player.walkTo(18.4 * TILE);
    aldric.setFlipX(true);
    audio.sfx('clank');
    const gun = put(game, 'oldgun', 24.4, 16.6, 8);
    await game.wait(900);
    // Del escritorio a la mano: se ve en todo momento.
    gun.setFlipX(true).setPosition(player.x + 22, player.y - 15).setDepth(DEPTH.player + 1);
    player.pose(aiming());
    await ui.talk('C12-05-gun');
    player.pose(aiming());
    // Miri se mete en el medio.
    await walk(game, miri, 'miri', 23, 900);
    miri.setFlipX(true);
    await ui.talk('C12-05-shield');
    state.set('C12-05');
    player.pose(aiming());
    const choice = await decide(game, miri);
    gun.destroy();
    await ending(game, choice, miri, aldric);
  });
};

/** El fin de los Hacedores, en sombras: la fila, el pozo y la luz. */
class Shadowplay {
  private readonly art: Phaser.GameObjects.Graphics;

  constructor(private readonly game: GameScene) {
    this.art = game.add.graphics().setDepth(DEPTH.prop + 1).setAlpha(0);
  }

  async play(): Promise<void> {
    const { game, art } = this;
    game.tweens.add({ targets: art, alpha: 1, duration: 900 });
    audio.sfx('hum');
    for (let scene = 0; scene < 3; scene++) {
      art.clear().fillStyle(0xffe8b0, 0.22).fillRect(40, 48, 560, 180);
      if (scene === 0) for (let i = 0; i < 18; i++) this.figure(80 + i * 26, 214, 1 - (i % 3) * 0.12);
      if (scene === 1) {
        art.fillStyle(0x1a1024, 0.85).fillRect(290, 176, 60, 40).fillRect(284, 170, 72, 8);
        for (const [x, k] of [[196, 1], [232, 0.9], [408, 0.95], [446, 1]] as const) this.figure(x, 214, k);
      }
      if (scene === 2) art.fillStyle(0xffffff, 0.75).fillCircle(320, 150, 70).fillStyle(0xfff0c0, 0.35).fillCircle(320, 150, 118);
      if (scene === 2) audio.sfx('flare');
      await game.wait(scene === 2 ? 1700 : 1900);
    }
  }

  private figure(x: number, y: number, k: number): void {
    this.art.fillStyle(0x1a1024, 0.85).fillCircle(x, y - 44 * k, 7 * k).fillRect(x - 6 * k, y - 38 * k, 12 * k, 38 * k);
  }

  end(): void {
    this.game.tweens.add({ targets: this.art, alpha: 0, duration: 900, onComplete: () => this.art.destroy() });
  }
}

async function ending(game: GameScene, choice: 'rust' | 'dawn', miri: Phaser.GameObjects.Sprite, aldric: Phaser.GameObjects.Sprite): Promise<void> {
  const { player, ui, fx } = game;
  if (choice === 'rust') {
    fx.whiteout(220);
    audio.sfx('missile');
    await game.wait(120);
    await ui.closeCurtain('fade');
    aldric.destroy();
    player.pose('rook/idle');
    miri.setPosition(29 * TILE, FLOOR * TILE).setFlipX(false).play('miri/scared');
    await game.wait(1800);
    ui.openCurtain('fade');
    fx.motes(0x8a8494, true, 6);
    await game.wait(1900);
    await ui.talk('C12-fa-1');
    if (state.data.bond >= 60) await ui.talk('C12-fa-1b');
    await walk(game, miri, 'miri', 21.4, 1500);
    audio.sfx('clank');
    await game.wait(700);
    await walk(game, miri, 'miri', -2, 3600);
    await game.wait(900);
    state.set('C12-rust');
    state.save({ room: 'fa_lantern', spawn: 'left' });
    await ui.interlude('room.lantern', 'time.year');
    ui.letterbox(false);
    return game.travel({ room: 'fa_lantern', spawn: 'left', by: 'fade' });
  }
  player.pose('rook/idle');
  audio.sfx('clank');
  put(game, 'oldgun', 24.4, 16.6, 8);
  await game.wait(1300);
  // Desde aquí la música ya no vuelve al menor.
  audio.music('hope');
  await game.wait(900);
  await ui.talk('C12-fb-1', (line) => {
    if (line === 3) miri.setFlipX(false);
  });
  state.set('C12-dawn');
  state.addBond(6);
  state.save({ room: 'fb_plaza', spawn: 'left' });
  await game.wait(700);
  await ui.interlude('room.plaza', 'time.noon12');
  ui.letterbox(false);
  game.travel({ room: 'fb_plaza', spawn: 'left', by: 'fade' });
}

export const heightStories: Record<string, Story> = {
  mr_room: bedroom, mr_chute: chute, mr_walls: walls, mr_post: mail, sv_maps: (game) => talkOnce(game, 14, 'C12-maps'), sv_office: office, nu_core: core, os_hall: darkness, os_room: found, ds_office: last,
};
