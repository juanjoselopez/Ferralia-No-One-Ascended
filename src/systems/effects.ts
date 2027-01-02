/** Efectos visuales de corta vida: polvo, chispas, estelas y temblor. */
import * as Phaser from 'phaser';
import { COLOR, DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import { settings } from '../core/state';
import type { Actor } from '../entities/actor';
import { label } from '../ui/widgets';

/** Cuánto sube un texto breve, cuánto dura y cuánto se aparta del borde de la pantalla. */
const RISE = { px: 16, ms: 850, edgePx: 4 } as const;

export class Effects {
  constructor(private readonly scene: Phaser.Scene) {}

  private once(key: string, x: number, y: number, scale = 1): Phaser.GameObjects.Sprite {
    const sprite = this.scene.add.sprite(x, y, ATLAS, `${key}/0`).setDepth(DEPTH.fx).setScale(scale);
    sprite.play(key);
    sprite.once(Phaser.Animations.Events.ANIMATION_COMPLETE, () => sprite.destroy());
    return sprite;
  }

  puff(x: number, y: number, scale = 1): void {
    this.once('fx/puff', x, y, scale).setAlpha(0.8);
  }

  spark(x: number, y: number): void {
    this.once('fx/spark', x, y).setAngle(Math.random() * 90);
  }

  boom(x: number, y: number, scale = 1): void {
    this.once('fx/boom', x, y, scale);
  }

  /** Un texto corto que sube y se va. El borde oscuro lo separa de cualquier fondo. */
  rise(x: number, y: number, text: string, tint: number): void {
    const { scene } = this;
    const words = label(scene, 0, 0, text, tint);
    const edge = ([[-1, 0], [1, 0], [0, -1], [0, 1]] as const).map(([dx, dy]) => label(scene, dx, dy, text, COLOR.ink));
    // Junto a una pared no se corta con el borde de la pantalla.
    const view = scene.cameras.main.worldView;
    const left = Math.min(view.right - words.width - RISE.edgePx, Math.max(view.x + RISE.edgePx, x - words.width / 2));
    const both = scene.add.container(Math.round(left), Math.round(y), [...edge, words]).setDepth(DEPTH.light + 1);
    scene.tweens.add({ targets: both, y: both.y - RISE.px, duration: RISE.ms, ease: 'Quad.out' });
    scene.tweens.add({ targets: both, alpha: 0, delay: RISE.ms * 0.65, duration: RISE.ms * 0.35, onComplete: () => both.destroy() });
  }

  /** Una gota que cae de alguien: sudor, agua o veneno. */
  drip(x: number, y: number, tint: number): void {
    const drop = this.scene.add.image(x, y, ATLAS, 'fx/dot/0').setTint(tint).setDepth(DEPTH.fx);
    this.scene.tweens.add({ targets: drop, y: y + 20, alpha: 0, duration: 460, ease: 'Quad.in', onComplete: () => drop.destroy() });
  }

  /** Burbujas que se escapan y suben. */
  bubbles(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const bubble = this.scene.add.image(x + (Math.random() - 0.5) * 18, y + (Math.random() - 0.5) * 14, ATLAS, 'fx/dot/0').setTint(0xd8f8ff).setAlpha(0.85).setScale(0.6 + Math.random() * 0.9).setDepth(DEPTH.fx);
      this.scene.tweens.add({ targets: bubble, y: y - 30 - Math.random() * 34, x: bubble.x + (Math.random() - 0.5) * 20, alpha: 0, duration: 620 + Math.random() * 500, onComplete: () => bubble.destroy() });
    }
  }

  /** Soplido de Eco: tres bocanadas que corren hacia adelante. */
  gust(x: number, y: number, direction: number): void {
    for (const i of [0, 1, 2]) {
      const image = this.scene.add.image(x, y + (i - 1) * 16, ATLAS, 'fx/gust/0').setDepth(DEPTH.fx).setFlipX(direction < 0).setAlpha(0.9);
      this.scene.tweens.add({ targets: image, x: x + direction * (96 + i * 18), alpha: 0, scaleX: 1.6, duration: 420, delay: i * 45, ease: 'Quad.out', onComplete: () => image.destroy() });
    }
  }

  /** Llama de las botas al dar el segundo salto. */
  boost(x: number, y: number): void {
    this.once('fx/boost', x, y + 8);
    this.puff(x, y + 4, 0.8);
  }

  /** La estela sigue a quien golpea mientras dura. */
  slash(owner: Actor, key: string, dx: number, dy: number): void {
    const arc = this.once(key, owner.x, owner.y);
    const follow = () => {
      arc.setPosition(owner.x + owner.facing * dx, owner.y + dy).setFlipX(owner.facing < 0);
    };
    follow();
    this.scene.events.on(Phaser.Scenes.Events.POST_UPDATE, follow);
    arc.once(Phaser.GameObjects.Events.DESTROY, () => this.scene.events.off(Phaser.Scenes.Events.POST_UPDATE, follow));
  }

  /** Anillo de luz al subir de nivel un arma. */
  levelUp(owner: Actor): void {
    const ring = this.scene.add.circle(owner.x, owner.y - 20, 8).setStrokeStyle(3, 0xffd24a).setDepth(DEPTH.light);
    this.scene.tweens.add({ targets: ring, scale: 6, alpha: 0, duration: 520, ease: 'Cubic.out', onComplete: () => ring.destroy() });
  }

  ghost(owner: Actor): void {
    // A Bronya se le dibujan las coletas aparte: la estela usa el cuadro entero.
    const whole = `entera/${owner.frame.name}`;
    const ghost = this.scene.add
      .image(owner.x, owner.y, ATLAS, owner.texture.has(whole) ? whole : owner.frame.name)
      .setOrigin(owner.originX, owner.originY)
      .setFlipX(owner.flipX)
      .setDepth(owner.depth - 1)
      .setTint(0x4fc7b4)
      .setTintMode(Phaser.TintModes.FILL)
      .setAlpha(0.5);
    this.scene.tweens.add({ targets: ghost, alpha: 0, duration: 240, onComplete: () => ghost.destroy() });
  }

  shake(pixels: number, ms: number): void {
    if (!settings.calm) this.scene.cameras.main.shake(ms, pixels / 1000);
  }

  /** Tapa un cambio grande con un destello. En modo tranquilo, con un parpadeo oscuro. */
  whiteout(ms: number): void {
    if (settings.calm) this.scene.cameras.main.fadeIn(ms, 13, 10, 24);
    else this.scene.cameras.main.flash(ms, 255, 244, 220);
  }

  glow(x: number, y: number, scale: number, cool = false): Phaser.GameObjects.Image {
    return this.scene.add
      .image(x, y, ATLAS, cool ? 'fx/glowcool/0' : 'fx/glow/0')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(DEPTH.light)
      .setScale(scale)
      .setAlpha(0.45);
  }

  /** Motas que flotan: ceniza, polvo o brasas según el color. */
  motes(tint: number, rising: boolean, perSecond: number): void {
    const { width, height } = this.scene.scale;
    this.scene.add
      .particles(0, 0, ATLAS, {
        frame: 'fx/dot/0',
        x: { min: -40, max: width + 40 },
        y: rising ? height + 6 : { min: 0, max: height },
        speedX: { min: -18, max: 10 },
        speedY: rising ? { min: -90, max: -40 } : { min: -6, max: 10 },
        alpha: { start: 0.8, end: 0 },
        lifespan: 3600,
        frequency: 1000 / perSecond,
        tint,
      })
      .setScrollFactor(0)
      .setDepth(DEPTH.front);
  }
}
