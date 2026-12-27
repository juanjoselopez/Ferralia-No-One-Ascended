/**
 * Senescal Varro: el que lleva la cuenta.
 * 1. La cuenta: raya cada golpe, y devuelve el que se repite. 2. Embargo: le pone una etiqueta a un poder de Rook y lo usa él.
 * 3. No da: se le termina la tiza, suma en voz alta y se equivoca. Ahí queda abierto.
 */
import * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { state } from '../../core/state';
import type { Ability } from '../../core/types';
import type { GameScene } from '../../scenes/game';
import { bead } from '../../systems/beads';
import { WEAPONS } from '../../data/skills';
import { around } from '../../systems/hazards';
import type { Hittable } from '../../systems/combat';
import { Boss } from '../boss';
import type { Hit, HitResult } from '../enemy';

const FLOOR = 19 * TILE;
const [WEST, EAST] = [2.4 * TILE, 37.6 * TILE];
const HP = [150, 150, 140] as const;
const PACE = { rest: 1080, walk: 92, warn: 520 } as const;
const COUNT = { most: 5, returnSpeed: 230, gone: 0.5 } as const;
const CANE = { dash: 420, ms: 330, reach: 44 } as const;
/** Rota una etiqueta, cuánto tarda en escribir otra. */
const SEIZE = { againMs: 11000, liftPx: 44 } as const;
/** Lo que embarga, y cómo lo usa él. */
const TAKEN = [{ power: 'dash', how: 'dash' }, { power: 'charge', how: 'shot' }, { power: 'boots', how: 'stomp' }] as const satisfies readonly { power: Ability; how: string }[];
const SLIP_MS = 2300;

export class Varro extends Boss {
  readonly title = 'boss.varro';
  get rounds(): readonly [number, number] {
    return [this.phase, 3];
  }
  private marks_ = 0;
  private lastArm = '';
  private turn = 0;
  private seized = -1;
  private label?: { image: Phaser.GameObjects.Image; target: Hittable } | undefined;
  private slipped = false;
  /** Hasta cuándo no vuelve a etiquetar. */
  private calm = 0;
  private readonly icon: Phaser.GameObjects.Image;
  private readonly art: Phaser.GameObjects.Graphics;
  /** Suma en voz alta: a cada golpe, un renglón. */
  onSum?: (n: number) => void;

  constructor(game: GameScene, x: number, readonly phase: 0 | 1 | 2) {
    super(game, x, FLOOR, 'varro12/idle/0', { w: 20, h: 46, feet: 74 }, HP[phase]);
    this.art = game.add.graphics().setDepth(DEPTH.fx);
    this.icon = game.add.image(x, 0, ATLAS, WEAPONS.wrench.frame).setDepth(DEPTH.fx).setVisible(false);
    this.once('destroy', () => {
      this.art.destroy();
      this.icon.destroy();
      this.giveBack();
    });
  }

  begin(): void {
    this.think();
  }

  override tick(dt: number): void {
    super.tick(dt);
    if (!this.active) return;
    const { art } = this;
    art.clear();
    this.calm -= dt;
    const counting = this.phase === 0 && this.hp > 0 && this.marks_ > 0;
    this.icon.setVisible(counting && this.icon.frame.name !== '__BASE').setPosition(this.x - 26, this.y - 68);
    if (this.hp <= 0) return;
    // La cuenta: con qué arma, y cuántas veces seguidas. Con cinco, tacha el grupo y ya no le cae de sorpresa.
    if (counting) {
      const full = this.marks_ >= COUNT.most;
      art.fillStyle(0x120c1e, 0.82).fillRect(this.x - 38, this.y - 80, 76, 24);
      for (let i = 0; i < Math.min(4, this.marks_); i++) art.lineStyle(2.4, full ? 0xff7a5a : 0xf8f0dc, 1).lineBetween(this.x - 8 + i * 9, this.y - 75, this.x - 7 + i * 9, this.y - 61);
      if (full) art.lineStyle(2.4, 0xff7a5a, 1).lineBetween(this.x - 13, this.y - 63, this.x + 26, this.y - 74);
    }
    const { label } = this;
    if (label) {
      label.image.setAngle(Math.sin(this.game.time.now / 300) * 9);
      Object.assign(label.target.rect, around(label.image.x, label.image.y, 16));
      art.lineStyle(1, 0xf8f0dc, 0.6).lineBetween(label.image.x, label.image.y - 12, label.image.x, 32);
    }
  }

  private get pace(): number {
    return this.phase === 2 ? 0.84 : 0.86 + 0.14 * this.vigor;
  }

