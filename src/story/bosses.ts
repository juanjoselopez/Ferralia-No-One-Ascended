/** Guion común de una pelea de jefe: cierra la arena, presenta, espera el final y abre. */
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { state } from '../core/state';
import type { MusicId } from '../core/types';
import type { Boss } from '../entities/boss';
import type { TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import { gainXp } from '../systems/progress';
import { dropGate, type Gate } from './devices';

interface BossFight {
  boss: Boss;
  /** Suceso que queda registrado al vencer. */
  flag: string;
  subtitle: TextKey;
  /** Conversación de la primera vez; al reintentar se omite. */
  intro?: string;
  hint?: TextKey;
  /** Jefe menor o final de capítulo. */
  xp: number;
  /** Compuertas ya cerradas por una fase anterior. */
  gates?: readonly Gate[];
  /** Queda otra fase: la arena sigue cerrada y no hay cura completa. */
  more?: boolean;
  /** Fila del suelo donde caen las compuertas. */
  floor?: number;
  /** Termina sin explosiones: quien pelea se detiene, no cae. */
  quiet?: boolean;
  /** Música de la pelea. Los subjefes tienen la suya; la de jefe se guarda para quien cierra un capítulo. */
  music?: MusicId;
  /** Música al terminar. */
  after?: MusicId;
}

/** Suma un jefe a la sala. */
export function addBoss<T extends Boss>(game: GameScene, boss: T): T {
  game.combat.add(boss);
  game.collide(boss);
  boss.setCollideWorldBounds(true);
  return boss;
}

export async function bossFight(game: GameScene, fight: BossFight): Promise<readonly Gate[]> {
  const { boss, flag, subtitle, intro, hint, xp, more = false, music = 'rival', after = 'sewer', floor = 19 } = fight;
  const { player } = game;
  game.locked = true;
  player.frozen = true;
  await game.wait(fight.gates ? 200 : 900);
  player.frozen = true;
  const gates = fight.gates ?? [0, 39].map((column) => dropGate(game, column, floor));
  if (game.miri) game.miri.mode = 'stay';
  if (intro && game.once(intro)) await game.talk(intro);
  player.frozen = true;
  audio.music(music);
  await game.ui.bossIntro(boss.title, subtitle);
  game.ui.trackBoss(boss);
  player.frozen = false;
  if (hint) game.ui.hint(hint, 7000);
  const ended = new Promise<void>((resolve) => {
    boss.onEnd = resolve;
  });
  boss.begin();
  await ended;

  player.frozen = true;
  game.ui.trackBoss(null);
  game.combat.hazards.clear();
  [...game.combat.enemies].filter((enemy) => enemy !== boss).forEach((enemy) => {
    game.combat.retire(enemy);
    game.fx.boom(enemy.x, enemy.y - 10, 0.7);
    enemy.destroy();
  });
  audio.music('none');
  for (let i = 0; i < 5 && !fight.quiet; i++) {
    game.fx.boom(boss.x + ((i % 3) - 1) * 30, boss.y - 20 - (i % 2) * 28, 1.2);
    audio.sfx('boom');
    game.fx.shake(5, 150);
    await game.wait(200);
  }
  game.combat.retire(boss);
  game.dropHeal(Math.min(37 * TILE, Math.max(3 * TILE, boss.x)), boss.y - 40);
  boss.destroy();
  state.set(flag);
  for (const weapon of ['wrench', 'gauntlet'] as const) gainXp(game, weapon, xp);
  if (more) return gates;
  state.healFully();
  state.keep();
  gates.forEach((gate) => gate.open());
  game.locked = false;
  player.frozen = false;
  if (game.miri) game.miri.mode = 'follow';
  audio.music(after);
  return gates;
}
