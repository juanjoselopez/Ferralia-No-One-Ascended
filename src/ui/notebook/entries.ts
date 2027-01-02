/** Contenido de las páginas con lista. Todo sale de los registros de `data/` y del estado de la partida. */
import { AILMENTS } from '../../config/ailments';
import { COLOR } from '../../config/display';
import { CHIPS, saveSettings, settings, state } from '../../core/state';
import { ABILITY_TEXT, TOOLS, type ToolGroup } from '../../data/abilities';
import { COLLECTION, type CollectionDef } from '../../data/collection';
import { QUESTS, type QuestDef, type QuestStep } from '../../data/quests';
import { REGIONS, regionOf, regionOfItem } from '../../data/regions';
import { getRoom } from '../../data/rooms';
import { earned, levelOf, MELEE, RANGED, WEAPONS, type WeaponId } from '../../data/skills';
import { t, type TextKey } from '../../i18n';
import { input } from '../../systems/input';
import { questStatus, questStep } from '../../systems/progress';
import { followedQuest, placesOf } from '../../systems/route';

export interface Entry {
  /** Sin dibujo, la fila es el encabezado de un apartado. */
  frame?: string;
  title: string;
  /** Rótulo pequeño sobre el detalle. */
  heading: string;
  body: string;
  /** Atenuada: aún no se consigue o ya terminó. */
  dim?: boolean;
  tint?: number;
  /** Con qué botón se usa. Se escribe a la derecha de la fila. */
  keys?: string;
  /** La que está en uso: misión que sigue la brújula, o chip con el que pelea Eco. */
  marked?: string;
  /** Qué hace el botón de confirmar, y cómo se anuncia. */
  pick?: { text: TextKey; run: () => void };
}

/** Parte de una lista larga que se abre y se cierra. */
export interface Section {
  id: string;
  title: string;
  /** Cuenta que se lee a la derecha del encabezado, aunque esté cerrado. */
  count: string;
  /** Lo que se lee al elegir el encabezado. */
  about: string;
  /** Cómo empieza la primera vez que se ve. */
  open: boolean;
  entries: readonly Entry[];
}

/** Arma las filas: cada encabezado y, si está abierto, lo que contiene. `folds` recuerda lo que se abrió o cerró a mano. */
export function unfold(sections: readonly Section[], folds: Map<string, boolean>): Entry[] {
  return sections.flatMap(({ id, title, count, about, open, entries }): Entry[] => {
    const shown = folds.get(id) ?? open;
    return [
      { title: `${shown ? '▾' : '▸'} ${title}`, heading: count, body: about, keys: count, tint: COLOR.teal, pick: { text: 'notebook.unfold', run: () => folds.set(id, !shown) } },
      ...(shown ? entries : []),
    ];
  });
}

/** Niveles de las armas que Rook tiene. Elegir una la pone en su mano. */
export function skillEntries(): Entry[] {
  return state.weapons.flatMap((id): Entry[] => {
    const weapon = WEAPONS[id];
    const xp = state.data.xp[id];
    const level = levelOf(id, xp);
    return [
      { frame: weapon.frame, title: t(weapon.name), heading: `${t('status.level')} ${level}/${earned(id).length + 1}`, body: `${t(weapon.text)}\n\n${t('skills.xp')}: ${xp}`, tint: COLOR.gold, ...(inHand(id) && { marked: 'item/spark/0' }), ...(!inHand(id) && { pick: { text: 'tools.use' as const, run: () => hold(id) } }) },
      ...weapon.skills.map((skill, i): Entry => {
        const known = skill.gift ? state.has(skill.gift) || state.has(`gift.${skill.id}`) : xp >= skill.xp;
        const power = !known && skill.needs && !state.knows(skill.needs) ? `\n${t('skills.needs')}: ${t(ABILITY_TEXT[skill.needs].name)}` : '';
        return {
          frame: known ? weapon.frame : 'item/lock/0', title: `  ${t(skill.name)}`, dim: !known,
          heading: `${t('skills.level')} ${i + 2}`, body: known ? t(skill.text) : `${t(skill.text)}\n\n${skill.gift ? t('skills.gift') : `${t('skills.xp')}: ${xp}/${skill.xp}${power}`}`,
        };
      }),
    ];
  });
}

const inHand = (id: WeaponId): boolean => state.melee === id || state.ranged === id;

function hold(id: WeaponId): void {
  const melee = MELEE.find((item) => item === id);
  const ranged = RANGED.find((item) => item === id);
  if (melee) state.data.melee = melee;
  if (ranged) state.data.ranged = ranged;
  state.keep();
}