  private think(): void {
    this.body.setVelocityX(0);
    this.slipped = false;
    if (this.phase === 1 && !this.label && this.calm <= 0 && this.turn > 0) return this.impound();
    this.perform(() => {
      const { player } = this.game;
      const far = player.x - this.x;
      this.face(far);
      this.body.setVelocityX(Math.abs(far) > 90 ? this.facing * PACE.walk : 0);
      this.loop(Math.abs(this.body.velocity.x) > 10 ? 'varro12/walk' : 'varro12/idle');
      if (this.time > 0) return;
      this.turn++;
      this.choose(Math.abs(far));
    }, PACE.rest * this.pace);
  }

  private choose(far: number): void {
    if (this.phase === 2) {
      this.onSum?.(this.turn);
      // Una de cada tres cuentas le sale mal.
      if (this.turn % 3 === 0) return this.slip();
    }
    if (this.phase === 1 && this.seized >= 0 && this.turn % 2 === 0) return this.borrow(TAKEN[this.seized % TAKEN.length]?.how ?? 'dash');
    if (far < 90) return this.cane();
    if (this.turn % 3 === 1) return this.ledger();
    this.chalk();
  }

  private ready(pose: 'throw' | 'cane' | 'stamp', then: () => void, ms: number = PACE.warn): void {
    this.body.setVelocityX(0);
    this.face(this.game.player.x - this.x);
    audio.sfx('warn');
    this.anims.stop();
    this.setFrame(`varro12/${pose}/0`);
    this.perform(() => this.time <= 0 && then(), ms * this.pace);
  }

  /** Tizas en abanico: marcan un poder por un rato. */
  private chalk(): void {
    this.ready('throw', () => {
      this.setFrame('varro12/throw/1');
      audio.sfx('chalk');
      const { player } = this.game;
      const [x, y] = [this.x + this.facing * 18, this.y - 36];
      const base = Math.atan2(player.y - 22 - y, player.x - x);
      const n = this.phase === 2 ? 5 : 3;
      for (let i = 0; i < n; i++) {
        const angle = base + (i - (n - 1) / 2) * 0.2;
        bead(this.game, x, y, Math.cos(angle) * 270, Math.sin(angle) * 270, { frame: 'fx/chalk/0', marks: this.phase === 0 });
      }
      this.recover(360);
    });
  }

  /** El bastón, y detrás él. */
  private cane(): void {
    this.ready('cane', () => {
      this.setFrame('varro12/cane/1');
      audio.sfx('slashHeavy');
      const side = this.facing;
      this.perform(() => {
        this.body.setVelocityX(this.x < WEST + 8 || this.x > EAST - 8 ? 0 : side * CANE.dash);
        this.game.combat.hazards.strike({ x: side > 0 ? this.x : this.x - CANE.reach, y: this.y - 44, w: CANE.reach, h: 40 }, this.x);
        if (this.time <= 0) this.recover(420);
      }, CANE.ms);
    });
  }

  /** Cierra el libro de un golpe, y del techo caen los renglones. */
  private ledger(): void {
    this.ready('stamp', () => {
      this.setFrame('varro12/stamp/1');
      audio.sfx('stamp');
      this.game.fx.shake(4, 160);
      const { player, combat: { hazards }, time } = this.game;
      for (let i = 0; i < 4; i++) time.delayedCall(i * 150, () => this.active && this.hp > 0 && !player.frozen && hazards.jet(Phaser.Math.Clamp(player.x + (i - 1.5) * 74, WEST, EAST), 640, true));
      this.recover(900);
    });
  }

  private recover(ms: number): void {
    this.perform(() => {
      this.body.setVelocityX(this.body.velocity.x * 0.84);
      if (this.time <= 0) this.think();
    }, ms * this.pace);
  }

  // ------------------------------------------------------------- embargo

  /** Etiqueta un poder. Mientras cuelgue la etiqueta, lo usa él. */
  private impound(): void {
    this.ready('stamp', () => {
      this.setFrame('varro12/stamp/1');
      this.seized = (this.seized + 1) % TAKEN.length;
      const thing = TAKEN[this.seized];
      if (!thing) return this.think();
      const { game } = this;
      state.banned = [thing.power];
      game.player.shed();
      audio.sfx('stamp');
      game.ui.toast(`ability.${thing.power}`, ' · 0');
      const x = Phaser.Math.Clamp(game.player.x + (game.player.x > 320 ? -170 : 170), WEST + 20, EAST - 20);
      const image = game.add.image(x, FLOOR - SEIZE.liftPx, ATLAS, 'fx/label12/0').setDepth(DEPTH.fx);
      const target: Hittable = { rect: around(x, image.y, 16), onHit: () => {
        audio.sfx('paper');
        game.fx.spark(image.x, image.y);
        this.giveBack();
        this.seized = this.seized < 0 ? 0 : this.seized;
        this.turn = 0;
        this.calm = SEIZE.againMs;
      } };
      game.combat.hittables.push(target);
      this.label = { image, target };
      this.recover(600);
    }, 640);
  }

