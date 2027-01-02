/** Vida de Rook, barra del jefe, avisos y nombre de la sala. */
import type * as Phaser from 'phaser';
import { COLOR, TILE, VIEW_H, VIEW_W } from '../config/display';
import { SUN } from '../config/physics';
import { ATLAS } from '../core/assets';
import { carrying } from '../core/carry';
import { type Chip, state } from '../core/state';
import type { HintDef, RoomDef } from '../core/types';
import { earned, MELEE, RANGED, WEAPONS, type WeaponId } from '../data/skills';
import type { BossView } from '../entities/boss';
import { ABILITY_TEXT } from '../data/abilities';
import { t, type TextKey } from '../i18n';
import { rush } from '../rush/run';
import { input } from '../systems/input';
import { AilmentRow } from './ailmentRow';
import { type Bearing, GuideLabel } from './guideLabel';
import { Notices } from './notices';
import { lackingFor, Tips } from './tips';
import { bigTitle, centered, label, panel, wrap } from './widgets';

/** La barra del jefe queda a la derecha de la vida. */
const BOSS_W = 350;
const BOSS_X = VIEW_W - BOSS_W - 14;
/** Desde cuántos puntos de vida las tuercas se achican, para no llegar a la barra del jefe. */
const NUTS = { bigMax: 14, perRow: 18, step: 13 } as const;
/** Fila bajo la vida: el chip de Eco y, por un momento, el arma que gana experiencia. */
const ROW = { x: 20, y: 39, gap: 34, keyDx: 13, xpMs: 2600 } as const;

/** Lo que ocupa una tecla escrita junto a su ícono, y el aire que la separa del siguiente, en px. */
const KEY_PAD = 14;

/** Dónde está Rook, en px. */
interface Spot { x: number; y: number }

/** El consejo vale aquí y ahora: por columna, por altura si la pide, y por lo que Rook ya hizo. */
const applies = ({ x, range, rows, until, needs, carrying: hands }: HintDef, rook: Spot, laden: boolean): boolean =>
  (!hands || laden) && !(until && state.has(until)) && (!needs || state.done(needs)) && Math.abs(x * TILE - rook.x) < range * TILE && (!rows || (rook.y > rows[0] * TILE && rook.y <= (rows[1] + 1) * TILE));

export class Hud {
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly hintBack: Phaser.GameObjects.Graphics;
  private readonly chipKey: Phaser.GameObjects.BitmapText;
  /** Mano de golpear y mano de disparar. */
  private readonly handKeys: readonly Phaser.GameObjects.BitmapText[];
  private hintText?: Phaser.GameObjects.BitmapText;
  private bossName?: Phaser.GameObjects.BitmapText;
  private boss: BossView | null = null;
  /** La barra blanca que baja con retraso muestra cuánto quitó el último golpe. */
  private bossTrail = 0;
  /** La sala es muy clara: los rótulos sueltos van en oscuro. */
  private pale = false;
  private forced?: { text: TextKey; left: number; extra: string };
  /** Aviso de que falta un poder contra el jefe. Tapa los demás, que esperan. */
  private warning?: { text: string; left: number };
  private current = '';
  private readonly tips = new Tips();

  readonly notices: Notices;
  private readonly guide: GuideLabel;
  private readonly ailments: AilmentRow;
  private readonly chip: Phaser.GameObjects.Image;
  private readonly weapons: { id: WeaponId; icon: Phaser.GameObjects.Image; xp: number; left: number }[];

  constructor(private readonly scene: Phaser.Scene) {
    this.notices = new Notices(scene);
    this.guide = new GuideLabel(scene);
    this.ailments = new AilmentRow(scene);
    this.chip = scene.add.image(ROW.x, ROW.y, ATLAS, 'item/spark/0').setDepth(10);
    this.weapons = (Object.keys(WEAPONS) as WeaponId[]).map((id) => ({ id, icon: scene.add.image(0, ROW.y, ATLAS, WEAPONS[id].frame).setDepth(10), xp: state.data.xp[id], left: 0 }));
    this.chipKey = this.addKey();
    this.handKeys = [this.addKey(), this.addKey()];
    this.bars = scene.add.graphics().setDepth(10);
    this.hintBack = scene.add.graphics().setDepth(10);
  }

