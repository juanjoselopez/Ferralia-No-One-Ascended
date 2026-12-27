/** Vecinos, objetos que se examinan, puertas y Faros de Señal. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH, TILE } from '../config/display';
import { ATLAS, FONT } from '../core/assets';
import { state } from '../core/state';
import type { NpcDef } from '../core/types';
import { isPresent } from '../core/world';
import { t, type TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import { PERSON_FEET, PERSON_HEIGHT } from '../entities/actor';
import { input } from './input';
import { NETWORK, reachable } from '../ui/travel';

export interface Interaction {
  x: number;
  y: number;
  range: number;
  label: TextKey;
  /** Si está y devuelve false, no se ofrece. */
  ready?: () => boolean;
  run: () => void | Promise<void>;
}

const RANGE_PX = 22;
/** Lejos de cualquier sala: lo que está ahí no se ofrece. */
const NOWHERE = -1e6;

export class Interactions {
  readonly npcs = new Map<string, Phaser.GameObjects.Sprite>();
  private readonly list: Interaction[] = [];
  private readonly prompt: Phaser.GameObjects.BitmapText;
  private beaconGlow?: Phaser.GameObjects.Image;

  /** Hay un aviso de botón sobre Rook. */
  get prompting(): boolean {
    return this.prompt.visible;
  }

  constructor(private readonly game: GameScene) {
    this.prompt = game.add.bitmapText(0, 0, FONT, '', 20).setOrigin(0.5, 1).setDepth(DEPTH.light + 1).setTint(COLOR.cream).setDropShadow(1, 1, COLOR.ink, 1).setVisible(false);
    const { def } = game.room;
    for (const npc of def.npcs ?? []) if (isPresent(npc)) this.addNpc(npc);
    for (const spot of def.examine ?? []) this.add({ x: spot.x * TILE, y: spot.y * TILE, range: 34, label: 'ui.look', run: () => this.converse(spot) });
    for (const exit of def.exits) {
      // Las puertas las abre la escena; aquí solo se muestra el aviso.
      if (exit.door && (!exit.requires || state.has(exit.requires)) && !(exit.until && state.has(exit.until))) this.add({ x: (exit.rect[0] + 1) * TILE, y: (exit.rect[1] + 3) * TILE, range: 16, label: exit.by === 'up' ? 'ui.climb' : exit.by === 'down' ? 'ui.descend' : 'ui.enter', run: () => undefined });
    }
    if (def.beacon) this.addBeacon(def.beacon.x, def.beacon.y, def.beacon.spawn);
  }

  add(interaction: Interaction): Interaction {
    this.list.push(interaction);
    return interaction;
  }

  /** Lo nuevo va antes que lo que ya había en el mismo lugar. */
  prefer(interaction: Interaction): void {
    this.list.unshift(interaction);
  }

  remove(interaction: Interaction): void {
    const index = this.list.indexOf(interaction);
    if (index >= 0) this.list.splice(index, 1);
  }

  addNpc(npc: NpcDef): void {
    const sprite = this.addPerson(npc.id, npc.x, npc.y, npc.faceLeft);
    // Se le habla donde está ahora: las escenas mueven a la gente, y «Hablar» no puede quedar donde ya no hay nadie.
    const who = (): Phaser.GameObjects.Sprite | undefined => [sprite, this.npcs.get(npc.id)].find((one) => one?.active && one.visible);
    this.add({
      get x() { return who()?.x ?? NOWHERE; },
      get y() { return who()?.y ?? NOWHERE; },
      range: RANGE_PX,
      label: 'ui.talk',
      run: () => this.converse(npc),
    });
  }

