/**
 * Página del mapa: las salas visitadas en miniatura, quién espera algo de Rook, los Faros, el objetivo y lo que falta explorar.
 * `sheet.ts` encuadra, `roomShape.ts` dibuja cada sala y `legend.ts` explica los íconos.
 */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_W } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { GEARS_PER_LIFE, state } from '../../core/state';
import type { RoomDef } from '../../core/types';
import { biomeOf, secretsOf } from '../../data/biomes';
import { getRoom, ROOMS } from '../../data/rooms';
import { t, type TextKey } from '../../i18n';
import { marksIn } from '../../systems/givers';
import { currentGoal, seek } from '../../systems/route';
import { centered, label } from '../widgets';
import { drawLegend, MAP_ICON } from './legend';
import { drawRoom, type Side, type Way } from './roomShape';
import { type Box, isDrawn, type Sheet } from './sheet';

export { knownSheets, sheetIndex } from './sheet';

/** Dónde está Rook: la sala y su lugar en ella, en baldosas. */
export interface Spot { room: string; x: number; y: number }

/** Lo que se está eligiendo sobre el mapa, al viajar. */
interface Choice { pick: RoomDef | undefined; note: TextKey | undefined }

type Parts = Phaser.GameObjects.GameObject[];

const HEAD_Y = 42;
const PLACE_Y = 234;
const GOAL_Y = 253;
const GOAL_W = 560;
const RULE_Y = 279;
/** Lo menos que se separan dos íconos en una misma sala, en px. */
const ICON_STEP = 9;
/** Hacia dónde gira la flecha de una salida, que está dibujada apuntando a la derecha. */
const TURN: Record<Side, number> = { right: 0, down: 90, left: 180, up: 270 };
const BLINK = { to: 0.45, ms: 620 } as const;

export function drawMap(scene: Phaser.Scene, spot: Spot, sheets: readonly Sheet[], page: number, choice?: Choice): Parts {
  const sheet = sheets[page];
  if (!sheet) return [];
  const g = scene.add.graphics();
  const [icons, ways]: [Parts, Way[]] = [[], []];
  for (const { rooms, color } of sheet.biomes) {
    for (const room of rooms) {
      if (!state.data.visited.includes(room.id) || !isDrawn(room)) continue;
      ways.push(...drawRoom(g, room, color, sheet.boxOf, room.id === spot.room));
      icons.push(...drawIcons(scene, room, sheet.boxOf(room)));
    }
  }
  g.fillStyle(COLOR.gold, 0.35).fillRect(32, RULE_Y, VIEW_W - 64, 1);
  return [
    g, ...ways.map((way) => arrow(scene, way)), ...icons, ...drawRook(scene, spot, sheet), ...drawHead(scene, g, sheet, sheets.length, page),
    ...drawGoal(scene, spot, sheet), ...(choice ? drawChoice(scene, sheet, choice) : drawPlace(scene, spot.room)), ...drawLegend(scene),
  ];
}

function arrow(scene: Phaser.Scene, { x, y, side }: Way): Phaser.GameObjects.Image {
  return scene.add.image(x, y, ATLAS, MAP_ICON.way).setAngle(side ? TURN[side] : 90);
}

/** Faro y personajes con algo pendiente, cada uno a su altura de la sala y sin pisarse. */
function drawIcons(scene: Phaser.Scene, room: RoomDef, box: Box): Parts {
  const marks = [...(room.beacon ? [{ x: room.beacon.x, icon: MAP_ICON.beacon as string }] : []), ...marksIn(room).map(({ x, mark }) => ({ x, icon: MAP_ICON[mark] as string }))];
  const places = marks.map(({ x }) => Math.round((x / room.width) * box.w)).sort((a, b) => a - b);
  for (let i = 1; i < places.length; i++) places[i] = Math.max(places[i] ?? 0, (places[i - 1] ?? 0) + ICON_STEP);
  // Si la fila se pasó del borde, se corre entera hacia adentro.
  const over = Math.max(0, (places.at(-1) ?? 0) + 6 - box.w);
  const y = box.y + Math.round(box.h * 0.45);
  return [...marks].sort((a, b) => a.x - b.x).map(({ icon }, i) => scene.add.image(box.x + Math.max(6, (places[i] ?? 0)) - over, y, ATLAS, icon));
}

