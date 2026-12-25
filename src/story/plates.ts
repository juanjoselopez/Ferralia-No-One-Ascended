/** El que espera: un Ausente quieto, de espaldas. Alumbrarle la placa le devuelve el nombre, y se va en paz. */
import { audio } from '../audio/engine';
import { DEPTH, TILE } from '../config/display';
import { ATLAS } from '../core/assets';
import { listen } from '../core/listen';
import { state } from '../core/state';
import type { PlateDef } from '../core/types';
import { collectionEntry } from '../data/collection';
import type { GameScene } from '../scenes/game';
import { panned } from '../systems/hearing';

/** Cuánto hay que sostener la luz, y desde qué cerca. */
const READ = { ms: 950, nearPx: 128 } as const;
export const TAGS = 8;

export const tagsRead = (): number => state.data.pickups.filter((id) => id.startsWith('tag.')).length;

export function buildPlates(game: GameScene): void {
  (game.room.def.plates ?? []).filter(({ id }) => !state.data.pickups.includes(id)).forEach((plate) => addPlate(game, plate));
}

function addPlate(game: GameScene, { id, x, y, floor, flip = false }: PlateDef): void {
  const [px, py] = [x * TILE, y * TILE];
  const body = game.add.sprite(px, floor * TILE + 1, ATLAS, 'absent/wait/0').setOrigin(0.5, 1).setDepth(DEPTH.npc).play('absent/wait').setFlipX(flip).setAlpha(0.85);
  const plate = game.add.image(px, py, ATLAS, 'item/tag/0').setDepth(DEPTH.front + 2).setAlpha(0.5);
  let held = 0;
  let breath = 2000;
  let done = false;
  listen(game, 'update', () => {
    if (done) return;
    const dt = game.game.loop.delta;
    const { player } = game;
    breath -= dt;
    if (breath < 0 && Math.abs(player.x - px) < 260) {
      breath = 4200;
      audio.sfx('breath', panned(game, px, py, 0.7));
    }
    const lit = game.lamp.aims(px, py) && Math.hypot(player.x - px, player.y - 20 - py) < READ.nearPx;
    held = Math.max(0, held + (lit ? dt : -dt));
    if (lit) game.lamp.warm(px, py, held / READ.ms);
    plate.setAlpha(0.35 + Math.min(1, held / READ.ms) * 0.65 + Math.sin(game.time.now / 300) * 0.08);
    if (held < READ.ms || player.frozen) return;
    done = true;
    void read();
  });

  async function read(): Promise<void> {
    const entry = collectionEntry(id);
    state.collect(id, 'item');
    state.keep();
    audio.sfx('save');
    game.fx.glow(px, py, 0.8, true);
    if (game.once('C5-tag')) await game.talk('C5-tag');
    if (entry) game.ui.notice('ui.tag', entry.name);
    game.ui.toast('ui.tags', ` ${tagsRead()}/${TAGS}`);
    body.setFlipX(!flip);
    game.tweens.add({ targets: [body, plate], alpha: 0, y: '-=10', delay: 900, duration: 1600, onComplete: () => [body, plate].forEach((part) => part.destroy()) });
  }
}
