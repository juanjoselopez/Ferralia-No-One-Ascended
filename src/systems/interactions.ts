/** Vecinos, objetos que se examinan, puertas y Faros de Señal. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { COLOR, DEPTH, TILE } from '../config/display';
import { ATLAS, FONT } from '../core/assets';
import { state } from '../core/state';
import type { ExamineDef, NpcDef } from '../core/types';
import { LOOKPOST } from '../config/props';
import { isPresent } from '../core/world';
import { bodyOf } from '../data/bodies';
import { zoneBeyond } from '../data/signs';
import { t, type TextKey } from '../i18n';
import type { GameScene } from '../scenes/game';
import { PERSON_FEET, PERSON_HEIGHT } from '../entities/actor';
import { input } from './input';
import { canTravel } from './network';
import { Beckon, type Mark } from './beckon';
import { markOf, nextTalk } from './givers';
import { leadsTo } from './route';

export interface Interaction {
  x: number;
  y: number;
  range: number;
  label: TextKey;
  /** Si está y devuelve false, no se ofrece. */
  ready?: () => boolean;
  /** Marca que flota encima para llamar a acercarse, o nada. Lo que se examina lleva una lupa si no dice otra cosa. */
  mark?: () => Mark | undefined;
  /** Alto de lo que hay ahí, en px: la marca flota sobre eso. */
  tall?: number;
  /** Se escribe después del aviso: adónde lleva una puerta. */
  extra?: TextKey;
  run: () => void | Promise<void>;
}

const RANGE_PX = 22;
/** Altura de la marca sobre lo que no dice su alto, el tope para lo muy alto y el aire que deja sobre una cabeza. */
const MARK_PX = 40;
const MARK_MAX_PX = 84;
const HEAD_GAP_PX = 6;
/** Aire entre el aviso y el borde de la pantalla. */
const PROMPT_MARGIN_PX = 6;
/** Del eje de una rueda a su marca. */
const CRANK_PX = 20;
/** Parte del cuadro de un personaje que ocupa su cuerpo, de los pies a las orejas. */
const HEAD = 0.82;
/** Lejos de cualquier sala: lo que está ahí no se ofrece. */
const NOWHERE = -1e6;

export class Interactions {
  readonly npcs = new Map<string, Phaser.GameObjects.Sprite>();
  private readonly list: Interaction[] = [];
  private readonly prompt: Phaser.GameObjects.BitmapText;
  private beaconGlow?: Phaser.GameObjects.Image;
  private readonly beckon: Beckon;

  /** Hay un aviso de botón sobre Rook. */
  get prompting(): boolean {
    return this.prompt.visible;
  }

  constructor(private readonly game: GameScene) {
    this.beckon = new Beckon(game, this.list);
    this.prompt = game.add.bitmapText(0, 0, FONT, '', 20).setOrigin(0.5, 1).setDepth(DEPTH.light + 1).setTint(COLOR.cream).setDropShadow(1, 1, COLOR.ink, 1).setVisible(false);
    const { def } = game.room;
    for (const npc of def.npcs ?? []) if (isPresent(npc)) this.addNpc(npc);
    for (const spot of def.examine ?? []) this.addSpot(spot);
    for (const exit of def.exits) {
      const beyond = zoneBeyond(def, { to: leadsTo(exit) });
      // Las puertas las abre la escena; aquí solo se muestra el aviso.
      if (exit.door && (!exit.requires || state.has(exit.requires)) && !(exit.until && state.has(exit.until))) this.add({ x: (exit.rect[0] + 1) * TILE, y: (exit.rect[1] + 3) * TILE, range: 16, label: exit.by === 'up' ? 'ui.climb' : exit.by === 'down' ? 'ui.descend' : 'ui.enter', ...(beyond && { extra: beyond }), run: () => undefined });
    }
    if (def.beacon) this.addBeacon(def.beacon.x, def.beacon.y, def.beacon.spawn);
  }

  add(interaction: Interaction): Interaction {
    if (interaction.label === 'ui.look') interaction.mark ??= () => 'look';
    interaction.tall ??= MARK_PX;
    this.list.push(interaction);
    return interaction;
  }

