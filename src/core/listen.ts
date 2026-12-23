import * as Phaser from 'phaser';

/** Escucha un evento de escena y lo suelta al cerrarla: las escenas se reutilizan entre salas. */
export function listen(scene: Phaser.Scene, event: string, run: () => void): void {
  scene.events.on(event, run);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.events.off(event, run));
}
