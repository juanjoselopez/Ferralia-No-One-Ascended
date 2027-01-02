/** La llama eterna de Candil: el fuego animado sobre su torre, la luz que da, y cómo se ahoga la noche en que se apaga. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import type { GameScene } from '../scenes/game';

/** La torre, en baldosas: la misma posición que en la sala `e_pier`. */
const TOWER = { x: 52, floor: 19, frame: 'prop/eternal', out: 'prop/eternal/off' } as const;
/** La boca de la torre, en px sobre el suelo. */
const MOUTH_PX = 136;
/** Luz: cuánto más arriba de la boca, tamaño, brillo y cuánto parpadea. */
const LIGHT = { upPx: 46, scale: 4.5, alpha: 0.45, flicker: 0.1 } as const;
/** Chispas que sueltan las llamas altas: una cada tantos ms. */
const EMBERS = { everyMs: 150, spreadPx: 20, upPx: 60, lifeMs: 1900, tint: 0xffb050 } as const;
/**
 * Cómo se apaga, tramo por tramo: qué llama se ve, a qué tamaño llega y en cuánto tiempo.
 * No baja derecho: se ahoga, se recupera un poco y vuelve a caer, hasta que el último intento no alcanza.
 */
const DYING = [
  { look: 'burn', size: 0.72, ms: 620 }, { look: 'burn', size: 0.9, ms: 300 }, { look: 'burn', size: 0.48, ms: 760 },
  { look: 'low', size: 1.05, ms: 260 }, { look: 'low', size: 0.6, ms: 620 }, { look: 'low', size: 0.95, ms: 240 }, { look: 'low', size: 0.34, ms: 700 }, { look: 'low', size: 0.62, ms: 180 }, { look: 'low', size: 0.02, ms: 420 },
] as const;
/** Parte del alto de la llama grande que mide la chica: la luz sigue a lo que de verdad se ve. */
const LOW_PART = 0.42;
/** La noche que entra mientras el fuego se va. */
const NIGHT = { color: 0x0a1030, alpha: 0.42 } as const;
const SMOKE = { puffs: 9, everyMs: 210, risePx: 12 } as const;

export class EternalFlame {
  private readonly x = TOWER.x * TILE;
  private readonly y = TOWER.floor * TILE + 1 - MOUTH_PX;
  private readonly fire: Phaser.GameObjects.Sprite;
  private readonly light: Phaser.GameObjects.Image;
  private readonly embers: Phaser.GameObjects.Particles.ParticleEmitter;
  /** Cuánto fuego queda, de 0 a 1. */
  private strength = 1;

  constructor(private readonly game: GameScene) {
    const { x, y } = this;
    this.fire = game.add.sprite(x, y, ATLAS, 'fx/eternal/burn/0').setOrigin(0.5, 1).setDepth(DEPTH.prop + 1).play('fx/eternal/burn');
    this.light = game.fx.glow(x, y - LIGHT.upPx, LIGHT.scale);
    this.embers = game.add.particles(x, y - EMBERS.upPx, ATLAS, {
      frame: 'fx/dot/0', x: { min: -EMBERS.spreadPx, max: EMBERS.spreadPx }, speedX: { min: -16, max: 22 }, speedY: { min: -74, max: -34 },
      alpha: { start: 1, end: 0 }, lifespan: EMBERS.lifeMs, frequency: EMBERS.everyMs, tint: EMBERS.tint,
    }).setDepth(DEPTH.fx);
    listen(game, 'update', () => this.flicker());
  }

  /** La luz respira con el fuego. */
  private flicker(): void {
    const { now } = this.game.time;
    const beat = Math.sin(now / 90) * 0.6 + Math.sin(now / 37 + 1) * 0.4;
    this.light.setScale(LIGHT.scale * (0.35 + 0.65 * this.strength) * (1 + beat * LIGHT.flicker * 0.4)).setAlpha((LIGHT.alpha + beat * LIGHT.flicker) * this.strength);
  }

  /** Se queda sin gas. Termina con la torre apagada y humo. */
  async goOut(): Promise<void> {
    const { game, fire } = this;
    this.embers.setFrequency(EMBERS.everyMs * 3);
    const night = game.add.rectangle(0, 0, game.room.widthPx, game.room.heightPx, NIGHT.color).setOrigin(0).setDepth(DEPTH.front + 1).setAlpha(0);
    for (const { look, size, ms } of DYING) {
      if (fire.anims.currentAnim?.key !== `fx/eternal/${look}`) fire.play(`fx/eternal/${look}`).setScale(DYING[2].size / LOW_PART);
      const grows = size > fire.scaleY;
      if (grows) audio.sfx('flare');
      const end = size * (look === 'low' ? LOW_PART : 1);
      const from = this.strength;
      await new Promise<void>((done) => game.tweens.add({
        targets: fire, scaleY: size, scaleX: 0.35 + size * 0.65, duration: ms, ease: grows ? 'Quad.out' : 'Sine.inOut',
        onUpdate: (tween) => {
          this.strength = from + (end - from) * tween.progress;
          night.setAlpha(NIGHT.alpha * (1 - this.strength));
        }, onComplete: () => done(),
      }));
    }
    fire.setVisible(false);
    this.embers.stop();
    this.cool();
    audio.sfx('lanternOff');
    for (let i = 0; i < SMOKE.puffs; i++) {
      game.fx.puff(this.x + (Math.random() - 0.5) * 22, this.y - 8 - i * SMOKE.risePx, 1 + i * 0.12);
      await game.wait(SMOKE.everyMs);
    }
  }

  /** La boca deja de estar al rojo. */
  private cool(): void {
    const tower = this.game.children.list.find((child): child is Phaser.GameObjects.Image => 'frame' in child && (child as Phaser.GameObjects.Image).frame?.name === TOWER.frame);
    tower?.setFrame(TOWER.out);
  }
}
