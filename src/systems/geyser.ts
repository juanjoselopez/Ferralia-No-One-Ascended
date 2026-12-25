/** Chorros de agua que suben: los usan el Desagüe y la Dama Corwen. */
import { audio } from '../audio/engine';
import { DEPTH } from '../config/display';
import { ATLAS } from '../core/assets';
import type { GameScene } from '../scenes/game';

/** Chorro que sube desde la superficie después de avisar. */
export function geyser(game: GameScene, x: number, y: number, delay: number, height = 130): void {
  const mark = game.add.ellipse(x, y, 34, 8, 0xffffff, 0.7).setDepth(DEPTH.fx);
  game.tweens.add({ targets: mark, scaleX: 0.6, alpha: 0.25, duration: 140, yoyo: true, repeat: -1 });
  audio.sfx('bubble');
  const sprite = game.add.sprite(x, y + 6, ATLAS, 'fx/jet/0').setOrigin(0.5, 1).setDepth(DEPTH.fx).setVisible(false).setTint(0xb8f0ff);
  sprite.setCrop(0, Math.max(0, sprite.height - height), sprite.width, height).play('fx/jet');
  let time = -delay;
  game.combat.hazards.list.push({ sprite, extra: mark, tick: (dt) => {
    const waiting = time < 0;
    time += dt;
    if (time < 0) return true;
    if (waiting) {
      sprite.setVisible(true);
      audio.sfx('splash');
    }
    game.combat.hazards.strike({ x: x - 10, y: y - height, w: 20, h: height }, x, 'water');
    return time < 460;
  } });
}
