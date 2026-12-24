/** Vida de Rook, barra del jefe, avisos y nombre de la sala. */
import type * as Phaser from 'phaser';
import { COLOR, TILE, VIEW_H, VIEW_W } from '../config/display';
import { SUN } from '../config/physics';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { RoomDef } from '../core/types';
import { TOOLS, type ToolDef } from '../data/abilities';
import { WEAPONS, type WeaponId } from '../data/skills';
import type { BossView } from '../entities/boss';
import { t, type TextKey } from '../i18n';
import { input } from '../systems/input';
import { type Bearing, GuideLabel } from './guideLabel';
import { Notices } from './notices';
import { centered, label, panel } from './widgets';

/** La barra del jefe queda a la derecha de la vida y las herramientas. */
const BOSS_W = 350;
const BOSS_X = VIEW_W - BOSS_W - 14;
/** Espacio entre herramientas. */
const TOOL_GAP = 26;

/** Siempre a la vista: las dos armas, el Impulso y la Chispa. */
const CORE_TOOLS = 4;
/** Del resto, solo lo último que se aprendió; todo lo demás está en el cuaderno. */
const RECENT_TOOLS = 4;

export class Hud {
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly hintBack: Phaser.GameObjects.Graphics;
  private hintText?: Phaser.GameObjects.BitmapText;
  private bossName?: Phaser.GameObjects.BitmapText;
  private boss: BossView | null = null;
  /** La barra blanca que baja con retraso muestra cuánto quitó el último golpe. */
  private bossTrail = 0;
  private forced?: { text: TextKey; left: number };
  private current = '';

  readonly notices: Notices;
  private readonly guide: GuideLabel;
  private readonly tools: { def: ToolDef; icon: Phaser.GameObjects.Image; text: Phaser.GameObjects.BitmapText }[];

  constructor(private readonly scene: Phaser.Scene) {
    this.notices = new Notices(scene);
    this.guide = new GuideLabel(scene);
    // Bajo la vida: qué lleva Rook y con qué botón se usa.
    this.tools = TOOLS.filter((def) => def.keys).map((def) => ({
      def,
      icon: scene.add.image(0, 39, ATLAS, def.frame).setDepth(10),
      text: label(scene, 0, 29, def.keys?.keyboard ?? '').setDepth(10).setDropShadow(1, 1, COLOR.ink, 1),
    }));
    this.bars = scene.add.graphics().setDepth(10);
    this.hintBack = scene.add.graphics().setDepth(10);
  }

  trackBoss(boss: BossView | null): void {
    this.boss = boss;
    this.bossTrail = 1;
    this.bossName?.destroy();
    delete this.bossName;
    if (boss) this.bossName = centered(this.scene, BOSS_X + BOSS_W / 2, 14, t(boss.title), COLOR.cream).setDepth(11);
  }

  hint(text: TextKey, ms: number): void {
    this.forced = { text, left: ms };
  }

  /** Lo que dice la brújula, o nada si está apagada. */
  point(bearing: Bearing | undefined): void {
    this.guide.set(bearing);
  }

  roomName(def: RoomDef): void {
    const text = centered(this.scene, VIEW_W / 2, 124, t(def.name), COLOR.cream).setDepth(12).setAlpha(0).setDropShadow(1, 2, COLOR.ink, 1);
    this.scene.tweens.add({ targets: text, alpha: 1, duration: 350, hold: 1500, yoyo: true, onComplete: () => text.destroy() });
  }

  toast(key: TextKey, extra = ''): void {
    const text = centered(this.scene, VIEW_W / 2, 90, t(key) + extra, COLOR.teal).setDepth(12).setDropShadow(1, 2, COLOR.ink, 1);
    this.scene.tweens.add({ targets: text, y: 78, alpha: 0, duration: 700, delay: 1000, onComplete: () => text.destroy() });
  }

