/**
 * Inés, la Tasadora. Reparte la azotea en cinco franjas y las hace estallar en el orden de la cuenta.
 * La defensa es memorizarla. A media vida, borra las marcas antes de tiempo.
 * Cuando vuelve, en los Secaderos, cuenta hacia atrás; el Viento de Eco borra una marca antes de que estalle.
 */
import * as Phaser from 'phaser';
import { audio } from '../../audio/engine';
import { DEPTH, TILE } from '../../config/display';
import { ATLAS } from '../../core/assets';
import { state } from '../../core/state';
import type { GameScene } from '../../scenes/game';
import { curtain } from '../../systems/finale';
import { Boss } from '../boss';
import type { Conductor } from '../eco';
import type { Hit, HitResult } from '../enemy';
import { tougher } from '../hard';
import type { Finisher } from '../ultimate';

const HP = { first: 88, again: 112 } as const;
/** Cinco franjas que cubren todo el suelo, de borde a borde. */
const ZONES = 5;
const ZONE_W = (38 * TILE) / ZONES;
const ZONE_H = 6.4 * TILE;
const COUNT = { writeMs: 300, thinkMs: 740, everyMs: 430, blastMs: 320 } as const;
const STAB = { warnMs: 470, ms: 300, speed: 430 } as const;
/** En Difícil cuenta y se recupera más rápido, da una estocada más y suma una andanada de hojas. */
const TOUGH = { count: { writeMs: 190, thinkMs: 520, everyMs: 360, blastMs: 320 }, warnMs: 400, stalk: 0.6, rest: 0.65, volleyMs: 380 } as const;
/** Ataque final: todo el suelo estalla salvo una franja, y cada vez es otra. */
const APPRAISAL = { rounds: 5, firstMs: 1250, everyMs: 1150, warnMs: 1000 } as const;
/** Techos donde se sube: centro y fila. También los usa la sala. */
export const LEDGES = [[9, 15], [20, 12], [31, 15]] as const;

export class Ines extends Boss {
  readonly title: 'boss.ines' | 'boss.ines2';
  readonly marks = [0.5];
  onHalf?: () => void;
  private halved = false;
  private turn = 0;
  private readonly floor: number;

  constructor(game: GameScene, x: number, y: number, private readonly again = false) {
    super(game, x, y, 'ines/idle/0', { w: 20, h: 40, feet: 62 }, again ? HP.again : HP.first);
    this.title = again ? 'boss.ines2' : 'boss.ines';
    this.floor = y;
    this.loop('ines/idle');
  }

  begin(): void {
    this.stalk();
  }

  private get pace(): (typeof COUNT) | (typeof TOUGH)['count'] {
    return tougher<(typeof COUNT) | (typeof TOUGH)['count']>(COUNT, TOUGH.count);
  }

  /** «Tasación total»: solo una franja vale algo, y siempre es vecina de la anterior. */
  protected override finisher(): Finisher {
    const { game } = this;
    const { rounds, firstMs, everyMs, warnMs } = APPRAISAL;
    return { name: 'ult.ines', poses: ['ines/write', 'ines/throw', 'ines/tired'], ms: firstMs + rounds * everyMs + warnMs, cast: (cue) => {
      let safe = Math.max(0, Math.min(ZONES - 1, Math.floor((game.player.x - TILE) / ZONE_W)));
      for (let round = 0; round < rounds; round++) cue(round * everyMs, () => {
        const ways = [-1, 1].filter((way) => safe + way >= 0 && safe + way < ZONES);
        safe += Phaser.Utils.Array.GetRandom(ways) ?? 0;
        curtain(game, { gap: TILE + (safe + 0.5) * ZONE_W, half: ZONE_W / 2 - 6, floor: this.floor, warnMs: round ? warnMs : firstMs, color: 0xe8e0d0 });
      });
    } };
  }

