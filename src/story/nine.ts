/** Oído Nueve: puertas que piden silencio, alguien que contestó del otro lado y algo que sigue cavando. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { NOISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Awoken } from '../entities/bosses/awoken';
import type { GameScene } from '../scenes/game';
import { panned } from '../systems/hearing';
import type { Sound } from '../systems/noise';
import { addBoss, bossFight } from './bosses';
import { addMemory } from './devices';
import type { Story } from './index';
import { forceMemory } from './station';
import { talkOnce } from './undercity';

const still = (game: GameScene): void => game.fx.motes(0xc8d8c0, false, 4);

const door: Story = (game) => {
  still(game);
  talkOnce(game, 32, 'C6-hush');
  if (state.has('C6-08')) return;
  void game.wait(900).then(async () => {
    game.player.frozen = true;
    await game.ui.titleCard('chapter.6', 'chapter.6b.sub', 3);
    await game.talk('C6-08');
    state.set('C6-08');
    state.keep();
  });
};

const hall: Story = (game) => {
  still(game);
  addMemory(game, 14, 22, 'C6-memory-1');
  forceMemory(game, 13, 'C6-memory-1');
};

const beds: Story = (game) => {
  still(game);
  addMemory(game, 41, 19, 'C6-memory-2');
  forceMemory(game, 40, 'C6-memory-2');
};

const wall: Story = (game) => {
  still(game);
  talkOnce(game, 31, 'C6-wall');
  addMemory(game, 54, 19, 'C6-memory-3');
  forceMemory(game, 53, 'C6-memory-3');
};

// ------------------------------------------------------- algo que cava

const DIG = { travelMs: 520, warnMs: 900, outMs: 620, restMs: 1500, halfPx: 26, high: 92, damage: 20, growlMs: 1500 } as const;

/** Avanza dentro de la roca y sale justo donde oyó el último ruido. No distingue a quién muerde. */
function prowl(game: GameScene): void {
  const floor = 19 * TILE;
  const drill = game.add.sprite(0, floor, ATLAS, 'awoken/run/0').setAngle(-90).setDepth(DEPTH.tiles - 1).setVisible(false).play('awoken/run');
  const mark = game.add.image(0, floor - 2, ATLAS, 'fx/target/0').setDepth(DEPTH.fx).setVisible(false).setScale(1.4, 1);
  let [mode, clock, x, seen]: ['wait' | 'come' | 'warn' | 'out' | 'rest', number, number, Sound | undefined] = ['wait', 0, 8 * TILE, game.noise.last];
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    const dt = game.game.loop.delta;
    clock -= dt;
    const { last } = game.noise;
    if (mode === 'wait') {
      if (clock < 0) {
        clock = DIG.growlMs;
        audio.sfx('dig', panned(game, x, floor, 0.5));
      }
      if (last === seen || !last || last.power < NOISE.hit) return;
      seen = last;
      x = Math.max(4 * TILE, Math.min(game.room.widthPx - 14 * TILE, last.x));
      mode = 'come';
      clock = DIG.travelMs;
      audio.sfx('dig', panned(game, x, floor));
      return;
    }
    if (clock > 0) {
      if (mode === 'warn') {
        mark.setAlpha(Math.floor(clock / 80) % 2 ? 0.4 : 1);
        if (Math.random() < dt / 40) game.fx.puff(x + (Math.random() - 0.5) * 48, floor - 4, 0.8);
      }
      if (mode !== 'out') return;
      const k = 1 - clock / DIG.outMs;
      drill.setY(floor + 70 - Math.sin(k * Math.PI) * 96);
      const rect = { x: x - DIG.halfPx, y: floor - DIG.high * Math.sin(k * Math.PI), w: DIG.halfPx * 2, h: DIG.high };
      game.combat.hazards.strike(rect, x);
      for (const enemy of [...game.combat.enemies]) {
        const box = enemy.hitbox();
        if (enemy.active && box.x < rect.x + rect.w && box.x + box.w > rect.x && enemy.y > floor - 40) enemy.takeHit({ damage: DIG.damage, x, y: floor, kind: 'shot', heavy: true, rubble: true });
      }
      return;
    }
    if (mode === 'come') {
      mode = 'warn';
      clock = DIG.warnMs;
      mark.setPosition(x, floor - 2).setVisible(true);
      audio.sfx('warn', panned(game, x, floor));
    } else if (mode === 'warn') {
      mode = 'out';
      clock = DIG.outMs;
      mark.setVisible(false);
      drill.setPosition(x, floor + 70).setVisible(true);
      audio.sfx('drillroar', panned(game, x, floor));
      game.fx.shake(6, 300);
    } else if (mode === 'out') {
      mode = 'rest';
      clock = DIG.restMs;
      drill.setVisible(false);
    } else {
      mode = 'wait';
      seen = last;
    }
  });
}