  tick(dt: number, room: RoomDef | undefined, playerX: number, hidden: boolean, heat?: number): void {
    this.bars.clear();
    this.notices.tick(dt, hidden);
    this.guide.tick(hidden || Boolean(this.boss));
    this.bossName?.setVisible(!hidden);
    this.drawTools(hidden);
    if (!hidden) {
      this.drawHealth();
      if (heat !== undefined) this.drawHeat(heat);
      this.drawBoss(dt);
    }
    if (this.forced) {
      if (!hidden) this.forced.left -= dt;
      if (this.forced.left <= 0) delete this.forced;
    }
    const near = room?.hints?.find((hint) => !(hint.until && state.has(hint.until)) && Math.abs(hint.x * TILE - playerX) < hint.range * TILE);
    this.showHint(hidden ? undefined : (this.forced?.text ?? near?.text));
  }

  private drawTools(hidden: boolean): void {
    let x = 20;
    const recent = state.data.abilities.filter((ability) => this.tools.findIndex(({ def }) => def.ability === ability) >= CORE_TOOLS).slice(-RECENT_TOOLS);
    for (const [i, { def, icon, text }] of this.tools.entries()) {
      const crowded = (i >= CORE_TOOLS && def.ability && !recent.includes(def.ability)) || (this.boss && x + text.width > BOSS_X - 12);
      const visible = !hidden && !crowded && (!def.ability || state.can(def.ability));
      icon.setVisible(visible).setX(x);
      text.setVisible(visible).setX(x + 10);
      // La Chispa muestra el chip con el que Eco pelea.
      if (def.ability === 'spark' && state.chip) icon.setFrame(`item/${state.chip}/0`);
      if (!visible) continue;
      const key = def.keys?.[input.device] ?? '';
      if (text.text !== key) text.setText(key);
      if (!def.ability) this.drawXp(def.frame === WEAPONS.wrench.frame ? 'wrench' : 'gauntlet', x);
      x += Math.round(text.width) + TOOL_GAP;
    }
  }

  /** Línea fina bajo cada arma: cuánto falta para el siguiente nivel. */
  private drawXp(weapon: WeaponId, x: number): void {
    const xp = state.data.xp[weapon];
    const { skills } = WEAPONS[weapon];
    const at = skills.findIndex((skill) => xp < skill.xp);
    const from = skills[at - 1]?.xp ?? 0;
    const to = skills[at]?.xp;
    this.bars.fillStyle(COLOR.ink).fillRect(x - 9, 49, 26, 4).fillStyle(COLOR.gold).fillRect(x - 8, 50, to ? Math.round((24 * (xp - from)) / (to - from)) : 24, 2);
  }

  /** Cada punto de vida es una tuerca encendida. */
  private drawHealth(): void {
    const { hp, maxHp } = state.data;
    for (let i = 0; i < maxHp; i++) {
      const x = 12 + i * 17;
      const lit = i < hp;
      this.bars.fillStyle(COLOR.ink).fillRect(x + 2, 10, 10, 14).fillRect(x, 12, 14, 10);
      this.bars.fillStyle(lit ? COLOR.gold : 0x4a3a54).fillRect(x + 3, 11, 8, 12).fillRect(x + 1, 13, 12, 8);
      this.bars.fillStyle(lit ? COLOR.red : COLOR.ink).fillRect(x + 4, 14, 6, 6);
      if (lit) this.bars.fillStyle(0xffd8c8).fillRect(x + 5, 15, 2, 2);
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
    this.bars.fillStyle(COLOR.ink).fillRect(x - 2, 34, BOSS_W + 4, 10);
    this.bars.fillStyle(0x4a2434).fillRect(x, 36, BOSS_W, 6);
    this.bars.fillStyle(0xffe8c8).fillRect(x, 36, Math.round(BOSS_W * this.bossTrail), 6);
    this.bars.fillStyle(COLOR.red).fillRect(x, 36, Math.round(BOSS_W * ratio), 6);
    // Muescas donde cambia de fase.
    for (const mark of this.boss.marks ?? []) this.bars.fillStyle(COLOR.cream).fillRect(x + Math.round(BOSS_W * mark), 34, 2, 10);
  }

  private showHint(key: TextKey | undefined): void {
    const text = key ? t(key) : '';
    if (text === this.current) return;
    this.current = text;
    this.hintText?.destroy();
    delete this.hintText;
    this.hintBack.clear();
    if (!text) return;
    this.hintText = centered(this.scene, VIEW_W / 2, VIEW_H - 31, text).setDepth(11);
    panel(this.hintBack, this.hintText.x - 12, VIEW_H - 34, this.hintText.width + 24, 28, 0.85);
  }
}
