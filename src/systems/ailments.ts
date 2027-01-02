/** Estados de Rook: quemadura, veneno, ropa mojada, miedo y aturdimiento. Las reglas están en config/ailments.ts. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { AILMENT_OF, AILMENT_RULES, AILMENTS, type Ailment, DIM_FEAR, type Element, LOUD, WET_DAMAGE } from '../config/ailments';
import { CRAMP } from '../config/voltage';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { settings, state } from '../core/state';
import { t } from '../i18n';
import type { GameScene } from '../scenes/game';
import type { Sound } from './noise';

/** Cómo va un estado. Se conserva entre salas y se borra al descansar. */
export interface Affliction {
  count: number;
  /** Lo que falta para poder sumar otro. */
  gap: number;
  /** Lo que falta para perder uno. */
  fade: number;
  /** Lo que queda de efecto. */
  left: number;
  immune: number;
  bites: number;
}

const SPARKS_MS = 240;
/** A qué altura de los pies sale el aviso de cada estado que se suma. */
const ABOVE_HEAD_PX = 76;

export class Ailments {
  private readonly flame: Phaser.GameObjects.Sprite;
  private sparks = 0;

  constructor(private readonly game: GameScene) {
    this.flame = game.add.sprite(0, 0, ATLAS, 'fx/flame/0').setOrigin(0.5, 1).setDepth(DEPTH.player + 1).setAlpha(0.75).setVisible(false).play('fx/flame');
    const { player } = game;
    // Rook también oye: lo que aturde es el ruido ajeno.
    game.noise.add({ get x() { return player.x; }, get y() { return player.y - 20; }, hear: (sound) => this.hear(sound) });
  }

  private of(kind: Ailment): Affliction {
    return state.ailments[kind];
  }

  active(kind: Ailment): boolean {
    return this.of(kind).left > 0;
  }

  /** Suma uno, si no está en pausa, en efecto o en descanso. */
  add(kind: Ailment): void {
    const now = this.of(kind);
    const rule = AILMENT_RULES[kind];
    if (now.gap > 0 || now.left > 0 || now.immune > 0 || state.data.hp <= 0) return;
    // Con la ropa mojada no se prende nada, y el fuego la seca.
    if (kind === 'burn' && (this.of('wet').count > 0 || this.active('wet'))) return this.dry();
    if (kind === 'wet') this.quench();
    now.count++;
    now.gap = rule.gapMs * (settings.assist ? 1.8 : 1);
    now.fade = rule.fadeMs;
    this.tell(kind, rule.color);
    if (now.count < this.enough(kind)) return;
    now.count = 0;
    now.left = rule.lastMs;
    now.bites = settings.assist ? Math.floor((rule.bite?.times ?? 0) / 2) : (rule.bite?.times ?? 0);
    audio.sfx('warn');
    if (kind === 'daze') this.game.player.dizzy = Math.max(this.game.player.dizzy, rule.lastMs);
    if (kind === 'cramp') this.lock();
    if (this.game.once(`ail.${kind}`)) this.game.ui.hint(`hint.ail.${kind}`, 8000);
    else this.game.ui.toast(`ail.${kind}`);
  }

  /** «+1 veneno» sobre la cabeza de Rook: sin esto, quien juega no se entera de que algo se está juntando. */
  private tell(kind: Ailment, color: number): void {
    const { player, fx } = this.game;
    fx.rise(player.x, player.y - ABOVE_HEAD_PX, `+1 ${t(`ail.${kind}`).toLowerCase()}`, color);
  }

  /** Cuántos hacen falta para que haga efecto. */
  private enough(kind: Ailment): number {
    return kind === 'cramp' && (this.active('wet') || this.of('wet').count > 0) ? CRAMP.wetStacks : AILMENT_RULES[kind].stacks;
  }

  /** «Toma a tierra»: con la Llave en la mano, el Calambre se va por el suelo. */
  private lock(): void {
    const { player, volts } = this.game;
    volts.zap(player.x - 10, player.y - 40, player.x + 10, player.y, 1, 300);
    if (state.melee === 'wrench' && state.skill('ground')) return;
    // Un momento después: antes tiene que terminar el retroceso del golpe.
    this.game.time.delayedCall(120, () => player.active && !player.frozen && player.seize(CRAMP.lockMs));
  }

  /** Lo que un golpe provoca según el estado de Rook. Consume la ropa mojada y el miedo, y suma lo que trae el golpe. */
  impact(element: Element | undefined): { extra: number; fling: boolean } {
    const result = { extra: this.active('wet') ? WET_DAMAGE : 0, fling: this.active('fear') };
    if (result.extra) this.end('wet');
    if (result.fling) this.end('fear');
    if (element) this.add(AILMENT_OF[element]);
    return result;
  }

  private end(kind: Ailment): void {
    const now = this.of(kind);
    now.left = 0;
    now.immune = AILMENT_RULES[kind].immuneMs;
  }

