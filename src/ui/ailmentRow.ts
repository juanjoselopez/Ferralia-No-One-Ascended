/** Estados de Rook en pantalla: un ícono con sus puntos mientras se junta, y una barra que baja mientras dura. */
import type * as Phaser from 'phaser';
import { AILMENT_RULES, AILMENTS, type Ailment } from '../config/ailments';
import { COLOR } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';

const X = 20;
const GAP = 38;
const TINT: Record<Ailment, number> = { burn: 0xff8a3c, poison: 0x9ad850, wet: 0x6ac8f0, fear: 0xc8a8f0, daze: 0xf0d870, cramp: 0x8ae4ff, ballast: 0xc8d0dc };

export class AilmentRow {
  private readonly g: Phaser.GameObjects.Graphics;
  private readonly icons: Record<Ailment, Phaser.GameObjects.Image>;

  constructor(private readonly scene: Phaser.Scene) {
    this.g = scene.add.graphics().setDepth(10);
    this.icons = Object.fromEntries(AILMENTS.map((kind) => [kind, scene.add.image(0, 0, ATLAS, `ail/${kind}/0`).setDepth(10).setVisible(false)])) as Record<Ailment, Phaser.GameObjects.Image>;
  }

  draw(hidden: boolean, y: number): void {
    this.g.clear();
    let x = X;
    for (const kind of AILMENTS) {
      const { count, left } = state.ailments[kind];
      const { stacks, lastMs } = AILMENT_RULES[kind];
      const active = left > 0;
      const visible = !hidden && (active || count > 0);
      // Activo late; mientras se junta, queda atenuado.
      const beat = 1 + Math.abs(Math.sin(this.scene.time.now / 160)) * 0.16;
      this.icons[kind].setVisible(visible).setPosition(x, y).setAlpha(active ? 1 : 0.75).setScale(active ? beat : 0.9);
      if (!visible) continue;
      this.g.fillStyle(COLOR.ink, 0.85).fillRect(x + 9, y - 5, 16, 10);
      if (active) this.g.fillStyle(0x4a3a54).fillRect(x + 11, y - 2, 12, 4).fillStyle(TINT[kind]).fillRect(x + 11, y - 2, Math.max(1, Math.round((12 * left) / lastMs)), 4);
      else for (let i = 0; i < stacks; i++) this.g.fillStyle(i < count ? TINT[kind] : 0x4a3a54).fillRect(x + 11 + (i % 3) * 4, y - 3 + Math.floor(i / 3) * 4, 3, 3);
      x += GAP;
    }
  }
}
