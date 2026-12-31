/** Torres de quema y el Pozo: el reglamento de Mabel, la sala de juntas que cae y la salida que otros ya conocían. */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH, TILE } from '../config/display';
import { ATLAS, FONT } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { PIT_FLAG } from '../core/world';
import { BOSS_XP } from '../data/skills';
import { Mabel } from '../entities/bosses/mabel';
import { type Floor, Varga } from '../entities/bosses/varga';
import { t } from '../i18n';
import { lacking } from '../rush/run';
import type { GameScene } from '../scenes/game';
import { Gloom } from '../systems/gloom';
import { addBoss, bossFight } from './bosses';
import { addMemory } from './devices';
import { reveal } from './endings';
import type { Story } from './index';
import { addDrillFloor } from './refinery';
import { forceMemory } from './station';
import { talkOnce, teach } from './undercity';

const cinders = (game: GameScene): void => {
  if (!state.has(PIT_FLAG)) game.fx.motes(0xffa050, true, 9);
};

const foot: Story = (game) => {
  cinders(game);
  talkOnce(game, 27, 'C5-tower');
};

const plain: Story = (game) => cinders(game);

const vents: Story = (game) => {
  cinders(game);
  void game.until(() => game.player.y < 13 * TILE && game.player.x > 32 * TILE && game.player.grounded).then(() => {
    if (game.once('C5-window')) void game.talk('C5-window');
  });
};

// ---------------------------------------------------------------- Mabel

/** Tablero que dice qué está prohibido ahora. */
function addRuleBoard(game: GameScene): (rules: readonly string[]) => void {
  const [x, y] = [20 * TILE, 5.4 * TILE];
  const board = game.add.image(x, y, ATLAS, 'prop/ruleboard').setDepth(DEPTH.prop + 6);
  const text = game.add.bitmapText(x, y, FONT, '', 20).setOrigin(0.5).setDepth(DEPTH.prop + 7).setTint(COLOR.gold).setCenterAlign();
  return (rules) => {
    text.setText(rules.map((rule) => t(`rule.${rule}` as 'rule.run')).join('\n'));
    board.setTint(rules.length ? 0xffffff : 0x6a6478).setScale(1, rules.length > 1 ? 1.5 : 1);
  };
}

const office: Story = (game) => {
  cinders(game);
  if (state.has('mabel.dead')) {
    game.things.addNpc({ id: 'mabel', x: 13, y: 19, talk: 'C5-mabel-after' });
    return;
  }
  const show = addRuleBoard(game);
  show([]);
  void (async () => {
    const boss = addBoss(game, new Mabel(game, 28 * TILE, 19 * TILE));
    boss.onRules = show;
    boss.onHalf = () => void (async () => {
      if (game.once('C5-mabel-half')) await game.talk('C5-mabel-half');
      boss.resume();
    })();
    await bossFight(game, { boss, flag: 'mabel.beaten', subtitle: 'boss.mabel.sub', intro: 'C5-mabel', hint: 'hint.mabel', xp: BOSS_XP.minor, quiet: true, after: 'none' });
    const { player } = game;
    player.frozen = true;
    const mabel = game.things.addPerson('mabel', 13, 19, player.x < 13 * TILE);
    player.face(mabel.x - player.x);
    await reveal(game);
    await game.talk('C5-mabel-end');
    await teach(game, 'drill');
    state.set('mabel.dead');
    state.keep();
    mabel.destroy();
    game.things.addNpc({ id: 'mabel', x: 13, y: 19, talk: 'C5-mabel-after' });
    audio.music('burn');
  })();
};

// --------------------------------------------------------------- el Pozo

const dust = (game: GameScene): void => game.fx.motes(0xa89888, false, 5);

const mouth: Story = (game) => {
  dust(game);
  talkOnce(game, 14, 'C5-mouth');
};

const offices: Story = (game) => {
  dust(game);
  void game.until(() => game.player.y > 19 * TILE && game.player.grounded).then(() => {
    if (game.once('C5-offices')) void game.talk('C5-offices');
  });
};

const strata: Story = (game) => {
  dust(game);
  void game.until(() => game.player.y > 33 * TILE && game.player.grounded).then(() => {
    if (game.once('C5-strata')) void game.talk('C5-strata');
  });
};

const rock: Story = (game) => {
  dust(game);
  talkOnce(game, 46, 'C5-rock');
  addMemory(game, 51.4, 19, 'C5-memory-1');
  forceMemory(game, 52, 'C5-memory-1');
};

// ---------------------------------------------------------------- Varga

/** Filas de los tres pisos de la sala de juntas. */
const FLOORS: Record<Floor, number> = { 1: 19, 2: 36, 3: 53 };
const HOLES = [9, 25] as const;
const SEEP = { ms: 9500, rows: 13 } as const;