  /** La tecla que cambia lo que muestra el ícono de al lado. */
  private addKey(): Phaser.GameObjects.BitmapText {
    return label(this.scene, 0, ROW.y - 11, '', COLOR.cream).setDropShadow(1, 1, COLOR.ink, 1).setDepth(10);
  }

  /** Escribe una tecla a la derecha de un ícono y devuelve cuánto avanza la fila. */
  private writeKey(text: Phaser.GameObjects.BitmapText, key: TextKey, x: number, visible: boolean): number {
    text.setVisible(visible);
    if (!visible) return ROW.gap;
    text.setText(t(key)).setX(x + ROW.keyDx);
    return Math.max(ROW.gap, ROW.keyDx + text.width + KEY_PAD);
  }

  trackBoss(boss: BossView | null): void {
    this.boss = boss;
    delete this.warning;
    this.bossTrail = 1;
    this.bossName?.destroy();
    delete this.bossName;
    if (boss) this.bossName = centered(this.scene, BOSS_X + BOSS_W / 2, 14, t(boss.title), COLOR.cream).setDepth(11);
  }

  hint(text: TextKey, ms: number, extra = ''): void {
    this.forced = { text, left: ms, extra };
  }

  warn(text: string, ms: number): void {
    this.warning = { text: wrap(this.scene, text, VIEW_W - 60), left: ms };
  }

  /** Lo que dice la brújula, o nada si está apagada. */
  point(bearing: Bearing | undefined): void {
    this.guide.set(bearing);
  }

  roomName(def: RoomDef): void {
    // Sobre las paredes blancas de Programa Calma, la letra va oscura.
    this.pale = def.theme === 'calm';
    const text = centered(this.scene, VIEW_W / 2, 124, t(def.name), this.pale ? COLOR.ink : COLOR.cream).setDepth(12).setAlpha(0);
    if (!this.pale) text.setDropShadow(1, 2, COLOR.ink, 1);
    this.scene.tweens.add({ targets: text, alpha: 1, duration: 350, hold: 1500, yoyo: true, onComplete: () => text.destroy() });
  }

  toast(key: TextKey, extra = ''): void {
    const text = centered(this.scene, VIEW_W / 2, 90, t(key) + extra, this.pale ? COLOR.ink : COLOR.teal).setDepth(12);
    if (!this.pale) text.setDropShadow(1, 2, COLOR.ink, 1);
    this.scene.tweens.add({ targets: text, y: 78, alpha: 0, duration: 700, delay: 1000, onComplete: () => text.destroy() });
  }

  /** El nombre del ataque final de un jefe. */
  cry(key: TextKey): void {
    const text = bigTitle(this.scene, 84, t(key), 2).setTint(0xffb060).setDropShadow(1, 1, 0x7a1020, 1).setDepth(12).setAlpha(0);
    const band = this.scene.add.rectangle(0, 82, VIEW_W, 44, COLOR.ink, 0.72).setOrigin(0).setDepth(11).setScale(1, 0);
    this.scene.tweens.add({ targets: band, scaleY: 1, duration: 120, hold: 950, yoyo: true, onComplete: () => band.destroy() });
    this.scene.tweens.add({ targets: text, alpha: 1, duration: 140, hold: 910, yoyo: true, onComplete: () => text.destroy() });
  }

  tick(dt: number, room: RoomDef | undefined, rook: Spot | undefined, hidden: boolean, heat?: number, suited?: Chip): void {
    this.bars.clear();
    this.notices.tick(dt, hidden);
    this.guide.tick(hidden || Boolean(this.boss));
    this.bossName?.setVisible(!hidden);
    this.drawRow(dt, hidden, suited);
    // Bajo la barra de calor, si la hay.
    this.ailments.draw(hidden, heat === undefined ? ROW.y + 24 : ROW.y + 40);
    if (!hidden) {
      if (!state.guest) this.drawHealth();
      if (heat !== undefined) this.drawHeat(heat);
      this.drawBoss(dt);
    }
    if (this.warning) {
      if (!hidden) this.warning.left -= dt;
      if (this.warning.left <= 0) delete this.warning;
    } else if (this.forced) {
      if (!hidden) this.forced.left -= dt;
      if (this.forced.left <= 0) delete this.forced;
    }
    // Las pistas de la historia hablan de puertas y caminos: en el boss rush no hay ninguno.
    const near = rush.on || !rook ? undefined : room?.hints?.find((hint) => applies(hint, rook, carrying(this.scene)));
    if (hidden || this.warning) return this.show(hidden ? '' : (this.warning?.text ?? ''));
    const key = this.tips.choose(this.forced?.text, near?.text, dt);
    this.showHint(key, key === this.forced?.text ? this.forced?.extra : '');
  }

