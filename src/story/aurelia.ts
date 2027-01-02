/** La casa Vantorre, capítulo 12.1: el vestíbulo, las cuatro alas, los que trabajan ahí y lo que contesta cada pueblo. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { TextKey } from '../i18n';
import { BOSS_XP, CORE_XP } from '../data/skills';
import type { Boss } from '../entities/boss';
import { Board, China, Hedge, Indexer } from '../entities/bosses/guardians';
import type { GameScene } from '../scenes/game';
import { gainXp } from '../systems/progress';
import { addBoss, bossFight } from './bosses';
import { reveal } from './endings';
import { stage } from './headcount';
import type { Story } from './index';
import { release } from './stands';
import { talkOnce, teach } from './undercity';
import { walk } from './walking';

const put = (game: GameScene, frame: string, x: number, y: number, depth = 2): Phaser.GameObjects.Image => game.add.image(x * TILE, y * TILE + 1, ATLAS, `prop/${frame}`).setOrigin(0.5, 1).setDepth(DEPTH.prop + depth);

// ------------------------------------------------- en todas las salas

/** Dónde se oye cada respuesta. Entre las cuatro alas y la que sigue están los nueve lugares, se hagan en el orden que se hagan. */
const ANSWERS: readonly { room: string; n: number; helped: readonly string[] }[] = [
  { room: 'hu_swans', n: 1, helped: ['bath', 'lamps', 'loose'] }, { room: 'lb_quiet', n: 2, helped: ['shift', 'nobody', 'other'] }, { room: 'ck_ovens', n: 3, helped: ['buckets', 'nela', 'leaks'] },
  { room: 'sn_carriage', n: 4, helped: ['seeds', 'helmets', 'tone', 'saws'] }, { room: 'hu_dome', n: 5, helped: ['lampers', 'dinner', 'nap'] }, { room: 'lb_rafters', n: 6, helped: ['felt', 'bats', 'stone'] },
  { room: 'ck_plates', n: 7, helped: ['sleeve', 'vials', 'reports'] }, { room: 'sn_ice', n: 8, helped: ['line2', 'hands', 'toll', 'shifts'] }, { room: 'sv_hall', n: 9, helped: ['cannons', 'onflag', 'captains'] },
];

/** A quién ayudó Rook: ahí contestan dos. */
export const helped = (n: number): boolean => ANSWERS.some((item) => item.n === n && item.helped.some((quest) => state.has(`quest.${quest}`)));

function answer(game: GameScene): void {
  const here = ANSWERS.find(({ room }) => room === game.room.def.id);
  if (!here || state.has(`C12-ans-${here.n}`)) return;
  void game.wait(3400).then(async () => {
    if (!game.once(`C12-ans-${here.n}`)) return;
    audio.sfx('hum');
    await game.ui.bark(`C12-ans-${here.n}`);
    if (helped(here.n)) await game.ui.bark(`C12-plus-${here.n}`);
    if (!ANSWERS.every(({ n }) => state.has(`C12-ans-${n}`))) return;
    state.set('spare.all');
    state.keep();
    await game.ui.bark('C12-ans-all');
  });
}

/** Dónde se esconde Eusebio: es un camaleón, y lleva treinta años practicando. */
const HIDING: readonly (readonly [room: string, x: number, y: number, n: number])[] = [['hu_dome', 54, 30, 1], ['lb_stacks', 26 + 42, 30, 2], ['ck_plates', 41, 22, 3], ['sn_cloak', 48, 38, 4]];

function hiding(game: GameScene): void {
  const spot = HIDING.find(([room, , , n]) => room === game.room.def.id && !state.data.pickups.includes(`euse.${n}`));
  if (!spot || !state.has('C12-lid')) return;
  const [, x, y, n] = spot;
  const he = game.things.addPerson('eusebio', x, y).setAlpha(0.16).setDepth(DEPTH.prop + 8);
  game.tweens.add({ targets: he, alpha: 0.26, duration: 1400, yoyo: true, repeat: -1 });
  const found = game.things.add({ x: x * TILE, y: y * TILE, range: 22, label: 'ui.look', run: async () => {
    game.things.remove(found);
    game.tweens.killTweensOf(he);
    game.tweens.add({ targets: he, alpha: 1, duration: 300 });
    state.collect(`euse.${n}`, 'item');
    await game.talk('C12-euse');
    state.keep();
    game.tweens.add({ targets: he, alpha: 0, duration: 900, onComplete: () => he.destroy() });
  } });
}