/** El gas baja desde el techo. Quien siga en el piso cuando se encienda, lo paga. */
function seep(game: GameScene, floor: number): () => void {
  const curtain = game.add.rectangle(0, (floor - SEEP.rows) * TILE, 40 * TILE, 4, 0x8ab04a, 0.34).setOrigin(0).setDepth(DEPTH.front);
  let left: number = SEEP.ms;
  let beat = 0;
  let stop = false;
  listen(game, 'update', () => {
    if (stop || game.player.frozen) return;
    left -= game.game.loop.delta;
    beat -= game.game.loop.delta;
    curtain.setDisplaySize(40 * TILE, Math.max(4, (1 - Math.max(0, left) / SEEP.ms) * SEEP.rows * TILE));
    if (left < 3200 && beat < 0) {
      beat = Math.max(180, left / 6);
      audio.sfx('warn');
    }
    if (left > 0) return;
    left = SEEP.ms * 0.55;
    audio.sfx('boom');
    game.fx.shake(8, 420);
    for (let i = 0; i < 12; i++) game.fx.boom((2 + i * 3.2) * TILE, (floor - 2 - (i % 4) * 3) * TILE, 1.8);
    if (game.player.y <= floor * TILE + 4) game.player.hurt(1, game.player.x + 1, false);
  });
  return () => {
    stop = true;
    curtain.destroy();
  };
}

const board: Story = (game) => {
  dust(game);
  if (state.has('varga.dead')) return game.travel({ room: 'z_exit', spawn: 'bottom', by: 'fade' });
  const { player } = game;
  let stage: Floor = state.has('varga.3') ? 3 : state.has('varga.2') ? 2 : 1;
  /** El piso que está cediendo. Los demás aguantan, para que nadie se salte una fase cayendo de más. */
  let sinking = 0;
  const holes = ([1, 2] as const).map((level) => HOLES.map((column) => ({ level, column })));
  for (const { level, column } of holes.flat()) if (level >= stage) addDrillFloor(game, [column, FLOORS[level], 6], undefined, () => sinking !== level);
  // Al reintentar se vuelve al último piso alcanzado.
  if (stage > 1) {
    player.body.reset(8 * TILE, FLOORS[stage] * TILE);
    game.cameras.main.centerOn(player.x, player.y);
  }
  const boss = addBoss(game, new Varga(game, 29 * TILE, FLOORS[stage] * TILE, stage));

  /** Boss rush sin el Taladro: el piso cede solo, después de crujir. */
  const giveWay = (level: 1 | 2): void => {
    game.ui.hint('rush.floor', 6000);
    audio.sfx('creak');
    game.fx.shake(4, 1300);
    game.time.delayedCall(1400, () => game.combat.hittables.filter(({ rect }) => rect.y === FLOORS[level] * TILE - 2).forEach((floor) => floor.onHit(false, 'drill')));
  };

  const goDark = (): void => {
    if (!game.gloom) game.gloom = new Gloom(game, 'deep');
    game.gloom.level = 0;
    // Sin el Foco no habría con qué alumbrar: en el boss rush queda algo de luz.
    game.tweens.add({ targets: game.gloom, level: lacking('lamp') ? 0.6 : 1, duration: 900 });
    audio.sfx('lampOff');
    audio.music('ward');
  };

  /** Rook rompe el piso, cae, y Varga ya está abajo. */
  const descend = async (next: Floor): Promise<void> => {
    const level = (next - 1) as 1 | 2;
    sinking = level;
    if (lacking('drill')) giveWay(level);
    else game.ui.hint('hint.varga2', 9000);
    boss.setVisible(false);
    boss.touchDamage = 0;
    boss.body.reset(20 * TILE, FLOORS[next] * TILE);
    const calm = seep(game, FLOORS[level]);
    await game.until(() => player.y > (FLOORS[level] + 6) * TILE && player.grounded);
    calm();
    sinking = 0;
    boss.touchDamage = 1;
    boss.setVisible(true);
    game.fx.puff(boss.x, boss.y - 20, 2);
  };

  boss.onCut = (next) => {
    stage = next;
    void (async () => {
      game.combat.hazards.clear();
      audio.sfx('gate');
      game.fx.shake(6, 700);
      const talk = next === 2 ? 'C5-varga-two' : 'C5-varga-three';
      if (next === 2 && game.once(talk)) await game.talk(talk);
      await descend(next);
      state.set(`varga.${next}`);
      state.keep();
      if (next === 3) {
        goDark();
        if (game.once(talk)) await game.talk(talk);
        shadows();
        game.ui.hint('hint.varga3', 9000);
      }
      boss.begin();
    })();
  };

  /** A oscuras, las sombras van por los dos. */
  function shadows(): void {
    [6, 34].forEach((column) => game.spawn('absent', column, FLOORS[3]));
  }

  void (async () => {
    if (stage === 3) {
      goDark();
      shadows();
    }
    const [subtitle, hint] = ([['boss.varga.sub', 'hint.varga'], ['boss.varga2.sub', 'hint.varga'], ['boss.varga3.sub', 'hint.varga3']] as const)[stage - 1] ?? (['boss.varga.sub', 'hint.varga'] as const);
    await bossFight(game, { boss, flag: 'varga.beaten', music: 'boss', subtitle, intro: 'C5-varga', hint, xp: BOSS_XP.major, quiet: true, after: 'none', floor: FLOORS[stage] });
    await mercy(game);
  })();
};

