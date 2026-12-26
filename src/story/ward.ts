/** El Ala Cerrada. El miedo sube sala por sala: primero se oye, después se ve, y nada hiere sin haberse anunciado. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { settings, state } from '../core/state';
import { BOSS_XP } from '../data/skills';
import { Leak } from '../entities/bosses/leak';
import type { Absent } from '../entities/enemies/absent';
import type { Lamper } from '../entities/enemies/refinery';
import type { GameScene } from '../scenes/game';
import { panned } from '../systems/hearing';
import { addBoss, bossFight } from './bosses';
import { dropGate } from './devices';
import type { Story } from './index';
import { talkOnce } from './undercity';

/** El Goteo ya no está: las escenas de la primera visita no se repiten, pero la oscuridad y las sombras siguen. */
const calmed = (): boolean => state.has('leak.dead');

/** Gotas, metal que se acomoda y alguien que respira: nunca del mismo lado dos veces seguidas. */
function unease(game: GameScene): void {
  let wait = 2600;
  let side = 1;
  listen(game, 'update', () => {
    if (game.player.frozen) return;
    wait -= game.game.loop.delta;
    if (wait > 0) return;
    wait = 3200 + Math.random() * 4200;
    side = -side;
    audio.sfx(Math.random() < 0.55 ? 'drip' : Math.random() < 0.7 ? 'creak' : 'breath', { pan: side * (0.5 + Math.random() * 0.5), gain: settings.soft ? 0.16 : 0.34 });
  });
}

const door: Story = (game) => {
  unease(game);
  if (!state.can('lamp')) return turnBack(game);
  if (calmed() || state.has('C5-07-gone')) return;
  if (!state.has('C5-07')) void game.wait(900).then(async () => {
    state.set('C5-07');
    game.player.frozen = true;
    await game.ui.titleCard('chapter.5', 'chapter.5b.sub', 3);
    audio.sfx('lampOff');
    await game.talk('C5-07');
    game.ui.hint('hint.focus', 7000);
  });
  watcher(game);
};

/** Sin luz no se pasa. Nadie hiere a Rook: solo se entiende que falta algo. */
function turnBack(game: GameScene): void {
  game.when(17, () => void (async () => {
    game.player.frozen = true;
    audio.sfx('breath', { pan: 0.8, gain: 1 });
    await game.wait(1700);
    await game.talk(state.has('C5-dark') ? 'C5-dark-2' : 'C5-dark');
    state.set('C5-dark');
    state.keep();
    game.travel({ room: 'o_gate', spawn: 'wing', by: 'door' });
  })());
}

