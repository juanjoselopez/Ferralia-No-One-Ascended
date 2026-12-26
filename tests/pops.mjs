/**
 * Detector de saltos: anota lo que aparece, desaparece, se derrite o cambia de lugar de un cuadro al otro a la vista de quien juega.
 * Se usa con `node tests/run.mjs --saltos=/tmp/saltos.json`. Las chispas, los objetos chicos y lo que tapa el telón no cuentan.
 */
export function installPops() {
  const { game } = window.ferralia;
  const scene = game.scene.getScene('game');
  const SMALL_PX = 14;
  const JUMP_PX = 30;
  const CAMERA_PX = 70;
  const SETTLE_MS = 350;
  /** Efectos, objetos, caritas de Eco, el parpadeo de Rook al recibir un golpe, pedazos, y las franjas de cielo de las salas altas. */
  const IGNORED = /^(fx|item|proyectil|emote|rook|shard|undefined|prop\/looserock)[/:]|:top$/;
  const log = (window.pops = []);
  let known = new Map();
  let room;
  let since = 0;
  let scroll;
  const nameOf = (thing) => (thing.type === 'Rectangle' || thing.type === 'Graphics' ? thing.type : `${thing.texture?.key === 'atlas' ? '' : `${thing.texture?.key}:`}${thing.frame?.name ?? ''}`);
  const covered = () => {
    const { curtain } = game.scene.getScene('ui');
    return !curtain || scene.cameras.main.fadeEffect.isRunning || curtain.flood > 0.9 || (curtain.alpha > 0.92 && Math.abs(curtain.x) < 4 && Math.abs(curtain.y) < 4);
  };
  const note = (kind, name, extra) => {
    const last = log.at(-1);
    if (last && last.kind === kind && last.name === name && last.room === room) return void last.times++;
    log.push({ kind, name, room, at: Math.round(since), times: 1, talking: game.scene.getScene('ui').talking, scene: scene.locked || scene.player.frozen, ...extra });
  };
  scene.events.on('postupdate', (_, delta) => {
    if (scene.room?.def.id !== room) {
      room = scene.room?.def.id;
      known = new Map();
      since = 0;
      scroll = undefined;
    }
    since += delta;
    const quiet = covered() || since < SETTLE_MS;
    const view = scene.cameras.main.worldView;
    const now = new Map();
    for (const thing of scene.children.list) {
      if (!thing.getBounds || thing.type === 'TilemapLayer' || thing.type === 'Graphics' || thing.type === 'BitmapText') continue;
      const [w, h] = [thing.displayWidth, thing.displayHeight];
      if (w < SMALL_PX || h < SMALL_PX) continue;
      const fixed = thing.scrollFactorX === 0;
      const [left, top] = [thing.x - w * thing.originX, thing.y - h * thing.originY];
      const onscreen = fixed || (left + w > view.x + 6 && left < view.right - 6 && top + h > view.y + 6 && top < view.bottom - 6);
      now.set(thing, { name: nameOf(thing), x: thing.x, y: thing.y, alpha: thing.visible ? thing.alpha : 0, onscreen, depth: thing.depth, vx: thing.body?.velocity?.x ?? 0 });
    }
    if (!quiet) {
      if (scroll && Math.hypot(scene.cameras.main.scrollX - scroll[0], scene.cameras.main.scrollY - scroll[1]) > CAMERA_PX) note('cámara', '', {});
      for (const [thing, a] of now) {
        const b = known.get(thing);
        if (IGNORED.test(a.name)) continue;
        if (!b) {
          if (a.onscreen && a.alpha > 0.5) note('aparece', a.name, { x: Math.round(a.x / 16), y: Math.round(a.y / 16) });
        } else if (a.onscreen && b.onscreen) {
          if (b.alpha < 0.15 && a.alpha > 0.6) note('aparece', a.name, { x: Math.round(a.x / 16), y: Math.round(a.y / 16) });
          if (b.alpha > 0.6 && a.alpha < 0.15) note('desaparece', a.name, { x: Math.round(a.x / 16), y: Math.round(a.y / 16) });
          if (b.alpha > 0.4 && a.alpha <= 0.4 && a.alpha > 0.15 && /^(?!prop|bg|glow)[\w-]+\/[\w-]+\/\d/.test(a.name)) note('se derrite', a.name, { x: Math.round(a.x / 16), y: Math.round(a.y / 16) });
          if (a.alpha > 0.5 && b.alpha > 0.5 && Math.hypot(a.x - b.x, a.y - b.y) > JUMP_PX + Math.abs(a.vx) * 0.04) note('salta', a.name, { from: [Math.round(b.x / 16), Math.round(b.y / 16)], to: [Math.round(a.x / 16), Math.round(a.y / 16)] });
          if (/-(sky|far|mid|near)/.test(a.name) && a.name !== b.name) note('fondo', `${b.name} → ${a.name}`, {});
        }
      }
      for (const [thing, b] of known) if (!now.has(thing) && !thing.scene && b.onscreen && b.alpha > 0.5 && !IGNORED.test(b.name)) note('desaparece', b.name, { x: Math.round(b.x / 16), y: Math.round(b.y / 16) });
    }
    known = now;
    scroll = [scene.cameras.main.scrollX, scene.cameras.main.scrollY];
  });
}
