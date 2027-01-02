/** La Torre de Dirección, Ossia Flint, el derrumbe y el cierre del capítulo 2. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { COLD_FLAG } from '../core/world';
import type { TileRect } from '../core/types';
import { BOSS_XP } from '../data/skills';
import { tougher } from '../entities/hard';
import { Ossia, PERCHES } from '../entities/bosses/ossia';
import type { GameScene } from '../scenes/game';
import { overrun } from '../systems/pursuit';
import { addBoss, bossFight } from './bosses';
import { reveal } from './endings';
import { ambush } from './forge';
import type { Story } from './index';
import { talkOnce, teach } from './undercity';
import { stride } from './walking';

const facade: Story = (game) => {
  game.fx.motes(0xfff4d0, false, 6);
  talkOnce(game, 8, 'C2-facade');
};

const archive: Story = (game) => talkOnce(game, 8, 'C2-archive');

const hall: Story = (game) => {
  if (!state.has(COLD_FLAG)) talkOnce(game, 8, 'C2-hall');
  ambush(game, { flag: 'hall.one', between: [18, 46], floor: 19, foes: [['bellows', 41, 19], ['slag', 34, 19], ['tallyman', 26, 19]] });
  ambush(game, { flag: 'hall.two', between: [58, 90], floor: 19, foes: [['welder', 84, 19], ['anvil', 74, 11], ['welder', 64, 19]] });
};

const lobby: Story = (game) => {
  if (!state.has(COLD_FLAG)) talkOnce(game, 22, 'C2-lobby');
};

/** El suelo de la oficina: cae en la segunda etapa y el metal ya frío lo reemplaza en la tercera. */
const CARPET: TileRect = [5, 19, 30, 9];
const FURNACE_ROW = 22.5;
const VALVES = [[2.3, 15.6], [37.7, 15.6]] as const;
/** Fuego de la última etapa: dónde empieza, dónde se detiene y a qué paso avanza. */
const SQUEEZE = { from: 1.5, to: 8.5, pxPerSecond: 3.2 } as const;

const office: Story = (game) => {
  const desk = game.add.image(31 * TILE, 19 * TILE + 1, ATLAS, 'prop/desk').setOrigin(0.5, 1).setDepth(DEPTH.prop);
  const plant = game.add.image(35.5 * TILE, 19 * TILE + 1, ATLAS, 'prop/plant').setOrigin(0.5, 1).setDepth(DEPTH.prop);
  if (state.has('ossia.dead')) {
    plant.setAngle(state.has(COLD_FLAG) ? 0 : 90);
    return audio.music('office');
  }
  const stage = state.has('ossia.3') ? 3 : state.has('ossia.2') ? 2 : 1;
  const [column, row] = stage === 2 ? PERCHES[1] : [27, 19];
  const boss = addBoss(game, new Ossia(game, column * TILE, row * TILE, stage));
  let fire: (() => void) | undefined;
  if (stage === 2) {
    // Al reintentar espera sobre la repisa, no cae al horno.
    boss.body.setAllowGravity(false);
    openFurnace();
  }
  if (stage === 3) fire = squeeze(game, boss);
  boss.onStage = (next) => void turn(next);
  void run();

  function openFurnace(): void {
    game.room.setSolid(CARPET, false);
    desk.setVisible(false);
    const pool = game.molten?.pools[0];
    pool?.retune(FURNACE_ROW, FURNACE_ROW);
    for (const [vx, vy] of VALVES) {
      const [x, y] = [vx * TILE, vy * TILE];
      const valve = game.add.image(x, y, ATLAS, 'prop/valve/0').setDepth(DEPTH.prop + 5);
      game.combat.hittables.push({ rect: { x: x - 15, y: y - 15, w: 30, h: 30 }, onHit: () => {
        if (boss.stage !== 2) return;
        game.tweens.add({ targets: valve, angle: valve.angle + 180, duration: 260 });
        pool?.cool();
      } });
    }
  }

  async function turn(next: number): Promise<void> {
    const { player, fx } = game;
    state.set(`ossia.${next}`);
    state.keep();
    player.frozen = true;
    boss.body.setVelocity(0, 0);
    await game.wait(300);
    if (next === 2) {
      for (let i = 0; i < 6; i++) {
        fx.boom((6 + i * 5) * TILE, 19 * TILE, 1.4);
        fx.shake(8, 160);
        audio.sfx('boom');
        await game.wait(80);
      }
      // El destello tapa el derrumbe: cuando se va, el piso ya no está.
      fx.whiteout(520);
      const edge = (player.x < 20 * TILE ? 3 : 37) * TILE;
      player.body.reset(edge, 19 * TILE);
      Object.assign(player.safe, { x: edge, y: 19 * TILE });
      boss.body.setAllowGravity(false);
      boss.body.reset(PERCHES[1][0] * TILE, PERCHES[1][1] * TILE);
      openFurnace();
    } else {
      game.molten?.pools[0]?.retune(25, 25);
      game.room.setSolid(CARPET, true);
      const column = Math.min(30, Math.max(10, player.x / TILE));
      if (player.y > 18.9 * TILE) player.body.reset(column * TILE, 19 * TILE);
      boss.body.reset(20 * TILE, 19 * TILE);
      boss.body.setAllowGravity(true);
      fx.whiteout(520);
      audio.sfx('splash');
    }
    await game.talk(next === 2 ? 'C2-12-two' : 'C2-12-three');
    if (next === 3) fire = squeeze(game, boss);
    game.ui.hint(next === 2 ? 'hint.ossia2' : 'hint.ossia3', 9000);
  }

  async function run(): Promise<void> {
    const { player } = game;
    if (!state.has('ossia.beaten')) await bossFight(game, { boss, flag: 'ossia.beaten', music: 'boss', subtitle: 'boss.ossia.sub', intro: 'C2-12', hint: stage === 3 ? 'hint.ossia3' : stage === 2 ? 'hint.ossia2' : 'hint.ossia', xp: BOSS_XP.major, quiet: true, after: 'none' });
    else boss.destroy();
    fire?.();
    game.locked = true;
    plant.setAngle(90);
    const ossia = game.things.addPerson('ossia', 32, 19, true);
    ossia.play('ossia/tired');
    player.frozen = true;
    if (player.x > 29 * TILE) player.body.reset(28 * TILE, 19 * TILE);
    player.face(1);
    await reveal(game);
    await game.talk('C2-12-end');
    plant.setAngle(0);
    await teach(game, 'lance');
    state.set('ossia.dead');
    state.healFully();
    state.save({ room: 'f_escape', spawn: 'left' });
    game.travel({ room: 'f_escape', spawn: 'left', by: 'right' });
  }
};

