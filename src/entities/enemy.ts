/** Contrato común de los enemigos. Los tipos concretos viven en `enemies/`, uno por bioma. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import type { Element } from '../config/ailments';
import { SWAP } from '../config/ledger';
import { BLAZE, DROWN, FROST, GALE, RISE } from '../config/physics';
import { ATLAS } from '../core/assets';
import type { EnemyKind } from '../core/types';
import type { WeaponId } from '../data/skills';
import type { GameScene } from '../scenes/game';
import { Actor, type BodyBox } from './actor';
import { Burning } from './burning';
import { tempo } from './tempo';
import { Venom } from './venom';

export interface Hit {
  damage: number;
  /** De dónde viene el golpe. */
  x: number;
  y: number;
  kind: 'melee' | 'shot' | 'dive';
  /** Rompe guardias y empuja más lejos. */
  heavy?: boolean;
  /** Disparo cargado: atraviesa blindajes. */
  charged?: boolean;
  /** Una explosión: abre corazas que nada más abre. */
  blast?: boolean;
  /** Una piedra del techo o una losa. */
  rubble?: boolean;
  /** Lanza al aire, como la Alzada. */
  launch?: boolean;
  /** Prende fuego. */
  fire?: boolean;
  /** Golpes de veneno que suma. */
  venom?: number;
  /** Arma que gana la experiencia; sin ella, la decide `kind`. */
  weapon?: WeaponId;
}

export type HitResult = 'hurt' | 'blocked' | 'ignored';

/** Distancia a la que un enemigo se activa. */
const WAKE_RADIUS = 300;

export abstract class Enemy extends Actor {
  /** Tipo, si nació de la fábrica; las crías no lo tienen y no dan experiencia. */
  kind?: EnemyKind;
  /** Con qué recibió el último golpe. */
  lastHit?: Hit['kind'];
  lastWeapon?: WeaponId | undefined;
  touchDamage = 1;
  /** Lleva encendida una carga de la casa: su bandeja, su chorro o su escudo. */
  charged = false;
  /** Se le acaba de apagar. */
  drained(): void {
    this.shock(1100);
  }
  /** Qué estado puede dejar en Rook lo que hace. */
  element?: Element | undefined;
  /** Choca con los bordes de la sala. Quien entra o sale de la pantalla por su cuenta, no. */
  readonly bounded: boolean = true;
  /** Cuerpos que arrastra consigo, como los carros de un tren: van siempre al mismo ritmo que el suyo. */
  readonly towed: Phaser.Physics.Arcade.Body[] = [];
  /** Los jefes participan en cinemáticas y no se congelan con ellas. */
  readonly scripted: boolean = false;
  /** La Chispa de Eco le hace efecto. */
  readonly conductive: boolean = true;
  /** Arde fácil: plantas, madera y petróleo. */
  readonly flammable: boolean = false;
  /** Tan inflamable que basta una chispa. */
  readonly volatile: boolean = false;
  /** El ácido no le hace nada: vive en él o está hecho de otra cosa. */
  readonly acidproof: boolean = false;
  /** Sabe nadar: el agua no le hace nada. */
  readonly aquatic: boolean = false;
  /** Su reloj es parte de un acertijo: no se apura con el ritmo de las peleas. */
  readonly timed: boolean = false;
  /** Modo difícil: lo que falta para que le entre otro disparo. Los golpes de cerca no la miran. */
  barrier = 0;
  /** La cadena lo alcanza. A un jefe, solo si su pelea lo permite. */
  get graspable(): boolean {
    return !this.scripted;
  }

  /** La cadena tira de lo que lo cubre: escudo o máscara. Devuelve true si le quitó algo. */
  disarm(): boolean {
    return false;
  }

  /** No hace nada por un rato: recién llega. */
  lands(ms: number): void {
    this.stunned = Math.max(this.stunned, ms);
  }

  /** Quedó donde estaba Rook, y tarda en entenderlo. */
  swapTo(x: number, feet: number): void {
    this.body.reset(x, feet);
    this.stunned = SWAP.stunMs;
    this.flash(160);
  }

  readonly burning: Burning;
  readonly venom: Venom;
  protected stunned = 0;
  private drowning = 0;
  private spot = { x: 0, y: 0 };
  /** Bloque de hielo que lo encierra y sirve de escalón. */
  private ice?: Phaser.Types.Physics.Arcade.ImageWithStaticBody | undefined;

  constructor(protected readonly game: GameScene, x: number, y: number, frame: string, box: BodyBox, public hp: number) {
    super(game, x, y, frame, box);
    this.setDepth(DEPTH.enemy);
    this.burning = new Burning(game, this);
    this.venom = new Venom(game, this);
    this.once('destroy', () => this.burning.stop());
  }

  /**
   * Centro del cuerpo. Un golpe puede acabar con el enemigo en el mismo instante en que alguien pregunta dónde estaba,
   * y ahí Phaser ya borró `body`: por eso se responde con el último lugar conocido. Nunca usar `body.center` desde afuera.
   */
  get middle(): { x: number; y: number } {
    const { center } = (this.body as Phaser.Physics.Arcade.Body | undefined) ?? {};
    if (center) this.spot = { x: center.x, y: center.y };
    return this.spot;
  }

  protected abstract act(dt: number): void;

