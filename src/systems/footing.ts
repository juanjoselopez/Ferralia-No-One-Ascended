/**
 * Los suelos que no son baldosas: losas y tapas que se rompen, puentes, hielo, peldaños, balsas, montacargas.
 * Cada uno se anota aquí una sola vez y sostiene a todos los que caminan con Rook, no solo a Rook.
 * Antes cada objeto pedía su choque con Rook por su cuenta, y Miri los atravesaba.
 */
import type * as Phaser from 'phaser';
import type { Actor } from '../entities/actor';
import type { GameScene } from '../scenes/game';

type Body = Phaser.Physics.Arcade.Body | Phaser.Physics.Arcade.StaticBody;
/** Una pieza con cuerpo, fija o móvil. */
export type Floor = Phaser.Types.Physics.Arcade.ImageWithStaticBody | Phaser.Types.Physics.Arcade.ImageWithDynamicBody | Phaser.Physics.Arcade.Image;

/** Cuánto pueden estar hundidos los pies y seguir contando como que llegaron desde arriba. */
const SINK_PX = 7;
/** Distancia a la que unos pies se dan por apoyados. */
const TOUCH_PX = 6;
/** Empuje hacia una plataforma que se mueve: sin él, los pies se despegan un cuadro sí y otro no. */
const PRESS = 60;

export class Footing {
  /** La lista que Phaser recorre en cada cuadro: se modifica, nunca se reemplaza. */
  private readonly floors: Floor[] = [];

  constructor(private readonly game: GameScene) {}

  /** Anota un suelo cuyo choque con Rook ya está puesto. */
  add(floor: Floor): void {
    for (let i = this.floors.length - 1; i >= 0; i--) if (!this.floors[i]?.active) this.floors.splice(i, 1);
    this.floors.push(floor);
  }

  /** Anota un suelo que se pisa solo desde arriba. Rook puede dejarse caer; `holds` agrega cuándo lo sostiene. */
  addLedge(floor: Floor, holds: () => boolean = () => true): void {
    this.add(floor);
    const { player } = this.game;
    this.game.physics.add.collider(player, floor, undefined, () => !player.dropping && holds());
  }

  /** Estos suelos sostienen a quien camina con Rook. Solo por arriba: lo que es muro para Rook no lo encierra. */
  bear(actor: Actor): void {
    this.game.physics.add.collider(actor, this.floors, undefined, (_, piece) => {
      const floor = (piece as Floor).body as Body;
      const { body } = actor;
      return body.velocity.y >= floor.velocity.y - 1 && Math.min(body.bottom, body.prev.y + body.height) <= floor.top + SINK_PX;
    });
  }

  /** Mantiene apoyado a quien va sobre algo que se mueve. Devuelve si hay un suelo de estos bajo sus pies. */
  steady(actor: Actor): boolean {
    const { body } = actor;
    const floor = this.under(actor);
    if (!floor || body.velocity.y < Math.min(0, floor.velocity.y) - 1) return false;
    if (floor.velocity.y > 0) body.setVelocityY(Math.max(body.velocity.y, floor.velocity.y + PRESS));
    return true;
  }

  /** El suelo de estos que hay bajo sus pies. Nada, si pisa baldosa o está en el aire. */
  under({ x, body }: Actor): Body | undefined {
    return this.bodies(x).find(({ top }) => Math.abs(top - body.bottom) < TOUCH_PX);
  }

  /** Altura del primer suelo debajo de un punto, sea baldosa o pieza. Si no hay, la altura de la sala. */
  supportBelow(x: number, y: number): number {
    return Math.min(this.game.room.supportBelow(x, y), ...this.bodies(x).filter(({ top }) => top >= y).map(({ top }) => top));
  }

  /** Dónde termina quien cae por ahí: el primer suelo, o flotando si antes hay agua limpia. */
  restBelow(x: number, y: number): number {
    return Math.min(this.supportBelow(x, y), this.game.water?.floatLine(x, y) ?? Infinity);
  }

  /** Lo que ahora mismo puede sostener a alguien en esa columna. */
  private bodies(x: number): Body[] {
    return this.floors.filter(({ active, body }) => active && body?.enable).map(({ body }) => body as Body).filter(({ left, right, checkCollision }) => checkCollision.up && x >= left && x <= right);
  }
}