  /** Mantiene la distancia justa para contar. */
  private stalk(): void {
    if (this.unleash(() => this.stalk())) return;
    this.body.setAllowGravity(true);
    this.perform(() => {
      const dx = this.game.player.x - this.x;
      this.face(dx);
      const away = Math.abs(dx) < 110 ? -1 : Math.abs(dx) > 210 ? 1 : 0;
      const cornered = away < 0 && (dx > 0 ? this.x < 4 * TILE : this.x > 36 * TILE);
      this.body.setVelocityX(cornered ? 0 : away * this.facing * 104);
      this.loop(!this.grounded ? 'ines/fall' : this.body.velocity.x ? 'ines/run' : 'ines/idle');
      if (this.time > 0 || !this.grounded) return;
      this.body.setVelocityX(0);
      this.turn++;
      const step = this.turn % 4;
      if (step === 1) this.count();
      else if (step === 3) this.vault();
      else this.aim((this.halved ? 2 : 1) + tougher(0, 1));
    }, (this.halved ? 520 : 760) * tougher<number>(1, TOUGH.stalk));
  }

  /** Escribe uno, dos, tres, cuatro, cinco. Después, en ese orden, estallan. */
  private count(): void {
    const { game } = this;
    const order = Phaser.Utils.Array.Shuffle([0, 1, 2, 3, 4]);
    const signs = order.map((zone, n) => {
      const x = TILE + (zone + 0.5) * ZONE_W;
      const sign = game.add.image(x, this.floor - 40, ATLAS, `fx/count/${n}`).setDepth(DEPTH.fx).setScale(1.5).setVisible(false);
      const area = game.add.rectangle(x, this.floor, ZONE_W - 4, ZONE_H, 0xe8e0d0, 0.13).setOrigin(0.5, 1).setDepth(DEPTH.prop + 6).setVisible(false);
      return { x, sign, area, shown: false, blown: false };
    });
    const chalk = this.again ? signs.map((item) => this.erasable(item)) : [];
    const clear = () => {
      signs.forEach(({ sign, area }) => {
        sign.destroy();
        area.destroy();
      });
      chalk.forEach((spot) => game.eco?.conductors.splice(game.eco.conductors.indexOf(spot), 1));
    };
    this.once('destroy', clear);
    const { writeMs, thinkMs, everyMs } = this.pace;
    const writing = writeMs * ZONES;
    const total = writing + thinkMs + everyMs * ZONES + 500;
    // Desde la mitad de su vida, y siempre en Difícil, no se queda mirando cómo estallan.
    let thrown = !tougher(this.halved, true);
    this.perform(() => {
      const past = total - this.time;
      this.face(this.towardsPlayer());
      signs.forEach((item, n) => {
        if (!item.shown && past > n * writeMs) {
          item.shown = true;
          item.sign.setVisible(true);
          item.area.setVisible(true);
          audio.sfx('chalk');
          game.tweens.add({ targets: item.sign, scale: { from: 2.2, to: 1.5 }, duration: 160 });
          // A media vida hay que acordarse.
          if (this.halved) game.tweens.add({ targets: item.sign, alpha: 0, delay: 620, duration: 260 });
        }
        if (!item.blown && past > writing + thinkMs + (this.again ? ZONES - 1 - n : n) * everyMs) {
          item.blown = true;
          item.sign.setVisible(false);
          this.blast(item.x, item.area);
        }
      });
      if (!thrown && past > writing + thinkMs + everyMs * 2.5) {
        thrown = true;
        this.sheets();
      }
      if (this.time > 0) return;
      clear();
      this.off('destroy', clear);
      this.rest(this.halved ? 700 : 900);
    }, total, 'ines/write');
  }

  /** La tiza se borra con un soplido: esa franja ya no estalla. */
  private erasable(item: { x: number; sign: Phaser.GameObjects.Image; area: Phaser.GameObjects.Rectangle; shown: boolean; blown: boolean }): Conductor {
    const { game } = this;
    const spot: Conductor = { x: item.x, y: this.floor - 40, ready: () => item.shown && !item.blown && state.can('wind'), energize: () => {
      item.blown = true;
      audio.sfx('gust');
      game.fx.gust(item.x - 20, this.floor - 40, 1);
      for (const part of [item.sign, item.area]) game.tweens.add({ targets: part, alpha: 0, duration: 200 });
    } };
    game.eco?.conductors.push(spot);
    return spot;
  }