  /** Solo lo que cambia mientras se juega. Las habilidades tienen su página en el cuaderno. */
  private drawRow(dt: number, hidden: boolean, suited: Chip | undefined): void {
    const { chip } = state;
    const choice = !hidden && !state.guest && state.chips.length > 1 && chip !== undefined;
    this.chip.setVisible(choice);
    let x: number = ROW.x;
    if (choice) {
      // Cerca del agua o de una raíz, Eco usa el chip que sirve: el ícono lo adelanta para que nada pase sin aviso.
      this.chip.setFrame(`item/${suited ?? chip}/0`);
      if (suited && suited !== chip) this.bars.lineStyle(1, COLOR.teal, 0.9).strokeRoundedRect(ROW.x - 11, ROW.y - 11, 22, 22, 4);
    }
    const step = this.writeKey(this.chipKey, `keys.chip.${input.device}`, ROW.x, choice);
    if (choice) x += step;
    // Lo que lleva en la mano se muestra cuando hay con qué cambiarlo.
    const hands = [MELEE, RANGED].map((hand) => (hand.filter((id) => state.owns(id)).length > 1 ? hand.find((id) => id === state.melee || id === state.ranged) : undefined));
    this.handKeys.forEach((key) => key.setVisible(false));
    for (const weapon of this.weapons) {
      const xp = state.data.xp[weapon.id];
      if (xp !== weapon.xp) Object.assign(weapon, { xp, left: xp > weapon.xp ? ROW.xpMs : 0 });
      if (!hidden) weapon.left -= dt;
      const hand = hands.indexOf(weapon.id);
      const visible = !hidden && !state.guest && (weapon.left > 0 || hand >= 0);
      weapon.icon.setVisible(visible).setX(x);
      if (!visible) continue;
      if (weapon.left > 0) this.drawXp(weapon.id, x);
      const key = this.handKeys[hand];
      x += key ? this.writeKey(key, `keys.${hand ? 'gun' : 'arm'}.${input.device}`, x, true) : ROW.gap;
    }
  }

  /** Línea fina bajo el arma: cuánto falta para el siguiente nivel. */
  private drawXp(weapon: WeaponId, x: number): void {
    const xp = state.data.xp[weapon];
    const skills = earned(weapon);
    const at = skills.findIndex((skill) => xp < skill.xp);
    const from = skills[at - 1]?.xp ?? 0;
    const to = skills[at]?.xp;
    this.bars.fillStyle(COLOR.ink).fillRect(x - 9, 49, 26, 4).fillStyle(COLOR.gold).fillRect(x - 8, 50, to ? Math.round((24 * (xp - from)) / (to - from)) : 24, 2);
  }

  /** Cada punto de vida es una tuerca encendida. Cuando son muchas se achican y ocupan dos filas. */
  private drawHealth(): void {
    const { hp, maxHp } = state.data;
    if (maxHp > NUTS.bigMax) return this.drawSmallNuts(hp, maxHp);
    for (let i = 0; i < maxHp; i++) {
      const x = 12 + i * 17;
      const lit = i < hp;
      this.bars.fillStyle(COLOR.ink).fillRect(x + 2, 10, 10, 14).fillRect(x, 12, 14, 10);
      this.bars.fillStyle(lit ? COLOR.gold : 0x4a3a54).fillRect(x + 3, 11, 8, 12).fillRect(x + 1, 13, 12, 8);
      this.bars.fillStyle(lit ? COLOR.red : COLOR.ink).fillRect(x + 4, 14, 6, 6);
      if (lit) this.bars.fillStyle(0xffd8c8).fillRect(x + 5, 15, 2, 2);
    }
  }

  private drawSmallNuts(hp: number, maxHp: number): void {
    for (let i = 0; i < maxHp; i++) {
      const x = 12 + (i % NUTS.perRow) * NUTS.step;
      const y = 7 + Math.floor(i / NUTS.perRow) * NUTS.step;
      const lit = i < hp;
      this.bars.fillStyle(COLOR.ink).fillRect(x + 1, y, 9, 11).fillRect(x, y + 1, 11, 9);
      this.bars.fillStyle(lit ? COLOR.gold : 0x4a3a54).fillRect(x + 2, y + 1, 7, 9).fillRect(x + 1, y + 2, 9, 7);
      this.bars.fillStyle(lit ? COLOR.red : COLOR.ink).fillRect(x + 3, y + 3, 5, 5);
      if (lit) this.bars.fillStyle(0xffd8c8).fillRect(x + 4, y + 4, 1, 1);
    }
  }