/** Lo que la casa dejó encendido para nadie en otros lugares: aparece cuando Rook aprende a verlo. */
const FAR_LIGHTS: readonly (readonly [room: string, kind: 'gear' | 'core', id: string, x: number, y: number])[] = [
  ['plaza', 'core', 'core.nobody1', 58, 19], ['g_inn', 'core', 'core.nobody2', 60, 22], ['s_square', 'core', 'core.nobody3', 24, 22], ['mi_square', 'core', 'core.nobody4', 14, 19],
  ['gr_stand', 'gear', 'gear.nobody1', 72, 21], ['y_square', 'gear', 'gear.nobody2', 60, 19],
];

/** En la víspera, en cada pueblo hay alguien despierto. */
const AWAKE: readonly (readonly [room: string, who: string, n: number])[] = [['plaza', 'olmo', 1], ['g_inn', 'dunia', 2], ['s_square', 'celia', 3], ['n_square', 'rufina', 4], ['e_pier', 'candida', 5], ['y_square', 'vera', 6], ['pr_square', 'remedios', 7], ['mi_square', 'nela', 8], ['gr_stand', 'marga', 9]];

function sleepless(game: GameScene): void {
  const here = AWAKE.find(([room]) => room === game.room.def.id);
  if (!here || !state.has('C12-again')) return;
  const [, who, n] = here;
  if (state.has(`C12-last-${n}`)) return;
  const { beacon } = game.room.def;
  const person = game.things.npcs.get(who) ?? (beacon && game.things.addPerson(who, beacon.x + 4, beacon.y, true));
  if (!person) return;
  const spot = { get x() { return person.x; }, get y() { return person.y; }, range: 24, label: 'ui.talk' as const, run: async () => {
    game.things.remove(spot);
    await game.talk(`C12-last-${n}`);
    state.set(`C12-last-${n}`);
    if (AWAKE.every(([, , k]) => state.has(`C12-last-${k}`))) state.set('last.all');
    state.keep();
  } };
  game.things.prefer(spot);
}

/** Lo del capítulo 12 que puede pasar en cualquier sala. */
export function buildAurelia(game: GameScene): void {
  const { id } = game.room.def;
  answer(game);
  hiding(game);
  sleepless(game);
  if (state.has('C12-share')) for (const [room, kind, name, x, y] of FAR_LIGHTS) if (room === id && !state.data.pickups.includes(name)) farLight(game, kind, name, x, y);
  if (id === 'plaza' && state.has('C12-eve-2')) station(game);
  if (id === 'lantern' && state.has('C12-again')) put(game, 'coatrack', 54, 19, 3);
}

