/**
 * Las coletas de Bronya. El dibujo es el del autor, cortado en tramos: el de arriba va atado a la cabeza
 * y los de abajo se atrasan al moverse. Quieta, vuelven a su lugar exacto y no se mueven.
 */
import * as Phaser from 'phaser';
import type { Player } from './player';

const SLICES = 6;
/** Resorte flojo y con poco freno: se pasa una vez y se asienta. */
const STIFF = 150;
const DAMP = 7;
const STEP = 1 / 120;
/** Píxeles que se atrasa la punta por cada px/s, y lo más que puede llegar a correrse. */
const LAG = 0.0145;
const MAX_PX = 3;
/** Un salto mayor que esto en un cuadro es un cambio de lugar, no un movimiento. */
const JUMP_PX = 48;
/** La de adelante está más pegada a la cara. */
const LOOSE = [1, 0.6];

interface Slice { name: string; along: number }

export class Pigtails {
  private readonly tails: Phaser.GameObjects.Image[][];
  private readonly cuts = new Map<string, Slice[]>();
  private readonly tip = { x: 0, y: 0, vx: 0, vy: 0 };
  private readonly last: { x: number; y: number };
  private spare = 0;

  constructor(private readonly player: Player) {
    const { scene } = player;
    this.last = { x: player.x, y: player.y };
    this.tails = LOOSE.map(() => Array.from({ length: SLICES }, () => scene.add.image(0, 0, player.texture.key, player.frame.name).setVisible(false)));
    const tick = (_: number, delta: number): void => this.tick(delta / 1000);
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, tick);
    player.once(Phaser.GameObjects.Events.DESTROY, () => {
      scene.events.off(Phaser.Scenes.Events.POST_UPDATE, tick);
      this.tails.flat().forEach((slice) => slice.destroy());
    });
  }

  private tick(dt: number): void {
    this.swing(dt);
    this.tails.forEach((images, side) => {
      const slices = this.player.visible ? this.cut(`coleta/${side}/${this.player.frame.name}`) : [];
      images.forEach((image, i) => this.place(image, slices[i], LOOSE[side] ?? 1));
    });
  }

  private swing(dt: number): void {
    const { player, tip, last } = this;
    const [dx, dy] = [player.x - last.x, player.y - last.y];
    Object.assign(last, { x: player.x, y: player.y });
    if (dt <= 0) return;
    if (Math.hypot(dx, dy) > JUMP_PX) { Object.assign(tip, { x: 0, y: 0, vx: 0, vy: 0 }); return; }
    const pull = (moved: number): number => Phaser.Math.Clamp((-moved / dt) * LAG, -MAX_PX, MAX_PX);
    const [goalX, goalY] = [pull(dx), pull(dy)];
    this.spare = Math.min(this.spare + dt, 0.05);
    for (; this.spare >= STEP; this.spare -= STEP) {
      tip.vx += ((goalX - tip.x) * STIFF - tip.vx * DAMP) * STEP;
      tip.vy += ((goalY - tip.y) * STIFF - tip.vy * DAMP) * STEP;
      tip.x = Phaser.Math.Clamp(tip.x + tip.vx * STEP, -MAX_PX, MAX_PX);
      tip.y = Phaser.Math.Clamp(tip.y + tip.vy * STEP, -MAX_PX, MAX_PX);
    }
  }

  private place(image: Phaser.GameObjects.Image, slice: Slice | undefined, loose: number): void {
    image.setVisible(Boolean(slice));
    if (!slice) return;
    const { player, tip } = this;
    // Girada en una escena, la coleta gira con ella y nada más.
    const free = player.rotation ? 0 : slice.along * loose;
    image.setFrame(slice.name, false, false)
      .setOrigin(player.originX, player.originY)
      .setPosition(player.x + Math.round(tip.x * free), player.y + Math.round(tip.y * free))
      .setFlip(player.flipX, player.flipY)
      .setRotation(player.rotation)
      .setScale(player.scaleX, player.scaleY)
      .setAlpha(player.alpha)
      .setDepth(player.depth - 0.01)
      .setTint(player.tintTopLeft)
      .setTintMode(player.tintMode);
  }

  /** Corta el cuadro de la cinta a la punta. Los tramos se montan una fila, para que al estirarse no se abran. */
  private cut(name: string): Slice[] {
    const done = this.cuts.get(name);
    if (done) return done;
    const { texture } = this.player;
    const slices: Slice[] = [];
    if (texture.has(name)) {
      const { cutX, cutY, cutWidth: w, cutHeight: h, x: trimX, y: trimY, realWidth, realHeight, sourceIndex } = texture.get(name);
      // Nadando o en el impulso va tendida hacia atrás: se corta a lo largo.
      const lying = w > h * 1.25;
      const long = lying ? w : h;
      for (let i = 0; i < SLICES; i++) {
        const [from, to] = [Math.round((i * long) / SLICES), Math.min(long, Math.round(((i + 1) * long) / SLICES) + 1)];
        const [ox, oy, sw, sh] = lying ? [w - to, 0, to - from, h] : [0, from, w, to - from];
        const piece = `${name}/${i}`;
        if (!texture.has(piece)) texture.add(piece, sourceIndex, cutX + ox, cutY + oy, sw, sh)?.setTrim(realWidth, realHeight, trimX + ox, trimY + oy, sw, sh);
        slices.push({ name: piece, along: i / (SLICES - 1) });
      }
    }
    this.cuts.set(name, slices);
    return slices;
  }
}
