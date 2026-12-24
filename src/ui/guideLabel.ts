/** Rótulo de la brújula, arriba a la derecha: qué misión sigue, hacia dónde y cuánto falta. */
import type * as Phaser from 'phaser';
import { COLOR, VIEW_W } from '../config/display';
import { getRoom } from '../data/rooms';
import { t, type TextKey } from '../i18n';
import { currentGoal, type Guide } from '../systems/route';
import { label } from './widgets';

export interface Bearing {
  guide: Guide;
  /** Distancia al punto señalado, en px. */
  dx: number;
  dy: number;
  arrived: boolean;
}

const MARGIN = 14;
/** Desde qué proporción entre ambos ejes un rumbo se nombra en diagonal. */
const SLANT = 0.45;

/** Nombra el rumbo: la flecha se ve, pero también se puede leer. */
export function bearingKey(dx: number, dy: number): TextKey {
  const [wide, tall] = [Math.abs(dx), Math.abs(dy)];
  const side = wide > tall * SLANT ? (dx > 0 ? 'right' : 'left') : '';
  const level = tall > wide * SLANT ? (dy > 0 ? 'down' : 'up') : '';
  return `compass.${level}${side}` as TextKey;
}

function describe({ guide, dx, dy, arrived }: Bearing): string {
  const way = t(arrived ? 'compass.here' : bearingKey(dx, dy));
  if (guide.travel) return `${way} · ${t('compass.beacon')} ${t(getRoom(guide.travel).name)}`;
  if (!guide.rooms) return way;
  return `${way} · ${t(getRoom(guide.room).name)} · ${guide.rooms} ${t(guide.rooms === 1 ? 'compass.room' : 'compass.rooms')}`;
}

export class GuideLabel {
  private readonly heading: Phaser.GameObjects.BitmapText;
  private readonly body: Phaser.GameObjects.BitmapText;
  private bearing?: Bearing | undefined;

  constructor(scene: Phaser.Scene) {
    const line = (y: number, tint: number) => label(scene, 0, y, '', tint).setDepth(10).setDropShadow(1, 1, COLOR.ink, 1);
    this.heading = line(6, COLOR.gold);
    this.body = line(23, COLOR.cream);
  }

  set(bearing: Bearing | undefined): void {
    this.bearing = bearing;
  }

  tick(hidden: boolean): void {
    const { bearing } = this;
    const visible = !hidden && Boolean(bearing);
    this.heading.setVisible(visible);
    this.body.setVisible(visible);
    if (!visible || !bearing) return;
    const quest = currentGoal()?.quest;
    this.write(this.heading, quest ? t(quest.name) : t('compass.onward'));
    this.write(this.body, describe(bearing));
  }

  private write(line: Phaser.GameObjects.BitmapText, text: string): void {
    if (line.text !== text) line.setText(text);
    line.x = Math.round(VIEW_W - MARGIN - line.width);
  }
}