  private giveBack(): void {
    const { label, game } = this;
    if (this.phase === 1) state.banned = [];
    if (!label) return;
    const { hittables } = game.combat;
    const at = hittables.indexOf(label.target);
    if (at >= 0) hittables.splice(at, 1);
    label.image.destroy();
    this.label = undefined;
  }

  private borrow(how: 'dash' | 'shot' | 'stomp'): void {
    if (!this.label) return this.cane();
    const { player } = this.game;
    this.face(player.x - this.x);
    if (how === 'shot') {
      return this.ready('throw', () => {
        this.setFrame('varro12/throw/1');
        audio.sfx('missile');
        const [x, y] = [this.x + this.facing * 20, this.y - 30];
        const angle = Math.atan2(player.y - 20 - y, player.x - x);
        bead(this.game, x, y, Math.cos(angle) * 320, Math.sin(angle) * 320, { frame: 'fx/bigshot/0', radius: 11 });
        this.recover(520);
      }, 620);
    }
    if (how === 'stomp') {
      return this.ready('cane', () => {
        this.body.setVelocity(Phaser.Math.Clamp((player.x - this.x) * 1.5, -330, 330), -440);
        audio.sfx('jump');
        this.perform(() => {
          if (this.time > 3300 || !this.body.blocked.down) return;
          this.game.fx.shake(6, 200);
          audio.sfx('boom');
          for (const side of [-1, 1] as const) this.game.combat.hazards.wave(this.x + side * 16, FLOOR, side);
          this.recover(520);
        }, 3500);
      }, 360);
    }
    // Dos Impulsos seguidos, uno de ida y otro de vuelta.
    let runs = 2;
    const dart = (): void => {
      if (runs-- <= 0) return this.recover(480);
      const side = player.x > this.x ? 1 : -1;
      this.face(side);
      this.setFrame('varro12/cane/1');
      audio.sfx('dash');
      this.perform(() => {
        this.game.fx.ghost(this);
        this.body.setVelocityX(this.x < WEST && side < 0 ? 0 : this.x > EAST && side > 0 ? 0 : side * 470);
        this.game.combat.hazards.strike({ x: this.x - 16, y: this.y - 44, w: 32, h: 42 }, this.x - side * 20);
        if (this.time <= 0) this.perform(() => {
          this.body.setVelocityX(0);
          if (this.time <= 0) dart();
        }, 260);
      }, 480);
    };
    this.ready('cane', dart, 420);
  }

  // -------------------------------------------------------------- no da

  /** «…y me llevo dos.» No se lleva nada: se queda mirando la mano. */
  private slip(): void {
    this.slipped = true;
    this.body.setVelocityX(0);
    audio.sfx('dissolve');
    this.perform(() => this.time <= 0 && this.think(), SLIP_MS, 'varro12/tired');
  }

  override takeHit(hit: Hit): HitResult {
    if (this.phase === 2) return super.takeHit({ ...hit, damage: hit.damage * (this.slipped ? 1.8 : 0.5) });
    if (this.phase === 1) return super.takeHit({ ...hit, damage: hit.damage * (this.label ? 0.75 : 1.3) });
    const arm = hit.weapon ?? hit.kind;
    if (arm !== this.lastArm) {
      this.lastArm = arm;
      this.marks_ = 0;
      const frame = hit.weapon && WEAPONS[hit.weapon].frame;
      if (frame) this.icon.setFrame(frame).setScale(0.8);
    }
    this.marks_ = Math.min(COUNT.most, this.marks_ + 1);
    if (this.marks_ < COUNT.most) return super.takeHit({ ...hit, damage: hit.damage * 1.1 });
    // Ya lo tenía anotado: entra la mitad, y vuelve una tiza por cada uno. Con otra arma empieza de nuevo.
    const { player } = this.game;
    const far = Math.hypot(player.x - this.x, player.y - this.y) || 1;
    audio.sfx('chalk');
    bead(this.game, this.x, this.y - 34, ((player.x - this.x) / far) * COUNT.returnSpeed, ((player.y - this.y) / far) * COUNT.returnSpeed, { frame: 'fx/chalk/0', radius: 7 });
    return super.takeHit({ ...hit, damage: hit.damage * COUNT.gone });
  }
}
