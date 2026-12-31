/** Página de estado: Rook, su vida, el nivel de sus armas y los totales de la partida. */
import type * as Phaser from 'phaser';
import { COLOR } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { playlog } from '../../core/playlog';
import { GEARS_PER_LIFE, state } from '../../core/state';
import { BIOMES, secretsOf } from '../../data/biomes';
import { QUESTS } from '../../data/quests';
import { getRoom } from '../../data/rooms';
import { ABILITY_TEXT } from '../../data/abilities';
import { earned, levelOf, WEAPONS, type WeaponId } from '../../data/skills';
import { t } from '../../i18n';
import { questStatus } from '../../systems/progress';
import { faceOf } from '../dialogueBox';
import { bigTitle, label } from '../widgets';

const LEFT = 34;
const RIGHT = 140;
const BAR_W = 200;
/** Tuercas de vida: grandes mientras quepan en una fila antes de «Lugar». */
const PIPS = { big: { size: 10, step: 14, perRow: 10 }, small: { size: 6, step: 8, perRow: 17 } } as const;

/** Renglones de las armas: con seis hay que juntarlos para no pisar los totales. */
const ROOMY = { most: 5, wide: { top: 164, step: 21 }, tight: { top: 159, step: 18 } } as const;

export function drawStatus(scene: Phaser.Scene, room: string): Phaser.GameObjects.GameObject[] {
  const { hp, maxHp, kills } = state.data;
  const g = scene.add.graphics();
  const name = bigTitle(scene, 46, t('who.rook'), 2);
  name.x = RIGHT;
  // La vida y los engranajes se leen como en la partida: tuercas llenas o vacías.
  const pips = (x: number, y: number, full: number, total: number, color: number) => {
    const { size, step, perRow } = total > PIPS.big.perRow ? PIPS.small : PIPS.big;
    // Dos filas chicas ocupan el alto de una grande.
    const top = total > perRow ? y - 2 : y;
    for (let i = 0; i < total; i++) g.fillStyle(i < full ? color : 0x4a3a54).fillRect(x + (i % perRow) * step, top + Math.floor(i / perRow) * step, size, size);
  };
  pips(RIGHT + 110, 111, hp, maxHp, COLOR.red);
  pips(RIGHT + 110, 133, state.gears % GEARS_PER_LIFE, GEARS_PER_LIFE, COLOR.gold);
  const owned = state.weapons;
  // Con dos hay lugar de sobra; con más, una línea para cada una.
  const line = owned.length > ROOMY.most ? ROOMY.tight : ROOMY.wide;
  const weapons = owned.length > 2 ? owned.flatMap((id, i) => drawWeaponLine(scene, g, id, line.top + i * line.step)) : owned.flatMap((id, i) => drawWeapon(scene, g, id, 168 + i * 50));
  const secrets = BIOMES.map((biome) => secretsOf(biome, state.data.pickups)).reduce((sum, item) => ({ found: sum.found + item.found, total: sum.total + item.total }), { found: 0, total: 0 });
  const known = QUESTS.filter((quest) => questStatus(quest) !== 'hidden');
  const rows: [string, string][] = [
    [t('status.kills'), String(Object.values(kills).reduce((sum, n) => sum + n, 0))],
    [t('status.quests'), `${known.filter((quest) => questStatus(quest) === 'done').length}/${known.length}`],
    [t('status.secrets'), `${secrets.found}/${secrets.total}`],
    [t('status.time'), playlog.clock()],
  ];
  return [
    g, scene.add.image(LEFT, 52, ATLAS, 'ui/portrait').setOrigin(0), scene.add.image(LEFT + 4, 56, ATLAS, faceOf('rook')).setOrigin(0), name,
    label(scene, RIGHT, 84, t('status.sub'), COLOR.grey),
    ...(state.data.hard ? [label(scene, name.x + name.width + 14, 56, t('hard.badge'), COLOR.red)] : []),
    label(scene, RIGHT, 106, t('status.health'), COLOR.teal), label(scene, RIGHT, 128, t('ui.gears'), COLOR.teal),
    label(scene, RIGHT + 260, 106, t('status.place'), COLOR.teal), label(scene, RIGHT + 260, 128, t(getRoom(room).name)),
    ...weapons,
    ...rows.flatMap(([key, value], i) => {
      const x = LEFT + (i % 2) * 290;
      const y = 272 + Math.floor(i / 2) * 22;
      return [label(scene, x, y, key, COLOR.teal), label(scene, x + 200, y, value)];
    }),
  ];
}

function drawWeapon(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, id: WeaponId, y: number): Phaser.GameObjects.GameObject[] {
  const weapon = WEAPONS[id];
  const xp = state.data.xp[id];
  const { level, ratio } = progressOf(id);
  const next = earned(id)[level - 1];
  const x = LEFT + 250;
  g.fillStyle(COLOR.ink).fillRect(x - 2, y + 5, BAR_W + 4, 12).fillStyle(0x4a3a54).fillRect(x, y + 7, BAR_W, 8).fillStyle(COLOR.gold).fillRect(x, y + 7, Math.round(BAR_W * ratio), 8);
  return [
    scene.add.image(LEFT + 12, y + 14, ATLAS, weapon.frame).setScale(1.5),
    label(scene, LEFT + 32, y, t(weapon.name)),
    label(scene, LEFT + 32, y + 20, `${t('status.level')} ${level}/${earned(id).length + 1}`, COLOR.gold),
    label(scene, x + BAR_W + 12, y, next ? `${xp}/${next.xp}` : String(xp)),
    label(scene, x, y + 20, next ? (next === state.gate(id) && next.needs ? `${t('skills.needs')}: ${t(ABILITY_TEXT[next.needs].name)}` : `${t('status.next')}: ${t(next.name)}`) : t('status.max'), COLOR.grey),
  ];
}

/** Cuánto lleva de experiencia hacia el nivel siguiente. */
function progressOf(id: WeaponId): { level: number; most: number; ratio: number; next?: string } {
  const { skills } = WEAPONS[id];
  const xp = state.data.xp[id];
  const level = levelOf(id, xp);
  const next = skills[level - 1];
  const from = skills[level - 2]?.xp ?? 0;
  return { level, most: skills.length + 1, ratio: next ? (xp - from) / (next.xp - from) : 1, ...(next && { next: `${xp}/${next.xp}` }) };
}

function drawWeaponLine(scene: Phaser.Scene, g: Phaser.GameObjects.Graphics, id: WeaponId, y: number): Phaser.GameObjects.GameObject[] {
  const { level, most, ratio, next } = progressOf(id);
  const x = LEFT + 250;
  g.fillStyle(COLOR.ink).fillRect(x - 2, y + 6, BAR_W + 4, 9).fillStyle(0x4a3a54).fillRect(x, y + 8, BAR_W, 5).fillStyle(COLOR.gold).fillRect(x, y + 8, Math.round(BAR_W * ratio), 5);
  return [
    scene.add.image(LEFT + 12, y + 10, ATLAS, WEAPONS[id].frame),
    label(scene, LEFT + 28, y, t(WEAPONS[id].name)),
    label(scene, LEFT + 196, y, `${level}/${most}`, COLOR.gold),
    label(scene, x + BAR_W + 12, y, next ?? t('status.max'), next ? COLOR.cream : COLOR.grey),
  ];
}
