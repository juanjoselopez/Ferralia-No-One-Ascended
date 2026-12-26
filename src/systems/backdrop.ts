/** El fondo de una sala: tres o cuatro planos que se mueven a distinta velocidad, y que pueden cambiar sin salir de la sala. */
import * as Phaser from 'phaser';
import { DEPTH, VIEW_H, VIEW_W } from '../config/display';
import { listen } from '../core/listen';
import { isStocked, looksOf, stock, tidy, type Look } from '../core/scenery';
import type { Backdrop as BackdropId } from '../core/types';

/** Cuánto acompaña el fondo a la cámara cuando sube o baja. */
const LIFT = 0.3;
/** Si la imagen no llegó a tiempo, entra así de rápido. */
const LATE_MS = 240;

interface Sheet {
  readonly look: Look;
  readonly parts: readonly Phaser.GameObjects.TileSprite[];
}

export class Backdrop {
  private sheets: Sheet[] = [];

  constructor(private readonly scene: Phaser.Scene, private id: BackdropId, private readonly travelY: number) {
    const looks = looksOf(id);
    if (isStocked(scene.textures, looks)) this.hang(looks, 1);
    else void this.turn(id, LATE_MS);
    listen(scene, Phaser.Scenes.Events.PRE_RENDER, () => this.follow());
  }

  /**
   * Pasa a otro fondo, o al mismo lugar como está ahora, fundiendo solo las capas que cambian.
   * Lo que no cambia no parpadea: el ojo se queda agarrado de eso.
   */
  async turn(id: BackdropId = this.id, ms = 2400): Promise<void> {
    this.id = id;
    const looks = looksOf(id);
    await stock(this.scene.textures, looks);
    if (!this.scene.scene.isActive() || this.id !== id) return;
    const old = this.sheets;
    const kept = old.filter(({ look }) => looks.some(({ key }) => key === look.key));
    this.sheets = kept;
    const fresh = this.hang(looks.filter(({ key }) => !kept.some(({ look }) => look.key === key)), 0);
    const gone = old.filter((sheet) => !kept.includes(sheet));
    await new Promise<void>((resolve) => {
      this.scene.tweens.add({ targets: fresh.flatMap(({ parts }) => parts), alpha: 1, duration: ms, ease: 'Sine.inOut', onComplete: () => resolve() });
      // Lo viejo se queda entero debajo de lo nuevo y recién después se va: a mitad de camino no se ve ningún hueco.
      this.scene.tweens.add({ targets: gone.flatMap(({ parts }) => parts), alpha: 0, delay: ms * 0.5, duration: ms * 0.5, ease: 'Sine.in' });
    });
    gone.forEach(({ parts }) => parts.forEach((part) => part.destroy()));
  }

  /** Tiñe todas las capas de a poco: algo se enciende o se apaga afuera. */
  shade(color: number, ms: number): void {
    const from = Phaser.Display.Color.ValueToColor(this.sheets[0]?.parts[0]?.tintTopLeft ?? 0xffffff);
    const to = Phaser.Display.Color.ValueToColor(color);
    this.scene.tweens.addCounter({ from: 0, to: 100, duration: ms, ease: 'Sine.inOut', onUpdate: (tween) => {
      const { r, g, b } = Phaser.Display.Color.Interpolate.ColorWithColor(from, to, 100, tween.getValue() ?? 100);
      this.sheets.forEach(({ parts }) => parts.forEach((part) => part.setTint(Phaser.Display.Color.GetColor(r, g, b))));
    } });
  }

  private hang(looks: readonly Look[], alpha: number): Sheet[] {
    const { add, textures } = this.scene;
    const all = looksOf(this.id);
    const fresh = looks.map((look): Sheet => {
      const depth = DEPTH.backdrop + all.findIndex(({ key }) => key === look.key) * 2 + (alpha ? 0 : 1);
      const sheet = add.tileSprite(0, 0, VIEW_W, VIEW_H, look.key, '__BASE');
      const parts = [sheet];
      // En salas altas la capa baja: lo que cuelga del techo sigue hacia arriba en lugar de quedar cortado en el aire.
      if (look.factor && this.travelY) {
        const texture = textures.get(look.key);
        if (!texture.has('top')) texture.add('top', 0, 0, 0, VIEW_W, 1);
        parts.push(add.tileSprite(0, 0, VIEW_W, 1, look.key, 'top').setOrigin(0, 1));
      }
      sheet.setOrigin(0);
      parts.forEach((part) => part.setScrollFactor(0).setDepth(depth).setAlpha(alpha));
      return { look, parts };
    });
    this.sheets.push(...fresh);
    tidy(textures, all);
    this.follow();
    return fresh;
  }

  private follow(): void {
    const camera = this.scene.cameras.main;
    for (const { look: { factor }, parts: [sheet, top] } of this.sheets) {
      if (!factor || !sheet) continue;
      sheet.tilePositionX = Math.round(camera.scrollX * factor);
      sheet.y = Math.round((this.travelY - camera.scrollY) * factor * LIFT);
      top?.setPosition(0, sheet.y).setScale(1, Math.max(0, sheet.y)).setTilePosition(sheet.tilePositionX, 0);
    }
  }
}