/** La primera sombra solo mira. Se deshace apenas la toca la luz. */
function watcher(game: GameScene): void {
  const [x, y] = [47 * TILE, 19 * TILE];
  const shade = game.add.sprite(x, y + 1, ATLAS, 'absent/shade/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).play('absent/shade').setFlipX(true).setAlpha(0.9);
  let held = 0;
  void game.until(() => {
    held = game.lamp.aims(x, y - 24) ? held + game.game.loop.delta : 0;
    game.lamp.warm(x, y - 24, held / 420);
    return held > 420 || game.player.x > x - 40;
  }).then(async () => {
    audio.sfx('dissolve', panned(game, x, y));
    game.fx.puff(x, y - 24, 1.4);
    game.tweens.add({ targets: shade, alpha: 0, duration: 420, onComplete: () => shade.destroy() });
    await game.wait(700);
    if (game.once('C5-07-gone')) await game.talk('C5-07-gone');
    state.keep();
  });
}

const lockers: Story = (game) => {
  unease(game);
  if (!calmed()) talkOnce(game, 13, 'C5-lockers');
};

const FOLLOW = { behindPx: 200, checkMs: 900 } as const;

/** Las lámparas que quedan atrás se apagan de a una. */
const corridor: Story = (game) => {
  unease(game);
  if (calmed()) return;
  talkOnce(game, 19, 'C5-corridor');
  let wait = 0;
  listen(game, 'update', () => {
    const { player } = game;
    if (player.frozen) return;
    wait -= game.game.loop.delta;
    if (wait > 0) return;
    const left = game.lamps.slice(1).filter(({ light }) => light.on && player.x - light.x > FOLLOW.behindPx).at(-1);
    if (!left) return;
    wait = FOLLOW.checkMs;
    left.set(false);
    if (game.once('C5-corridor-off')) void game.wait(900).then(() => game.talk('C5-corridor-off'));
  });
};

/** La primera que toma cuerpo no se puede evitar: algo tapa la lente en el peor momento. */
const showers: Story = (game) => {
  unease(game);
  if (calmed() || state.has('C5-showers-end')) return;
  game.when(31, () => void (async () => {
    const { player, lamp } = game;
    const gates = [21, 45].map((column) => dropGate(game, column, 19));
    lamp.covered = true;
    lamp.set(true);
    audio.sfx('lampOff');
    game.eco?.fret();
    if (game.once('C5-showers')) await game.talk('C5-showers');
    const shade = game.spawn('absent', Math.max(23, player.x / TILE - 2.4), 19) as Absent;
    await game.until(() => shade.solid || !shade.active);
    lamp.covered = false;
    audio.sfx('lampOn');
    await game.until(() => !shade.active);
    state.set('C5-showers-end');
    state.keep();
    gates.forEach((gate) => gate.open());
    await game.wait(700);
    await game.talk('C5-showers-end');
    game.ui.hint('hint.burst', 9000);
  })());
};

const lit: Story = (game) => {
  if (state.has('C5-08')) return;
  const ines = game.things.addPerson('ines', 25, 19);
  game.when(19, () => void (async () => {
    const { player, ui } = game;
    player.frozen = true;
    ui.letterbox(true);
    await game.wait(500);
    ines.setFlipX(true);
    await ui.talk('C5-08');
    // Eco baja la luz para no encandilar a Inés, y la recupera al salir.
    const shone = game.lamp.on;
    game.lamp.set(false);
    if (shone) game.events.once('shutdown', () => game.lamp.set(true));
    state.set('C5-08');
    state.healFully();
    state.save({ room: 'a_lit', spawn: 'beacon' });
    ui.letterbox(false);
    ines.destroy();
    game.things.addNpc({ id: 'ines', x: 25, y: 19, talk: 'C5-ines-1' });
    player.frozen = false;
  })());
};

const mess: Story = (game) => {
  unease(game);
  if (!calmed()) talkOnce(game, 26, 'C5-mess');
};

const THIEF = { from: 14, until: 66 } as const;

/** Un Farolero se queda con la luz y va adelante: la bolsa brilla, y es la única guía. */
const engine: Story = (game) => {
  unease(game);
  if (calmed() || state.has('C5-engine-done')) return;
  game.when(THIEF.from, () => {
    game.lamp.set(true);
    const thief = game.spawn('lamper', THIEF.from + 4, 11) as Lamper;
    thief.greedy = true;
    void game.until(() => game.lamp.covered || !thief.active).then(async () => {
      if (game.once('C5-engine')) await game.talk('C5-engine');
    });
    void game.until(() => game.player.x > THIEF.until * TILE || !thief.active).then(() => {
      state.set('C5-engine-done');
      thief.greedy = false;
    });
  });
};

const back: Story = (game) => {
  audio.music('none');
  if (calmed()) return;
  talkOnce(game, 41, 'C5-back');
};

const bottom: Story = (game) => {
  if (state.has('leak.dead')) return audio.music('chamber');
  void (async () => {
    const boss = addBoss(game, new Leak(game, 28 * TILE, 19 * TILE, game.lamps));
    boss.onHalf = () => void (async () => {
      game.combat.enemies.filter((enemy) => enemy !== boss).forEach((enemy) => {
        game.combat.retire(enemy);
        enemy.destroy();
      });
      for (const lamp of game.lamps) {
        lamp.set(false);
        await game.wait(320);
      }
      game.lamp.covered = true;
      if (game.once('C5-leak-half')) await game.talk('C5-leak-half');
      // Desde aquí las lámparas ya no prenden.
      game.lamps.forEach((lamp) => (lamp.set = () => undefined));
      game.ui.hint('hint.leak2', 9000);
      boss.resume();
    })();
    let at = 20 * TILE;
    await bossFight(game, { boss, flag: 'leak.dead', music: 'dread', subtitle: 'boss.leak.sub', intro: 'C5-leak', hint: 'hint.leak', xp: BOSS_XP.minor, quiet: true, stays: (still) => {
      // Se escurre: baja y se ensancha hasta ser el charco.
      at = still.x;
      game.tweens.add({ targets: still, scaleY: 0.06, scaleX: still.scaleX * 1.3, duration: 760, ease: 'Quad.in', onComplete: () => still.destroy() });
    }, after: 'none' });
    const { player, gloom, lamp } = game;
    player.frozen = true;
    lamp.covered = false;
    const puddle = game.add.sprite(at, 19 * TILE + 1, ATLAS, 'leak/puddle/0').setOrigin(0.5, 1).setDepth(DEPTH.npc - 1).setScale(0.2, 1).play('leak/puddle');
    game.tweens.add({ targets: puddle, scaleX: 1.6, alpha: 0.5, duration: 3000, ease: 'Quad.out' });
    await game.wait(900);
    audio.sfx('gate');
    // Las lámparas vuelven a dar algo de luz; el ala, no.
    gloom?.lights.push({ x: at, y: 17 * TILE, r: 90, on: true, strength: 0.7 });
    audio.music('chamber');
    await game.wait(1500);
    await game.talk('C5-leak-end');
    state.set('C5-leak-end');
    state.keep();
    game.ui.notice('ui.found', 'item.shift');
  })();
};

export const wardStories: Record<string, Story> = { a_door: door, a_lockers: lockers, a_lamps: corridor, a_showers: showers, a_lit: lit, a_mess: mess, a_engine: engine, a_back: back, a_leak: bottom };
