/** Caritas que Eco muestra en un globo según lo que está pasando. */
import type * as Phaser from 'phaser';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';

export type Mood = 'happy' | 'angry' | 'wonder';

/** Cuántas variantes hay de cada ánimo en el atlas. */
const VARIANTS: Record<Mood, number> = { happy: 5, angry: 4, wonder: 5 };
const SHOW_MS = 1700;
/** Pausa entre caritas: en combate y diálogo reacciona más seguido. */
const PAUSE_MS: Record<Mood, readonly [min: number, max: number]> = { happy: [6000, 13_000], angry: [2500, 5500], wonder: [2200, 5000] };

export class Emotes {
  private readonly bubble: Phaser.GameObjects.Image;
  private mood: Mood = 'happy';
  private last = -1;
  private wait = 2500;
  private shown = 0;

  constructor(private readonly scene: Phaser.Scene) {
    this.bubble = scene.add.image(0, 0, ATLAS, 'emote/happy/0').setOrigin(0.3, 1).setDepth(DEPTH.light + 1).setVisible(false);
  }

  tick(dt: number, mood: Mood, x: number, y: number): void {
    if (mood !== this.mood) {
      // Al cambiar la situación reacciona pronto, y no deja una sonrisa en plena pelea.
      this.mood = mood;
      this.shown = 0;
      this.wait = 350 + Math.random() * 900;
    }
    this.bubble.setPosition(Math.round(x) + 4, Math.round(y) - 14);
    if (this.shown > 0) {
      this.shown -= dt;
    } else {
      this.wait -= dt;
      if (this.wait <= 0) this.show();
    }
    this.bubble.setVisible(this.shown > 0);
  }

  private show(): void {
    const total = VARIANTS[this.mood];
    // Nunca repite la misma carita dos veces seguidas.
    let next = Math.floor(Math.random() * total);
    if (next === this.last) next = (next + 1) % total;
    this.last = next;
    const [min, max] = PAUSE_MS[this.mood];
    this.wait = min + Math.random() * (max - min);
    this.shown = SHOW_MS;
    this.bubble.setFrame(`emote/${this.mood}/${next}`).setScale(0.4);
    this.scene.tweens.add({ targets: this.bubble, scale: 1, duration: 180, ease: 'Back.out' });
  }
}
