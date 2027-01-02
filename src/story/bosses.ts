/** Guion común de una pelea de jefe: cierra la arena, presenta, espera el final y abre. */
import { audio } from '../audio/engine';
import { TILE } from '../config/display';
import { state } from '../core/state';
import type { Ability, MusicId } from '../core/types';
import type { Boss } from '../entities/boss';
import { ABILITY_TEXT } from '../data/abilities';
import { EASIER, TAUGHT } from '../data/passes';
import { getRoom } from '../data/rooms';
import { t, type TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import { rushFight } from '../rush/duel';
import { rush } from '../rush/run';
import { gainXp } from '../systems/progress';
import { hopeless } from '../systems/rescue';
import { dropGate, type Gate } from './devices';
import { bursts, linger, yields, type Still } from './endings';

export interface BossFight {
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
  /** Termina sin explosiones: quien pelea se detiene, no cae. La pantalla corta a negro, y la escena que sigue la vuelve a abrir. */
  quiet?: boolean;
  /** Con `quiet`, para seguir en el mismo lugar y sin corte: recibe la figura de quien peleaba, quieta donde quedó. */
  stays?: (still: Still) => void;
  /** Música de la pelea. Los subjefes tienen la suya; la de jefe se guarda para quien cierra un capítulo. */
  music?: MusicId;
  /** Música al terminar. */
  after?: MusicId;
}

/** Suma un jefe a la sala. */
export function addBoss<T extends Boss>(game: GameScene, boss: T): T {
  game.combat.add(boss);
  game.collide(boss);
  boss.setCollideWorldBounds(boss.bounded);
  return boss;
}

/** Quien se fue a un Faro en plena presentación ya no está en esta pelea: lo que sigue no debe pasarle a la sala nueva. */
const stillHere = (boss: Boss): Promise<void> => (boss.active ? Promise.resolve() : new Promise(() => undefined));

/** Cuánto dura el aviso de que sin cierto poder costará más. El otro, el de que no se puede, no se va. */
const HARDER_MS = 9000;
const abilityName = (ability: Ability): string => t(ABILITY_TEXT[ability].name);

function cannotWin(missing: Ability): string {
  const { [missing]: home } = TAUGHT;
  return `${t('boss.hopeless')} ${abilityName(missing)}.\n${t('boss.hopeless.back')} ${home ? t(getRoom(home).name) : ''}`;
}

export async function bossFight(game: GameScene, fight: BossFight): Promise<readonly Gate[]> {
  if (rush.on) return rushFight(game, fight);
  const { boss, flag, subtitle, intro, hint, xp, more = false, music = 'rival', after = 'sewer', floor = 19 } = fight;
  const { player } = game;
  game.locked = true;
  player.frozen = true;
  await game.wait(fight.gates ? 200 : 900);
  player.frozen = true;
  const gates = fight.gates ?? [0, 39].map((column) => dropGate(game, column, floor));
  if (game.miri) game.miri.mode = 'stay';
  if (intro && game.once(intro)) await game.talk(intro);
  await stillHere(boss);
  player.frozen = true;
  audio.music(music);
  await game.ui.bossIntro(boss.title, subtitle);
  await stillHere(boss);
  game.ui.trackBoss(boss);
  player.frozen = false;
  const doomed = hopeless(game.room.def.id);
  const easier = EASIER[flag];
  if (doomed) game.ui.warn(cannotWin(doomed));
  else if (easier && !state.knows(easier)) {
    game.ui.warn(`${t('boss.harder')} ${abilityName(easier)}.\n${t('boss.harder.text')}`, HARDER_MS);
  }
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
  if (!fight.quiet) await bursts(game, boss);
  const still = fight.quiet && linger(game, boss);
  game.combat.retire(boss);
  // Después de una rendición se cura igual, y un corazón en el suelo distrae de la escena.
  if (!fight.quiet || more) game.dropHeal(Math.min(37 * TILE, Math.max(3 * TILE, boss.x)), boss.y - 40);
  boss.destroy();
  state.set(flag);
  for (const weapon of state.weapons) gainXp(game, weapon, xp);
  if (still && fight.stays) fight.stays(still);
  else if (still) await yields(game, still);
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
