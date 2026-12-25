/**
 * Caritas que Eco muestra en un globo. Son un gesto ocasional, no un indicador:
 * aparecen poco, según lo que pasa, y no se repiten hasta agotar su grupo.
 */
import type * as Phaser from 'phaser';
import atlas from '../assets/atlas.json';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';

/** Estados que duran: calma, pelea, conversación y oscuridad. */
export type Mood = 'happy' | 'angry' | 'wonder' | 'fear';
/** Reacciones a algo puntual: un golpe recibido, una victoria, un secreto. */
export type Reaction = 'worry' | 'cheer' | 'fear';
type Group = Mood | Reaction;

const SHOW_MS = 1500;
/** Pausa entre caritas mientras dura el mismo estado. */
const PAUSE_MS: Record<Mood, readonly [min: number, max: number]> = { happy: [28_000, 60_000], angry: [11_000, 20_000], wonder: [60_000, 90_000], fear: [9_000, 19_000] };
/** Probabilidad de reaccionar al entrar en un estado. */
const ENTER_CHANCE: Record<Mood, number> = { happy: 0, angry: 0.65, wonder: 0.4, fear: 0.7 };
/** Ninguna carita sale antes de este tiempo desde la anterior. */
const REST_MS = 7000;

const pool = (group: Group): string[] => Object.keys(atlas).filter((name) => name.startsWith(`emote/${group}/`));

/** Se conserva entre salas: si no, cada puerta provocaría una carita nueva. */
const memory: { bags: Partial<Record<Group, string[]>>; last: string; wait: number; rest: number } = { bags: {}, last: '', wait: 12_000, rest: 0 };

/** Saca una variante al azar sin repetir hasta que hayan salido todas. */
function draw(group: Group): string {
  let bag = memory.bags[group] ?? [];
  if (!bag.length) bag = pool(group).filter((name) => name !== memory.last);
  const [name = ''] = bag.splice(Math.floor(Math.random() * bag.length), 1);
  memory.bags[group] = bag;
  memory.last = name;
  return name;
}

export class Emotes {
  private readonly bubble: Phaser.GameObjects.Image;
  private mood: Mood | null = null;
  private showing: Group | null = null;
  private shown = 0;

  constructor(private readonly scene: Phaser.Scene) {
    this.bubble = scene.add.image(0, 0, ATLAS, 'emote/happy/0').setOrigin(0.3, 1).setDepth(DEPTH.light + 1).setVisible(false);
  }

  /** `mood` es null en las cinemáticas: Eco no distrae. */
  tick(dt: number, mood: Mood | null, x: number, y: number): void {
    memory.rest -= dt;
    if (mood !== this.mood) this.change(mood);
    this.bubble.setPosition(Math.round(x) + 4, Math.round(y) - 14);
    this.shown -= dt;
    if (mood) {
      memory.wait -= dt;
      if (memory.wait <= 0 && memory.rest <= 0) this.show(mood);
    }
    this.bubble.setVisible(this.shown > 0 && Boolean(mood));
  }

  private change(mood: Mood | null): void {
    this.mood = mood;
    // Una sonrisa nunca queda flotando en plena pelea, ni un enfado en una charla.
    if (this.showing !== mood && this.showing !== 'cheer') this.shown = 0;
    if (!mood) return;
    memory.wait = Math.random() < ENTER_CHANCE[mood] ? 400 + Math.random() * 700 : pause(mood);
  }

  /** Reacción inmediata a un suceso, si no acaba de mostrar otra. */
  react(group: Reaction): void {
    if (memory.rest <= 0) this.show(group);
  }

  private show(group: Group): void {
    this.showing = group;
    this.shown = SHOW_MS;
    memory.rest = REST_MS;
    memory.wait = pause(this.mood ?? 'happy');
    this.bubble.setFrame(draw(group)).setScale(0.4);
    this.scene.tweens.add({ targets: this.bubble, scale: 1, duration: 180, ease: 'Back.out' });
  }
}

function pause(mood: Mood): number {
  const [min, max] = PAUSE_MS[mood];
  return min + Math.random() * (max - min);
}
