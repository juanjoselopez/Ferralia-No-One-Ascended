/** Contenido de las páginas con lista. Todo sale de los registros de `data/` y del estado de la partida. */
import { COLOR } from '../../config/display';
import { saveSettings, settings, state } from '../../core/state';
import { TOOLS, ABILITY_TEXT } from '../../data/abilities';
import { COLLECTION } from '../../data/collection';
import { QUESTS, type QuestDef } from '../../data/quests';
import { getRoom } from '../../data/rooms';
import { levelOf, WEAPONS, type WeaponId } from '../../data/skills';
import { t, type TextKey } from '../../i18n';
import { questStatus, questStep } from '../../systems/progress';
import { followedQuest } from '../../systems/route';

export interface Entry {
  frame: string;
  title: string;
  /** Rótulo pequeño sobre el detalle. */
  heading: string;
  body: string;
  /** Atenuada: aún no se consigue o ya terminó. */
  dim?: boolean;
  tint?: number;
  /** La sigue la brújula. */
  marked?: boolean;
  /** Qué hace el botón de confirmar, y cómo se anuncia. */
  pick?: { text: TextKey; run: () => void };
}

export function skillEntries(): Entry[] {
  const weapons = (Object.keys(WEAPONS) as WeaponId[]).flatMap((id): Entry[] => {
    const weapon = WEAPONS[id];
    const xp = state.data.xp[id];
    const level = levelOf(id, xp);
    return [
      { frame: weapon.frame, title: t(weapon.name), heading: `${t('status.level')} ${level}/${weapon.skills.length + 1}`, body: `${t(weapon.text)}\n\n${t('skills.xp')}: ${xp}`, tint: COLOR.gold },
      ...weapon.skills.map((skill, i): Entry => {
        const known = xp >= skill.xp;
        return {
          frame: known ? weapon.frame : 'item/lock/0', title: `  ${t(skill.name)}`, dim: !known,
          heading: `${t('skills.level')} ${i + 2}`, body: known ? t(skill.text) : `${t(skill.text)}\n\n${t('skills.xp')}: ${xp}/${skill.xp}`,
        };
      }),
    ];
  });
  const abilities = TOOLS.flatMap(({ ability, frame }): Entry[] => {
    if (!ability || !state.can(ability)) return [];
    const { name, text, heading } = ABILITY_TEXT[ability];
    return [{ frame, title: t(name), heading: t(heading), body: t(text), tint: COLOR.teal }];
  });
  return [...weapons, ...abilities];
}

export function collectionEntries(): Entry[] {
  const heading = { relic: 'ui.relic', record: 'who.record', item: 'ui.found' } as const;
  return COLLECTION.map((item) => {
    const found = state.done(item.id);
    return found
      ? { frame: item.frame, title: t(item.name), heading: t(heading[item.kind]), body: t(item.text) }
      : { frame: 'item/lock/0', title: '? ? ?', heading: t('notebook.locked'), body: '', dim: true };
  });
}

/** Elegir una misión enciende la brújula; volver a elegirla la suelta, y la aguja regresa a la principal. */
function follow(quest: QuestDef): Required<Entry>['pick'] {
  const chosen = settings.compass && state.data.tracked === quest.id;
  return {
    text: chosen ? 'notebook.unfollow' : 'notebook.follow',
    run: () => {
      if (chosen) delete state.data.tracked;
      else state.data.tracked = quest.id;
      settings.compass = true;
      saveSettings();
      state.keep();
    },
  };
}

function questEntry(quest: QuestDef): Entry {
  const done = questStatus(quest) === 'done';
  const step = questStep(quest);
  const kill = step && /^kill\.(\w+)\.(\d+)$/.exec(step.done);
  const count = kill ? ` (${state.data.kills[kill[1] ?? ''] ?? 0}/${kill[2]})` : '';
  const past = quest.steps.filter((item) => item !== step && state.done(item.done)).map((item) => `· ${t(item.text)}`);
  const now = step && !done ? [`▸ ${t(step.text)}${count}`, `${t('quest.where')}: ${t(getRoom(step.room).name)}`] : [];
  return {
    frame: quest.kind === 'main' ? 'item/relic/0' : 'item/note/0',
    title: t(quest.name), heading: `${t(quest.kind === 'main' ? 'quest.main' : 'quest.side')}${done ? ` · ${t('quest.done')}` : ''}`,
    body: [...now, ...(now.length && past.length ? [''] : []), ...past].join('\n'), dim: done,
    tint: quest.kind === 'main' ? COLOR.gold : COLOR.cream,
    marked: settings.compass && followedQuest() === quest, ...(!done && { pick: follow(quest) }),
  };
}

/** Primero lo pendiente; lo cumplido queda al final. */
export function questEntries(): Entry[] {
  const known = QUESTS.filter((quest) => questStatus(quest) !== 'hidden');
  return [...known.filter((quest) => questStatus(quest) === 'active'), ...known.filter((quest) => questStatus(quest) === 'done')].map(questEntry);
}
