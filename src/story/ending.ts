/** El final del prólogo: el abismo, la conversación de los antagonistas y el paso al capítulo 1. */
import type * as Phaser from 'phaser';
import { audio } from '../audio/engine';
import { DEPTH, TILE, VIEW_W } from '../config/display';
import { ATLAS } from '../core/assets';
import { state } from '../core/state';
import { pins } from './epilogue';
import type { Story } from './index';
import { reportToVarro } from './waste';

const abyss: Story = (game) => {
  game.fx.motes(0xffc0a0, false, 8);
  if (state.has('prologue.done')) return;
  const miri = game.miri ?? game.addMiri(1.5, 19, true);
  audio.music('miri');
  state.save({ room: 'abyss', spawn: 'left' });
  game.when(74, () => void ending());

  async function ending(): Promise<void> {
    game.player.frozen = true;
    game.locked = true;
    if (Math.abs(miri.x - game.player.x) > 160 || !miri.grounded) await miri.leapTo(game.player.x - 40, 19 * TILE);
    await miri.runTo(game.player.x + 30);
    game.player.face(1);
    game.player.pose('rook/idle');
    miri.face(-1);
    game.ui.letterbox(true);
    await game.wait(700);
    await game.ui.talk('P-12');
    miri.face(1);
    await game.wait(1500);
    await game.ui.titleCard();
    game.travel({ room: 'study', spawn: 'start', by: 'fade' });
  }
};

/** Escena posterior: Varro miente y Aldric le cree. */
const study: Story = (game) => {
  game.locked = true;
  game.player.frozen = true;
  game.player.setVisible(false);
  game.player.body.setEnable(false);
  game.ui.letterbox(true);
  game.cameras.main.stopFollow().setScroll(0, 8);
  game.add.rectangle(0, 0, VIEW_W, 19 * TILE, 0x2c2244).setOrigin(0).setDepth(DEPTH.prop - 1);
  game.fx.glow(14 * TILE, 15 * TILE, 1.8);
  if (pins(game) || reportToVarro(game)) return;
  const varro = game.things.addPerson('varro', 18, 19, true);
  void play();

  function walk(person: Phaser.GameObjects.Sprite, column: number, duration: number): Promise<void> {
    return new Promise((resolve) => {
      game.tweens.add({ targets: person, x: column * TILE, duration, onComplete: () => resolve() });
    });
  }

  async function play(): Promise<void> {
    await game.wait(1400);
    await game.ui.talk('P-13');
    const aldric = game.things.addPerson('aldric', 41, 19, true);
    varro.setFlipX(false);
    await walk(aldric, 24, 2400);
    await game.ui.talk('P-13-father');
    aldric.setFlipX(false);
    await walk(aldric, 42, 2600);
    await game.wait(500);
    // Con Aldric fuera, Varro muestra quién es.
    const tallyman = game.things.addPerson('tallyman', -2, 19);
    varro.setFlipX(true);
    await walk(tallyman, 8, 1500);
    await game.ui.talk('P-13-plan');
    await game.wait(500);
    for (let i = 0; i < 5; i++) {
      audio.sfx('clank');
      await game.wait(160);
    }
    game.add.image(varro.x - 34, varro.y - 50, ATLAS, 'prop/chalk').setDepth(DEPTH.front);
    await game.wait(1800);
    state.set('prologue.done');
    await game.ui.titleCard('chapter.1', 'chapter.1.sub', 3);
    game.ui.letterbox(false);
    game.travel({ room: 'u_gate', spawn: 'top', by: 'fade' });
  }
};

export const endingStories: Record<string, Story> = { abyss, study };