  /** Calor: una barra que pasa de ámbar a rojo y parpadea antes de quemar. */
  private drawHeat(heat: number): void {
    const x = 12;
    const hot = heat > SUN.warnAt;
    this.bars.fillStyle(COLOR.ink).fillRect(x, 58, 104, 9).fillStyle(0x4a3a54).fillRect(x + 12, 60, 90, 5);
    this.bars.fillStyle(hot && Math.floor(heat * 60) % 2 ? COLOR.cream : hot ? COLOR.red : COLOR.gold).fillRect(x + 12, 60, Math.round(90 * Math.min(1, heat)), 5);
    this.bars.fillStyle(COLOR.gold).fillRect(x + 3, 60, 5, 5).fillRect(x + 5, 58, 1, 9).fillRect(x + 1, 62, 9, 1);
  }

  private drawBoss(dt: number): void {
    if (!this.boss) return;
    const x = BOSS_X;
    const ratio = this.boss.hp / this.boss.maxHp;
    this.bossTrail = Math.max(ratio, this.bossTrail - dt / 1400);
    if (ratio > this.bossTrail) this.bossTrail = ratio;
    // El nombre lleva su propia sombra: en salas claras, la letra crema se perdía.
    const wide = this.bossName?.width ?? 0;
    if (wide && this.bossName?.visible) this.bars.fillStyle(COLOR.ink, 0.62).fillRect(x + (BOSS_W - wide) / 2 - 7, 16, wide + 14, 18);
    this.bars.fillStyle(COLOR.ink).fillRect(x - 2, 34, BOSS_W + 4, 10);
    this.bars.fillStyle(0x4a2434).fillRect(x, 36, BOSS_W, 6);
    this.bars.fillStyle(0xffe8c8).fillRect(x, 36, Math.round(BOSS_W * this.bossTrail), 6);
    this.bars.fillStyle(COLOR.red).fillRect(x, 36, Math.round(BOSS_W * ratio), 6);
    // Muescas donde cambia de fase.
    const { marks = [] } = this.boss;
    for (const mark of marks) this.bars.fillStyle(COLOR.cream).fillRect(x + Math.round(BOSS_W * mark), 34, 2, 10);
    // Bolitas: una por fase. Llenas las que faltan, y late la de ahora.
    const [now, all] = this.boss.rounds ?? [marks.filter((mark) => ratio <= mark).length, marks.length + 1];
    if (all < 2) return;
    const beat = 0.6 + 0.4 * Math.sin(this.scene.time.now / 170);
    for (let i = 0; i < all; i++) {
      const [cx, cy] = [x + BOSS_W - 6 - (all - 1 - i) * 13, 25];
      this.bars.fillStyle(COLOR.ink).fillCircle(cx, cy, 6);
      if (i < now) this.bars.lineStyle(1.5, 0x7a5a64).strokeCircle(cx, cy, 3.6);
      else this.bars.fillStyle(i === now ? 0xffe8c8 : COLOR.red, i === now ? beat : 1).fillCircle(cx, cy, 4);
    }
  }

  private showHint(key: TextKey | undefined, extra = ''): void {
    const needs = key && lackingFor(key);
    const text = !key ? '' : needs ? `${t('hint.need')}: ${t(ABILITY_TEXT[needs].name)}` : t(key) + extra;
    this.show(text);
  }

  /** El cartel de abajo crece hacia arriba si trae más de una línea. */
  private show(text: string): void {
    if (text === this.current) return;
    this.current = text;
    this.hintText?.destroy();
    delete this.hintText;
    this.hintBack.clear();
    if (!text) return;
    this.hintText = centered(this.scene, VIEW_W / 2, 0, text).setDepth(11);
    const high = Math.max(28, this.hintText.height + 8);
    this.hintText.y = VIEW_H - 3 - high;
    panel(this.hintBack, this.hintText.x - 12, VIEW_H - 6 - high, this.hintText.width + 24, high, 0.85);
  }
}