const MERCY = { ms: 1500, creep: 15, ring: [-74, -52, 54, 78] } as const;

/** Varga en el suelo y las sombras alrededor. Termina cuando Rook elige alumbrarlo a él. */
async function mercy(game: GameScene): Promise<void> {
  const { player, lamp } = game;
  const [x, y] = [20 * TILE, FLOORS[3] * TILE];
  player.frozen = true;
  game.locked = true;
  if (!game.gloom) game.gloom = new Gloom(game, 'deep');
  const varga = game.add.sprite(x, y + 1, ATLAS, 'varga/fallen/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).play('varga/fallen');
  const ring = MERCY.ring.map((dx) => game.add.sprite(x + dx * 1.5, y + 1, ATLAS, 'absent/shade/0').setOrigin(0.5, 1).setDepth(DEPTH.front + 2).play('absent/shade').setFlipX(dx > 0).setAlpha(0.7));
  if (Math.abs(player.x - x) < 90) player.body.reset(x - 128, y);
  player.face(x - player.x);
  await reveal(game);
  await game.talk('C5-varga-fall');
  lamp.set(true);
  game.ui.hint('hint.varga4', 12_000);
  let held = 0;
  await game.until(() => {
    const dt = game.game.loop.delta;
    held = lamp.aims(x, y - 14) ? held + dt : Math.max(0, held - dt);
    lamp.warm(x, y - 14, held / MERCY.ms);
    ring.forEach((shade, i) => {
      const goal = x + (MERCY.ring[i] ?? 60) * (held > 0 ? 2.2 : 0.42);
      shade.x += Phaser.Math.Clamp(goal - shade.x, -1, 1) * (MERCY.creep * dt) / 1000 * (held > 0 ? 3 : 1);
    });
    return held > MERCY.ms;
  });
  player.frozen = true;
  audio.sfx('dissolve');
  ring.forEach((shade) => game.tweens.add({ targets: shade, alpha: 0, duration: 900, onComplete: () => shade.destroy() }));
  await game.wait(1200);
  audio.music('song');
  await game.talk('C5-varga-end');
  varga.anims.pause();
  await teach(game, 'cell');
  state.set('varga.dead');
  state.healFully();
  state.save({ room: 'z_exit', spawn: 'bottom' });
  game.travel({ room: 'z_exit', spawn: 'bottom', by: 'fade' });
}

// ------------------------------------------------------------- la salida

/** Dónde esperan, y hacia dónde señalan: -1 izquierda, 1 derecha, 0 arriba. */
const GUIDES: readonly (readonly [x: number, floor: number, way: -1 | 0 | 1])[] = [
  [15, 60, 1], [28, 60, -1], [30, 51, -1], [12, 51, -1], [11, 42, 1], [24, 42, 0], [28, 33, 1], [14, 33, 1], [36, 33, 1], [35, 23, -1], [18, 23, 0], [30, 12, 1],
];

/** Los que no pudieron salir conocen el camino. Ya no atacan: señalan. */
const exit: Story = (game) => {
  GUIDES.forEach(([x, floor, way], i) => {
    const guide = game.add.sprite(x * TILE, floor * TILE + 1, ATLAS, 'absent/point/0').setOrigin(0.5, 1).setDepth(DEPTH.front + 2).setTint(0xbfe4ff).setAlpha(0.8);
    guide.play({ key: way ? 'absent/point' : 'absent/pointup', startFrame: i % 2 }).setFlipX(way < 0);
    const glow = game.fx.glow(guide.x, guide.y - 34, 0.5, true).setDepth(DEPTH.front + 2);
    // Al pasar Rook, ya hizo lo que tenía que hacer.
    void game.until(() => Math.hypot(game.player.x - guide.x, game.player.y - guide.y) < 26).then(() => game.tweens.add({ targets: [guide, glow], alpha: 0, delay: 500, duration: 1500 }));
  });
  if (!state.has('C5-exit')) void game.wait(900).then(async () => {
    state.set('C5-exit');
    await game.talk('C5-exit');
  });
  void game.until(() => game.player.y <= 51 * TILE + 2 && game.player.grounded).then(async () => {
    if (state.has('C5-exit-2')) return;
    state.set('C5-exit-2');
    state.keep();
    await game.talk('C5-exit-2');
  });
};

export const pitStories: Record<string, Story> = {
  q_foot: foot, q_stairs: plain, q_burn: plain, q_walk: plain, q_vents: vents, q_office: office,
  z_mouth: mouth, z_offices: offices, z_strata: strata, z_rock: rock, z_lift: board, z_exit: exit,
};