  /** Elige qué se dice según lo ya ocurrido y lo registra: las misiones dependen de ello. */
  private async converse({ talk, after = [], again }: Pick<NpcDef, 'talk' | 'after' | 'again'>): Promise<void> {
    const ready = after.filter(({ when, unless }) => !(unless && state.has(unless)) && when.every((fact) => state.done(fact)));
    const later = ready.find((entry) => entry.once && !state.has(entry.talk)) ?? ready.filter((entry) => !entry.once).pop();
    const id = later?.talk ?? (again && state.has(talk) ? again : talk);
    await this.game.talk(id);
    state.set(id);
    if (id === 'C10-baltasar-3') this.npcs.get('baltasar')?.play('baltasar-hat/idle');
  }

  /** Coloca a un personaje que solo está de pie. */
  addPerson(id: string, x: number, y: number, faceLeft = false): Phaser.GameObjects.Sprite {
    const sprite = this.game.add.sprite(x * TILE, y * TILE, ATLAS, `${id}/idle/0`).setDepth(DEPTH.npc).setFlipX(faceLeft);
    // La proporción vale también para quienes son más grandes.
    sprite.setOrigin(0.5, PERSON_FEET / PERSON_HEIGHT);
    // Cada quien respira a su tiempo. No todos tienen la misma cantidad de cuadros.
    const key = `${standingLook(id)}/idle`;
    sprite.play({ key, startFrame: Math.floor(Math.random() * (this.game.anims.get(key)?.frames.length ?? 1)) });
    this.npcs.set(id, sprite);
    return sprite;
  }

  private addBeacon(column: number, row: number, spawn: string): void {
    const x = column * TILE;
    const y = row * TILE;
    const here = () => state.data.checkpoint.room === this.game.room.def.id;
    const image = this.game.add.image(x, y + 1, ATLAS, here() ? 'prop/beacon/on' : 'prop/beacon/off').setOrigin(0.5, 1).setDepth(DEPTH.prop + 4);
    this.beaconGlow = this.game.fx.glow(x, y - 56, 1, true).setVisible(here());
    const { id } = this.game.room.def;
    // Quien ya descansó aquí y no necesita nada, puede viajar.
    const rested = () => here() && state.data.hp === state.data.maxHp && state.has(NETWORK) && reachable(id).length > 0;
    this.add({
      x, y, range: 24, get label(): TextKey { return rested() ? 'ui.travel' : 'ui.rest'; },
      run: () => {
        if (rested()) return this.game.ui.openTravel();
        state.healFully();
        const saved = state.save({ room: id, spawn });
        image.setFrame('prop/beacon/on');
        this.beaconGlow?.setVisible(true);
        this.game.player.pose('rook/kneel');
        this.game.fx.whiteout(160);
        audio.sfx('save');
        this.game.ui.toast(saved ? 'ui.saved' : 'ui.unsaved');
      },
    });
  }

  tick(): void {
    const { player } = this.game;
    // Si hay dos cosas a mano, vale la que está más cerca.
    const far = (item: Interaction): number => Math.abs(item.x - player.x);
    const near = player.frozen || !player.grounded ? undefined
      : this.list.filter((item) => Math.abs(item.x - player.x) < item.range && Math.abs(item.y - player.y) < 40 && (item.ready?.() ?? true)).sort((a, b) => far(a) - far(b))[0];
    this.prompt.setVisible(Boolean(near));
    if (!near) return;
    this.prompt.setText(t(near.label)).setPosition(Math.round(near.x), Math.round(player.y - 56));
    if (input.pressed('interact')) void near.run();
  }
}

/** El identificador de interacción sigue siendo el mismo al cambiar de ropa. */
function standingLook(id: string): string {
  switch (id) {
    case 'barnaby':
      if (state.has('C2-north-go') && !state.has('mirrors.done')) return 'barnaby-bare';
      break;
    case 'ines':
      if (state.has('C10-07')) return 'ines-wrap';
      if (state.has('C5-08')) return 'ines-free';
      break;
    case 'brakk':
      if (state.has('brakk.dead')) return 'brakk-free';
      break;
    case 'baltasar':
      if (state.has('C10-baltasar-3')) return 'baltasar-hat';
      break;
    case 'nela':
      if (state.has('ch8.done')) return 'nela-rest';
  }
  return id;
}