/** Estados que Rook ya sufrió alguna vez. */
function ailmentEntries(): Entry[] {
  return AILMENTS.filter((kind) => state.has(`ail.${kind}`)).map((kind) => ({ frame: `ail/${kind}/0`, title: t(`ail.${kind}`), heading: t('ail.heading'), body: t(`ail.${kind}.text`), tint: COLOR.red }));
}

const GROUP_TINT: Record<ToolGroup, number> = { move: COLOR.teal, fight: COLOR.gold, eco: 0xc8a0f0 };

/** Todo lo aprendido, por uso: moverse, pelear y lo que hace Eco. Al final, los estados conocidos. */
export function toolEntries(): Entry[] {
  const tools = TOOLS.filter(({ ability }) => state.knows(ability) && !state.isSeized(ability)).map(({ ability, group, frame, keys }): Entry => {
    const { name, text } = ABILITY_TEXT[ability];
    const chip = CHIPS.find((item) => item === ability);
    const key = keys?.[input.device];
    const using = chip !== undefined && state.chip === chip;
    const how = key ? `${t('tools.key')}: ${key}` : t(chip ? 'tools.chip' : 'tools.always');
    return {
      frame, title: t(name), heading: `${t(`tools.${group}`)} · ${how}`, body: t(text), tint: GROUP_TINT[group], ...(key && { keys: key }),
      ...(using && { marked: 'item/spark/0' }),
      ...(chip && state.chips.length > 1 && { pick: { text: using ? 'tools.using' : 'tools.use', run: () => {
        state.data.chip = chip;
        state.keep();
      } } }),
    };
  });
  return [...tools, ...ailmentEntries()];
}

const KIND = { relic: 'ui.relic', record: 'who.record', item: 'ui.found' } as const;

const collected = (item: CollectionDef): Entry => state.done(item.id)
  ? { frame: item.frame, title: t(item.name), heading: t(KIND[item.kind]), body: t(item.text) }
  : { frame: 'item/lock/0', title: '? ? ?', heading: t('notebook.locked'), body: '', dim: true };

/** La colección por regiones. Empieza abierta la de ahora; las que no se conocen no se anuncian. */
export function collectionSections(room: string): Section[] {
  const here = regionOf(room);
  return REGIONS.flatMap((region): Section[] => {
    const items = COLLECTION.filter((item) => regionOfItem(item) === region);
    const found = items.filter(({ id }) => state.done(id)).length;
    const visited = region === here || state.data.visited.some((id) => regionOf(id) === region);
    if (!items.length || !(visited || found)) return [];
    return [{ id: region.id, title: t(region.name), count: `${found}/${items.length}`, about: t('notebook.sorted'), open: region === here, entries: items.map(collected) }];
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

/** Sala donde está lo que falta. Si hay que juntar varias cosas, la de la primera que queda. */
const placeOf = (step: QuestStep): string => (step.done.startsWith('count.') ? placesOf(step.done)[0]?.room : undefined) ?? step.room;

function questEntry(quest: QuestDef): Entry {
  const done = questStatus(quest) === 'done';
  const step = questStep(quest);
  const tally = step && state.tally(step.done);
  const count = tally ? ` (${tally.have}/${tally.need})` : '';
  const past = quest.steps.filter((item) => item !== step && state.done(item.done)).map((item) => `· ${t(item.text)}`);
  const now = step && !done ? [`▸ ${t(step.text)}${count}`, `${t('quest.where')}: ${t(getRoom(placeOf(step)).name)}`] : [];
  return {
    frame: quest.kind === 'main' ? 'item/relic/0' : 'item/note/0',
    title: t(quest.name), heading: `${t(quest.kind === 'main' ? 'quest.main' : 'quest.side')}${done ? ` · ${t('quest.done')}` : ''}`,
    body: [...now, ...(now.length && past.length ? [''] : []), ...past].join('\n'), dim: done,
    tint: quest.kind === 'main' ? COLOR.gold : COLOR.cream,
    ...(settings.compass && followedQuest() === quest && { marked: 'item/compass/0' }), ...(!done && { pick: follow(quest) }),
  };
}

/** Lo pendiente a la vista; lo cumplido, cerrado. Dentro de lo pendiente, primero la historia principal. */
export function questSections(): Section[] {
  const part = (id: string, title: TextKey, status: 'active' | 'done', open: boolean): Section[] => {
    const quests = QUESTS.filter((quest) => questStatus(quest) === status);
    const entries = [...quests.filter(({ kind }) => kind === 'main'), ...quests.filter(({ kind }) => kind === 'side')].map(questEntry);
    return entries.length ? [{ id, title: t(title), count: String(entries.length), about: '', open, entries }] : [];
  };
  return [...part('pending', 'notebook.pending', 'active', true), ...part('completed', 'notebook.completed', 'done', false)];
}
