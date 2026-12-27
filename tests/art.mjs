/** Prueba el atlas final y el vínculo con los diálogos en el HTML compilado. */
import { strict as assert } from 'node:assert';
import { openGame } from './browser.mjs';

const g = await openGame();
try {
  await g.enter('dump', 'start', { flags: ['P-01'] });
  const result = await g.page.evaluate(() => {
    const { game, state } = window.ferralia;
    const dialogue = game.scene.getScene('ui').dialogue;
    const expected = [
      ['rook', 'P-06.7', 'rook-alert'],
      ['unknown', 'P-06.6', 'miri-scared'],
      ['rook', 'C8-12-stars.5', 'rook-relief'],
      ['eco', 'C8-wake.3', 'eco-sad'],
      ['marine', 'C9-marine-1.1', 'marine'],
      ['counter', 'C10-hall.3', 'counter'],
      ['miri', 'C2-north-go.1', 'miri-hat'],
      ['ines', 'C11-08.1', 'ines-wrap'],
      ['abel', 'C8-12-stars.1', 'abel-stars'],
    ];
    const problems = [];
    for (const [who, text, face] of expected) {
      void dialogue.say({ who, text });
      if (dialogue.portrait.frame.name !== 'portrait/' + face) problems.push(text);
    }
    for (const action of ['run', 'idle', 'fall', 'flyidle', 'hack', 'jump', 'lever', 'scared', 'sign']) {
      if (!game.anims.exists('miri-hat/' + action)) problems.push(action);
    }
    state.set('C10-baltasar-3');
    const sprite = game.scene.getScene('game').things.addPerson('baltasar', 5, 12);
    if (sprite.anims.currentAnim.key !== 'baltasar-hat/idle') problems.push('baltasar');
    sprite.destroy();
    void dialogue.play('C9-marine-1');
    return problems;
  });
  assert.deepEqual(result, []);
  await g.wait(700);
  if (process.env.ART_SHOT) await g.page.screenshot({ path: process.env.ART_SHOT });
  assert.deepEqual(g.errors, []);
  console.log('Bien · retratos, cambios de vestuario y animaciones');
} finally {
  await g.browser.close();
}