function drawRook(scene: Phaser.Scene, { room, x }: Spot, sheet: Sheet): Parts {
  const def = ROOMS.get(room);
  if (!def || !isDrawn(def) || !sheet.biomes.some(({ rooms }) => rooms.includes(def))) return [];
  const box = sheet.boxOf(def);
  const at = Math.round(Math.min(box.w - 5, Math.max(5, (x / def.width) * box.w)));
  const icon = scene.add.image(box.x + at, box.y + box.h - 4, ATLAS, MAP_ICON.here).setOrigin(0.5, 1);
  scene.tweens.add({ targets: icon, alpha: BLINK.to, duration: BLINK.ms, yoyo: true, repeat: -1 });
  return [icon];
}

/** Qué zona es cada color. Solo las que ya se pisaron. */
function drawHead(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, { biomes }: Sheet, pages: number, page: number): Parts {
  const seen = biomes.filter(({ rooms }) => rooms.some(({ id }) => state.data.visited.includes(id)));
  const parts: Parts = [];
  let x = 32;
  for (const biome of seen) {
    g.fillStyle(biome.color).fillRect(x, HEAD_Y + 7, 9, 9);
    const name = label(scene, x + 14, HEAD_Y, t(biome.name));
    parts.push(name);
    x += Math.round(name.width) + 30;
  }
  if (pages > 1) {
    const turn = label(scene, 0, HEAD_Y, `▴▾ ${t('map.pages')} ${page + 1}/${pages}`, COLOR.teal);
    parts.push(turn.setX(Math.round(VIEW_W - 32 - turn.width)));
  }
  return parts;
}

/** El paso que sigue de la misión elegida, con la brújula encendida o no: abrir el mapa ya es preguntar por el camino. */
function drawGoal(scene: Phaser.Scene, spot: Spot, sheet: Sheet): Parts {
  const guide = seek(spot);
  if (!guide) return [];
  const goal = getRoom(guide.room);
  const { quest, fact } = currentGoal() ?? {};
  const step = quest?.steps.find(({ done }) => done === fact);
  const inSheet = isDrawn(goal) && sheet.biomes.some(({ rooms }) => rooms.includes(goal));
  const what = step ? t(step.text) : t('map.goal');
  const text = centered(scene, VIEW_W / 2, GOAL_Y, `${what} · ${t(goal.name)}${inSheet ? '' : ` (${t('map.far')})`}`, COLOR.gold);
  // Si no cabe todo, importa más qué hay que hacer.
  if (text.width > GOAL_W) text.setText(what).setX(Math.round((VIEW_W - text.width) / 2));
  const parts: Parts = [text, scene.add.image(Math.round(text.x - 11), GOAL_Y + 11, ATLAS, MAP_ICON.goal)];
  if (!inSheet) return parts;
  const box = sheet.boxOf(goal);
  const pin = scene.add.image(Math.round(box.x + box.w / 2), box.y - 4, ATLAS, MAP_ICON.goal);
  scene.tweens.add({ targets: pin, y: pin.y - 3, duration: BLINK.ms, yoyo: true, repeat: -1 });
  return [...parts, pin];
}

/** El Faro elegido late con un marco, y debajo del mapa se lee dónde queda. */
function drawChoice(scene: Phaser.Scene, sheet: Sheet, { pick, note }: Choice): Parts {
  const biome = pick && biomeOf(pick.id);
  const name = pick && biome ? `${t(pick.name)} · ${t(biome.name)}` : '';
  const text = centered(scene, VIEW_W / 2, PLACE_Y, [name, note ? t(note) : ''].filter(Boolean).join(' · '), COLOR.teal);
  if (!pick) return [text];
  const { x, y, w, h } = sheet.boxOf(pick);
  const ring = scene.add.graphics().lineStyle(2, COLOR.cream).strokeRect(x - 3, y - 3, w + 6, h + 6);
  const light = scene.add.image(Math.round(x + w / 2), y - 6, ATLAS, MAP_ICON.beacon).setOrigin(0.5, 1).setScale(2);
  scene.tweens.add({ targets: ring, alpha: BLINK.to, duration: BLINK.ms, yoyo: true, repeat: -1 });
  scene.tweens.add({ targets: light, y: light.y - 3, duration: BLINK.ms, yoyo: true, repeat: -1 });
  return [text, ring, light];
}

function drawPlace(scene: Phaser.Scene, current: string): Parts {
  const [room, biome] = [ROOMS.get(current), biomeOf(current)];
  if (!room || !biome) return [];
  const { found, total } = secretsOf(biome, state.data.pickups);
  return [centered(scene, VIEW_W / 2, PLACE_Y, `${t(room.name)} · ${t('map.secrets')} ${found}/${total} · ${t('ui.gears')} ${state.gears % GEARS_PER_LIFE}/${GEARS_PER_LIFE}`, COLOR.teal)];
}
