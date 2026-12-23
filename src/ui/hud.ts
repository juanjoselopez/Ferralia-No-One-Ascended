/** Vida de Rook, barra del jefe, avisos y nombre de la sala. */
import type * as Phaser from 'phaser';
import { COLOR, TILE, VIEW_H, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import type { Ability, RoomDef } from '../core/types';
import type { Garm } from '../entities/garm';
import { t, type TextKey } from '../i18n';
import { type Device, input } from '../systems/input';
import { centered, label, panel } from './widgets';

const BOSS_W = 360;
const TOOLS: { frame: string; keys: Record<Device, string>; ability?: Ability; gap?: number }[] = [
  { frame: 'item/wrench/0', keys: { keyboard: 'X', gamepad: 'X', touch: 'X' } },
  { frame: 'item/gauntlet/0', keys: { keyboard: 'C', gamepad: 'B', touch: 'C' } },
  { frame: 'item/dash/0', keys: { keyboard: 'Shift', gamepad: 'RB', touch: '»' }, ability: 'dash' },
  { frame: 'item/spark/0', keys: { keyboard: 'V', gamepad: 'LB', touch: 'V' }, ability: 'spark', gap: 38 },
];

export class Hud {
  private readonly bars: Phaser.GameObjects.Graphics;
  private readonly hintBack: Phaser.GameObjects.Graphics;
  private hintText?: Phaser.GameObjects.BitmapText;
  private bossName?: Phaser.GameObjects.BitmapText;
  private boss: Garm | null = null;
  /** La barra blanca que baja con retraso muestra cuánto quitó el último golpe. */
  private bossTrail = 0;
  private forced?: { text: TextKey; left: number };
  private current = '';

  private readonly tools: { ability?: Ability; parts: (Phaser.GameObjects.Image | Phaser.GameObjects.BitmapText)[]; keys: Record<Device, string>; text: Phaser.GameObjects.BitmapText }[];

  constructor(private readonly scene: Phaser.Scene) {
    // Bajo la vida: qué lleva Rook y con qué botón se usa.
    this.tools = TOOLS.map(({ frame, keys, ability, gap = 0 }, i) => {
      const icon = scene.add.image(20 + i * 44 + gap, 39, ATLAS, frame).setDepth(10);
      const text = label(scene, 30 + i * 44 + gap, 29, keys.keyboard).setDepth(10).setDropShadow(1, 1, COLOR.ink, 1);
      return { parts: [icon, text], text, keys, ...(ability && { ability }) };
    });
    this.bars = scene.add.graphics().setDepth(10);
    this.hintBack = scene.add.graphics().setDepth(10);
  }

  trackBoss(boss: Garm | null): void {
    this.boss = boss;
    this.bossTrail = 1;
    this.bossName?.destroy();
    delete this.bossName;
    if (boss) this.bossName = centered(this.scene, VIEW_W / 2, 14, t('boss.garm'), COLOR.cream).setDepth(11);
  }

  hint(text: TextKey, ms: number): void {
    this.forced = { text, left: ms };
  }

  roomName(def: RoomDef): void {
    const text = centered(this.scene, VIEW_W / 2, 64, t(def.name), COLOR.cream).setDepth(12).setAlpha(0).setDropShadow(1, 2, COLOR.ink, 1);
    this.scene.tweens.add({ targets: text, alpha: 1, duration: 350, hold: 1500, yoyo: true, onComplete: () => text.destroy() });
  }

  toast(key: TextKey): void {
    const text = centered(this.scene, VIEW_W / 2, 90, t(key), COLOR.teal).setDepth(12).setDropShadow(1, 2, COLOR.ink, 1);
    this.scene.tweens.add({ targets: text, y: 78, alpha: 0, duration: 700, delay: 1000, onComplete: () => text.destroy() });
  }

  tick(dt: number, room: RoomDef | undefined, playerX: number, hidden: boolean): void {
    this.bars.clear();
    this.bossName?.setVisible(!hidden);
    for (const { parts, text, keys, ability } of this.tools) {
      const visible = !hidden && (!ability || state.can(ability));
      parts.forEach((part) => part.setVisible(visible));
      if (text.text !== keys[input.device]) text.setText(keys[input.device]);
    }
    if (!hidden) {
      this.drawHealth();
      this.drawBoss(dt);
    }
    if (this.forced) {
      if (!hidden) this.forced.left -= dt;
      if (this.forced.left <= 0) delete this.forced;
    }
    const near = room?.hints?.find((hint) => Math.abs(hint.x * TILE - playerX) < hint.range * TILE);
    this.showHint(hidden ? undefined : (this.forced?.text ?? near?.text));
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

  private drawBoss(dt: number): void {
    if (!this.boss) return;
    const x = (VIEW_W - BOSS_W) / 2;
    const ratio = this.boss.hp / this.boss.maxHp;
    this.bossTrail = Math.max(ratio, this.bossTrail - dt / 1400);
    if (ratio > this.bossTrail) this.bossTrail = ratio;
    this.bars.fillStyle(COLOR.ink).fillRect(x - 2, 34, BOSS_W + 4, 10);
    this.bars.fillStyle(0x4a2434).fillRect(x, 36, BOSS_W, 6);
    this.bars.fillStyle(0xffe8c8).fillRect(x, 36, Math.round(BOSS_W * this.bossTrail), 6);
    this.bars.fillStyle(COLOR.red).fillRect(x, 36, Math.round(BOSS_W * ratio), 6);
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