  private blast(x: number, area: Phaser.GameObjects.Rectangle): void {
    const { game } = this;
    audio.sfx('boom');
    game.fx.shake(4, 130);
    for (let i = 0; i < 5; i++) game.fx.boom(x + (i - 2) * 25, this.floor - 14 - (i % 3) * 30, 1);
    area.setFillStyle(0xfff4e0, 0.55);
    game.tweens.add({ targets: area, alpha: 0, duration: COUNT.blastMs });
    let left: number = COUNT.blastMs * 0.5;
    const sprite = game.add.sprite(x, this.floor, ATLAS, 'fx/dot/0').setVisible(false);
    game.combat.hazards.list.push({ sprite, tick: (dt) => {
      left -= dt;
      game.combat.hazards.strike({ x: x - ZONE_W / 2 + 8, y: this.floor - ZONE_H, w: ZONE_W - 16, h: ZONE_H }, x);
      return left > 0;
    } });
  }

  private aim(thrusts: number): void {
    this.face(this.towardsPlayer());
    audio.sfx('warn');
    this.game.fx.spark(this.x, this.y - 36);
    this.perform(() => this.time <= 0 && this.stab(thrusts), tougher<number>(STAB.warnMs, TOUGH.warnMs) * (this.halved ? 0.82 : 1), 'ines/wind');
  }

  /** La vara de medir también sirve para esto. */
  private stab(thrusts: number): void {
    const way = this.facing;
    audio.sfx('slash');
    this.perform(() => {
      const out = way > 0 ? this.x > 37 * TILE : this.x < 3 * TILE;
      this.body.setVelocityX(out ? 0 : way * STAB.speed);
      this.game.combat.hazards.strike({ x: way > 0 ? this.x : this.x - 46, y: this.y - 34, w: 46, h: 20 }, this.x);
      if (this.time > 0) return;
      this.body.setVelocityX(0);
      if (thrusts > 1) this.aim(thrusts - 1);
      else this.rest(850);
    }, STAB.ms, 'ines/stab');
  }

  /** Salta a un techo y lanza las hojas de su cuaderno. */
  private vault(): void {
    const { player } = this.game;
    const spots = [...LEDGES].sort((a, b) => Math.abs(b[0] * TILE - player.x) - Math.abs(a[0] * TILE - player.x));
    const [column, row] = spots[this.halved ? 1 : 0] ?? LEDGES[1];
    const from = { x: this.x, y: this.y };
    const to = { x: column * TILE, y: row * TILE };
    this.face(to.x - from.x);
    this.body.setAllowGravity(false);
    audio.sfx('jump');
    this.perform(() => {
      const k = Math.min(1, 1 - this.time / 520);
      this.body.reset(from.x + (to.x - from.x) * k, from.y + (to.y - from.y) * k - Math.sin(k * Math.PI) * 50);
      if (this.time <= 0) this.scatter((this.halved ? 3 : 2) + tougher(0, 1));
    }, 520, 'ines/jump');
  }

  private scatter(volleys: number): void {
    let thrown = 0;
    const everyMs = tougher<number>(520, TOUGH.volleyMs);
    const total = 420 + volleys * everyMs;
    audio.sfx('warn');
    this.perform(() => {
      this.face(this.towardsPlayer());
      const past = total - this.time;
      if (past > 420 + thrown * everyMs && thrown < volleys) {
        thrown++;
        this.sheets();
      }
      if (this.time > 0) return;
      this.body.setAllowGravity(true);
      this.rest(1100);
    }, total, 'ines/throw');
  }

  private sheets(): void {
    const { player, combat } = this.game;
    audio.sfx('missile');
    const angle = Math.atan2(player.y - 18 - (this.y - 26), player.x - this.x);
    for (const turn of [-0.3, 0, 0.3]) {
      combat.hazards.spit(this.x, this.y - 26, Math.cos(angle + turn) * 215, Math.sin(angle + turn) * 215);
      combat.hazards.list[combat.hazards.list.length - 1]?.sprite.setTexture(ATLAS, 'item/mark/0');
    }
  }

  /** Recupera el aliento: es el momento de atacar. */
  private rest(ms: number): void {
    this.body.setAllowGravity(true);
    this.perform(() => {
      this.body.setVelocityX(0);
      if (this.time <= 0 && this.grounded) this.stalk();
    }, ms * tougher<number>(1, TOUGH.rest), 'ines/tired');
  }

  override shock(): void {
    this.flash(120);
  }

  override takeHit(hit: Hit): HitResult {
    const result = super.takeHit(hit);
    if (!this.halved && this.vigor <= 0.5 && this.hp > 0) {
      this.halved = true;
      this.onHalf?.();
    }
    return result;
  }
}