/** Una carga que alumbraba un rincón vacío. */
function farLight(game: GameScene, kind: 'gear' | 'core', id: string, x: number, y: number): void {
  const orb = game.add.image(x * TILE, y * TILE - 20, ATLAS, 'fx/share/0').setDepth(DEPTH.item);
  game.tweens.add({ targets: orb, y: orb.y - 5, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  const spot = game.things.add({ x: orb.x, y: y * TILE, range: 20, label: 'ui.look', run: () => {
    game.things.remove(spot);
    orb.destroy();
    const { extraLife } = state.collect(id, kind);
    audio.sfx('ability');
    game.fx.spark(orb.x, orb.y);
    if (kind === 'gear') game.ui.toast(extraLife ? 'ui.gears' : 'ui.gear', extraLife ? '' : ` ${state.gears % 4}/4`);
    else {
      game.ui.toast('skills.xp', ` +${CORE_XP}`);
      for (const weapon of state.weapons) gainXp(game, weapon, CORE_XP);
    }
    state.keep();
  } });
}

/** El funicular sale de detrás de la plaza. Siempre estuvo ahí. La puerta es una salida de la sala; aquí solo se dibuja. */
function station(game: GameScene): void {
  const [x, y] = [18.6, 19];
  put(game, 'sign12/0', x + 1.8, y, 3);
  put(game, 'doorframe', x, y, 2);
}

// ------------------------------------------------------- el funicular

const base: Story = (game) => {
  if (game.once('C12-title')) void game.wait(500).then(() => game.ui.titleCard('chapter.12', 'chapter.12a.sub', 3));
  if (state.has('C12-ride')) return;
  // Quien ya habló con Hipólito puede subir.
  void game.until(() => state.has('C12-hipolito-1')).then(() => {
    state.set('C12-ride');
    state.keep();
  });
};

const rise: Story = (game) => {
  if (!state.has('C12-stop')) void game.wait(900).then(async () => {
    game.fx.shake(5, 420);
    audio.sfx('clank');
    if (game.once('C12-stop')) await game.talk('C12-stop');
  });
};

// ------------------------------------------------------- el vestíbulo

const WINGS = ['hedge.dead', 'index.dead', 'china.dead', 'board.dead'] as const;
const opened = (): number => WINGS.filter((flag) => state.has(flag)).length;

const hall: Story = (game) => {
  const { player, ui } = game;
  if (!state.has('C12-open')) for (let k = 0; k < 3; k++) game.add.image(52 * TILE, (22.4 + k * 0.7) * TILE, ATLAS, 'prop/chalkmark').setScale(1.4, 0.5).setDepth(DEPTH.prop + 6);
  put(game, 'door12/4', 52, 25, 2);
  if (state.has('C12-again') && !state.has('C12-again.said')) {
    state.set('C12-again.said');
    return void game.wait(1200).then(() => ui.bark('C12-again'));
  }
  if (!state.has('C12-share')) return void game.wait(900).then(() => learn(game));
  if (opened() >= 2) state.set('wings.two');
  if (opened() >= 2 && !state.has('C12-mr-6')) {
    game.locked = player.frozen = true;
    return void game.wait(700).then(async () => {
      audio.sfx('knock');
      await game.wait(260);
      audio.sfx('knock');
      await game.talk('C12-door-second');
      state.save({ room: 'mr_room', spawn: 'bed' });
      await ui.interlude('room.mr_room', 'time.fourteen');
      game.travel({ room: 'mr_room', spawn: 'bed', by: 'fade' });
    });
  }
  if (opened() < 4 || state.has('C12-open')) return;
  game.locked = player.frozen = true;
  void game.wait(800).then(async () => {
    game.cameras.main.pan(52 * TILE, 22 * TILE, 1100, 'Sine.easeInOut');
    await game.wait(1200);
    audio.sfx('gust');
    await game.wait(700);
    await game.talk('C12-open');
    state.set('C12-open');
    state.healFully();
    state.save({ room: 've_hall', spawn: 'beacon' });
    await ui.titleCard('chapter.12', 'chapter.12b.sub', 3);
    game.travel({ room: 've_hall', spawn: 'center', by: 'fade' });
  });
};

/** El guantelete no era un arma. */
async function learn(game: GameScene): Promise<void> {
  const { player, ui } = game;
  player.frozen = true;
  game.locked = true;
  ui.letterbox(true);
  await player.walkTo(16 * TILE);
  await ui.talk('C12-hall', (line) => line === 3 && player.pose('rook/hold'));
  const glow = game.fx.glow(player.x + 14, player.y - 24, 0.9);
  audio.sfx('maker');
  await game.wait(900);
  await ui.talk('C12-share');
  glow.destroy();
  state.set('C12-share');
  ui.letterbox(false);
  await teach(game, 'share');
  state.save({ room: 've_hall', spawn: 'beacon' });
  // Las tomas ya estaban en la pared: ahora se pueden usar.
  game.travel({ room: 've_hall', spawn: 'left', by: 'fade' });
}

// ----------------------------------------------------------- las alas

interface Guard {
  flag: string;
  talk: string;
  title: TextKey;
  hint: TextKey;
  make: (game: GameScene) => Boss;
  after: (game: GameScene) => Promise<void>;
}

/** Los cuatro se pelean igual: se presentan una vez, se rinden, y la sala queda en paz. */
const guard = ({ flag, talk, title, hint, make, after }: Guard): Story => (game) => {
  if (state.has(flag)) return void put(game, `spent/${flag.split('.')[0] ?? ''}`, 20, 19, 3);
  const boss = addBoss(game, make(game));
  void bossFight(game, { boss, flag, subtitle: title, intro: talk, hint, xp: BOSS_XP.major, music: 'guardian', after: 'none', quiet: true }).then(async () => {
    const { ui, shares } = game;
    shares?.lose();
    stage(game, 14, 1);
    put(game, `spent/${flag.split('.')[0] ?? ''}`, 20, 19, 3);
    await reveal(game);
    await after(game);
    state.set(`${talk}-end`);
    ui.letterbox(false);
    const [name, text] = GIFT[flag] ?? [];
    if (name && text) await ui.abilityCard(name, text, 'ui.technique');
    state.keep();
    release(game);
    audio.music(game.room.def.music);
  });
};

const GIFT: Readonly<Record<string, readonly [TextKey, TextKey]>> = {
  'hedge.dead': ['skill.bloom', 'skill.bloom.text'], 'index.dead': ['skill.comma', 'skill.comma.text'], 'china.dead': ['skill.service', 'skill.service.text'], 'board.dead': ['skill.quorum', 'skill.quorum.text'],
};

const sockets = (game: GameScene, ...at: number[]) => at.map((i) => {
  const socket = game.shares?.sockets[i];
  if (!socket) throw new Error('Falta una toma en la arena');
  return socket;
});

const hedge = guard({ flag: 'hedge.dead', talk: 'C12-hedge', title: 'boss.hedge.sub', hint: 'hint.hedge', make: (game) => new Hedge(game, 28 * TILE, sockets(game, 0, 1)), after: async (game) => {
  const { player, ui } = game;
  player.pose('rook/hammer');
  await game.wait(900);
  player.pose('rook/idle');
  audio.sfx('creak');
  await ui.talk('C12-hedge-end');
} });

const index = guard({ flag: 'index.dead', talk: 'C12-index', title: 'boss.index.sub', hint: 'hint.index', make: (game) => new Indexer(game, 20 * TILE), after: async (game) => {
  for (let i = 0; i < 6; i++) {
    audio.sfx('clank');
    await game.wait(150 + i * 40);
  }
  await game.ui.talk('C12-index-end');
} });

const china = guard({ flag: 'china.dead', talk: 'C12-china', title: 'boss.china.sub', hint: 'hint.china', make: (game) => new China(game, 28 * TILE, ...(sockets(game, 0, 1) as [ReturnType<typeof sockets>[number], ReturnType<typeof sockets>[number]])), after: async (game) => {
  const plate = game.add.image(20 * TILE, 18.4 * TILE, ATLAS, 'fx/plate/0').setDepth(DEPTH.fx).setScale(1.4);
  game.tweens.add({ targets: plate, angle: 1080, duration: 1700, ease: 'Quad.out' });
  audio.sfx('glint');
  const he = game.things.addPerson('eusebio', 34, 19, true);
  await walk(game, he, 'eusebio', 21, 1700);
  await game.ui.talk('C12-china-end');
} });

const board = guard({ flag: 'board.dead', talk: 'C12-board', title: 'boss.board.sub', hint: 'hint.board', make: (game) => new Board(game, sockets(game, 0, 1, 2, 3, 4, 5, 6, 7)), after: async (game) => {
  game.shares?.sockets.forEach((chair) => chair.set(false));
  audio.sfx('lampOff');
  await game.wait(900);
  await game.ui.talk('C12-board-end');
} });

/** Nadie le había preguntado el nombre dos veces. */
const table: Story = (game) => {
  const { things, player, ui } = game;
  const auditor = things.addPerson('auditor', 40, 19, true).play('auditor/sit');
  if (state.has('C12-auditor')) return void things.addPerson('ines', 38.4, 19, false).play('ines/write');
  game.when(27, () => void meet());
  async function meet(): Promise<void> {
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    const ines = things.addPerson('ines', 18, 19);
    await player.walkTo(30 * TILE);
    void walk(game, ines, 'ines', 32.6, 1900);
    await game.wait(1900);
    await ui.talk('C12-auditor', (line) => {
      if (line === 2) player.face(1);
      if (line === 6) void walk(game, ines, 'ines', 38.4, 1100).then(() => ines.play('ines/write'));
    });
    await game.wait(900);
    auditor.setFlipX(true);
    await ui.talk('C12-sheets');
    for (const flag of ['C12-auditor', 'C12-sheets']) state.set(flag);
    state.keep();
    release(game);
  }
};

/** Una mano que firma, y otra que seca platos. */
const service: Story = (game) => {
  const { things, player, ui } = game;
  if (state.has('C12-lid')) return;
  const clerk = state.has('C12-counter') ? undefined : things.addPerson('tallyman', 22, 19);
  if (clerk) game.when(16, () => void (async () => {
    player.frozen = true;
    game.locked = true;
    ui.letterbox(true);
    await player.walkTo(18.6 * TILE);
    await ui.talk('C12-counter');
    state.set('C12-counter');
    await ui.closeCurtain('fade');
    clerk.destroy();
    await game.wait(300);
    ui.openCurtain('fade');
    state.keep();
    release(game);
  })());
  game.when(38, () => void (async () => {
    player.frozen = true;
    if (game.once('C12-eusebio-1')) await game.talk('C12-eusebio-1');
    await game.wait(500);
    player.frozen = true;
    await player.walkTo(46 * TILE);
    player.face(-1);
    await game.talk('C12-lid');
    state.set('C12-lid');
    state.keep();
  })());
};

const cloak: Story = (game) => {
  if (state.knows('pack')) return;
  const pack = game.add.image(46 * TILE, 36.6 * TILE, ATLAS, 'item/pack/0').setDepth(DEPTH.prop + 6).setScale(1.3);
  const glow = game.fx.glow(pack.x, pack.y, 0.8);
  const spot = game.things.add({ x: pack.x, y: 38 * TILE, range: 24, label: 'ui.look', run: async () => {
    game.things.remove(spot);
    await game.talk('C12-cloak');
    pack.destroy();
    glow.destroy();
    state.set('C12-cloak');
    await teach(game, 'pack');
    game.ui.hint('hint.pack', 6000);
  } });
};

export const aureliaStories: Record<string, Story> = {
  fu_base: base, fu_rise: rise, ve_hall: hall, hu_gate: (game) => talkOnce(game, 10, 'C12-01'), hu_hedge: hedge, lb_table: table, lb_index: index, ck_service: service, ck_china: china, sn_cloak: cloak, sn_board: board,
};
