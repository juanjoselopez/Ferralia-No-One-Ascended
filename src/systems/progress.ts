/** Crecimiento de Rook: experiencia de las armas y avance de las misiones. */
import { audio } from '../audio/engine';
import { state, type Tally } from '../core/state';
import { ABILITY_TEXT } from '../data/abilities';
import { type QuestDef, QUESTS, type QuestStep } from '../data/quests';
import { levelOf, WEAPONS, type WeaponId } from '../data/skills';
import type { GameScene } from '../scenes/game';
import { rush } from '../rush/run';

export function gainXp(game: GameScene, weapon: WeaponId, amount: number): void {
  // En el boss rush las armas solo suben con los premios.
  if (!amount || rush.on) return;
  const before = levelOf(weapon, state.data.xp[weapon]);
  state.gain(weapon, amount);
  const after = levelOf(weapon, state.data.xp[weapon]);
  WEAPONS[weapon].skills.slice(before - 1, after - 1).forEach((skill, i) => {
    audio.sfx('ability');
    game.fx.levelUp(game.player);
    game.ui.levelUp(weapon, before + i + 1, skill);
  });
}

export type QuestStatus = 'hidden' | 'active' | 'done';

export const questStep = (quest: QuestDef): QuestStep | undefined => quest.steps.find((step) => !state.done(step.done));

export function questStatus(quest: QuestDef): QuestStatus {
  if (state.has(`quest.${quest.id}`)) return 'done';
  if (quest.lost && state.has(quest.lost)) return 'hidden';
  return state.done(quest.start) ? 'active' : 'hidden';
}

/** Cuántos lleva de la serie de un objeto, si alguna misión en curso los está pidiendo. */
export function questTally(item: string): Tally | undefined {
  const series = `count.${item.split('.')[0]}.`;
  const step = QUESTS.filter((quest) => questStatus(quest) === 'active').flatMap(({ steps }) => steps).find(({ done }) => done.startsWith(series));
  return step && state.tally(step.done);
}

/** Vigila las misiones: anuncia las nuevas, avisa cada avance y entrega recompensas. */
export class QuestTracker {
  private static readonly EVERY_MS = 400;
  private wait = 0;
  private readonly steps = new Map<string, QuestStep | undefined>();
  /** Lo último que se contó de cada misión que pide juntar o vencer varios. */
  private readonly counts = new Map<string, number>();

  constructor(private readonly game: GameScene) {
    for (const quest of QUESTS) if (questStatus(quest) === 'active' && state.has(`quest.${quest.id}.seen`)) this.steps.set(quest.id, questStep(quest));
  }

  tick(dt: number): void {
    this.wait -= dt;
    if (this.wait > 0 || this.game.player.frozen || this.game.locked) return;
    this.wait = QuestTracker.EVERY_MS;
    for (const quest of QUESTS) if (questStatus(quest) === 'active') this.review(quest);
  }

  private review(quest: QuestDef): void {
    const step = questStep(quest);
    const seen = `quest.${quest.id}.seen`;
    if (!step) return this.complete(quest);
    if (!state.has(seen)) {
      state.set(seen);
      this.game.ui.notice(quest.kind === 'main' ? 'quest.new' : 'quest.newside', quest.name);
    } else if (this.steps.get(quest.id) !== step) {
      this.game.ui.notice('quest.next', step.text);
    }
    this.steps.set(quest.id, step);
    this.count(quest, step);
  }

  /**
   * Avisa cuando sube la cuenta de enemigos; la de objetos ya sale en el aviso de cada hallazgo.
   * La primera vez solo la anota: entrar a una sala no es un avance.
   */
  private count(quest: QuestDef, step: QuestStep): void {
    const tally = step.done.startsWith('kill.') && state.tally(step.done);
    if (!tally) return;
    const before = this.counts.get(step.done);
    this.counts.set(step.done, tally.have);
    if (before !== undefined && tally.have > before) this.game.ui.tally(quest.name, tally);
  }

  private complete(quest: QuestDef): void {
    // Una partida antigua puede traer misiones ya cumplidas: cuentan, pero sin anunciarlas.
    const announced = state.has(`quest.${quest.id}.seen`);
    state.set(`quest.${quest.id}`);
    const { xp = {}, bond = 0, ability } = quest.reward ?? {};
    state.addBond(bond);
    if (announced) {
      audio.sfx('ability');
      this.game.ui.notice('quest.complete', quest.name);
    }
    for (const weapon of state.weapons) gainXp(this.game, weapon, xp[weapon] ?? xp[WEAPONS[weapon].pair ?? weapon] ?? 0);
    if (ability) {
      state.learn(ability);
      const { name, text, heading } = ABILITY_TEXT[ability];
      this.game.player.frozen = true;
      void this.game.ui.abilityCard(name, text, heading).then(() => (this.game.player.frozen = false));
    }
    state.keep();
    if (quest.talk && announced) void this.game.talk(quest.talk);
  }
}