  /** El agua y el hielo apagan el fuego. */
  quench(): void {
    if (this.active('burn')) {
      this.end('burn');
      audio.sfx('freeze');
      this.game.fx.puff(this.game.player.x, this.game.player.y - 24, 1);
    }
    this.of('burn').count = 0;
  }

  private dry(): void {
    if (this.active('wet')) this.end('wet');
    this.of('wet').count = 0;
    this.game.fx.puff(this.game.player.x, this.game.player.y - 24, 0.8);
  }

  /** Rook lleva ácido encima: los Asépticos lo ven sucio. */
  get tainted(): boolean {
    return this.active('poison') || this.of('poison').count > 0;
  }

  /** Agua limpia: se va todo, y queda la ropa mojada. */
  wash(): void {
    for (const kind of AILMENTS) this.clear(kind);
    this.game.player.dizzy = 0;
    Object.assign(this.of('wet'), { left: AILMENT_RULES.wet.lastMs, immune: 0 });
  }

  /** El calmante borra un estado por vez. Devuelve true si había alguno. */
  soothe(): boolean {
    const kind = AILMENTS.find((item) => this.active(item) || this.of(item).count > 0);
    if (kind) this.clear(kind);
    return kind !== undefined;
  }

  /** Un relámpago también es una luz. */
  glimpse(): void {
    this.clear('fear');
  }

  private clear(kind: Ailment): void {
    Object.assign(this.of(kind), { count: 0, left: 0, bites: 0, immune: Math.max(this.of(kind).immune, 1200) });
  }

  /** Una tuerca de vida limpia el veneno. */
  heal(): void {
    if (this.active('poison')) this.end('poison');
    this.of('poison').count = 0;
  }

  private hear({ x, y, power, harsh }: Sound): void {
    if (!harsh || this.game.player.frozen) return;
    const { player } = this.game;
    if (Math.hypot(player.x - x, player.y - 20 - y) < power * LOUD) this.add('daze');
  }

  tick(dt: number): void {
    const { player } = this.game;
    this.flame.setVisible(this.active('burn') && player.visible).setPosition(player.x, player.y + 1);
    if (player.frozen || state.data.hp <= 0) return;
    this.surroundings(dt);
    for (const kind of AILMENTS) this.pass(kind, dt);
    this.shed(dt);
  }

  /** Lo que el lugar provoca sin que nadie golpee: agua y oscuridad. */
  private surroundings(dt: number): void {
    const { player, gloom, lamp } = this.game;
    // Miri creció en esa oscuridad: no le da miedo.
    if (state.guest) return;
    if (player.wade.medium === 'water') {
      this.quench();
      this.heal();
      this.add('wet');
    }
    const fear = this.of('fear');
    // Donde no hay nada que temer, la oscuridad es solo oscuridad.
    const lit = lamp.shining || !gloom || this.game.room.def.calm || gloom.level < 0.5 || gloom.shade === 'half' || gloom.lit(player.x, player.y - 24);
    if (!lit) {
      // En la penumbra de una cueva la pausa corre más lento.
      if (gloom.shade === 'dim') fear.gap += dt * (1 - DIM_FEAR);
      fear.fade = AILMENT_RULES.fear.fadeMs;
      if (!settings.soft || gloom.shade === 'deep') this.add('fear');
    }
  }

  private pass(kind: Ailment, dt: number): void {
    const now = this.of(kind);
    const { bite, fadeMs, lastMs } = AILMENT_RULES[kind];
    now.gap -= dt;
    now.immune -= dt;
    if (now.left > 0) {
      const before = now.left;
      now.left -= dt;
      if (bite && now.bites > 0 && Math.floor((lastMs - now.left) / bite.everyMs) > Math.floor((lastMs - before) / bite.everyMs)) this.bite(kind, bite.floor);
      if (now.left <= 0) this.end(kind);
      return;
    }
    if (!now.count) return;
    now.fade -= dt;
    if (now.fade > 0) return;
    now.count--;
    now.fade = fadeMs;
  }

  private bite(kind: Ailment, floor: number): void {
    this.of(kind).bites--;
    if (state.data.hp <= floor) return;
    state.data.hp--;
    const { player, fx } = this.game;
    audio.sfx('hurt');
    fx.puff(player.x, player.y - 22, 0.9);
    player.setTint(kind === 'burn' ? 0xff9a50 : 0x9ad850);
    this.game.time.delayedCall(180, () => player.active && player.clearTint());
    if (state.data.hp <= 0) this.game.onDeath();
  }

  /** Señas sobre Rook, además de los íconos: brasas, burbujas, gotas o temblor. */
  private shed(dt: number): void {
    this.sparks -= dt;
    if (this.sparks > 0) return;
    this.sparks = SPARKS_MS;
    const { player, fx } = this.game;
    const side = (Math.random() - 0.5) * 16;
    if (this.active('poison')) fx.drip(player.x + side, player.y - 30, 0x9ad850);
    if (this.active('wet')) fx.drip(player.x + side, player.y - 22, 0x8ad8f8);
    if (this.active('fear')) fx.drip(player.x + side, player.y - 38, 0xc8c0e8);
  }
}
