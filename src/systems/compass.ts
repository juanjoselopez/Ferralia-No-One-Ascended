/** Brújula de misiones: una aguja alrededor de Rook y una marca sobre el destino cuando está a la vista. */
import type * as Phaser from 'phaser';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { settings } from '../core/state';
import type { Enemy } from '../entities/enemy';
import type { GameScene } from '../scenes/game';
import { currentGoal, type Guide, seek } from './route';

/** Direcciones dibujadas, empezando por la derecha y en el sentido del reloj. */
const TURNS = 24;
const THINK_MS = 300;
/** Distancia de la aguja al pecho de Rook. */
const ORBIT_PX = 50;
const CHEST_PX = 24;
/** Cuánto tarda en girar hacia un rumbo nuevo. */
const TURN_MS = 110;
/** A esta distancia ya se llegó: basta la marca. */
const NEAR_PX = { x: 56, y: 44 } as const;
/** Altura de la marca sobre el punto señalado. */
const PIN_PX = 44;
const BOB = { px: 3, ms: 260 } as const;
/** Registro donde la escena de los baldes anota si Rook lleva uno. */
const CARRY = 'bucket';

export class Compass {
  /** Última indicación; el menú de los Faros la usa para recomendar uno. */
  guide?: Guide;
  private readonly needle: Phaser.GameObjects.Image;
  private readonly pin: Phaser.GameObjects.Image;
  private wait = 0;
  private heading?: number;
  private prey?: Enemy;

  constructor(private readonly game: GameScene) {
    const image = (frame: string) => game.add.image(0, 0, ATLAS, frame).setDepth(DEPTH.light + 1).setVisible(false);
    this.needle = image('ui/needle/0');
    this.pin = image('ui/pin/0');
  }

  tick(dt: number): void {
    const { game } = this;
    this.wait -= dt;
    if (this.wait <= 0) {
      this.wait = THINK_MS;
      this.think();
    }
    const quiet = game.locked || game.player.frozen || game.combat.enemies.some((enemy) => enemy.scripted);
    const { guide } = this;
    if (!guide || quiet) return this.hide();
    const { player } = game;
    const target = this.prey?.active ? { x: this.prey.x, y: this.prey.y - CHEST_PX } : { x: guide.x * TILE, y: guide.y * TILE };
    const dx = target.x - player.x;
    const dy = target.y - (player.y - CHEST_PX);
    const arrived = Math.abs(dx) < NEAR_PX.x && Math.abs(dy) < NEAR_PX.y;
    const turn = this.steer(Math.atan2(dy, dx), dt);
    this.needle.setVisible(!arrived && !game.things.prompting)
      .setFrame(`ui/needle/${turn}`)
      .setPosition(Math.round(player.x + Math.cos((turn * Math.PI * 2) / TURNS) * ORBIT_PX), Math.round(player.y - CHEST_PX + Math.sin((turn * Math.PI * 2) / TURNS) * ORBIT_PX));
    const bob = settings.calm ? 0 : Math.round(Math.sin(game.time.now / BOB.ms) * BOB.px);
    this.pin.setVisible(guide.via !== 'side' && !game.things.prompting).setPosition(Math.round(target.x), Math.round(target.y - PIN_PX + bob));
    game.ui.guide({ guide, dx, dy, arrived });
  }

  private think(): void {
    delete this.guide;
    delete this.prey;
    if (!settings.compass) return;
    const { player, room, combat, registry } = this.game;
    const from = { room: room.def.id, x: player.x / TILE, y: player.y / TILE, carrying: registry.get(CARRY) === true };
    // Si lo que falta es vencer a alguien, se busca primero a quien sigue en pie en esta sala.
    const [form, kind] = currentGoal()?.fact.split('.') ?? [];
    if (form === 'kill') {
      const far = (enemy: Enemy) => Math.abs(enemy.x - player.x) + Math.abs(enemy.y - player.y);
      const prey = combat.enemies.filter((enemy) => enemy.kind === kind).sort((a, b) => far(a) - far(b))[0];
      if (prey) this.prey = prey;
    }
    const guide = this.prey ? { x: 0, y: 0, via: 'goal' as const, room: room.def.id, rooms: 0 } : seek({ ...from, ...(form === 'kill' && { cleared: room.def.id }) });
    if (guide) this.guide = guide;
  }

  /** Gira por el lado más corto, sin saltos, y devuelve la dirección dibujada más cercana. */
  private steer(goal: number, dt: number): number {
    const full = Math.PI * 2;
    const now = this.heading ?? goal;
    const gap = ((goal - now + Math.PI * 3) % full) - Math.PI;
    this.heading = now + gap * Math.min(1, dt / TURN_MS);
    return ((Math.round((this.heading / full) * TURNS) % TURNS) + TURNS) % TURNS;
  }

  private hide(): void {
    this.needle.setVisible(false);
    this.pin.setVisible(false);
    delete this.heading;
    this.game.ui.guide(undefined);
  }
}
