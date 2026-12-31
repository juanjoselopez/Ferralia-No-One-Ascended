/**
 * Gestos de espera. Quien lleva un rato quieto hace algo suyo: Rook menea la cola, Miri se lava la cara.
 * Vale para cualquiera que tenga una animación «nombre/afk» en el atlas, sin anotarlo en ningún lado.
 */
import type * as Phaser from 'phaser';

const WAIT_MS = 4000;
/** Cada quien espera un poco distinto: si no, toda la plaza menearía la cola a la vez. */
const SPREAD_MS = 2500;
const ROUNDS = 2;
/** Un gesto con principio y fin, como sentarse a jugar, se hace una sola vez. */
const LONG_FRAMES = 24;

interface Rest { still: number; wait: number; x: number; y: number }

export class Afk {
  private readonly rests = new WeakMap<Phaser.GameObjects.Sprite, Rest>();

  constructor(private readonly scene: Phaser.Scene) {}

  tick(dt: number): void {
    for (const child of this.scene.children.list) {
      const sprite = child as Phaser.GameObjects.Sprite;
      const key = sprite.anims?.currentAnim?.key;
      if (key) this.watch(sprite, key, dt);
    }
  }

  private watch(sprite: Phaser.GameObjects.Sprite, key: string, dt: number): void {
    const cut = key.lastIndexOf('/');
    const [who, action] = [key.slice(0, cut), key.slice(cut + 1)];
    let rest = this.rests.get(sprite);
    if (!rest) this.rests.set(sprite, (rest = this.fresh(sprite)));
    const moved = Math.abs(sprite.x - rest.x) + Math.abs(sprite.y - rest.y) > 0.5;
    // En una escena nadie se sienta a jugar: los gestos largos esperan a que Rook vuelva a estar suelto.
    const gesture = sprite.scene.anims.get(`${who}/afk`);
    const long = (gesture?.frames.length ?? 0) > LONG_FRAMES;
    const acting = long && (sprite as { frozen?: boolean }).frozen === true;
    if (moved || acting || !sprite.visible || (action !== 'idle' && action !== 'afk')) {
      if (action === 'afk') sprite.anims.play(`${who}/idle`);
      this.rests.set(sprite, this.fresh(sprite));
      return;
    }
    if (action === 'idle') {
      rest.still += dt;
      if (rest.still < rest.wait || !gesture) return;
      sprite.anims.play({ key: gesture.key, repeat: long ? 0 : ROUNDS - 1 });
    } else if (!sprite.anims.isPlaying) {
      sprite.anims.play(`${who}/idle`);
      this.rests.set(sprite, this.fresh(sprite));
    }
  }

  private fresh({ x, y }: Phaser.GameObjects.Sprite): Rest {
    return { still: 0, wait: WAIT_MS + Math.random() * SPREAD_MS, x, y };
  }
}
