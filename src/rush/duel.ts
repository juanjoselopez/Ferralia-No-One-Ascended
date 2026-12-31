/** Un combate del boss rush, de compuerta a compuerta. Sin escenas: abre, pelea y entrega la victoria. */
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { state } from '../core/state';
import type { GameScene } from '../scenes/game';
import type { BossFight } from '../story/bosses';
import { dropGate, type Gate } from '../story/devices';
import { bursts, linger, yields } from '../story/endings';
import { Ally } from './ally';
import { warning } from './pieces';
import { rush } from './run';

const BEAT = { openMs: 450, nextMs: 200, afterMs: 700, fallMs: 420 } as const;
const WARN_MS = 5000;
const never = <T>(): Promise<T> => new Promise(() => undefined);

/** Miri entra volando, si vino. En la primera fase, además, se le nota en la cara. */
export async function openDuel(game: GameScene): Promise<void> {
  const first = !rush.opened;
  if (rush.helped && !game.ally) {
    game.ally = new Ally(game);
    await game.ally.enter(first);
  }
  if (!first) return;
  rush.begin(game.time.now);
  game.ui.toast('rush.go');
}

/** Cayó el último: Miri festeja y sigue la pantalla de fin de combate. */
export async function closeDuel(game: GameScene): Promise<void> {
  // Cayeron los dos a la vez: cuenta la derrota.
  if (game.fallen) return never();
  rush.over = true;
  game.player.frozen = true;
  await game.wait(BEAT.afterMs);
  await game.ally?.cheer();
  await game.ui.closeCurtain('fade');
  game.scene.stop('ui');
  game.scene.start('rush', { screen: 'won', spoils: rush.win(game.time.now) });
}

/** Rook cayó: la partida termina ahí. */
export async function loseDuel(game: GameScene): Promise<void> {
  rush.forget();
  await game.ui.closeCurtain('fade');
  game.scene.stop('ui');
  game.scene.start('rush', { screen: 'lost' });
}

export async function rushFight(game: GameScene, fight: BossFight): Promise<readonly Gate[]> {
  const { boss, flag, hint, music = 'rival', floor = 19 } = fight;
  const { player, combat, fx } = game;
  const last = flag === rush.rival?.last;
  const first = !rush.opened;
  game.locked = true;
  player.frozen = true;
  await game.wait(fight.gates ? BEAT.nextMs : BEAT.openMs);
  player.frozen = true;
  const gates = fight.gates ?? [0, 39].map((column) => dropGate(game, column, floor));
  audio.music(music);
  await openDuel(game);
  game.ui.trackBoss(boss);
  player.frozen = false;
  const { rival } = rush;
  const missing = first && rival ? warning(rival, state.data.abilities) : '';
  if (missing) game.ui.warn(missing, WARN_MS);
  else if (hint) game.ui.hint(hint, 6000);
  const ended = new Promise<void>((resolve) => {
    boss.onEnd = resolve;
  });
  boss.begin();
  await ended;
  if (game.fallen) return never();
  rush.over = last;

  player.frozen = true;
  game.ui.trackBoss(null);
  combat.hazards.clear();
  [...combat.enemies].filter((enemy) => enemy !== boss).forEach((enemy) => {
    combat.retire(enemy);
    fx.boom(enemy.x, enemy.y - 10, 0.7);
    enemy.destroy();
  });
  if (last) audio.music('none');
  if (!fight.quiet) await bursts(game, boss);
  const still = fight.quiet && linger(game, boss);
  combat.retire(boss);
  if (!last) game.dropHeal(Math.min(37 * TILE, Math.max(3 * TILE, boss.x)), boss.y - 40);
  boss.destroy();
  state.set(flag);
  if (last) {
    // Quien se rinde en la historia, aquí se sienta: no hay charla que explique por qué sigue de pie.
    if (still) {
      fx.puff(still.x, still.y - 8, 1.6);
      game.tweens.add({ targets: still, alpha: 0, scaleY: still.scaleY * 0.7, delay: BEAT.fallMs, duration: 380, onComplete: () => still.destroy() });
    }
    await closeDuel(game);
    return never();
  }
  if (still && fight.stays) fight.stays(still);
  else if (still) await yields(game, still);
  return gates;
}