const hunt: Story = (game) => {
  still(game);
  addMemory(game, 116, 19, 'C6-memory-4');
  forceMemory(game, 115, 'C6-memory-4');
  if (state.has('awoken.dead')) return;
  talkOnce(game, 14, 'C6-hunt');
  prowl(game);
};

// ----------------------------------------------- El Metal que Despertó

const PILLARS = [11, 20, 29] as const;
/** Lo que una columna tarda en volver a sonar después de un choque. */
const MUTE_MS = 9000;

const core: Story = (game) => {
  still(game);
  const pillars = PILLARS.map((column) => ({ x: column * TILE, mute: 0, image: game.add.image(column * TILE, 19 * TILE + 1, ATLAS, 'prop/earpillar').setOrigin(0.5, 1).setDepth(DEPTH.prop + 3) }));
  if (state.has('awoken.dead')) return audio.music('listen');
  // Cada columna es una bocina enorme: un golpe la hace sonar de punta a punta.
  let rest = 0;
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    rest -= game.game.loop.delta;
    for (const pillar of pillars) {
      if (pillar.mute <= 0) continue;
      pillar.mute -= game.game.loop.delta;
      if (pillar.mute > 0) continue;
      pillar.image.clearTint();
      audio.sfx('chime2', panned(game, pillar.x, 14 * TILE));
      game.fx.spark(pillar.x, 14 * TILE);
    }
  });
  for (const pillar of pillars) game.combat.hittables.push({ rect: { x: pillar.x - 14, y: 8 * TILE, w: 28, h: 11 * TILE }, onHit: () => {
    const { x, image } = pillar;
    if (rest > 0) return;
    rest = 260;
    // Recién golpeada no suena: hay que usar otra.
    if (pillar.mute > 0) return audio.sfx('knock');
    audio.sfx('horn', panned(game, x, 15 * TILE));
    game.tweens.add({ targets: image, scaleX: { from: 1.18, to: 1 }, duration: 240 });
    // Un instante después, para que tape el ruido del propio disparo.
    void game.wait(60).then(() => game.noise.emit({ x, y: 17 * TILE, power: NOISE.blast }));
  } });
  void (async () => {
    const boss = addBoss(game, new Awoken(game, 34 * TILE, 19 * TILE, () => pillars.filter(({ mute }) => mute <= 0).map(({ x }) => x), (at) => {
      const pillar = pillars.find(({ x }) => x === at);
      if (pillar) {
        pillar.mute = MUTE_MS;
        pillar.image.setTint(0x5a5a68);
      }
      if (pillar) game.tweens.add({ targets: pillar.image, angle: { from: 4, to: 0 }, duration: 420, ease: 'Bounce.out' });
      for (let i = 0; i < 4; i++) game.fx.puff(at + (i - 1.5) * 14, (12 + i * 2) * TILE, 1.2);
    }));
    boss.setVisible(false);
    boss.setCollideWorldBounds(false);
    boss.onHalf = () => {
      if (game.once('C6-awoken-half')) void game.talk('C6-awoken-half').then(() => game.ui.hint('hint.awoken2', 9000));
      else game.ui.hint('hint.awoken2', 9000);
    };
    let at = 20 * TILE;
    await bossFight(game, { boss, flag: 'awoken.beaten', music: 'dread', subtitle: 'boss.awoken.sub', intro: 'C6-awoken', hint: 'hint.awoken', xp: BOSS_XP.minor, quiet: true, stays: (still) => {
      // Se apaga donde quedó. Pesa, y se nota.
      at = still.x;
      still.destroy();
      audio.sfx('boom');
      game.fx.shake(9, 500);
      for (const dx of [-34, 0, 34]) game.fx.puff(at + dx, 19 * TILE - 6, 1.8);
    }, after: 'none' });
    const { player } = game;
    player.frozen = true;
    game.locked = true;
    const wreck = game.add.sprite(at, 19 * TILE + 4, ATLAS, 'awoken/stuck/0').setOrigin(0.5, 1).setDepth(DEPTH.npc - 1);
    void game.wait(300).then(() => wreck.setTint(0xc4c4cc)).then(() => game.wait(500)).then(() => wreck.setTint(0x8a8a98));
    await game.wait(1200);
    player.face(wreck.x - player.x);
    await game.talk('C6-10');
    await game.wait(900);
    state.set('C6-10');
    state.set('awoken.dead');
    state.keep();
    game.locked = false;
    player.frozen = false;
    audio.music('listen');
  })();
};

export const nineStories: Record<string, Story> = { tu_door: door, tu_hall: hall, tu_beds: beds, tu_wall: wall, tu_hunt: hunt, tu_core: core };