  tick(dt: number): void {
    const reeling = this.stunned > 0;
    this.stunned -= dt;
    // Sin peso no hay roce que frene: el empujón de un golpe dura lo que dura el aturdimiento, no para siempre.
    if (reeling && this.stunned <= 0 && !this.scripted && !this.body.allowGravity) this.body.setVelocity(0, 0);
    const burnt = this.burning.tick(dt) + this.venom.tick(dt);
    if (burnt) this.smolder(burnt);
    if (!this.active) return;
    if (this.ice) return this.tickIce();
    // El agua contaminada disuelve lo que cae en ella.
    if (!this.scripted && !this.acidproof && this.game.room.isLiquid(this.x, this.y - 4)) return this.die();
    if (this.perishes(dt) || this.stunned > 0 || this.game.player.frozen) return;
    if (Math.abs(this.game.player.x - this.x) > WAKE_RADIUS) {
      this.body.setVelocityX(0);
      // Quien no pesa se quedaría subiendo para siempre.
      if (!this.body.allowGravity) this.body.setVelocityY(0);
      return;
    }
    this.act(this.timed ? dt : dt * tempo(this.anims.currentAnim?.key));
  }

  /** Lo que el fuego y el veneno quitan entre golpe y golpe. */
  private smolder(damage: number): void {
    this.hp -= damage;
    this.flash();
    this.game.fx.puff(this.x, this.middle.y, 0.5);
    if (this.hp <= 0) this.die();
  }

  /** Las púas, el agua honda y el vacío no perdonan a nadie que camine. Devuelve true si no puede seguir peleando. */
  private perishes(dt: number): boolean {
    if (this.scripted || !this.body.allowGravity) return false;
    const { room, water, fx } = this.game;
    if (room.isSpike(this.x, this.y - 4) || this.y > room.heightPx + 30) {
      fx.spark(this.x, this.y - 6);
      this.die();
      return true;
    }
    if (this.aquatic || !water?.at(this.x, this.y - this.body.height * DROWN.depth)) {
      this.drowning = 0;
      return false;
    }
    const before = Math.floor(this.drowning / DROWN.bubbleMs);
    this.drowning += dt;
    this.burning.stop();
    this.body.setVelocity(0, Math.min(this.body.velocity.y, 40));
    if (Math.floor(this.drowning / DROWN.bubbleMs) > before) fx.puff(this.x + (before % 2 ? 5 : -5), this.y - this.body.height, 0.5);
    if (this.drowning > DROWN.ms) this.die();
    return true;
  }

  /** El hielo lo detiene; mientras tanto se puede pisar. Un golpe pesado lo rompe y duele el doble. */
  freeze(): void {
    if (this.ice || !this.active) return;
    this.burning.stop();
    this.stunned = FROST.foeMs;
    this.setTint(0x9adcf4);
    const { x, y, width, height } = this.body;
    const ice = this.game.physics.add.staticImage(x + width / 2, y + height / 2, ATLAS, 'fx/iceblock/0').setDepth(DEPTH.enemy + 1).setAlpha(0.75);
    ice.setDisplaySize(width + 12, height + 8).refreshBody();
    ice.body.checkCollision.down = ice.body.checkCollision.left = ice.body.checkCollision.right = false;
    this.game.physics.add.collider(this.game.player, ice, undefined, () => !this.game.player.dropping);
    this.ice = ice;
  }

  private tickIce(): void {
    this.body.setVelocity(0, 0);
    if (this.stunned > 0) return;
    this.thaw();
  }

  private thaw(): void {
    this.ice?.destroy();
    this.ice = undefined;
    if (!this.active) return;
    this.clearTint();
    this.game.fx.puff(this.x, this.middle.y, 1.2);
  }

  get frozen(): boolean {
    return this.ice !== undefined;
  }

  takeHit(hit: Hit): HitResult {
    const shattered = this.frozen && hit.heavy === true;
    if (shattered) this.thaw();
    this.hp -= hit.damage * (shattered ? 2 : 1) * (hit.fire && this.flammable ? BLAZE.fuel : 1);
    this.lastHit = hit.kind;
    this.lastWeapon = hit.weapon;
    if (hit.fire) this.burning.start();
    if (hit.venom && !this.acidproof) this.venom.add(hit.venom);
    this.flash();
    if (!this.frozen) this.stunned = hit.launch ? RISE.stunMs : 160;
    if (hit.launch && this.body.allowGravity) this.body.setVelocityY(RISE.launch);
    this.body.setVelocityX((this.x < hit.x ? -1 : 1) * (hit.heavy ? 250 : hit.kind === 'melee' ? 170 : 60));
    if (this.hp <= 0) this.die();
    return 'hurt';
  }

  /** La Chispa de Eco lo deja inmóvil un momento; el escudo también cae. */
  shock(ms: number): void {
    this.stunned = ms;
    this.body.setVelocityX(0);
    this.flash(160);
  }

  /** El Viento lo empuja y lo deja sin equilibrio. */
  blow(direction: 1 | -1): void {
    this.stunned = GALE.stunMs;
    this.body.setVelocity(direction * GALE.push, this.body.allowGravity ? -120 : 0);
  }

  /** El Garfio lo trae hasta un punto, o solo lo sujeta si `speed` es cero. */
  drag(x: number, speed: number): void {
    this.stunned = GALE.stunMs;
    const far = x - this.x;
    this.body.setVelocity(speed ? Math.sign(far) * Math.min(speed, Math.abs(far) * 4.4) : 0, speed && this.body.allowGravity ? -110 : 0);
  }

  protected die(): void {
    if (!this.active) return;
    this.ice?.destroy();
    this.ice = undefined;
    audio.sfx('kill');
    this.game.fx.boom(this.x, this.middle.y, 0.9);
    this.game.combat.onKill(this);
    this.destroy();
  }

  protected towardsPlayer(): 1 | -1 {
    return this.game.player.x > this.x ? 1 : -1;
  }

  /** Hay suelo firme un paso más adelante. */
  protected canStep(): boolean {
    return this.game.isFirmGround(this.x + this.facing * (this.body.width / 2 + 6), this.y);
  }
}