  /** Lo nuevo va antes que lo que ya había en el mismo lugar. */
  prefer(interaction: Interaction): void {
    interaction.mark ??= () => 'look';
    interaction.tall ??= MARK_PX;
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
      tall: sprite.displayHeight * HEAD + HEAD_GAP_PX,
      mark: () => (who() ? markOf(npc) : undefined),
      run: () => this.converse(npc),
    });
  }

  /** Algo que se mira. Lleva una lupa hasta que se leyó lo que dice ahora, y un hito si ahí no hay nada que ver. */
  /**
   * Una rueda o una válvula en (x, y): lleva la marca de lo que gira y, de pie junto a ella, también se mueve con el botón de usar.
   * Golpearla sigue siendo cosa de quien la puso.
   */
  addCrank(x: number, y: number, run: () => void, ready: () => boolean = () => true): void {
    const floor = this.game.room.supportBelow(x, y);
    this.add({ x, y: floor, range: RANGE_PX, label: 'ui.turn', tall: floor - y + CRANK_PX, mark: () => 'turn', ready, run });
  }

  private addSpot(spot: ExamineDef): void {
    const [x, y] = [spot.x * TILE, spot.y * TILE];
    if (spot.post) this.game.room.decorate(this.game.add.image(x, y + 1, ATLAS, LOOKPOST).setOrigin(0.5, 1).setDepth(DEPTH.prop));
    this.add({ x, y, range: 34, label: 'ui.look', tall: this.tallAt(spot), mark: () => (state.has(nextTalk(spot)) ? undefined : 'look'), run: () => this.converse(spot) });
  }

  /** Alto del objeto que hay en ese punto, dentro de lo que se alcanza a ver sobre Rook. */
  private tallAt({ x, y }: ExamineDef): number {
    const { props = [] } = this.game.room.def;
    const tall = props.filter((prop) => (prop.alpha ?? 1) === 1 && Math.abs(prop.x - x) < 1.5 && Math.abs(prop.y - y) < 2)
      .map((prop) => (y - prop.y) * TILE + this.game.textures.getFrame(ATLAS, prop.frame).realHeight);
    return Math.min(MARK_MAX_PX, Math.max(MARK_PX, ...tall) + HEAD_GAP_PX);
  }

  /** Dice lo que toca según lo ya ocurrido y lo registra: las misiones dependen de ello. */
  private async converse(who: Pick<NpcDef, 'talk' | 'after' | 'again'>): Promise<void> {
    const id = nextTalk(who);
    await this.game.talk(id);
    state.set(id);
  }

  /** Coloca a un personaje que solo está de pie. */
  addPerson(id: string, x: number, y: number, faceLeft = false): Phaser.GameObjects.Sprite {
    const sprite = this.game.add.sprite(x * TILE, y * TILE, ATLAS, `${bodyOf(id)}/idle/0`).setDepth(DEPTH.npc).setFlipX(faceLeft);
    // La proporción vale también para quienes son más grandes.
    sprite.setOrigin(0.5, PERSON_FEET / PERSON_HEIGHT);
    // Cada quien respira a su tiempo. No todos tienen la misma cantidad de cuadros.
    const key = `${bodyOf(id)}/idle`;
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
    const rest = (): void => {
      state.healFully();
      const saved = state.save({ room: id, spawn });
      image.setFrame('prop/beacon/on');
      this.beaconGlow?.setVisible(true);
      this.game.player.pose('rook/kneel');
      this.game.fx.whiteout(160);
      audio.sfx('save');
      this.game.ui.toast(saved ? 'ui.saved' : 'ui.unsaved');
    };
    // Sin otro Faro conocido no hay nada que elegir.
    this.add({ x, y, range: 24, get label(): TextKey { return canTravel(id) ? 'ui.beacon.use' : 'ui.rest'; }, run: () => (canTravel(id) ? this.game.ui.openBeacon(rest) : rest()) });
  }

  tick(dt: number): void {
    const { player } = this.game;
    // Si hay dos cosas a mano, vale la que está más cerca.
    const far = (item: Interaction): number => Math.abs(item.x - player.x);
    const near = player.frozen || !player.grounded ? undefined
      : this.list.filter((item) => Math.abs(item.x - player.x) < item.range && Math.abs(item.y - player.y) < 40 && (item.ready?.() ?? true)).sort((a, b) => far(a) - far(b))[0];
    this.prompt.setVisible(Boolean(near));
    this.beckon.tick(dt, near);
    if (!near) return;
    this.prompt.setText(near.extra ? `${t(near.label)} · ${t(near.extra)}` : t(near.label));
    // Junto al borde de la sala, un nombre largo se corre hacia adentro en vez de cortarse.
    const { left, right } = this.game.cameras.main.worldView;
    const half = this.prompt.width / 2 + PROMPT_MARGIN_PX;
    this.prompt.setPosition(Math.round(Math.max(left + half, Math.min(right - half, near.x))), Math.round(player.y - 56));
    if (input.pressed('interact')) void near.run();
  }
}