/** Dos muros de fuego que se acercan despacio. Devuelve cómo apagarlos. */
function squeeze(game: GameScene, boss: Ossia): () => void {
  const { widthPx } = game.room;
  const [left, right] = [1, -1].map((side) => [0, 1].map((i) => game.add.sprite(0, 19 * TILE + 2, ATLAS, 'fx/fire/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setFlipX(side < 0).setAlpha(i ? 0.6 : 1).play({ key: 'fx/fire', startFrame: i })));
  let at = SQUEEZE.from * TILE;
  let on = true;
  listen(game, 'update', () => {
    if (!on) return;
    if (!game.player.frozen) at = Math.min(SQUEEZE.to * TILE, at + (SQUEEZE.pxPerSecond * game.game.loop.delta) / 1000);
    left?.forEach((sprite, i) => (sprite.x = at - i * 20));
    right?.forEach((sprite, i) => (sprite.x = widthPx - at + i * 20));
    boss.bounds = { left: at + 24, right: widthPx - at - 24 };
    if (game.player.frozen) return;
    for (const x of [at, widthPx - at]) game.combat.hazards.strike({ x: x < widthPx / 2 ? 0 : x - 8, y: 0, w: x < widthPx / 2 ? x + 8 : widthPx - x + 8, h: 19 * TILE }, x < widthPx / 2 ? 0 : widthPx);
  });
  return () => {
    on = false;
    [...(left ?? []), ...(right ?? [])].forEach((sprite) => sprite.destroy());
  };
}

// --------------------------------------------------------------- escape

const FRONT = { speed: 92, startPx: -90, waitMs: 1800, retreatPx: 170 } as const;
/** En Difícil sale antes, avanza más rápido y, si Rook le saca ventaja, acelera hasta volver a pisarle los talones. */
const FRONT_HARD = { speed: 118, startPx: -40, waitMs: 700, retreatPx: 120, leadPx: 210, rush: 1.5 } as const;
const CAGES = [40, 86, 126] as const;
const CAGE_HITS = 2;
export const SAVED = ['saved.1', 'saved.2', 'saved.3'] as const;
const CREWS = [['worker', 'neighbor'], ['neighbor', 'worker'], ['worker', 'bruno']] as const;

/** Crisol se viene abajo: el fuego avanza desde la oficina y hay tres jaulas en el camino. */
const escape: Story = (game) => {
  game.fx.motes(0xff9a4a, true, 14);
  if (state.has(COLD_FLAG)) return audio.music('chamber');
  game.locked = true;
  CAGES.forEach((column, i) => addCage(game, column, i));
  const wall = game.add.rectangle(0, 0, 10, game.room.heightPx, 0xb8381c, 0.85).setOrigin(1, 0).setDepth(DEPTH.fx);
  const flames = [0, 1, 2].map((i) => game.add.sprite(0, 19 * TILE + 2, ATLAS, 'fx/fire/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setScale(1, 1.7).play({ key: 'fx/fire', startFrame: i % 2 }));
  const fire = tougher<typeof FRONT | typeof FRONT_HARD>(FRONT, FRONT_HARD);
  let front: number = fire.startPx;
  let wait: number = fire.waitMs;
  let quake = 0;
  listen(game, 'update', () => {
    const { player, fx, room } = game;
    const { delta } = game.game.loop;
    if (!player.frozen) {
      wait -= delta;
      quake -= delta;
      const late = 'leadPx' in fire && player.x - front > fire.leadPx ? fire.rush : 1;
      if (wait < 0) front += (fire.speed * late * delta) / 1000;
      if (quake < 0) {
        quake = 900 + Math.random() * 900;
        fx.shake(4, 300);
        fx.puff(player.x + (Math.random() - 0.3) * 300, room.heightPx * 0.3, 1.4);
      }
      if (player.x < front + 14 && overrun(player, front - 40, 'fire')) front = player.x - fire.retreatPx;
    }
    wall.setPosition(front, 0).setDisplaySize(Math.max(1, front + 200), room.heightPx);
    flames.forEach((flame, i) => (flame.x = front - 4 - i * 14));
  });
  if (!state.has('C2-13')) void game.wait(700).then(async () => {
    await game.talk('C2-13');
    state.set('C2-13');
    game.ui.hint('hint.escape', 6000);
  });
  void game.until(() => game.player.x > 170 * TILE && !game.player.frozen).then(() => {
    game.player.frozen = true;
    if (SAVED.every((flag) => state.has(flag))) state.set('saved.all');
    else state.set('saved.some');
    state.set(COLD_FLAG);
    state.healFully();
    state.save({ room: 'g_inn', spawn: 'beacon' });
    game.travel({ room: 'g_inn', spawn: 'beacon', by: 'fade' });
  });
};

const FLEE = { px: 940, ms: 3400 } as const;

function addCage(game: GameScene, column: number, index: number): void {
  const flag = SAVED[index] ?? SAVED[0];
  const x = column * TILE;
  if (state.has(flag)) return;
  const crew = (CREWS[index] ?? []).map((id, i): Phaser.GameObjects.Sprite => game.things.addPerson(id, column - 0.6 + i * 1.3, 19));
  const cage = game.add.image(x, 19 * TILE + 1, ATLAS, 'prop/cage').setOrigin(0.5, 1).setDepth(DEPTH.npc + 1);
  let hits = 0;
  game.combat.hittables.push({ rect: { x: x - 28, y: 19 * TILE - 66, w: 56, h: 66 }, onHit: (charged?: boolean) => {
    if (state.has(flag)) return;
    hits += charged ? CAGE_HITS : 1;
    audio.sfx('clank');
    game.tweens.add({ targets: cage, x: { from: x + 3, to: x }, duration: 120 });
    if (hits < CAGE_HITS) return;
    state.set(flag);
    audio.sfx('gate');
    game.fx.boom(x, 18 * TILE, 1.2);
    cage.destroy();
    game.ui.toast('ui.freed', ` ${SAVED.filter((id) => state.has(id)).length}/${SAVED.length}`);
    // Corren más rápido que Rook, hasta perderse de vista.
    crew.forEach((person, i) => {
      const id = person.frame.name.split('/')[0] ?? '';
      void game.wait(i * 130).then(() => stride(game, person, id, person.x + FLEE.px, FLEE.ms)).then(() => person.destroy());
    });
  } });
}

// --------------------------------------------------------------- cierre

/** Los obreros llegan al Parador. Devuelve true si la escena ocurre ahora. */
export function reachInn(game: GameScene): boolean {
  if (!state.has(COLD_FLAG) || state.has('C2-14')) return false;
  const { player, ui } = game;
  player.frozen = true;
  const crowd = [[24, 'neighbor'], [26, 'worker'], [66, 'neighbor'], [72, 'worker'], [75, 'neighbor'], [58, 'worker']] as const;
  crowd.forEach(([x, id]) => game.things.addPerson(id, x, 22, x > 50));
  ui.letterbox(true);
  audio.music('miri');
  void game.wait(900).then(async () => {
    await ui.talk('C2-14');
    const ending = state.has('saved.all') ? 'C2-14-saved' : 'C2-14-lost';
    await ui.talk(ending);
    state.set(ending);
    state.set('C2-14');
    state.save({ room: 'lantern', spawn: 'beacon' });
    game.travel({ room: 'lantern', spawn: 'beacon', by: 'fade' });
  });
  return true;
}

/** Miri quita un alfiler del mapa y termina el capítulo. */
export function countSeven(game: GameScene): boolean {
  if (!state.has('C2-14') || state.has('C2-15')) return false;
  const { player, ui } = game;
  player.frozen = true;
  void game.wait(700).then(async () => {
    await player.walkTo(43.5 * TILE);
    player.face(1);
    ui.letterbox(true);
    await ui.talk('C2-15');
    state.set('C2-15');
    state.set('ch2.done');
    state.save({ room: 'lantern', spawn: 'beacon' });
    await game.wait(500);
    await ui.titleCard('chapter.2.end', 'chapter.2.end.sub', 3);
    ui.letterbox(false);
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  });
  return true;
}

export const towerStories: Record<string, Story> = { t_facade: facade, t_archive: archive, t_hall: hall, t_lobby: lobby, t_office: office, f_escape: escape };
