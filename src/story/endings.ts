/**
 * Cómo termina una pelea a la vista. Quien explota se rompe en pedazos de sí mismo, que caen y pesan;
 * quien se rinde se queda quieto un momento, y recién con el telón cerrado cambia de lugar.
 */
import * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import type { Boss } from '../entities/boss';
import type { GameScene } from '../scenes/game';

export type Still = Phaser.GameObjects.Image;

/** El aire que se toma antes de cortar, y lo que tarda en volver a verse la sala. */
const BEAT = { stillMs: 520, revealMs: 1150 } as const;
const BLAST = { booms: 5, everyMs: 200, whiteMs: 90 } as const;
const SHARD = { px: 15, most: 48, gravity: 760, kick: 150, lift: 210, bounce: 0.34, restMs: 700, shrinkMs: 380 } as const;

/** Deja en su lugar la figura de quien peleaba, tal como se la vio en el último cuadro. */
export function linger(game: GameScene, boss: Boss): Still {
  const still = game.add.image(boss.x, boss.y, ATLAS, boss.frame.name).setOrigin(boss.originX, boss.originY).setScale(boss.scaleX, boss.scaleY);
  return still.setFlipX(boss.flipX).setAngle(boss.angle).setAlpha(boss.visible ? Math.max(0.86, boss.alpha) : 0).setDepth(boss.depth);
}

/** Se queda sin fuerzas, y la escena corta a negro. Lo que venga después ya puede estar en otro lado. */
export async function yields(game: GameScene, still: Still): Promise<void> {
  await game.wait(BEAT.stillMs);
  await game.ui.closeCurtain('fade');
  still.destroy();
}

/** Vuelve a mostrar la sala después de un corte. */
export function reveal(game: GameScene): Promise<void> {
  game.ui.openCurtain('fade');
  return game.wait(BEAT.revealMs);
}

/** Explosiones cada vez más seguidas y, al final, un destello y los pedazos. */
export async function bursts(game: GameScene, boss: Boss): Promise<void> {
  const { fx } = game;
  const trembling = game.tweens.add({ targets: boss, x: boss.x + 2, duration: 40, yoyo: true, repeat: -1 });
  for (let i = 0; i < BLAST.booms; i++) {
    fx.boom(boss.x + ((i % 3) - 1) * 30, boss.y - 20 - (i % 2) * 28, 1.2);
    audio.sfx('boom');
    fx.shake(5, 150);
    await game.wait(BLAST.everyMs);
  }
  trembling.stop();
  const still = linger(game, boss);
  still.setTint(0xfff4dc).setTintMode(Phaser.TintModes.FILL);
  boss.setVisible(false);
  await game.wait(BLAST.whiteMs);
  fx.boom(boss.x, boss.y - boss.displayHeight * 0.4, 1.9);
  crumble(game, still, boss.y);
  still.destroy();
}

/** Corta el dibujo en cuadraditos, los tira y los deja caer hasta `floor`. */
function crumble(game: GameScene, still: Still, floor: number): void {
  const texture = game.textures.get(ATLAS);
  const { cutX, cutY, cutWidth, cutHeight, x: trimX, y: trimY, sourceIndex } = still.frame;
  const size = Math.max(SHARD.px, Math.ceil(Math.sqrt((cutWidth * cutHeight) / SHARD.most)));
  const [left, top] = [still.x - still.displayWidth * still.originX, still.y - still.displayHeight * still.originY];
  for (let v = 0; v < cutHeight; v += size) for (let u = 0; u < cutWidth; u += size) {
    const [w, h] = [Math.min(size, cutWidth - u), Math.min(size, cutHeight - v)];
    if (!game.textures.getPixelAlpha(trimX + u + (w >> 1), trimY + v + (h >> 1), ATLAS, still.frame.name)) continue;
    const name = `shard/${u}-${v}`;
    texture.remove(name);
    texture.add(name, sourceIndex, cutX + u, cutY + v, w, h);
    const across = still.flipX ? still.width - trimX - u - w / 2 : trimX + u + w / 2;
    const shard = game.add.image(left + across * still.scaleX, top + (trimY + v + h / 2) * still.scaleY, ATLAS, name).setFlipX(still.flipX).setDepth(DEPTH.fx - 1);
    toss(game, shard, shard.x - still.x, floor - (h * still.scaleY) / 2);
  }
}

function toss(game: GameScene, shard: Still, side: number, floor: number): void {
  let [vx, vy, rested] = [side * 2.4 + (Math.random() - 0.5) * SHARD.kick, -Math.random() * SHARD.lift - 40, 0];
  const spin = (Math.random() - 0.5) * 620;
  const fall = game.time.addEvent({ delay: 16, loop: true, callback: () => {
    const dt = Math.min(40, game.game.loop.delta) / 1000;
    if (rested) return;
    vy += SHARD.gravity * dt;
    shard.setPosition(shard.x + vx * dt, shard.y + vy * dt).setAngle(shard.angle + spin * dt);
    if (shard.y < floor || vy < 0) return;
    shard.y = floor;
    if (vy > 90) return void ([vx, vy] = [vx * 0.6, -vy * SHARD.bounce]);
    rested = 1;
    fall.remove();
    game.tweens.add({ targets: shard, scale: 0, delay: SHARD.restMs + Math.random() * 500, duration: SHARD.shrinkMs, ease: 'Back.in', onComplete: () => shard.destroy() });
  } });
}
